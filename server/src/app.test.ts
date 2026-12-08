import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';
import { Post } from './models/Post';
import { User } from './models/User';

let mongo: MongoMemoryReplSet;
let app: Express;
beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/inkwell-test';
  process.env.JWT_ACCESS_SECRET = 'test-access-secret-at-least-32-characters';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-at-least-32-characters';
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';
  process.env.PORT = '4000';
  mongo = await MongoMemoryReplSet.create({ replSet: { name: 'rs0', count: 1 } });
  await mongoose.connect(mongo.getUri('inkwell-test'));
  const imported = await import('./app');
  app = imported.app;
}, 60_000);
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

describe('Inkwell API', () => {
  it('exposes a health envelope', async () => {
    const response = await request(app).get('/health').expect(200);
    expect(response.body.data.status).toBe('ok');
    expect(response.body.error).toBeNull();
  });
  it('registers a user and rejects duplicate email addresses', async () => {
    const input = { username: 'test-writer', displayName: 'Test Writer', email: 'test@example.com', password: 'A-long-test-password-2026' };
    const created = await request(app).post('/api/v1/auth/register').send(input).expect(201);
    expect(created.body.data.user.username).toBe('test-writer');
    await request(app).post('/api/v1/auth/register').send(input).expect(409);

    const user = await User.findOne({ username: input.username });
    if (!user) throw new Error('Registered test writer should exist.');
    await Post.create(Array.from({ length: 21 }, (_, index) => ({
      author: user._id,
      title: `Test story ${index}`,
      slug: `test-story-${index}`,
      excerpt: 'A test story.',
      content: { type: 'doc', content: [] },
      tags: [],
      status: 'published',
      publishedAt: new Date(Date.now() - index * 1000),
      readTime: 1,
    })));
    const profile = await request(app).get('/api/v1/users/test-writer').expect(200);
    expect(profile.body.data.postCount).toBe(21);
    expect(profile.body.data.posts).toHaveLength(20);
  });
});
