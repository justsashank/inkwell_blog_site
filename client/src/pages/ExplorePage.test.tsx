import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ExplorePage } from './ExplorePage';

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));
vi.mock('../lib/api', () => ({
  api: { get: getMock, post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  setAccessToken: vi.fn(),
}));

const post = {
  id: 'story-1',
  title: 'The first page',
  slug: 'the-first-page',
  excerpt: 'A real community story.',
  content: { type: 'doc', content: [] },
  tags: ['reading'],
  status: 'published',
  publishedAt: new Date().toISOString(),
  readTime: 3,
  likesCount: 0,
  commentsCount: 0,
  author: { username: 'reader', displayName: 'A Reader' },
  createdAt: new Date().toISOString(),
};

describe('ExplorePage', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  beforeEach(() => {
    getMock.mockResolvedValue({
      data: {
        data: { posts: [post] },
        meta: { nextCursor: null },
      },
    });
  });

  it('renders the featured story from the feed without crashing', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><ExplorePage /></MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('link', { name: 'The first page' })).toBeTruthy();
    expect(screen.getByText('A Reader')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Read the story' })).toBeTruthy();
  });
});
