import { Link, NavLink, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Compass,
  Feather,
  Leaf,
  LogOut,
  Search,
  Settings,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Avatar } from './Avatar';

export function SiteShell({ children }: { children: ReactNode }) {
  const user = useAuth(state => state.user);
  const clear = useAuth(state => state.clear);
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const notifications = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data.data,
    enabled: Boolean(user),
    refetchInterval: 60_000,
  });
  const logout = async () => {
    setLogoutError('');
    try {
      await api.post('/auth/logout');
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Could not sign out. Please try again.');
      return;
    }
    clear();
    navigate('/login');
  };
  const unread = Number(notifications.data?.unread ?? 0);

  return (
    <div className="site-shell">
      <aside className="desktop-sidebar" aria-label="Primary navigation">
        <div className="sidebar-brand">
          <Link to="/" className="wordmark">
            <span className="mark"><Leaf size={17} strokeWidth={1.7} /></span>
            inkwell
          </Link>
        </div>
        <Link className="sidebar-search" to="/search">
          <Search size={16} />
          <span>Search stories and writers</span>
        </Link>
        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}>
            <BookOpen size={18} /> Your feed
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}>
            <Compass size={18} /> Explore
          </NavLink>
          <NavLink to="/notifications" className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}>
            <Bell size={18} /> Notifications
            {unread > 0 && <span className="sidebar-count">{unread > 9 ? '9+' : unread}</span>}
          </NavLink>
          <NavLink to="/bookmarks" className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}>
            <Bookmark size={18} /> Saved stories
          </NavLink>
          {user && (
            <NavLink to="/stories" className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}>
              <Feather size={18} /> Your writing
            </NavLink>
          )}
        </nav>
        <Link className="create-link" to="/create"><Feather size={16} /> Write a story</Link>
        <div className="sidebar-spacer" />
        {user ? (
          <>
            <Link className="sidebar-profile" to={`/u/${user.username}`}>
              <Avatar name={user.displayName} src={user.avatarUrl} size="small" />
              <span className="sidebar-profile-copy">
                <strong>{user.displayName}</strong>
                <span>@{user.username}</span>
              </span>
            </Link>
            <div className="sidebar-tools">
              <Link to="/settings"><Settings size={15} /> Settings</Link>
              <button onClick={() => void logout()}><LogOut size={15} /> Sign out</button>
            </div>
          </>
        ) : (
          <Link className="sidebar-nav-link" to="/login"><UserRound size={18} /> Sign in</Link>
        )}
      </aside>

      <div className="shell-center">
        <header className="topbar">
          <div className="topbar-greeting">
            <span>A quieter corner of the internet</span>
            <strong>Good writing lives here.</strong>
          </div>
          <div className="top-actions">
            <Link className="top-action" to="/search" aria-label="Search">
              <Search size={17} />
            </Link>
            <Link className="top-action" to="/notifications" aria-label="Notifications">
              <Bell size={17} />
              {unread > 0 && <i className="unread-dot" />}
            </Link>
            {user && (
              <details className="account-menu">
                <summary aria-label="Account menu">
                  <Avatar name={user.displayName} src={user.avatarUrl} size="small" />
                </summary>
                <div className="account-popover">
                  <Link to={`/u/${user.username}`}><UserRound size={15} /> My profile</Link>
                  <Link to="/stories"><Feather size={15} /> Your writing</Link>
                  <Link to="/settings"><Settings size={15} /> Settings</Link>
                  <button onClick={() => void logout()}><LogOut size={15} /> Sign out</button>
                </div>
              </details>
            )}
          </div>
        </header>
        <main className="shell-content">
          {logoutError && <p className="form-error logout-error" role="alert">{logoutError}</p>}
          {children}
        </main>
      </div>

      <aside className="right-rail" aria-label="Inkwell notes">
        <section className="right-rail-panel">
          <p className="eyebrow">THE INKWELL NOTE</p>
          <h2>Make room for a thought.</h2>
          <p>Follow the ideas that stay with you. Read at your pace. Write when you have something worth sharing.</p>
          <Link className="right-rail-link" to="/explore">Find something new <span aria-hidden="true">→</span></Link>
        </section>
        <hr className="right-rail-rule" />
        <p className="right-rail-label">A good place to begin</p>
        <nav className="rail-shortcuts">
          <Link to="/explore"><Compass size={15} /> Explore new writing</Link>
          <Link to="/search"><Search size={15} /> Find a writer</Link>
          <Link to="/create"><Feather size={15} /> Start a story</Link>
        </nav>
        <p className="rail-footnote">Inkwell is better when it leaves a little space to think.</p>
      </aside>

      <nav className="mobile-tabs" aria-label="Mobile navigation">
        <NavLink to="/" end><BookOpen size={18} /><span>Feed</span></NavLink>
        <NavLink to="/explore"><Compass size={18} /><span>Explore</span></NavLink>
        <NavLink className="create-tab" to="/create"><Feather size={18} /><span>Write</span></NavLink>
        <NavLink to="/bookmarks"><Bookmark size={18} /><span>Saved</span></NavLink>
        <NavLink to={user ? `/u/${user.username}` : '/login'}><UserRound size={18} /><span>You</span></NavLink>
      </nav>
    </div>
  );
}
