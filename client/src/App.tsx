import { lazy, Suspense, useEffect, type ReactNode } from 'react';
<<<<<<< HEAD
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/auth';
const AuthPage = lazy(() => import('./pages/AuthPage').then(m => ({default: m.AuthPage})));
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({default: m.HomePage})));
const EditorPage = lazy(() => import('./pages/EditorPage').then(m => ({default: m.EditorPage})));
function Guard({children}:{children:ReactNode}){const user=useAuth(s=>s.user);const ready=useAuth(s=>s.ready);if(!ready)return <div className="boot-screen">inkwell</div>;return user?children:<Navigate to="/login" replace/>}
export default function App(){const hydrate=useAuth(s=>s.hydrate);useEffect(()=>{void hydrate()},[hydrate]);return <BrowserRouter><Suspense fallback={<div className="boot-screen">inkwell</div>}><Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/" element={<Guard><HomePage/></Guard>}/><Route path="/write" element={<Guard><EditorPage/></Guard>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense></BrowserRouter>}
=======
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({default: m.LandingPage})));
const AuthPage = lazy(() => import('./pages/AuthPage').then(m => ({default: m.AuthPage})));
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({default: m.HomePage})));
const EditorPage = lazy(() => import('./pages/EditorPage').then(m => ({default: m.EditorPage})));
const SearchPage = lazy(() => import('./pages/SearchPage').then(m => ({default: m.SearchPage})));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({default: m.ProfilePage})));
const PostPage = lazy(() => import('./pages/PostPage').then(m => ({default: m.PostPage})));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then(m => ({default: m.NotificationsPage})));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({default: m.SettingsPage})));
const ForgotPasswordPage = lazy(() => import('./pages/PasswordResetPage').then(m => ({default: m.ForgotPasswordPage})));
const ResetPasswordPage = lazy(() => import('./pages/PasswordResetPage').then(m => ({default: m.ResetPasswordPage})));
const StoriesPage = lazy(() => import('./pages/StoriesPage').then(m => ({default: m.StoriesPage})));
const ExplorePage = lazy(() => import('./pages/ExplorePage').then(m => ({default: m.ExplorePage})));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage').then(m => ({default: m.BookmarksPage})));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({default: m.NotFoundPage})));
function Guard({children}:{children:ReactNode}){const user=useAuth(s=>s.user);const ready=useAuth(s=>s.ready);if(!ready)return <div className="boot-screen">inkwell</div>;return user?children:<Navigate to="/login" replace/>}

function HomeRoute() {
  const user = useAuth(state => state.user);
  const ready = useAuth(state => state.ready);
  if (!ready) return <div className="boot-screen">inkwell</div>;
  return user ? <HomePage /> : <LandingPage />;
}

function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();
  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
}

export default function App(){const hydrate=useAuth(s=>s.hydrate);const theme=useAuth(s=>s.user?.theme);useEffect(()=>{void hydrate()},[hydrate]);useEffect(()=>{const selected=theme??localStorage.getItem('inkwell-theme')??'system';const dark=selected==='dark'||(selected==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark)},[theme]);return <BrowserRouter><RouteErrorBoundary><Suspense fallback={<div className="boot-screen">inkwell</div>}><Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/reset-password" element={<ResetPasswordPage/>}/><Route path="/" element={<HomeRoute/>}/><Route path="/write" element={<Guard><EditorPage/></Guard>}/><Route path="/write/:id" element={<Guard><EditorPage/></Guard>}/><Route path="/create" element={<Guard><EditorPage/></Guard>}/><Route path="/edit/:id" element={<Guard><EditorPage/></Guard>}/><Route path="/stories" element={<Guard><StoriesPage/></Guard>}/><Route path="/discover" element={<ExplorePage/>}/><Route path="/explore" element={<ExplorePage/>}/><Route path="/search" element={<SearchPage/>}/><Route path="/bookmarks" element={<Guard><BookmarksPage/></Guard>}/><Route path="/u/:username" element={<ProfilePage/>}/><Route path="/p/:slug" element={<PostPage/>}/><Route path="/post/:slug" element={<PostPage/>}/><Route path="/notifications" element={<Guard><NotificationsPage/></Guard>}/><Route path="/settings" element={<Guard><SettingsPage/></Guard>}/><Route path="*" element={<NotFoundPage/>}/></Routes></Suspense></RouteErrorBoundary></BrowserRouter>}
>>>>>>> 5fff9de (Update existing project files)
