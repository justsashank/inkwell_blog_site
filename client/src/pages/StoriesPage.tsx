import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Feather, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';
import type { Post } from '../lib/types';

function dateLabel(value?: string) {
  if (!value) return 'Recently';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Recently' : date.toLocaleDateString();
}

export function StoriesPage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['my-stories'],
    queryFn: async () => (await api.get('/posts/mine')).data.data.posts as Post[],
  });
  const action = useMutation({
    mutationFn: async ({ id, kind }: { id: string; kind: 'unpublish' | 'delete' }) => kind === 'delete'
      ? api.delete(`/posts/${id}`)
      : api.post(`/posts/${id}/unpublish`),
    onSuccess: () => { void client.invalidateQueries({ queryKey: ['my-stories'] }); },
  });
  const posts = Array.isArray(query.data) ? query.data : [];

  return (
    <SiteShell>
      <div className="standard-page">
        <div className="page-heading-row">
          <div><p className="eyebrow">YOUR WRITING DESK</p><h1 className="page-title">Your stories</h1></div>
          <Link to="/create" className="write-link"><Feather size={15} /> New story</Link>
        </div>
        {action.isError && <p className="form-error" role="alert">That story couldn’t be updated. {action.error.message}</p>}
        {query.isLoading ? (
          <p className="muted" role="status">Loading your stories…</p>
        ) : query.isError ? (
          <section className="feed-state">
            <h2>Your writing desk couldn’t open.</h2>
            <p>{query.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void query.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        ) : posts.length ? (
          posts.map(post => {
            const id = post._id ?? post.id;
            return (
              <article className="story-row" key={id}>
                <div>
                  <span className={`status-label ${post.status}`}>{post.status}</span>
                  <h2>{post.title || 'Untitled draft'}</h2>
                  <p>{post.excerpt || 'No excerpt yet.'}</p>
                  <small>Edited {dateLabel(post.updatedAt ?? post.createdAt)}</small>
                </div>
                <div className="story-row-actions">
                  <Link to={`/edit/${id}`}>Edit</Link>
                  {post.status === 'published' && <button type="button" disabled={action.isPending} onClick={() => action.mutate({ id, kind: 'unpublish' })}>Unpublish</button>}
                  <button type="button" disabled={action.isPending} onClick={() => { if (window.confirm('Delete this story permanently?')) action.mutate({ id, kind: 'delete' }); }}>Delete</button>
                </div>
              </article>
            );
          })
        ) : (
          <section className="feed-state">
            <div className="feed-state-mark"><Feather size={20} /></div>
            <h2>Your first story is waiting.</h2>
            <p>Start with an idea, a question, or something you noticed today.</p>
            <Link className="secondary-button" to="/create">Write a story</Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
