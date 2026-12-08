import { useQuery } from '@tanstack/react-query';
import { Bookmark, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PostCard } from '../components/PostCard';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Post } from '../lib/types';

export function BookmarksPage() {
  const user = useAuth(state => state.user);
  const bookmarks = useQuery({
    queryKey: ['bookmarks', user?.username],
    queryFn: async () => (await api.get(`/users/${encodeURIComponent(user!.username)}/bookmarks`)).data.data as { posts: Post[] },
    enabled: Boolean(user?.username),
  });
  const posts = Array.isArray(bookmarks.data?.posts) ? bookmarks.data.posts : [];

  return (
    <SiteShell>
      <div className="standard-page bookmarks-page">
        <p className="eyebrow">YOUR PERSONAL LIBRARY</p>
        <h1 className="page-title">Saved for later.</h1>
        <p className="page-intro">The stories you want to come back to, all in one place.</p>
        {bookmarks.isLoading ? (
          <div className="feed-loading" role="status" aria-label="Loading saved stories"><span /><span /><span /></div>
        ) : bookmarks.isError ? (
          <section className="feed-state">
            <h2>Your saved stories couldn’t load.</h2>
            <p>{bookmarks.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void bookmarks.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        ) : posts.length ? (
          <div className="feed-list">{posts.map(post => <PostCard key={post._id ?? post.id} post={post} />)}</div>
        ) : (
          <section className="feed-state">
            <div className="feed-state-mark"><Bookmark size={20} /></div>
            <h2>Your reading list starts here.</h2>
            <p>Save a story with its bookmark button and it will be waiting here whenever you are.</p>
            <Link to="/explore" className="secondary-button">Explore stories</Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
