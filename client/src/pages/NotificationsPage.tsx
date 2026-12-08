import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { SiteShell } from '../components/SiteShell';
import { api } from '../lib/api';

type Notice = {
  _id: string;
  type: 'like' | 'comment' | 'follow';
  read: boolean;
  createdAt: string;
  actor?: { displayName?: string; username?: string; avatarUrl?: string };
  post?: { slug?: string; title?: string };
};
type NotificationData = { notifications: Notice[]; unread: number };

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Recently' : date.toLocaleString();
}

export function NotificationsPage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data.data as NotificationData,
  });
  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onMutate: async id => {
      await client.cancelQueries({ queryKey: ['notifications'] });
      const previous = client.getQueryData<NotificationData>(['notifications']);
      if (previous) {
        client.setQueryData<NotificationData>(['notifications'], {
          ...previous,
          unread: Math.max(0, previous.unread - Number(previous.notifications.some(item => item._id === id && !item.read))),
          notifications: previous.notifications.map(item => item._id === id ? { ...item, read: true } : item),
        });
      }
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) client.setQueryData(['notifications'], context.previous);
    },
    onSettled: () => { void client.invalidateQueries({ queryKey: ['notifications'] }); },
  });
  const readAll = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => { void client.invalidateQueries({ queryKey: ['notifications'] }); },
  });
  const items = Array.isArray(query.data?.notifications) ? query.data.notifications : [];
  const sentence = (notice: Notice) => notice.type === 'follow'
    ? 'started following you'
    : notice.type === 'like' ? 'liked your story' : 'responded to your story';

  return (
    <SiteShell>
      <div className="standard-page">
        <div className="page-heading-row">
          <div><p className="eyebrow">YOUR INKWELL</p><h1 className="page-title">Notifications</h1></div>
          <button type="button" className="quiet-button" onClick={() => readAll.mutate()} disabled={!query.data?.unread || readAll.isPending}>
            {readAll.isPending ? 'Marking…' : 'Mark all read'}
          </button>
        </div>
        {readAll.isError && <p className="form-error" role="alert">Couldn’t mark notifications as read. {readAll.error.message}</p>}
        {query.isLoading ? (
          <p className="muted" role="status">Gathering your notifications…</p>
        ) : query.isError ? (
          <section className="feed-state">
            <h2>Notifications couldn’t load.</h2>
            <p>{query.error.message}</p>
            <button type="button" className="secondary-button" onClick={() => void query.refetch()}><RefreshCw size={15} /> Try again</button>
          </section>
        ) : items.length ? (
          <section className="notice-list">
            {items.map(notice => (
              <article className={`notice-row${notice.read ? '' : ' unread'}`} key={notice._id}>
                <Avatar name={notice.actor?.displayName} src={notice.actor?.avatarUrl} size="small" />
                <p>
                  {notice.actor?.username
                    ? <Link to={`/u/${notice.actor.username}`}>{notice.actor.displayName || 'A writer'}</Link>
                    : <strong>{notice.actor?.displayName || 'A writer'}</strong>}
                  {' '}{sentence(notice)}
                  {notice.post?.slug && <>{': '}<Link to={`/post/${encodeURIComponent(notice.post.slug)}`}>{notice.post.title || 'your story'}</Link></>}
                  <small>{formatDate(notice.createdAt)}</small>
                </p>
                {!notice.read && (
                  <button type="button" className="notice-read-button" onClick={() => markRead.mutate(notice._id)} disabled={markRead.isPending} aria-label="Mark notification as read" title="Mark as read">
                    <Check size={14} />
                  </button>
                )}
              </article>
            ))}
            {markRead.isError && <p className="form-error" role="alert">Couldn’t update a notification. {markRead.error.message}</p>}
          </section>
        ) : (
          <section className="feed-state">
            <div className="feed-state-mark"><Bell size={20} /></div>
            <h2>You’re all caught up.</h2>
            <p>When someone responds to your writing or follows your work, you’ll find it here.</p>
            <Link to="/explore" className="secondary-button">Explore stories</Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
