import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
<<<<<<< HEAD
=======
import mongoose from 'mongoose';
>>>>>>> 5fff9de (Update existing project files)
import { logger } from '../utils/logger';

export class AppError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export const notFound: RequestHandler = (_req, res) => { res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'The requested resource was not found.' }, meta: {} }); };
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ZodError) { res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: error.issues[0]?.message ?? 'Invalid request.' }, meta: { issues: error.issues } }); return; }
<<<<<<< HEAD
=======
  if (error instanceof mongoose.Error.CastError) { res.status(400).json({ data: null, error: { code: 'INVALID_IDENTIFIER', message: 'The supplied identifier is invalid.' }, meta: {} }); return; }
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) { res.status(409).json({ data: null, error: { code: 'DUPLICATE_RESOURCE', message: 'A resource with those details already exists.' }, meta: {} }); return; }
>>>>>>> 5fff9de (Update existing project files)
  if (error instanceof AppError) { res.status(error.status).json({ data: null, error: { code: error.code, message: error.message }, meta: {} }); return; }
  logger.error({ err: error }, 'Unhandled request error');
  res.status(500).json({ data: null, error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' }, meta: {} });
};
