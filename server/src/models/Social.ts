import { Schema, model } from 'mongoose';

const followSchema = new Schema({ follower: { type: Schema.Types.ObjectId, ref: 'User', required: true }, following: { type: Schema.Types.ObjectId, ref: 'User', required: true } }, { timestamps: true });
followSchema.index({ follower: 1, following: 1 }, { unique: true });
export const Follow = model('Follow', followSchema);
const likeSchema = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User', required: true }, post: { type: Schema.Types.ObjectId, ref: 'Post', required: true } }, { timestamps: true });
likeSchema.index({ user: 1, post: 1 }, { unique: true });
export const Like = model('Like', likeSchema);
const bookmarkSchema = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User', required: true }, post: { type: Schema.Types.ObjectId, ref: 'Post', required: true } }, { timestamps: true });
bookmarkSchema.index({ user: 1, post: 1 }, { unique: true });
export const Bookmark = model('Bookmark', bookmarkSchema);
const commentSchema = new Schema({ post: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true }, author: { type: Schema.Types.ObjectId, ref: 'User', required: true }, parent: { type: Schema.Types.ObjectId, ref: 'Comment', default: null }, body: { type: String, required: true, trim: true, maxlength: 2000 }, isEdited: { type: Boolean, default: false } }, { timestamps: true });
commentSchema.index({ post: 1, createdAt: 1 });
export const Comment = model('Comment', commentSchema);
const notificationSchema = new Schema({ recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, actor: { type: Schema.Types.ObjectId, ref: 'User', required: true }, type: { type: String, enum: ['like', 'comment', 'follow'], required: true }, post: { type: Schema.Types.ObjectId, ref: 'Post', default: null }, comment: { type: Schema.Types.ObjectId, ref: 'Comment', default: null }, read: { type: Boolean, default: false } }, { timestamps: { createdAt: true, updatedAt: false } });
notificationSchema.index({ recipient: 1, createdAt: -1 });
export const Notification = model('Notification', notificationSchema);
