import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * GET /api/health — confirms the server is up and reports the live
 * MongoDB connection state (connected / connecting / disconnected…).
 */
router.get('/', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    database: DB_STATES[readyState] ?? 'unknown',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
