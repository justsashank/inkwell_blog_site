import { Router } from 'express';
import { postDraftSchema, postUpdateSchema } from '@inkwell/shared';
import { Post } from '../models/Post';
<<<<<<< HEAD
import { User } from '../models/User';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';
import { requireAuth } from '../middleware/auth';
import { cleanContent, getExcerpt, getPlainText, getReadTime, makeSlug } from '../utils/postContent';
import type { TiptapNode } from '@inkwell/shared';

export const postsRouter = Router();
const serialize = (post: { id: string; title: string; slug: string; excerpt: string; content: unknown; coverImage: string; tags: string[]; status: string; publishedAt?: Date | null; readTime: number; likesCount: number; commentsCount: number; author?: unknown; createdAt: Date; updatedAt: Date }) => ({ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverImage: post.coverImage, tags: post.tags, status: post.status, publishedAt: post.publishedAt, readTime: post.readTime, likesCount: post.likesCount, commentsCount: post.commentsCount, author: post.author, createdAt: post.createdAt, updatedAt: post.updatedAt });
=======
import { Bookmark, Comment, Like, Notification } from '../models/Social';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { cleanContent, getExcerpt, getPlainText, getReadTime, makeSlug } from '../utils/postContent';
import type { TiptapNode } from '@inkwell/shared';
import type { Types } from 'mongoose';

export const postsRouter = Router();
const routeParam = (value: string | string[]) => Array.isArray(value) ? value[0] : value;
const serialize = (post: { id?: string; _id?: Types.ObjectId; title: string; slug: string; excerpt: string; content: unknown; coverImage: string; tags: string[]; status: string; publishedAt?: Date | null; readTime: number; likesCount: number; commentsCount: number; author?: unknown; createdAt: Date; updatedAt: Date }) => ({ id: post.id ?? post._id?.toString() ?? '', title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverImage: post.coverImage, tags: post.tags, status: post.status, publishedAt: post.publishedAt, readTime: post.readTime, likesCount: post.likesCount, commentsCount: post.commentsCount, author: post.author, createdAt: post.createdAt, updatedAt: post.updatedAt });
>>>>>>> 5fff9de (Update existing project files)
async function uniqueSlug(title: string): Promise<string> { const base = makeSlug(title); let slug = base; let suffix = 2; while (await Post.exists({ slug })) { slug = `${base}-${suffix++}`; } return slug; }

postsRouter.post('/', requireAuth, asyncHandler(async (req, res) => {
  const input = postDraftSchema.parse(req.body); const content = cleanContent(input.content as TiptapNode); const plain = getPlainText(content);
<<<<<<< HEAD
  const post = await Post.create({ author: req.userId, title: input.title, slug: await uniqueSlug(input.title), content, excerpt: getExcerpt(plain), coverImage: input.coverImage ?? '', tags: [...new Set(input.tags.map(tag => tag.toLowerCase()))], readTime: getReadTime(plain), status: 'draft' });
=======
  const post = await Post.create({ author: req.userId!, title: input.title, slug: await uniqueSlug(input.title), content, excerpt: getExcerpt(plain), coverImage: input.coverImage ?? '', tags: [...new Set(input.tags.map(tag => tag.toLowerCase()))], readTime: getReadTime(plain), status: 'draft' });
>>>>>>> 5fff9de (Update existing project files)
  res.status(201).json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const posts = await Post.find({ author: req.userId }).sort({ updatedAt: -1 }).limit(50).lean();
  res.json({ data: { posts }, error: null, meta: { nextCursor: null } });
}));

<<<<<<< HEAD
postsRouter.get('/:slug', asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug }).populate('author', 'username displayName avatarUrl bio');
=======

postsRouter.get('/draft/:id', requireAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: routeParam(req.params.id), author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This draft could not be found.');
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));


postsRouter.get('/:slug/related', asyncHandler(async (req, res) => {
  const current = await Post.findOne({ slug: routeParam(req.params.slug), status: 'published' }).select('_id tags');
  if (!current) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  const posts = await Post.find({ _id: { $ne: current._id }, status: 'published', tags: { $in: current.tags } }).sort({ publishedAt: -1 }).limit(3).populate('author', 'username displayName avatarUrl').lean();
  res.json({ data: { posts }, error: null, meta: {} });
}));

postsRouter.get('/:slug', optionalAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: routeParam(req.params.slug) }).populate('author', 'username displayName avatarUrl bio');
>>>>>>> 5fff9de (Update existing project files)
  if (!post || (post.status !== 'published' && post.author._id.toString() !== req.userId)) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.patch('/:id', requireAuth, asyncHandler(async (req, res) => {
<<<<<<< HEAD
  const input = postUpdateSchema.parse(req.body); const post = await Post.findOne({ _id: req.params.id, author: req.userId });
=======
  const input = postUpdateSchema.parse(req.body); const post = await Post.findOne({ _id: routeParam(req.params.id), author: req.userId });
>>>>>>> 5fff9de (Update existing project files)
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This draft could not be found.');
  if (input.title !== undefined) post.title = input.title;
  if (input.content) { post.content = cleanContent(input.content as TiptapNode); const plain = getPlainText(post.content as TiptapNode); post.excerpt = getExcerpt(plain); post.readTime = getReadTime(plain); }
  if (input.coverImage !== undefined) post.coverImage = input.coverImage;
  if (input.tags !== undefined) post.tags = [...new Set(input.tags.map(tag => tag.toLowerCase()))];
  await post.save(); res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.post('/:id/publish', requireAuth, asyncHandler(async (req, res) => {
<<<<<<< HEAD
  const post = await Post.findOne({ _id: req.params.id, author: req.userId });
=======
  const post = await Post.findOne({ _id: routeParam(req.params.id), author: req.userId });
>>>>>>> 5fff9de (Update existing project files)
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This draft could not be found.');
  if (!post.title.trim() || !getPlainText(post.content as TiptapNode).trim()) throw new AppError(400, 'POST_INCOMPLETE', 'Add a title and some writing before publishing.');
  if (post.status !== 'published') { post.slug = await uniqueSlug(post.title); post.status = 'published'; post.publishedAt = new Date(); await post.save(); }
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.post('/:id/unpublish', requireAuth, asyncHandler(async (req, res) => {
<<<<<<< HEAD
  const post = await Post.findOneAndUpdate({ _id: req.params.id, author: req.userId }, { $set: { status: 'draft' }, $unset: { publishedAt: 1 } }, { new: true });
=======
  const post = await Post.findOneAndUpdate({ _id: routeParam(req.params.id), author: req.userId }, { $set: { status: 'draft' }, $unset: { publishedAt: 1 } }, { new: true });
>>>>>>> 5fff9de (Update existing project files)
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
<<<<<<< HEAD
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
=======
  const post = await Post.findOneAndDelete({ _id: routeParam(req.params.id), author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  await Promise.all([Like.deleteMany({ post: post._id }), Bookmark.deleteMany({ post: post._id }), Comment.deleteMany({ post: post._id }), Notification.deleteMany({ post: post._id })]);
>>>>>>> 5fff9de (Update existing project files)
  res.json({ data: { success: true }, error: null, meta: {} });
}));
