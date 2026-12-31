import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { PrismaClient } from './generated/prisma/client.ts';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) throw new Error('Set DATABASE_URL in agent/.env');

// Import this wherever you need the database
export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
