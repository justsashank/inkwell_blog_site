import { Router } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Post } from '../models/Post';
import { User } from '../models/User';
import { Bookmark, Comment, Follow, Like, Notification } from '../models/Social';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';

export const socialRouter = Router();
const routeParam = (value: string | string[]) => Array.isArray(value) ? value[0] : value;
const objectId = (value: string) => mongoose.isValidObjectId(value);
const pageSize = 12;
const authorFields = 'username displayName avatarUrl bio links followersCount followingCount';
const notify = async (recipient: mongoose.Types.ObjectId | string, actor: string, type: 'like'|'comment'|'follow', post?: mongoose.Types.ObjectId | string, comment?: mongoose.Types.ObjectId | string) => {
  if (String(recipient) === actor) return;
  await Notification.create({ recipient, actor, type, ...(post ? { post } : {}), ...(comment ? { comment } : {}) });
};

socialRouter.get('/feed', optionalAuth, asyncHandler(async (req, res) => {
  const tab = req.query.tab === 'following' ? 'following' : 'discover';
  const cursorValue = typeof req.query.cursor === 'string' ? Buffer.from(req.query.cursor, 'base64url').toString('utf8') : '';
  const [cursorDateValue, cursorId] = cursorValue.split('|');
  const cursorDate = cursorDateValue ? new Date(cursorDateValue) : null;
  const filter: Record<string, unknown> = { status: 'published' };
  if (cursorDate && !Number.isNaN(cursorDate.valueOf())) filter.$or = [{ publishedAt: { $lt: cursorDate } }, ...(cursorId && objectId(cursorId) ? [{ publishedAt: cursorDate, _id: { $lt: new mongoose.Types.ObjectId(cursorId) } }] : [])];
  if (tab === 'following') {
    if (!req.userId) throw new AppError(401, 'UNAUTHORIZED', 'Sign in to see stories from people you follow.');
    const follows = await Follow.find({ follower: req.userId }).select('following').lean();
    filter.author = { $in: follows.map(item => item.following) };
  }
  const posts = await Post.find(filter).sort({ publishedAt: -1, _id: -1 }).limit(pageSize + 1).populate('author', authorFields).lean();
  const hasMore = posts.length > pageSize; const items = posts.slice(0, pageSize);
  res.json({ data: { posts: items }, error: null, meta: { nextCursor: hasMore ? Buffer.from(`${items[items.length - 1]?.publishedAt?.toISOString() ?? ''}|${String(items[items.length - 1]?._id ?? '')}`).toString('base64url') : null } });
}));

