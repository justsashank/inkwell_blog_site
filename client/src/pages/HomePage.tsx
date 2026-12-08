<<<<<<< HEAD
import { Link } from 'react-router-dom';
import { BookOpen, Feather, Search, Bookmark, Compass } from 'lucide-react';
import { useAuth } from '../lib/auth';
export function HomePage(){const user=useAuth(s=>s.user);return <div className="home"><header className="topbar"><Link to="/" className="wordmark"><span className="mark"><BookOpen size={18}/></span> inkwell</Link><nav><Link to="/discover"><Compass size={16}/> Discover</Link><Link to="/search"><Search size={16}/> Search</Link></nav><div className="top-actions"><Link className="write-link" to="/write"><Feather size={15}/> Write</Link><Link className="avatar" to="/settings" aria-label="Account settings">{user?.displayName?.slice(0,1) ?? 'Y'}</Link></div></header><main className="feed-wrap"><div className="feed-heading"><p className="eyebrow">MONDAY, DECEMBER 7</p><h1>A little space to think.</h1><p className="feed-subtitle">Good writing makes room for a second look.</p></div><div className="feed-tabs"><button className="active">For you</button><button>Following</button></div><section className="empty-feed"><div className="empty-icon"><Bookmark size={22}/></div><h2>Your reading list starts here.</h2><p>Stories from thoughtful people will find their way here. In the meantime, make yourself at home.</p><Link to="/discover" className="text-link">Explore the writing <span>→</span></Link></section></main></div>}
=======
import { useInfiniteQuery } from '@tanstack/react-query';
import { Compass, Feather, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PostCard } from '../components/PostCard';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';
import type { Post } from '../lib/types';
import { useAuth } from '../lib/auth';

type FeedResponse = {
  data: { posts: Post[] };
  meta: { nextCursor?: string | null };
};

export function HomePage() {
  const ready = useAuth(state => state.ready);
  const [tab, setTab] = useState<'following' | 'discover'>('following');
  const feed = useInfiniteQuery({
    queryKey: ['feed', tab],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const response = await api.get('/feed', {
        params: { tab, ...(pageParam ? { cursor: pageParam } : {}) },
      });
      return response.data as FeedResponse;
    },
    getNextPageParam: page => page.meta?.nextCursor ?? undefined,
  });
  const posts = feed.data?.pages.flatMap(page => Array.isArray(page.data?.posts) ? page.data.posts : []) ?? [];

  return (
    <SiteShell>
      <div className="feed-wrap">
        <section className="feed-heading">
          <p className="eyebrow">YOUR READING ROOM</p>
          <h1>Stories for a slower scroll.</h1>
          <p className="feed-subtitle">A little more signal. A little less noise.</p>
        </section>
        <div className="feed-tabs" role="tablist" aria-label="Story feed">
          <button type="button" role="tab" aria-selected={tab === 'following'} className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>Following</button>
          <button type="button" role="tab" aria-selected={tab === 'discover'} className={tab === 'discover' ? 'active' : ''} onClick={() => setTab('discover')}>For you</button>
        </div>
        <div className="feed-section-heading">
          <h2>{tab === 'following' ? 'From your circle' : 'Worth your time'}</h2>
          <span>{posts.length ? `${posts.length} ${posts.length === 1 ? 'story' : 'stories'}` : 'A fresh page'}</span>
        </div>
        {feed.isLoading || !ready ? (
          <div className="feed-loading" role="status" aria-label="Loading stories"><span /><span /><span /></div>
        ) : feed.isError ? (
          <section className="feed-state">
            <h2>We couldn’t load your reading list.</h2>
            <p>{feed.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void feed.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        ) : posts.length ? (
          <>
            <div className="feed-list">
              {posts.map(post => <PostCard key={post._id ?? post.id} post={post} />)}
            </div>
            {feed.hasNextPage && (
              <button type="button" className="load-more" disabled={feed.isFetchingNextPage} onClick={() => void feed.fetchNextPage()}>
                {feed.isFetchingNextPage ? 'Finding more stories…' : 'Show me more'}
              </button>
            )}
          </>
        ) : (
          <section className="feed-state">
            <div className="feed-state-mark"><Feather size={20} /></div>
            <h2>{tab === 'following' ? 'Your circle is quiet for now.' : 'No stories just yet.'}</h2>
            <p>{tab === 'following' ? 'Discover writers whose ideas you want to keep close, then their new stories will find their way here.' : 'New writing will show up here as soon as it is published.'}</p>
            <Link className="secondary-button" to="/explore"><Compass size={15} /> Explore writing</Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
>>>>>>> 5fff9de (Update existing project files)
