import { Schema, model, type InferSchemaType } from 'mongoose';

const userSchema = new Schema({
<<<<<<< HEAD
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24, match: /^[a-z0-9_]+$/ },
=======
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24, match: /^[a-z0-9_-]+$/ },
>>>>>>> 5fff9de (Update existing project files)
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  displayName: { type: String, required: true, trim: true, maxlength: 60 },
  avatarUrl: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 280 },
  links: { type: [String], default: [] },
<<<<<<< HEAD
=======
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
>>>>>>> 5fff9de (Update existing project files)
  followersCount: { type: Number, default: 0, min: 0 },
  followingCount: { type: Number, default: 0, min: 0 },
  refreshTokenHash: { type: String, select: false },
  resetTokenHash: { type: String, select: false },
  resetTokenExpiresAt: { type: Date, select: false },
}, { timestamps: true, versionKey: false });
<<<<<<< HEAD
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });
=======
>>>>>>> 5fff9de (Update existing project files)
export type UserDocument = InferSchemaType<typeof userSchema>;
export const User = model('User', userSchema);
