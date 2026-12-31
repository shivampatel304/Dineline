import { ServerOptions, cli, defineAgent, voice } from '@livekit/agents';
import * as assemblyai from '@livekit/agents-plugin-assemblyai';
import * as deepgram from '@livekit/agents-plugin-deepgram';
import * as openai from '@livekit/agents-plugin-openai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { createAgent } from './agent.ts';
import { prisma } from './db.ts';

dotenv.config({ path: '.env' });

export default defineAgent({
  // runs once for every room the agent joins
  entry: async (ctx) => {
    // Close this call's database connections when the call ends
    ctx.addShutdownCallback(() => prisma.$disconnect());

    const session = new voice.AgentSession({
      // ears: speech to text
      stt: new deepgram.STT({
        model: 'nova-3',
        language: 'en',
      }),

      // brain: text to reply
      llm: new openai.LLM({
        model: 'gpt-4.1',
      }),

      // voice: reply to speech
      tts: new assemblyai.TTS({
        model: 'assemblyai-tts-1-1',
        voice: 'aai-aaliyah',
      }),

      // Use local voice acitivity detection to decide when to reply and when to stop talking
      turnHandling: {
        turnDetection: 'vad',
        interruption: { mode: 'vad' },
      },
    });

    // Start the session, which initializes the voice pipeline and warms up the models
    await session.start({
      agent: createAgent(),
      room: ctx.room,
    });

    // Join the room and connect to the user
    await ctx.connect();

    // Speak first: greet the user before they say anything
    session.generateReply({
      instructions: 'Enthusiastically greet the user and offer to help.',
    });
  },
});

// Run the agent server
cli.runApp(
  new ServerOptions({
    agent: fileURLToPath(import.meta.url),
  }),
);
