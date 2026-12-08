import { Router } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env';
import { requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';

export const mediaRouter = Router();
mediaRouter.post('/sign', requireAuth, asyncHandler(async (req, res) => {
  const input = z.object({ mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']), size: z.number().int().positive().max(5 * 1024 * 1024) }).parse(req.body);
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) throw new AppError(503, 'MEDIA_NOT_CONFIGURED', 'Image uploads are not configured yet. Add Cloudinary credentials to the server environment.');
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'inkwell';
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`).digest('hex');
  res.json({ data: { cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, timestamp, folder, signature, maxBytes: 5 * 1024 * 1024, mimeType: input.mimeType }, error: null, meta: {} });
}));
