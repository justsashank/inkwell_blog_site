import { Router } from 'express';
import { postDraftSchema, postUpdateSchema } from '@inkwell/shared';
import { Post } from '../models/Post';
import { User } from '../models/User';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errors';
import { requireAuth } from '../middleware/auth';
import { cleanContent, getExcerpt, getPlainText, getReadTime, makeSlug } from '../utils/postContent';
import type { TiptapNode } from '@inkwell/shared';

export const postsRouter = Router();
const serialize = (post: { id: string; title: string; slug: string; excerpt: string; content: unknown; coverImage: string; tags: string[]; status: string; publishedAt?: Date | null; readTime: number; likesCount: number; commentsCount: number; author?: unknown; createdAt: Date; updatedAt: Date }) => ({ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content, coverImage: post.coverImage, tags: post.tags, status: post.status, publishedAt: post.publishedAt, readTime: post.readTime, likesCount: post.likesCount, commentsCount: post.commentsCount, author: post.author, createdAt: post.createdAt, updatedAt: post.updatedAt });
async function uniqueSlug(title: string): Promise<string> { const base = makeSlug(title); let slug = base; let suffix = 2; while (await Post.exists({ slug })) { slug = `${base}-${suffix++}`; } return slug; }

postsRouter.post('/', requireAuth, asyncHandler(async (req, res) => {
  const input = postDraftSchema.parse(req.body); const content = cleanContent(input.content as TiptapNode); const plain = getPlainText(content);
  const post = await Post.create({ author: req.userId, title: input.title, slug: await uniqueSlug(input.title), content, excerpt: getExcerpt(plain), coverImage: input.coverImage ?? '', tags: [...new Set(input.tags.map(tag => tag.toLowerCase()))], readTime: getReadTime(plain), status: 'draft' });
  res.status(201).json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const posts = await Post.find({ author: req.userId }).sort({ updatedAt: -1 }).limit(50).lean();
  res.json({ data: { posts }, error: null, meta: { nextCursor: null } });
}));

postsRouter.get('/:slug', asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug }).populate('author', 'username displayName avatarUrl bio');
  if (!post || (post.status !== 'published' && post.author._id.toString() !== req.userId)) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.patch('/:id', requireAuth, asyncHandler(async (req, res) => {
  const input = postUpdateSchema.parse(req.body); const post = await Post.findOne({ _id: req.params.id, author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This draft could not be found.');
  if (input.title !== undefined) post.title = input.title;
  if (input.content) { post.content = cleanContent(input.content as TiptapNode); const plain = getPlainText(post.content as TiptapNode); post.excerpt = getExcerpt(plain); post.readTime = getReadTime(plain); }
  if (input.coverImage !== undefined) post.coverImage = input.coverImage;
  if (input.tags !== undefined) post.tags = [...new Set(input.tags.map(tag => tag.toLowerCase()))];
  await post.save(); res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.post('/:id/publish', requireAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This draft could not be found.');
  if (!post.title.trim() || !getPlainText(post.content as TiptapNode).trim()) throw new AppError(400, 'POST_INCOMPLETE', 'Add a title and some writing before publishing.');
  if (post.status !== 'published') { post.slug = await uniqueSlug(post.title); post.status = 'published'; post.publishedAt = new Date(); await post.save(); }
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.post('/:id/unpublish', requireAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOneAndUpdate({ _id: req.params.id, author: req.userId }, { $set: { status: 'draft' }, $unset: { publishedAt: 1 } }, { new: true });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  res.json({ data: { post: serialize(post) }, error: null, meta: {} });
}));

postsRouter.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'This story could not be found.');
  res.json({ data: { success: true }, error: null, meta: {} });
}));
