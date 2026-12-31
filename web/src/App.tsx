import { CallScreen } from './components/CallScreen.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { useVoiceAgent } from './useVoiceAgent.ts';

// Shows the landing page until there is a call, then the call screen
export default function App() {
  const call = useVoiceAgent();

  if (call.status === 'idle') {
    return <LandingPage onCall={call.join} error={call.error} />;
  }
  return <CallScreen call={call} />;
}
