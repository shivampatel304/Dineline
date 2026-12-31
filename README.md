# DineLine

A voice AI for restaurants. Click Join on the website and talk to it.

## Folders

| Folder | What it does | Start reading at |
|---|---|---|
| `web/` | The website: the Join button and the call screen (React) | `web/src/useVoiceAgent.ts` |
| `api/` | The backend: hands out room tokens (Express) | `api/src/server.ts` |
| `agent/` | The voice AI: listens, thinks and speaks (LiveKit) | `agent/src/main.ts` |

## How a call works

1. `web` asks `api` for a token.
2. `web` uses the token to enter a new room on `livekit-server`.
3. `livekit-server` sends `agent` into the same room.
4. They talk. `agent` uses Deepgram (speech to text), OpenAI (the reply) and AssemblyAI (text to speech).

## Set up (once)

You need Node 24, pnpm and `livekit-server`.

1. In `agent/` and `api/`, copy `.env.example` to `.env.local` and fill in the values.
2. Run `pnpm run setup` in this folder.

## Run

```
pnpm dev
```

Then open http://localhost:5173. Press `Ctrl+C` to stop everything.

| Program | Address |
|---|---|
| Website | http://localhost:5173 |
| API | http://localhost:3000 |
| livekit-server | ws://localhost:7880 |

To run one part alone, use `pnpm dev` inside its folder.

## Where to make changes

| To change | Edit |
|---|---|
| What the agent says and how it behaves | `agent/src/agent.ts` |
| The STT, LLM or TTS provider | `agent/src/main.ts` |
| A backend route | Add a file in `api/src/routes/`, then one line in `api/src/server.ts` |
| How the page looks | `web/src/App.tsx` and `web/src/styles.css` |