socialRouter.get('/search', asyncHandler(async (req, res) => {
  const q = String(req.query.q ?? '').trim().slice(0, 100);
  if (!q) return res.json({ data: { posts: [], users: [], tags: [] }, error: null, meta: {} });
  const [posts, users] = await Promise.all([
    Post.find({ status: 'published', $text: { $search: q } }, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' }, publishedAt: -1 }).limit(12).populate('author', authorFields).lean(),
    User.find({ $or: [{ username: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { displayName: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }] }).select(authorFields).limit(6).lean(),
  ]);
  const tagValues: string[] = [];
  for (const post of posts) if (Array.isArray(post.tags)) for (const tag of post.tags) if (typeof tag === 'string') tagValues.push(tag);
  const tags = [...new Set(tagValues)].filter((tag: string) => tag.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  res.json({ data: { posts, users, tags }, error: null, meta: {} });
}));

socialRouter.get('/users/:username', optionalAuth, asyncHandler(async (req, res) => {
  const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
  const user = await User.findOne({ username: username.toLowerCase() }).select(authorFields).lean();
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'This writer could not be found.');
  const [posts, postCount, isFollowing] = await Promise.all([
    Post.find({ author: user._id, status: 'published' }).sort({ publishedAt: -1 }).limit(20).populate('author', authorFields).lean(),
    Post.countDocuments({ author: user._id, status: 'published' }),
    req.userId ? Follow.exists({ follower: req.userId, following: user._id }) : false,
  ]);
  res.json({ data: { user, posts, postCount, isFollowing: Boolean(isFollowing) }, error: null, meta: {} });
}));

socialRouter.post('/users/:id/follow', requireAuth, asyncHandler(async (req, res) => {
  const id = routeParam(req.params.id);
  if (!objectId(id) || id === req.userId) throw new AppError(400, 'INVALID_FOLLOW', 'You cannot follow this account.');
  const target = await User.findById(id);
  if (!target) throw new AppError(404, 'USER_NOT_FOUND', 'This writer could not be found.');
  const session = await mongoose.startSession(); let following = false;
  try { await session.withTransaction(async () => {
    const existing = await Follow.findOne({ follower: req.userId, following: target._id }).session(session);
    if (existing) { await existing.deleteOne({ session }); await User.updateOne({ _id: req.userId }, { $inc: { followingCount: -1 } }, { session }); await User.updateOne({ _id: target._id }, { $inc: { followersCount: -1 } }, { session }); following = false; }
    else { await Follow.create([{ follower: req.userId!, following: target._id }], { session }); await User.updateOne({ _id: req.userId }, { $inc: { followingCount: 1 } }, { session }); await User.updateOne({ _id: target._id }, { $inc: { followersCount: 1 } }, { session }); following = true; }
  }); } finally { await session.endSession(); }
  if (following) await notify(target._id, req.userId!, 'follow');
  res.json({ data: { following }, error: null, meta: {} });
}));


socialRouter.get('/posts/:id/social-state', requireAuth, asyncHandler(async (req, res) => {
  const id = routeParam(req.params.id);
  if (!objectId(id)) throw new AppError(400, 'INVALID_POST', 'Invalid story.');
  const [liked, bookmarked] = await Promise.all([Like.exists({ user: req.userId, post: id }), Bookmark.exists({ user: req.userId, post: id })]);
  res.json({ data: { liked: Boolean(liked), bookmarked: Boolean(bookmarked) }, error: null, meta: {} });
}));

socialRouter.post('/posts/:id/like', requireAuth, asyncHandler(async (req, res) => {
  const id = routeParam(req.params.id);
  if (!objectId(id)) throw new AppError(400, 'INVALID_POST', 'Invalid story.');
  const post = await Post.findOne({ _id: id, status: 'published' }); if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'Story not found.');
  const session = await mongoose.startSession(); let liked = false;
  try { await session.withTransaction(async () => {
    const existing = await Like.findOne({ user: req.userId, post: post._id }).session(session);
    if (existing) { await existing.deleteOne({ session }); await Post.updateOne({ _id: post._id, likesCount: { $gt: 0 } }, { $inc: { likesCount: -1 } }, { session }); liked = false; }
    else { await Like.create([{ user: req.userId!, post: post._id }], { session }); await Post.updateOne({ _id: post._id }, { $inc: { likesCount: 1 } }, { session }); liked = true; }
  }); } finally { await session.endSession(); }
  if (liked) await notify(post.author, req.userId!, 'like', post._id);
  res.json({ data: { liked }, error: null, meta: {} });
}));

socialRouter.post('/posts/:id/bookmark', requireAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: routeParam(req.params.id), status: 'published' }); if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'Story not found.');
  const existing = await Bookmark.findOne({ user: req.userId, post: post._id });
  if (existing) { await existing.deleteOne(); return res.json({ data: { bookmarked: false }, error: null, meta: {} }); }
  await Bookmark.create({ user: req.userId, post: post._id });
  res.json({ data: { bookmarked: true }, error: null, meta: {} });
}));

socialRouter.get('/posts/:id/comments', asyncHandler(async (req, res) => {
  const comments = await Comment.find({ post: routeParam(req.params.id) }).sort({ createdAt: 1 }).populate('author', 'username displayName avatarUrl').lean();
  res.json({ data: { comments }, error: null, meta: {} });
}));
socialRouter.post('/posts/:id/comments', requireAuth, asyncHandler(async (req, res) => {
  const body = z.object({ body: z.string().trim().min(1).max(2000), parent: z.string().optional() }).parse(req.body);
  const post = await Post.findOne({ _id: routeParam(req.params.id), status: 'published' }); if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'Story not found.');
  if (body.parent) { const parent = await Comment.findOne({ _id: body.parent, post: post._id, parent: null }); if (!parent) throw new AppError(400, 'INVALID_REPLY', 'Replies can only be made to a top-level comment.'); }
  const comment = await Comment.create({ post: post._id, author: req.userId!, parent: body.parent ?? null, body: body.body });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  await notify(post.author, req.userId!, 'comment', post._id, comment._id);
  res.status(201).json({ data: { comment }, error: null, meta: {} });
}));
socialRouter.patch('/comments/:id', requireAuth, asyncHandler(async (req, res) => {
  const body = z.object({ body: z.string().trim().min(1).max(2000) }).parse(req.body);
  const comment = await Comment.findOneAndUpdate({ _id: routeParam(req.params.id), author: req.userId }, { $set: { body: body.body, isEdited: true } }, { new: true });
  if (!comment) throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found.');
  res.json({ data: { comment }, error: null, meta: {} });
}));
socialRouter.delete('/comments/:id', requireAuth, asyncHandler(async (req, res) => {
  const comment = await Comment.findOne({ _id: routeParam(req.params.id), author: req.userId }); if (!comment) throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found.');
  const removed = await Comment.deleteMany({ $or: [{ _id: comment._id }, { parent: comment._id }] });
  await Post.updateOne({ _id: comment.post, commentsCount: { $gte: removed.deletedCount } }, { $inc: { commentsCount: -removed.deletedCount } });
  res.json({ data: { success: true }, error: null, meta: {} });
}));

