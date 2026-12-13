import dns from 'node:dns';
import app from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const server = app.listen(config.port, () => {
  console.log(`Yearly server listening on http://localhost:${config.port}`);
});

// Connect to MongoDB without blocking the health endpoint: if the URI is
// missing or the database is unreachable, the server still starts and
// GET /api/health reports "disconnected" instead of crashing.
connectDB().catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`);
  console.error(
    'Check MONGODB_URI in yearly-server/.env — see .env.example.',
  );
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down…`);
  server.close(() => {
    process.exit(0);
  });
  // Force-exit if connections hang.
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
