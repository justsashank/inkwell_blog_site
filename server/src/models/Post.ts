import { Schema, model } from 'mongoose';
const postSchema = new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160, default: '' },
<<<<<<< HEAD
  slug: { type: String, required: true, unique: true, index: true },
=======
  slug: { type: String, required: true, unique: true },
>>>>>>> 5fff9de (Update existing project files)
  excerpt: { type: String, default: '', maxlength: 320 },
  content: { type: Schema.Types.Mixed, required: true },
  coverImage: { type: String, default: '' },
  tags: { type: [String], default: [], validate: [(v: string[]) => v.length <= 5, 'A post can have at most five tags'] },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  publishedAt: { type: Date, default: null },
  likesCount: { type: Number, default: 0, min: 0 },
  commentsCount: { type: Number, default: 0, min: 0 },
  readTime: { type: Number, default: 1, min: 1 },
}, { timestamps: true, versionKey: false });
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ author: 1, publishedAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: 'text', excerpt: 'text', tags: 'text' }, { weights: { title: 10, tags: 5, excerpt: 2 } });
export const Post = model('Post', postSchema);
