import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowRight, Compass, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';
import type { Post } from '../lib/types';

type FeedResponse = {
  data: { posts: Post[] };
  meta: { nextCursor?: string | null };
};

function FeaturedStory({ post }: { post: Post }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const image = imageRef.current;
    const container = image?.parentElement;
    if (!image || !container) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smallScreen = window.matchMedia('(max-width: 760px)');
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      if (reducedMotion.matches || smallScreen.matches) {
        image.style.transform = 'none';
        return;
      }
      frame = window.requestAnimationFrame(() => {
        const bounds = container.getBoundingClientRect();
        const progress = (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height);
        const offset = (Math.max(0, Math.min(1, progress)) - 0.5) * 18;
        image.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    reducedMotion.addEventListener('change', update);
    smallScreen.addEventListener('change', update);
    update();
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      reducedMotion.removeEventListener('change', update);
      smallScreen.removeEventListener('change', update);
    };
  }, []);

  return (
    <section className="explore-feature" aria-label="Recently published story">
      <div className={`explore-feature-art${post.coverImage ? ' has-cover' : ''}`}>
        {post.coverImage ? (
          <img ref={imageRef} src={post.coverImage} alt="" />
        ) : (
          <div className="feature-ornament" aria-hidden="true"><span /><span /><span /></div>
        )}
        <span className="feature-art-caption">A story to settle into</span>
      </div>
      <div className="explore-feature-copy">
        <p className="eyebrow">RECENTLY PUBLISHED</p>
        <Link className="explore-feature-title" to={`/post/${post.slug}`}>{post.title}</Link>
        <p className="explore-feature-excerpt">{post.excerpt}</p>
        <div className="explore-feature-byline">
          <Avatar name={post.author?.displayName} src={post.author?.avatarUrl} size="small" />
          <Link to={`/u/${post.author?.username ?? ''}`}>{post.author?.displayName ?? 'Inkwell writer'}</Link>
          <span aria-hidden="true">·</span>
          <span>{post.readTime || 1} min read</span>
        </div>
        <button type="button" className="text-button" onClick={() => navigate(`/post/${post.slug}`)}>
          Read the story <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}

export function ExplorePage() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const feed = useInfiniteQuery({
    queryKey: ['feed', 'discover'],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const response = await api.get('/feed', { params: pageParam ? { tab: 'discover', cursor: pageParam } : { tab: 'discover' } });
      return response.data as FeedResponse;
    },
    getNextPageParam: page => page.meta?.nextCursor ?? undefined,
  });
  const posts = feed.data?.pages.flatMap(page => Array.isArray(page.data?.posts) ? page.data.posts : []) ?? [];
  const topics = useMemo(() => [...new Set(posts.flatMap(post => Array.isArray(post.tags) ? post.tags : []))].slice(0, 8), [posts]);
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = search.trim();
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`);
  };

  return (
    <SiteShell>
      <div className="explore-page">
        <header className="explore-heading">
          <div>
            <p className="eyebrow">FOLLOW YOUR CURIOSITY</p>
            <h1>A wider reading list.</h1>
            <p>Fresh perspectives, published by the Inkwell community.</p>
          </div>
          <span className="explore-heading-icon" aria-hidden="true"><Compass size={23} /></span>
        </header>
        <form className="search-box explore-search" onSubmit={submitSearch}>
          <Search size={18} />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search stories, people, or ideas…" aria-label="Search stories, people, or ideas" />
          <button type="submit">Search</button>
        </form>

        {topics.length > 0 && (
          <nav className="explore-topics" aria-label="Topics in recent stories">
            <span>In the mix</span>
            {topics.map(topic => (
              <button type="button" key={topic} onClick={() => navigate(`/search?q=${encodeURIComponent(topic)}`)}>#{topic}</button>
            ))}
          </nav>
        )}

        {feed.isLoading ? (
          <div className="explore-loading" role="status" aria-label="Loading stories"><span /><span /><span /></div>
        ) : feed.isError ? (
          <section className="feed-state">
            <h2>Explore is taking a moment.</h2>
            <p>{feed.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void feed.refetch()}>Try again</button>
          </section>
        ) : posts.length ? (
          <>
            <div className="explore-section-title"><h2>Newly on Inkwell</h2><span>Recent stories from the community</span></div>
            <FeaturedStory post={posts[0]} />
            {posts.length > 1 && <div className="explore-grid">{posts.slice(1).map(post => <PostCard key={post._id ?? post.id} post={post} />)}</div>}
            {feed.hasNextPage && (
              <button type="button" className="load-more" disabled={feed.isFetchingNextPage} onClick={() => void feed.fetchNextPage()}>
                {feed.isFetchingNextPage ? 'Loading stories…' : 'Explore more stories'}
              </button>
            )}
          </>
        ) : (
          <section className="feed-state">
            <h2>This page is ready for a first story.</h2>
            <p>There are no published stories to show yet. Check back soon or start a draft of your own.</p>
            <Link to="/create" className="secondary-button">Write a story</Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
