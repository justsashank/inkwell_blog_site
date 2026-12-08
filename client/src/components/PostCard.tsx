import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Heart, MessageCircle, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../lib/types';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Avatar } from './Avatar';

type SocialState = { liked: boolean; bookmarked: boolean };

function displayDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function PostCard({ post }: { post: Post }) {
  const client = useQueryClient();
  const user = useAuth(state => state.user);
  const id = post._id ?? post.id;
  const stateKey = ['post-state', id];
  const [shareMessage, setShareMessage] = useState('');
  const stateQuery = useQuery({
    queryKey: stateKey,
    queryFn: async () => (await api.get(`/posts/${id}/social-state`)).data.data as SocialState,
    enabled: Boolean(user),
  });
  const like = useMutation({
    mutationFn: () => api.post(`/posts/${id}/like`),
    onMutate: async () => {
      await client.cancelQueries({ queryKey: stateKey });
      const previous = client.getQueryData<SocialState>(stateKey);
      client.setQueryData<SocialState>(stateKey, { liked: !previous?.liked, bookmarked: previous?.bookmarked ?? false });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) client.setQueryData(stateKey, context.previous);
    },
    onSettled: () => {
      void client.invalidateQueries({ queryKey: stateKey });
      void client.invalidateQueries({ queryKey: ['feed'] });
    },
  });
  const bookmark = useMutation({
    mutationFn: () => api.post(`/posts/${id}/bookmark`),
    onMutate: async () => {
      await client.cancelQueries({ queryKey: stateKey });
      const previous = client.getQueryData<SocialState>(stateKey);
      client.setQueryData<SocialState>(stateKey, { liked: previous?.liked ?? false, bookmarked: !previous?.bookmarked });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) client.setQueryData(stateKey, context.previous);
    },
    onSettled: () => void client.invalidateQueries({ queryKey: stateKey }),
  });

  useEffect(() => {
    if (!shareMessage) return;
    const timer = window.setTimeout(() => setShareMessage(''), 2600);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);

  const author = post.author;
  const liked = stateQuery.data?.liked ?? false;
  const bookmarked = stateQuery.data?.bookmarked ?? false;
  const actionError = like.isError || bookmark.isError || stateQuery.isError;
  const share = async () => {
    const url = new URL(`/post/${encodeURIComponent(post.slug)}`, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
        setShareMessage('Story shared');
      } else {
        await navigator.clipboard.writeText(url);
        setShareMessage('Link copied');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareMessage('Could not share this link');
    }
  };
  const socialUnavailable = !user || stateQuery.isLoading || stateQuery.isError;

  return (
    <article className={`post-card${post.coverImage ? ' has-cover' : ' text-only'}`}>
      <div className="post-byline">
        <Avatar name={author?.displayName} src={author?.avatarUrl} size="small" />
        {author?.username ? <Link to={`/u/${author.username}`}>{author.displayName || 'Inkwell writer'}</Link> : <span>{author?.displayName || 'Inkwell writer'}</span>}
        {displayDate(post.publishedAt) && <><span className="dot-sep" aria-hidden="true">·</span><time dateTime={post.publishedAt}>{displayDate(post.publishedAt)}</time></>}
      </div>
      <Link className="post-card-main" to={`/post/${encodeURIComponent(post.slug)}`}>
        <div className="post-copy">
          <h2>{post.title || 'Untitled story'}</h2>
          {post.excerpt && <p>{post.excerpt}</p>}
          <div className="post-meta">
            <span>{Number.isFinite(post.readTime) && post.readTime > 0 ? post.readTime : 1} min read</span>
            {Array.isArray(post.tags) && post.tags.slice(0, 2).map(tag => <span className="tag" key={tag}>{tag}</span>)}
          </div>
        </div>
        {post.coverImage && <img className="post-cover" src={post.coverImage} loading="lazy" alt="" />}
      </Link>
      <div className="post-actions">
        <button type="button" className={liked ? 'is-active' : ''} onClick={() => like.mutate()} aria-label={liked ? 'Unlike story' : 'Like story'} aria-pressed={liked} disabled={socialUnavailable}>
          <Heart size={15} fill={liked ? 'currentColor' : 'none'} /><span>{Number.isFinite(post.likesCount) ? post.likesCount : 0}</span>
        </button>
        <Link to={`/post/${encodeURIComponent(post.slug)}#comments`} aria-label={`${Number.isFinite(post.commentsCount) ? post.commentsCount : 0} comments`}>
          <MessageCircle size={15} /><span>{Number.isFinite(post.commentsCount) ? post.commentsCount : 0}</span>
        </Link>
        <button type="button" className={bookmarked ? 'is-active' : ''} onClick={() => bookmark.mutate()} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark story'} aria-pressed={bookmarked} disabled={socialUnavailable}>
          <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
        <button type="button" onClick={() => void share()} aria-label="Share story"><Share2 size={15} /></button>
        {actionError && <span className="action-feedback" role="status">Sign in or try again to update this story.</span>}
        {shareMessage && <span className="share-feedback" role="status" aria-live="polite">{shareMessage}</span>}
      </div>
    </article>
  );
}
