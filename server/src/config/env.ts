<<<<<<< HEAD
import 'dotenv/config';
=======
import dotenv from 'dotenv';
import { resolve } from 'node:path';
dotenv.config({ path: resolve(__dirname, '../../../.env') });
>>>>>>> 5fff9de (Update existing project files)
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
<<<<<<< HEAD
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
=======
  CLIENT_ORIGIN: z.string().min(1).default('http://localhost:5173'),
>>>>>>> 5fff9de (Update existing project files)
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().default(30),
  COOKIE_DOMAIN: z.string().optional(),
<<<<<<< HEAD
});
export const env = schema.parse(process.env);
=======
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
});

const result = schema.safeParse(process.env);
if (!result.success) {
  const missing = result.error.issues
    .map(issue => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(
    `Invalid server environment configuration (${missing}). Copy .env.example to .env and set the required values, especially MONGODB_URI and both JWT secrets.`,
  );
}
export const env = result.data;
>>>>>>> 5fff9de (Update existing project files)
