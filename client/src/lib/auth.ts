import { create } from 'zustand';
import { api, setAccessToken } from './api';
export type SessionUser = { id: string; username: string; email: string; displayName: string; avatarUrl: string; bio: string };
type AuthState = { user: SessionUser | null; ready: boolean; setSession: (user: SessionUser, token: string) => void; clear: () => void; hydrate: () => Promise<void> };
export const useAuth = create<AuthState>((set) => ({ user: null, ready: false,
  setSession: (user, token) => { setAccessToken(token); set({ user, ready: true }); },
  clear: () => { setAccessToken(null); set({ user: null, ready: true }); },
  hydrate: async () => { try { const refreshed = await api.post('/auth/refresh'); setAccessToken(refreshed.data.data.accessToken); const profile = await api.get('/auth/me'); set({ user: profile.data.data.user, ready: true }); } catch { setAccessToken(null); set({ user: null, ready: true }); } },
}));
