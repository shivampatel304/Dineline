# DineLine

A voice AI for restaurants. Click Start a call on the website and talk to it.

## Folders

| Folder | What it does | Start reading at |
|---|---|---|
| `web/src/` | The website: landing page and call screen (React) | `web/src/useVoiceAgent.ts` |
| `web/server.ts` | A small server that hands out room tokens (Express) | `web/server.ts` |
| `agent/` | The voice AI: listens, thinks and speaks (LiveKit) | `agent/src/main.ts` |

## How a call works

1. The page asks `web/server.ts` for a token.
2. The page uses the token to enter a new room on `livekit-server`.
3. `livekit-server` sends `agent` into the same room.
4. They talk. `agent` uses Deepgram (speech to text), OpenAI (the reply) and AssemblyAI (text to speech).

## Set up (once)

You need Node 24, pnpm and `livekit-server`.

1. In `agent/`, copy `.env.example` to `.env`. In `web/`, copy it to `.env.local`. Fill in the values.
2. Run `pnpm run setup` in this folder.
3. In `agent/`, run `pnpm db:push` to create the tables, then `pnpm db:seed` to add the starter menu.

## Run

```
pnpm dev
```

Then open http://localhost:5173. Press `Ctrl+C` to stop everything.

| Program | Address |
|---|---|
| Website | http://localhost:5173 |
| Token server | http://localhost:3000 |
| livekit-server | ws://localhost:7880 |

To run one part alone, use `pnpm dev` inside its folder.

## Run the finished website

In `web/`, run `pnpm build` and then `pnpm start`. One program now serves the page and the tokens at http://localhost:3000.

## Where to make changes

| To change | Edit |
|---|---|
| What the agent says and how it behaves | `agent/src/instructions.ts` |
| What the agent can do | Add a file in `agent/src/tools/`, then list the tool in `agent/src/agent.ts` |
| The STT, LLM or TTS provider | `agent/src/main.ts` |
| The dishes on the menu | The `MenuItem` table in Postgres |
| The shape of the tables | `agent/prisma/schema.prisma`, then run `pnpm db:push` |
| How the agent reads the menu | `agent/src/services/menu.ts` |
| How tokens are made | `web/server.ts` |
| How the page looks | `web/src/components/` and `web/src/styles.css` |
