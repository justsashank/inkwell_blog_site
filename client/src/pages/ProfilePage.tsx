import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, UserRound } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';
import type { Author, Post } from '../lib/types';
import { useAuth } from '../lib/auth';

type ProfileTab = 'posts' | 'bookmarks' | 'likes';
type ProfileData = { user: Author & { _id: string }; posts: Post[]; postCount: number; isFollowing: boolean };

function externalLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

export function ProfilePage() {
  const { username = '' } = useParams();
  const user = useAuth(state => state.user);
  const client = useQueryClient();
  const [tab, setTab] = useState<ProfileTab>('posts');
  const profile = useQuery({
    queryKey: ['profile', username],
    queryFn: async () => (await api.get(`/users/${encodeURIComponent(username)}`)).data.data as ProfileData,
    enabled: Boolean(username),
  });
  const person = profile.data?.user;
  const own = Boolean(person && user?.username === person.username);
  const privateList = useQuery({
    queryKey: ['profile-list', username, tab],
    queryFn: async () => (await api.get(`/users/${encodeURIComponent(username)}/${tab}`)).data.data.posts as Post[],
    enabled: Boolean(person && own && tab !== 'posts'),
  });
  const follow = useMutation({
    mutationFn: async () => {
      if (!person?._id) throw new Error('This writer cannot be followed right now.');
      return api.post(`/users/${person._id}/follow`);
    },
    onSuccess: () => { void client.invalidateQueries({ queryKey: ['profile', username] }); },
  });

  if (profile.isLoading) return <SiteShell><div className="standard-page" role="status">Opening writer profile…</div></SiteShell>;
  if (profile.isError || !profile.data || !person) {
    return (
      <SiteShell>
        <div className="standard-page">
          <section className="feed-state">
            <h1>This writer isn’t available.</h1>
            <p>{profile.error instanceof Error ? profile.error.message : 'The profile could not be found.'}</p>
            <button type="button" className="secondary-button" onClick={() => void profile.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        </div>
      </SiteShell>
    );
  }

  const posts = tab === 'posts'
    ? (Array.isArray(profile.data.posts) ? profile.data.posts : [])
    : (Array.isArray(privateList.data) ? privateList.data : []);
  const links = Array.isArray(person.links)
    ? person.links.map(value => ({ value, url: externalLink(value) })).filter((item): item is { value: string; url: URL } => Boolean(item.url))
    : [];
  const postCount = Number.isFinite(profile.data.postCount) ? profile.data.postCount : posts.length;

  return (
    <SiteShell>
      <div className="profile-page">
        <div className="profile-cover" aria-hidden="true" />
        <section className="profile-hero">
          <div className="profile-identity">
            <Avatar name={person.displayName} src={person.avatarUrl} size="large" />
            <div className="profile-identity-copy">
              <p className="eyebrow">INKWELL WRITER</p>
              <h1>{person.displayName || 'Inkwell writer'}</h1>
              <p className="handle">@{person.username}</p>
            </div>
            <div className="profile-action">
              {user && !own ? (
                <button type="button" className="primary-button" disabled={follow.isPending || !person._id} onClick={() => follow.mutate()}>
                  {follow.isPending ? 'One moment…' : profile.data.isFollowing ? 'Following · Unfollow' : 'Follow writer'}
                </button>
              ) : !user ? (
                <Link className="primary-button" to="/login">Sign in to follow</Link>
              ) : (
                <Link className="secondary-button" to="/settings">Edit profile</Link>
              )}
            </div>
          </div>
          {person.bio && <p className="profile-bio">{person.bio}</p>}
          {links.length > 0 && (
            <div className="profile-links">
              {links.map(({ value, url }) => <a href={url.toString()} key={value} target="_blank" rel="noopener noreferrer">{url.hostname.replace(/^www\./, '')}</a>)}
            </div>
          )}
          {follow.isError && <p className="form-error" role="alert">{follow.error.message || 'Could not update your follow.'}</p>}
          <div className="profile-counts">
            <span><strong>{postCount}</strong> {postCount === 1 ? 'story' : 'stories'}</span>
            <span><strong>{person.followersCount ?? 0}</strong> followers</span>
            <span><strong>{person.followingCount ?? 0}</strong> following</span>
          </div>
        </section>
        <div className="profile-tabs" role="tablist" aria-label="Writer's stories">
          <button type="button" role="tab" aria-selected={tab === 'posts'} className={tab === 'posts' ? 'selected' : ''} onClick={() => setTab('posts')}>Stories</button>
          {own && <>
            <button type="button" role="tab" aria-selected={tab === 'bookmarks'} className={tab === 'bookmarks' ? 'selected' : ''} onClick={() => setTab('bookmarks')}>Saved</button>
            <button type="button" role="tab" aria-selected={tab === 'likes'} className={tab === 'likes' ? 'selected' : ''} onClick={() => setTab('likes')}>Liked</button>
          </>}
        </div>
        {tab !== 'posts' && privateList.isLoading ? (
          <p className="muted" role="status">Opening your reading list…</p>
        ) : tab !== 'posts' && privateList.isError ? (
          <section className="feed-state">
            <h2>This list couldn’t load.</h2>
            <p>{privateList.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void privateList.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        ) : posts.length ? (
          <section className="post-list">{posts.map(post => <PostCard key={post._id ?? post.id} post={post} />)}</section>
        ) : (
          <section className="feed-state">
            <div className="feed-state-mark"><UserRound size={20} /></div>
            <h2>{tab === 'posts' ? 'No stories published yet.' : `No ${tab} yet.`}</h2>
            <p>{tab === 'posts' ? 'When this writer publishes, their stories will find a home here.' : 'Stories saved or liked by this account will appear in this list.'}</p>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
