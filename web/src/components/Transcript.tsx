import { useEffect, useRef } from 'react';
import type { TranscriptLine } from '../useVoiceAgent.ts';

type TranscriptProps = { lines: TranscriptLine[]; emptyText: string };

// The conversation, as speech bubbles
export function Transcript({ lines, emptyText }: TranscriptProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);

  // Keep the newest words in view, unless the reader has scrolled up
  useEffect(() => {
    const list = listRef.current;
    if (list && followRef.current) list.scrollTop = list.scrollHeight;
  }, [lines]);

  function handleScroll() {
    const list = listRef.current;
    if (list) followRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
  }

  return (
    <section className="transcript" aria-label="Conversation">
      <div
        className="transcript-list"
        ref={listRef}
        onScroll={handleScroll}
        role="log"
        tabIndex={0}
      >
        {lines.length === 0 && <p className="transcript-empty">{emptyText}</p>}
        {lines.map((line, i) => (
          <div key={line.id} className={`turn turn-${line.speaker}`}>
            {line.speaker !== lines[i - 1]?.speaker && (
              <span className="turn-name">{line.speaker === 'agent' ? 'Lucia' : 'You'}</span>
            )}
            <p className="bubble">{line.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
