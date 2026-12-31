import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// Stops the server at startup, with a clear message, if a setting is missing
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in api/.env.local`);
  return value;
}

export const env = {
  port: 3000,
  livekitUrl: required('LIVEKIT_URL'),
  livekitApiKey: required('LIVEKIT_API_KEY'),
  livekitApiSecret: required('LIVEKIT_API_SECRET'),
};
