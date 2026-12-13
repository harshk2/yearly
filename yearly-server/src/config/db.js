import mongoose from 'mongoose';
import { config } from './env.js';

/**
 * Connect Mongoose to MongoDB using MONGODB_URI.
 * Resolves once connected; rejects with a clear message when the URI is
 * missing or the database is unreachable (server still starts so that
 * GET /api/health can report "disconnected").
 */
export async function connectDB() {
  if (!config.mongoUri) {
    throw new Error('MONGODB_URI is not set');
  }

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected');
  });
  mongoose.connection.on('error', (error) => {
    console.error(`MongoDB connection error: ${error.message}`);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  await mongoose.connect(config.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

export default connectDB;
