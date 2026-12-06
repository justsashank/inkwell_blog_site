import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/auth';
const AuthPage = lazy(() => import('./pages/AuthPage').then(m => ({default: m.AuthPage})));
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({default: m.HomePage})));
const EditorPage = lazy(() => import('./pages/EditorPage').then(m => ({default: m.EditorPage})));
function Guard({children}:{children:ReactNode}){const user=useAuth(s=>s.user);const ready=useAuth(s=>s.ready);if(!ready)return <div className="boot-screen">inkwell</div>;return user?children:<Navigate to="/login" replace/>}
export default function App(){const hydrate=useAuth(s=>s.hydrate);useEffect(()=>{void hydrate()},[hydrate]);return <BrowserRouter><Suspense fallback={<div className="boot-screen">inkwell</div>}><Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/" element={<Guard><HomePage/></Guard>}/><Route path="/write" element={<Guard><EditorPage/></Guard>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense></BrowserRouter>}
