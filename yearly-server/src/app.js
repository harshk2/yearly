import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import goalRoutes from './routes/goal.routes.js';
import taskRoutes from './routes/task.routes.js';
import habitRoutes from './routes/habit.routes.js';
import noteRoutes from './routes/note.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Configure CORS for the local Vite frontend (CLIENT_ORIGIN in .env).
app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true,
  }),
);

// Parse JSON request bodies.
app.use(express.json());

// API routes.
app.use('/api/health', healthRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/notes', noteRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
