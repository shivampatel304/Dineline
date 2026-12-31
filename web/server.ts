// Runs on the server, never in the browser, so it can safely use the LiveKit secret.
import dotenv from 'dotenv';
import express from 'express';
import { AccessToken } from 'livekit-server-sdk';
import { randomUUID } from 'node:crypto';

dotenv.config({ path: '.env.local' });

// Stops the server at startup, with a clear message, if a setting is missing
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in web/.env.local`);
  return value;
}

const livekitUrl = required('LIVEKIT_URL');
const livekitApiKey = required('LIVEKIT_API_KEY');
const livekitApiSecret = required('LIVEKIT_API_SECRET');
const port = 3000;

const app = express();

// GET /api/token gives the browser a short-lived pass to one new room
app.get('/api/token', async (_req, res) => {
  // A new room each time, so the agent is sent in automatically
  const room = `room-${randomUUID()}`;
  const identity = `user-${randomUUID()}`;

  // Signed with the secret, which never leaves this server
  const token = new AccessToken(livekitApiKey, livekitApiSecret, { identity, ttl: '10m' });
  token.addGrant({ roomJoin: true, room });

  res.set('Cache-Control', 'no-store');
  res.json({ url: livekitUrl, token: await token.toJwt() });
});

// Serves the finished page after "pnpm build". During development, Vite serves it instead.
app.use(express.static('dist'));

// 127.0.0.1 means only this computer can reach it
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`Token server running at http://localhost:${port}`);
});
