import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Load yearly-server/.env regardless of the directory the server was started from.
const serverRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: join(serverRoot, '.env') });

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};
