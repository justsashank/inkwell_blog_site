import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { loginSchema, registerSchema } from '@inkwell/shared';
import { User } from '../models/User';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';
import { requireAuth } from '../middleware/auth';
import { env } from '../config/env';

export const authRouter = Router();
const cookieName = 'inkwell_refresh';
const cookieOptions = () => ({ httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/api/v1/auth', maxAge: env.REFRESH_TOKEN_DAYS * 86_400_000, ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}) });
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const accessToken = (id: string) => jwt.sign({}, env.JWT_ACCESS_SECRET, { subject: id, expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'] });
const refreshToken = () => randomBytes(48).toString('base64url');
<<<<<<< HEAD
const publicUser = (user: { id: string; username: string; email: string; displayName: string; avatarUrl?: string; bio?: string }) => ({ id: user.id, username: user.username, email: user.email, displayName: user.displayName, avatarUrl: user.avatarUrl ?? '', bio: user.bio ?? '' });
=======
const publicUser = (user: { id?: string; _id?: { toString(): string }; username: string; email: string; displayName: string; avatarUrl?: string; bio?: string; theme?: string }) => ({ id: user.id ?? user._id?.toString() ?? '', username: user.username, email: user.email, displayName: user.displayName, avatarUrl: user.avatarUrl ?? '', bio: user.bio ?? '', theme: user.theme ?? 'system' });
>>>>>>> 5fff9de (Update existing project files)

authRouter.post('/register', asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const email = input.email.toLowerCase(); const username = input.username.toLowerCase();
  if (await User.exists({ $or: [{ email }, { username }] })) throw new AppError(409, 'ACCOUNT_EXISTS', 'That email or username is already in use.');
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({ email, username, displayName: input.displayName, passwordHash });
  const refresh = refreshToken(); user.refreshTokenHash = hash(refresh); await user.save();
  res.cookie(cookieName, refresh, cookieOptions()).status(201).json({ data: { user: publicUser(user), accessToken: accessToken(user.id) }, error: null, meta: {} });
}));

authRouter.post('/login', asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash +refreshTokenHash');
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  const refresh = refreshToken(); user.refreshTokenHash = hash(refresh); await user.save();
  res.cookie(cookieName, refresh, cookieOptions()).json({ data: { user: publicUser(user), accessToken: accessToken(user.id) }, error: null, meta: {} });
}));

authRouter.post('/refresh', asyncHandler(async (req, res) => {
  const token = req.cookies[cookieName] as string | undefined;
  if (!token) throw new AppError(401, 'NO_REFRESH_TOKEN', 'Please sign in again.');
  const user = await User.findOne({ refreshTokenHash: hash(token) }).select('+refreshTokenHash');
  if (!user) { res.clearCookie(cookieName, cookieOptions()); throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Your session has expired.'); }
  const nextRefresh = refreshToken(); user.refreshTokenHash = hash(nextRefresh); await user.save();
  res.cookie(cookieName, nextRefresh, cookieOptions()).json({ data: { accessToken: accessToken(user.id) }, error: null, meta: {} });
}));

authRouter.post('/logout', asyncHandler(async (req, res) => {
  const token = req.cookies[cookieName] as string | undefined;
  if (token) await User.updateOne({ refreshTokenHash: hash(token) }, { $unset: { refreshTokenHash: 1 } });
  res.clearCookie(cookieName, cookieOptions()).json({ data: { success: true }, error: null, meta: {} });
}));

authRouter.post('/forgot-password', asyncHandler(async (req, res) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  if (!email) throw new AppError(400, 'INVALID_EMAIL', 'Enter a valid email address.');
  const user = await User.findOne({ email });
  if (user) {
    const token = randomBytes(32).toString('hex'); user.resetTokenHash = hash(token); user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60_000); await user.save();
    // Development email adapter: never expose reset tokens in API responses.
    console.info(`[Inkwell reset email] ${user.email}: ${env.CLIENT_ORIGIN}/reset-password?token=${token}`);
  }
  res.json({ data: { message: 'If an account exists for that email, a reset link has been sent.' }, error: null, meta: {} });
}));

authRouter.post('/reset-password', asyncHandler(async (req, res) => {
  const token = String(req.body.token ?? ''); const password = String(req.body.password ?? '');
  if (token.length < 32 || password.length < 10 || password.length > 128) throw new AppError(400, 'INVALID_RESET', 'The reset link or new password is invalid.');
  const user = await User.findOne({ resetTokenHash: hash(token), resetTokenExpiresAt: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpiresAt');
  if (!user) throw new AppError(400, 'EXPIRED_RESET', 'This reset link has expired. Request a new one.');
  user.passwordHash = await bcrypt.hash(password, 12); user.refreshTokenHash = undefined; user.resetTokenHash = undefined; user.resetTokenExpiresAt = undefined; await user.save();
  res.json({ data: { success: true }, error: null, meta: {} });
}));


authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(401, 'USER_NOT_FOUND', 'Please sign in again.');
  res.json({ data: { user: publicUser(user) }, error: null, meta: {} });
}));
