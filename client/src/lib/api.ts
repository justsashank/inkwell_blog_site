import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1', withCredentials: true, headers: { 'Content-Type': 'application/json' } });
let accessToken: string | null = null;
export function setAccessToken(token: string | null): void { accessToken = token; }
api.interceptors.request.use((config) => { if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`; return config; });
let refreshPromise: Promise<string | null> | null = null;
api.interceptors.response.use((response) => response, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || error.config?.url?.includes('/auth/')) throw error;
  const original = error.config; if (!original || original.headers['x-retried']) throw error;
  original.headers['x-retried'] = 'true';
  refreshPromise ??= api.post('/auth/refresh').then((r) => { const token = r.data.data.accessToken as string; setAccessToken(token); return token; }).catch(() => { setAccessToken(null); return null; }).finally(() => { refreshPromise = null; });
  const token = await refreshPromise; if (!token) throw error; original.headers.Authorization = `Bearer ${token}`; return api(original);
});
