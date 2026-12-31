import { Router } from 'express';
import { AccessToken } from 'livekit-server-sdk';
import { randomUUID } from 'node:crypto';
import { env } from '../env.ts';

export const tokenRouter = Router();

// GET /api/token gives the browser a short-lived pass to one new room
tokenRouter.get('/', async (_req, res) => {
  // A new room each time, so the agent is sent in automatically
  const room = `room-${randomUUID()}`;
  const identity = `user-${randomUUID()}`;

  // Signed with the secret, which never leaves this server
  const token = new AccessToken(env.livekitApiKey, env.livekitApiSecret, {
    identity,
    ttl: '10m',
  });
  token.addGrant({ roomJoin: true, room });

  res.set('Cache-Control', 'no-store');
  res.json({ url: env.livekitUrl, token: await token.toJwt() });
});