socialRouter.get('/users/:username/bookmarks', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: routeParam(req.params.username).toLowerCase() }).select('_id'); if (!user || user.id !== req.userId) throw new AppError(404, 'NOT_FOUND', 'Reading list not found.');
  const saved = await Bookmark.find({ user: user._id }).sort({ createdAt: -1 }).populate({ path: 'post', match: { status: 'published' }, populate: { path: 'author', select: authorFields } }).lean();
  res.json({ data: { posts: saved.map(item => item.post).filter(Boolean) }, error: null, meta: {} });
}));
socialRouter.get('/users/:username/likes', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: routeParam(req.params.username).toLowerCase() }).select('_id'); if (!user || user.id !== req.userId) throw new AppError(404, 'NOT_FOUND', 'Liked stories not found.');
  const liked = await Like.find({ user: user._id }).sort({ createdAt: -1 }).populate({ path: 'post', match: { status: 'published' }, populate: { path: 'author', select: authorFields } }).lean();
  res.json({ data: { posts: liked.map(item => item.post).filter(Boolean) }, error: null, meta: {} });
}));

socialRouter.get('/notifications', requireAuth, asyncHandler(async (req, res) => {
  const [notifications, unread] = await Promise.all([Notification.find({ recipient: req.userId }).sort({ createdAt: -1 }).limit(30).populate('actor', 'username displayName avatarUrl').populate('post', 'title slug').lean(), Notification.countDocuments({ recipient: req.userId, read: false })]);
  res.json({ data: { notifications, unread }, error: null, meta: {} });
}));
socialRouter.patch('/notifications/read-all', requireAuth, asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.userId, read: false }, { $set: { read: true } });
  res.json({ data: { success: true }, error: null, meta: {} });
}));
socialRouter.patch('/notifications/:id/read', requireAuth, asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: routeParam(req.params.id), recipient: req.userId }, { $set: { read: true } });
  res.json({ data: { success: true }, error: null, meta: {} });
}));

socialRouter.patch('/settings/profile', requireAuth, asyncHandler(async (req, res) => {
  const input = z.object({ displayName: z.string().trim().min(1).max(60).optional(), bio: z.string().trim().max(280).optional(), avatarUrl: z.string().url().max(2048).optional().or(z.literal('')), links: z.array(z.string().url()).max(5).optional() }).parse(req.body);
  const user = await User.findByIdAndUpdate(req.userId, { $set: input }, { new: true }).select('-passwordHash -refreshTokenHash');
  res.json({ data: { user }, error: null, meta: {} });
}));

socialRouter.patch('/settings/theme', requireAuth, asyncHandler(async (req, res) => {
  const input = z.object({ theme: z.enum(['light', 'dark', 'system']) }).parse(req.body);
  await User.updateOne({ _id: req.userId }, { $set: { theme: input.theme } });
  res.json({ data: { theme: input.theme }, error: null, meta: {} });
}));

socialRouter.patch('/settings/password', requireAuth, asyncHandler(async (req, res) => {
  const input = z.object({ currentPassword: z.string(), newPassword: z.string().min(10).max(128) }).parse(req.body);
  const user = await User.findById(req.userId).select('+passwordHash'); if (!user || !(await bcrypt.compare(input.currentPassword, user.passwordHash))) throw new AppError(400, 'WRONG_PASSWORD', 'Your current password is incorrect.');
  user.passwordHash = await bcrypt.hash(input.newPassword, 12); user.refreshTokenHash = undefined; await user.save();
  res.json({ data: { success: true }, error: null, meta: {} });
}));
socialRouter.delete('/settings/account', requireAuth, asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  try { await session.withTransaction(async () => {
    const [ownedPosts, outgoing, incoming] = await Promise.all([
      Post.find({ author: req.userId }).select('_id').session(session).lean(),
      Follow.find({ follower: req.userId }).select('following').session(session).lean(),
      Follow.find({ following: req.userId }).select('follower').session(session).lean(),
    ]);
    const postIds = ownedPosts.map(post => post._id);
    const counterUpdates = [
      ...outgoing.map(edge => ({ updateOne: { filter: { _id: edge.following }, update: { $inc: { followersCount: -1 } } } })),
      ...incoming.map(edge => ({ updateOne: { filter: { _id: edge.follower }, update: { $inc: { followingCount: -1 } } } })),
    ];
    if (counterUpdates.length) await User.bulkWrite(counterUpdates, { session });
    await Promise.all([
      Post.deleteMany({ author: req.userId }, { session }),
      Follow.deleteMany({ $or: [{ follower: req.userId }, { following: req.userId }] }, { session }),
      Like.deleteMany({ $or: [{ user: req.userId }, { post: { $in: postIds } }] }, { session }),
      Bookmark.deleteMany({ $or: [{ user: req.userId }, { post: { $in: postIds } }] }, { session }),
      Comment.deleteMany({ $or: [{ author: req.userId }, { post: { $in: postIds } }] }, { session }),
      Notification.deleteMany({ $or: [{ recipient: req.userId }, { actor: req.userId }, { post: { $in: postIds } }] }, { session }),
      User.deleteOne({ _id: req.userId }, { session }),
    ]);
  }); } finally { await session.endSession(); }
  res.json({ data: { success: true }, error: null, meta: {} });
}));
