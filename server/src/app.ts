import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './utils/logger';
import { authRouter } from './routes/auth';
import { postsRouter } from './routes/posts';
<<<<<<< HEAD
=======
import { socialRouter } from './routes/social';
import { mediaRouter } from './routes/media';
>>>>>>> 5fff9de (Update existing project files)
import { errorHandler, notFound } from './middleware/errors';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
<<<<<<< HEAD
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true, methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'] }));
=======
const allowedOrigins = env.CLIENT_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean);
app.use(cors({ origin: (origin, callback) => { if (!origin || allowedOrigins.includes(origin)) callback(null, true); else callback(new Error('Origin is not allowed by CORS')); }, credentials: true, methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'] }));
>>>>>>> 5fff9de (Update existing project files)
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());
app.use(cookieParser());
app.use(pinoHttp({ logger }));
app.get('/health', (_req, res) => res.json({ data: { status: 'ok' }, error: null, meta: {} }));
<<<<<<< HEAD
app.use('/api/v1/posts', postsRouter);
=======
app.use('/api/v1', rateLimit({ windowMs: 15 * 60_000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/v1/posts', postsRouter);
app.use('/api/v1', socialRouter);
app.use('/api/v1/media', mediaRouter);
>>>>>>> 5fff9de (Update existing project files)
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }), authRouter);
app.use(notFound);
app.use(errorHandler);
