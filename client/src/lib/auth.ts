import { create } from 'zustand';
import { api, setAccessToken } from './api';
<<<<<<< HEAD
export type SessionUser = { id: string; username: string; email: string; displayName: string; avatarUrl: string; bio: string };
type AuthState = { user: SessionUser | null; ready: boolean; setSession: (user: SessionUser, token: string) => void; clear: () => void; hydrate: () => Promise<void> };
export const useAuth = create<AuthState>((set) => ({ user: null, ready: false,
  setSession: (user, token) => { setAccessToken(token); set({ user, ready: true }); },
  clear: () => { setAccessToken(null); set({ user: null, ready: true }); },
  hydrate: async () => { try { const refreshed = await api.post('/auth/refresh'); setAccessToken(refreshed.data.data.accessToken); const profile = await api.get('/auth/me'); set({ user: profile.data.data.user, ready: true }); } catch { setAccessToken(null); set({ user: null, ready: true }); } },
=======
export type SessionUser = { id: string; username: string; email: string; displayName: string; avatarUrl: string; bio: string; links?: string[]; theme?: 'light'|'dark'|'system' };
type AuthState = { user: SessionUser | null; ready: boolean; setSession: (user: SessionUser, token: string) => void; updateUser: (user: SessionUser) => void; clear: () => void; hydrate: () => Promise<void> };
let hydrationPromise: Promise<void> | null = null;
export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  setSession: (user, token) => { setAccessToken(token); set({ user, ready: true }); },
  updateUser: (user) => set({ user }),
  clear: () => { setAccessToken(null); set({ user: null, ready: true }); },
  hydrate: async () => {
    if (hydrationPromise) return hydrationPromise;
    hydrationPromise = (async () => {
      try {
        const refreshed = await api.post('/auth/refresh');
        setAccessToken(refreshed.data.data.accessToken);
        const profile = await api.get('/auth/me');
        set({ user: profile.data.data.user, ready: true });
      } catch {
        setAccessToken(null);
        set({ user: null, ready: true });
      } finally { hydrationPromise = null; }
    })();
    return hydrationPromise;
  },
>>>>>>> 5fff9de (Update existing project files)
}));
