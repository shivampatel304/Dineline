import { type LocalAudioTrack, type RemoteAudioTrack, createAudioAnalyser } from 'livekit-client';
import { type ReactNode, useEffect, useRef } from 'react';

const TICKS = 60;
const BANDS = 15; // each quarter of the dial shows the same 15 sound bands, mirrored
const INNER = 64; // where every tick starts, measured from the centre
const SHORTEST = 1.5;
const LONGEST = 19;

type DialProps = {
  color: 'agent' | 'user' | 'quiet';
  // The voice to follow. Leave it out for a still dial, or use "demo" for the landing page.
  track?: LocalAudioTrack | RemoteAudioTrack | 'demo' | null;
  children: ReactNode;
};

// The white dial with ticks around it. The ticks grow with the sound.
export function Dial({ color, track = null, children }: DialProps) {
  const ticksRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const ticks = ticksRef.current?.children;
    if (!ticks) return;

    // Changes the lines directly. Going through React 60 times a second would be slow.
    const draw = (levelAt: (tick: number) => number) => {
      for (let i = 0; i < TICKS; i++) {
        const length = SHORTEST + levelAt(i) * (LONGEST - SHORTEST);
        ticks[i]?.setAttribute('y2', String(-(INNER + length)));
      }
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!track || reduceMotion) {
      draw((i) => (track === 'demo' ? demoLevel(i, 0) : 0));
      return;
    }

    let frame = 0;

    if (track === 'demo') {
      const loop = (time: number) => {
        draw((i) => demoLevel(i, time / 1000));
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(frame);
    }

    const { analyser, cleanup } = createAudioAnalyser(track, {
      fftSize: 512,
      smoothingTimeConstant: 0.75,
      minDecibels: -80,
      maxDecibels: -25,
    });
    const sound = new Uint8Array(analyser.frequencyBinCount);
    const loop = () => {
      analyser.getByteFrequencyData(sound);
      draw((i) => {
        const place = i % (BANDS * 2);
        const band = place < BANDS ? place : BANDS * 2 - 1 - place;
        return (sound[1 + band * 3] ?? 0) / 255; // 3 steps apart covers the range of a voice
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      void cleanup();
    };
  }, [track]);

  return (
    <div className={`dial dial-${color}`}>
      <svg viewBox="-86 -86 172 172" aria-hidden="true">
        <g ref={ticksRef}>
          {Array.from({ length: TICKS }, (_, i) => (
            <line
              key={i}
              x1="0"
              x2="0"
              y1={-INNER}
              y2={-(INNER + SHORTEST)}
              transform={`rotate(${(i * 360) / TICKS})`}
            />
          ))}
        </g>
      </svg>
      <div className="dial-face">{children}</div>
    </div>
  );
}

// A made-up voice for the landing page, where no one is talking
function demoLevel(tick: number, seconds: number): number {
  const wave = Math.sin(tick * 1.7 + seconds * 2.1) * Math.sin(tick * 0.6 - seconds * 1.3);
  return 0.12 + 0.75 * Math.abs(wave);
}
