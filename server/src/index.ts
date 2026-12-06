import { app } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { logger } from './utils/logger';

async function start(): Promise<void> {
  await connectDatabase();
  const server = app.listen(env.PORT, () => logger.info(`Inkwell API listening on :${env.PORT}`));
  const shutdown = (signal: string) => { logger.info({ signal }, 'Shutting down'); server.close(() => { process.exit(0); }); };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
start().catch((error: unknown) => { logger.fatal({ err: error }, 'Server failed to start'); process.exit(1); });
