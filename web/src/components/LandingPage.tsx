import { Dial } from './Dial.tsx';

type LandingPageProps = { onCall: () => void; error: string | null };

// Keep these true: they should match agent/prisma/seed.ts and agent/src/instructions.ts
const EXAMPLES = [
  {
    question: 'How much are the chicken tacos?',
    answer: "They're seventeen dollars, with grilled chicken and salsa verde.",
  },
  {
    question: 'Can I get churros?',
    answer: 'Churros are sold out today. Would you like an horchata instead?',
  },
  {
    question: 'What time do you close on Sunday?',
    answer: "We're open until nine on Sunday evening.",
  },
];

// Move a line from NEXT to TODAY when the agent can really do it
const TODAY = [
  'Answers menu and price questions',
  'Suggests something else when a dish is sold out',
  'Gives opening hours, address and parking',
];
const NEXT = ['Takes pickup orders', 'Books tables', 'Answers real phone calls'];

export function LandingPage({ onCall, error }: LandingPageProps) {
  return (
    <div className="page landing">
      <header className="top">
        <span className="wordmark">Dineline</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-text">
            <h1>What if AI answered the restaurant’s phone?</h1>
            <p className="lead">
              Dineline is a voice agent for restaurants. Call our sample restaurant and ask about the
              menu, prices or opening hours.
            </p>
            <button className="button button-main button-big" onClick={onCall}>
              Start a call
            </button>
            {error ? (
              <p className="error" role="alert">
                {error}
              </p>
            ) : (
              <p className="note">It runs in your browser and uses your microphone.</p>
            )}
          </div>
          <Dial color="agent" track="demo">
            <strong>Three Amigos</strong>
            <span>sample restaurant</span>
          </Dial>
        </section>

        <section className="section examples">
          <h2>Things to ask</h2>
          <div className="example-list">
            {EXAMPLES.map((example) => (
              <div className="example" key={example.question}>
                <div className="turn turn-user">
                  <p className="bubble">{example.question}</p>
                </div>
                <div className="turn turn-agent">
                  <p className="bubble">{example.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section abilities">
          <div>
            <h2>What it does today</h2>
            <ul>
              {TODAY.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="abilities-next">
            <h2>What’s coming next</h2>
            <ul>
              {NEXT.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">Three Amigos is a made-up restaurant for this demo.</footer>
    </div>
  );
}
