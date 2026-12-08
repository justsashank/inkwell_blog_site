import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errors';

<<<<<<< HEAD
declare global { namespace Express { interface Request { userId?: string } } }
=======
declare module 'express-serve-static-core' { interface Request { userId?: string } }
>>>>>>> 5fff9de (Update existing project files)
export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) { next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.')); return; }
  try { const payload = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as jwt.JwtPayload; if (typeof payload.sub !== 'string') throw new Error('Invalid subject'); req.userId = payload.sub; next(); }
  catch { next(new AppError(401, 'INVALID_TOKEN', 'Your session has expired. Please sign in again.')); }
};
<<<<<<< HEAD
=======

export const optionalAuth: RequestHandler = (req, _res, next) => { const header = req.header('authorization'); if (!header?.startsWith('Bearer ')) { next(); return; } try { const payload = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as jwt.JwtPayload; if (typeof payload.sub === 'string') req.userId = payload.sub; } catch { /* Public endpoints remain public when an optional token is stale. */ } next(); };
>>>>>>> 5fff9de (Update existing project files)
