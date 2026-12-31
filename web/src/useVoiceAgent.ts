import {
  DisconnectReason,
  type LocalAudioTrack,
  type Participant,
  type RemoteAudioTrack,
  Room,
  RoomEvent,
  Track,
} from 'livekit-client';
import { useEffect, useRef, useState } from 'react';

export type CallStatus = 'idle' | 'connecting' | 'connected' | 'ended';

// The states a LiveKit agent reports
const AGENT_STATES = ['initializing', 'idle', 'listening', 'thinking', 'speaking'] as const;
export type AgentState = (typeof AGENT_STATES)[number];

// Attributes arrive as plain text, so check the value before trusting it as an AgentState
function isAgentState(value: string | undefined): value is AgentState {
  return AGENT_STATES.some((state) => state === value);
}

// One speech bubble in the conversation
export type TranscriptLine = {
  id: string;
  speaker: 'agent' | 'user';
  text: string;
  final: boolean; // false while the words are still changing
};

// What our /api/token endpoint returns
type TokenResponse = { url: string; token: string };

export type VoiceAgent = ReturnType<typeof useVoiceAgent>;

// Everything to do with the call lives here, so the components only draw the screen.
export function useVoiceAgent() {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [agentState, setAgentState] = useState<AgentState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);

  // The two voices, so the dial can move with the sound
  const [agentTrack, setAgentTrack] = useState<RemoteAudioTrack | null>(null);
  const [micTrack, setMicTrack] = useState<LocalAudioTrack | null>(null);

  // A ref, not state: changing the room object shouldn't redraw the page
  const roomRef = useRef<Room | null>(null);

  // Hang up if the page goes away
  useEffect(() => () => void roomRef.current?.disconnect(), []);

  // Count the seconds while the call is connected
  useEffect(() => {
    if (status !== 'connected') return;
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [status]);

  // Adds a new bubble, or updates it if we already have one with this id
  function saveLine(line: TranscriptLine) {
    setTranscript((lines) => {
      const existing = lines.find((l) => l.id === line.id);
      if (!existing) return [...lines, line];
      if (existing.final && !line.final) return lines; // a late draft: keep the finished text
      return lines.map((l) => (l.id === line.id ? line : l));
    });
  }

  // Puts everything about the current call back to the start
  function resetCall() {
    setAgentState(null);
    setUserSpeaking(false);
    setMuted(false);
    setAgentTrack(null);
    setMicTrack(null);
  }

  async function join() {
    if (roomRef.current) return;

    resetCall();
    setError(null);
    setTranscript([]);
    setSeconds(0);
    setStatus('connecting');

    const room = new Room();
    roomRef.current = room;

    // The agent's voice arrived: play it
    const audioElements: HTMLMediaElement[] = [];
    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind !== Track.Kind.Audio) return;
      const element = track.attach();
      audioElements.push(element);
      document.body.appendChild(element);
      setAgentTrack(track as RemoteAudioTrack);
    });

    // The agent publishes what it is doing as an attribute.
    // Read it when the agent arrives, and again each time it changes.
    const readAgentState = (participant: Participant) => {
      const state = participant.attributes['lk.agent.state'];
      if (isAgentState(state)) setAgentState(state);
    };
    room.on(RoomEvent.ParticipantConnected, readAgentState);
    room.on(RoomEvent.ParticipantAttributesChanged, (_changed, participant) => {
      readAgentState(participant);
    });

    // LiveKit tells us who is making sound right now
    room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
      setUserSpeaking(speakers.some((speaker) => speaker.isLocal));
    });

    // The words each side says arrive as streams of text
    room.registerTextStreamHandler('lk.transcription', async (reader, sender) => {
      const attributes = reader.info.attributes ?? {};
      const line = {
        // Streams about the same sentence share a segment id
        id: attributes['lk.segment_id'] ?? reader.info.id,
        speaker: sender.identity === room.localParticipant.identity ? 'user' : 'agent',
      } as const;
      const isLastVersion = attributes['lk.transcription_final'] === 'true';

      let text = '';
      try {
        for await (const chunk of reader) {
          text += chunk;
          if (text.trim()) saveLine({ ...line, text, final: false });
        }
      } catch (cause) {
        console.warn('Part of the transcript was lost', cause);
      }
      // The agent's sentence is finished when its stream ends.
      // The user's arrives as several drafts, and only the last one is marked final.
      if (text.trim()) saveLine({ ...line, text, final: line.speaker === 'agent' || isLastVersion });
    });

    // The call ended, whoever ended it
    room.on(RoomEvent.Disconnected, (reason) => {
      audioElements.forEach((element) => element.remove());
      if (roomRef.current !== room) return;
      roomRef.current = null;
      resetCall();
      setStatus('ended');
      if (reason !== DisconnectReason.CLIENT_INITIATED) setError('The call was disconnected.');
    });

    try {
      // 1. Get a pass from our server
      const response = await fetch('/api/token');
      if (!response.ok) throw new Error('Could not get a token. Is server.ts running?');
      const { url, token }: TokenResponse = await response.json();
      if (roomRef.current !== room) return; // the user hung up while we waited

      // 2. Enter the room
      await room.connect(url, token);
      room.remoteParticipants.forEach(readAgentState); // in case the agent got there first

      // 3. Allow sound, then send our microphone
      await room.startAudio();
      const mic = await room.localParticipant.setMicrophoneEnabled(true);
      if (roomRef.current !== room) return;
      setMicTrack((mic?.audioTrack as LocalAudioTrack | undefined) ?? null);

      setStatus('connected');
    } catch (cause) {
      if (roomRef.current !== room) return; // the user hung up, so this isn't an error
      console.error(cause);
      // A caught value can be anything, so check that it's an Error first
      if (cause instanceof Error && cause.name === 'NotAllowedError') {
        setError('Microphone access was blocked. Allow it in your browser, then try again.');
      } else {
        setError(cause instanceof Error ? cause.message : 'Something went wrong.');
      }
      roomRef.current = null;
      resetCall();
      setStatus('idle');
      await room.disconnect();
    }
  }

  function leave() {
    const room = roomRef.current;
    if (!room) return;
    if (status === 'connecting') {
      // Nothing was said yet, so go straight back to the landing page
      roomRef.current = null;
      resetCall();
      setStatus('idle');
    }
    void room.disconnect();
  }

  async function toggleMute() {
    const room = roomRef.current;
    if (!room) return;
    await room.localParticipant.setMicrophoneEnabled(muted);
    setMuted(!muted);
  }

  // From the "call ended" screen back to the landing page
  function goHome() {
    setError(null);
    setStatus('idle');
  }

  return {
    status,
    agentState,
    error,
    transcript,
    userSpeaking,
    muted,
    seconds,
    agentTrack,
    micTrack,
    join,
    leave,
    toggleMute,
    goHome,
  };
}
