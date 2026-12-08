import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './LandingPage';

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));
vi.mock('../lib/api', () => ({
  api: { get: getMock, post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  setAccessToken: vi.fn(),
}));

describe('LandingPage', () => {
  beforeEach(() => {
    getMock.mockReset();
    getMock.mockResolvedValue({
      data: {
        data: {
          posts: [{
            id: 'story-1',
            title: 'A garden after rain',
            slug: 'garden-after-rain',
            excerpt: 'A real community story.',
            content: { type: 'doc', content: [] },
            tags: ['nature'],
            status: 'published',
            readTime: 3,
            likesCount: 0,
            commentsCount: 0,
            author: { username: 'reader', displayName: 'A Reader' },
            createdAt: new Date().toISOString(),
          }],
        },
      },
    });
  });

  it('uses the public community feed for its featured story', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><LandingPage /></MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('link', { name: 'A garden after rain' })).toBeTruthy();
    expect(screen.getByText('A Reader')).toBeTruthy();
    expect(getMock).toHaveBeenCalledWith('/feed', { params: { tab: 'discover' } });
  });

  it('explains when recent community stories cannot be loaded', async () => {
    getMock.mockRejectedValue(new Error('Feed unavailable'));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><LandingPage /></MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/Recent stories are unavailable right now/)).toBeTruthy();
  });
});
