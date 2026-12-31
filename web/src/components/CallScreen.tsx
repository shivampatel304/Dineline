import type { VoiceAgent } from '../useVoiceAgent.ts';
import { Dial } from './Dial.tsx';
import { Transcript } from './Transcript.tsx';

export function CallScreen({ call }: { call: VoiceAgent }) {
  const live = call.status === 'connected';
  const ended = call.status === 'ended';
  const view = describeCall(call);

  return (
    <div className="page call">
      <header className="top">
        <span className="wordmark">Dineline</span>
        <span className="call-status">
          <span className={live ? 'dot dot-live' : 'dot'} aria-hidden="true" />
          {live && `On a call ${formatTime(call.seconds)}`}
          {ended && `Call ended ${formatTime(call.seconds)}`}
          {call.status === 'connecting' && 'Connecting'}
        </span>
      </header>

      <main className="call-body">
        <div className="call-side">
          <Dial color={view.color} track={view.track}>
            <strong>{view.name}</strong>
            <span role="status">{view.activity}</span>
          </Dial>

          {call.error && (
            <p className="error" role="alert">
              {call.error}
            </p>
          )}

          <div className="call-buttons">
            {ended ? (
              <>
                <button className="button button-main" onClick={call.join}>
                  Call again
                </button>
                <button className="button button-soft" onClick={call.goHome}>
                  Back to home
                </button>
              </>
            ) : (
              <>
                <button className="button button-soft" onClick={call.toggleMute} disabled={!live}>
                  {call.muted ? 'Unmute' : 'Mute'}
                </button>
                <button className="button button-dark" onClick={call.leave}>
                  End call
                </button>
              </>
            )}
          </div>
        </div>

        <Transcript
          lines={call.transcript}
          emptyText={ended ? 'Nothing was said on this call.' : 'The conversation will appear here.'}
        />
      </main>
    </div>
  );
}

// Decides what the dial says, which colour it is, and whose voice it follows
function describeCall(call: VoiceAgent) {
  const quiet = { color: 'quiet', track: null } as const;

  if (call.status === 'ended') return { ...quiet, name: 'Three Amigos', activity: 'call ended' };
  if (call.status === 'connecting') return { ...quiet, name: 'Three Amigos', activity: 'connecting' };
  if (call.agentState === 'speaking') {
    return { color: 'agent', track: call.agentTrack, name: 'Lucia', activity: 'speaking' } as const;
  }
  if (call.muted) return { ...quiet, name: 'You', activity: 'muted' };
  if (call.userSpeaking) {
    return { color: 'user', track: call.micTrack, name: 'You', activity: 'speaking' } as const;
  }
  if (call.agentState === 'thinking') return { ...quiet, name: 'Lucia', activity: 'thinking' };
  if (call.agentState === 'listening') return { ...quiet, name: 'Lucia', activity: 'listening' };
  return { ...quiet, name: 'Lucia', activity: 'joining the call' };
}

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
