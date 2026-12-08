import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
<<<<<<< HEAD
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  logger.info('MongoDB connected');
=======
  const attemptLimit = env.NODE_ENV === 'test' ? 1 : 5;
  let lastError: unknown;
  for (let attempt = 1; attempt <= attemptLimit; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5_000 });
      logger.info('MongoDB connected');
      return;
    } catch (error) {
      lastError = error;
      if (attempt < attemptLimit) {
        logger.warn({ attempt, attemptLimit }, 'MongoDB not ready; retrying connection');
        await new Promise(resolve => setTimeout(resolve, 2_000));
      }
    }
  }
  throw new Error(
    `Unable to connect to MongoDB at ${env.MONGODB_URI}. Start Docker with "docker compose up -d mongo", or start local MongoDB with replica set "rs0", then retry. ${lastError instanceof Error ? lastError.message : String(lastError)}`,
  );
>>>>>>> 5fff9de (Update existing project files)
}
