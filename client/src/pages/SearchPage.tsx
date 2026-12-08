import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { SiteShell } from '../components/SiteShell';
import { PostCard } from '../components/PostCard';
import type { Post, Author } from '../lib/types';

type SearchData = { posts: Post[]; users: Author[]; tags: string[] };

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [value, setValue] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery.trim());

  useEffect(() => {
    setValue(initialQuery);
    setQuery(initialQuery.trim());
  }, [initialQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = value.trim();
      setQuery(next);
      setSearchParams(current => {
        if (next) current.set('q', next);
        else current.delete('q');
        return current;
      }, { replace: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [value, setSearchParams]);

  const result = useQuery({
    queryKey: ['search', query],
    queryFn: async () => (await api.get('/search', { params: { q: query } })).data.data as SearchData,
    enabled: query.length > 0,
  });
  const posts = Array.isArray(result.data?.posts) ? result.data.posts : [];
  const users = Array.isArray(result.data?.users) ? result.data.users : [];
  const tags = Array.isArray(result.data?.tags) ? result.data.tags : [];

  return (
    <SiteShell>
      <div className="standard-page">
        <p className="eyebrow">FIND YOUR NEXT READ</p>
        <h1 className="page-title">Search Inkwell</h1>
        <label className="search-box">
          <Search size={19} />
          <input autoFocus placeholder="Stories, topics, writers…" value={value} onChange={event => setValue(event.target.value)} aria-label="Search stories and writers" />
          <kbd aria-hidden="true">↵</kbd>
        </label>
        {query && (
          <section className="search-results" aria-live="polite">
            {result.isLoading ? (
              <p className="muted" role="status">Looking for something good…</p>
            ) : result.isError ? (
              <div className="feed-state">
                <h2>Search couldn’t finish.</h2>
                <p>{result.error.message}</p>
                <button type="button" className="secondary-button" onClick={() => void result.refetch()}>Try again</button>
              </div>
            ) : (
              <>
                {tags.length > 0 && <>
                  <h2 className="section-label">Topics</h2>
                  <div className="search-tags">{tags.map(tag => <button type="button" key={tag} onClick={() => setValue(tag)}>#{tag}</button>)}</div>
                </>}
                {users.length > 0 && <>
                  <h2 className="section-label">Writers</h2>
                  {users.map(writer => (
                    <Link className="writer-result" key={writer.username} to={`/u/${encodeURIComponent(writer.username)}`}>
                      <Avatar name={writer.displayName} src={writer.avatarUrl} size="small" />
                      <span><strong>{writer.displayName || 'Inkwell writer'}</strong><small>@{writer.username}</small></span>
                    </Link>
                  ))}
                </>}
                {posts.length > 0 && <>
                  <h2 className="section-label">Stories</h2>
                  {posts.map(post => <PostCard key={post._id ?? post.id} post={post} />)}
                </>}
                {!posts.length && !users.length && <p className="empty-copy">No results yet. Try another word or topic.</p>}
              </>
            )}
          </section>
        )}
      </div>
    </SiteShell>
  );
}
