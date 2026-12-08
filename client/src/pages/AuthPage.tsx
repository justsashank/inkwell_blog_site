import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { ArrowRight, BookOpen } from 'lucide-react';
=======
import { ArrowRight, Leaf } from 'lucide-react';
>>>>>>> 5fff9de (Update existing project files)
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from '@inkwell/shared';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

type Props = { mode: 'login' | 'register' };
export function AuthPage({ mode }: Props) {
  const isRegister = mode === 'register'; const navigate = useNavigate(); const setSession = useAuth((s) => s.setSession); const [serverError, setServerError] = useState('');
  const login = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
  const register = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });
  const submit = async (values: LoginInput | RegisterInput) => { setServerError(''); try { const { data } = await api.post(`/auth/${mode}`, values); setSession(data.data.user, data.data.accessToken); navigate('/'); } catch (e) { setServerError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message ?? 'Unable to sign in right now. Please try again.'); } };
<<<<<<< HEAD
  return <main className="auth-shell"><Link to="/" className="wordmark"><span className="mark"><BookOpen size={18}/></span> inkwell</Link><section className="auth-panel"><p className="eyebrow">A quieter corner of the internet</p><h1>{isRegister ? 'Make room for your words.' : 'Welcome back.'}</h1><p className="auth-intro">{isRegister ? 'Create an account and begin collecting your thoughts in one thoughtful place.' : 'Pick up where your reading and writing left off.'}</p>
=======
  return <main className="auth-shell"><Link to="/" className="wordmark"><span className="mark"><Leaf size={17} strokeWidth={1.7}/></span> inkwell</Link><section className="auth-panel"><p className="eyebrow">A quieter corner of the internet</p><h1>{isRegister ? 'Make room for your words.' : 'Welcome back.'}</h1><p className="auth-intro">{isRegister ? 'Create an account and begin collecting your thoughts in one thoughtful place.' : 'Pick up where your reading and writing left off.'}</p>
>>>>>>> 5fff9de (Update existing project files)
  {isRegister ? <form onSubmit={register.handleSubmit(submit)} className="auth-form"><Field label="Your name" error={register.formState.errors.displayName?.message}><input autoComplete="name" placeholder="Mira Sen" {...register.register('displayName')}/></Field><Field label="Username" error={register.formState.errors.username?.message}><input autoComplete="username" placeholder="mira-writes" {...register.register('username')}/></Field><Field label="Email address" error={register.formState.errors.email?.message}><input type="email" autoComplete="email" placeholder="you@example.com" {...register.register('email')}/></Field><Field label="Password" error={register.formState.errors.password?.message}><input type="password" autoComplete="new-password" placeholder="At least 10 characters" {...register.register('password')}/></Field><ErrorText>{serverError}</ErrorText><button className="primary-button" disabled={register.formState.isSubmitting}>{register.formState.isSubmitting ? 'Creating account…' : 'Create account'}<ArrowRight size={16}/></button></form> : <form onSubmit={login.handleSubmit(submit)} className="auth-form"><Field label="Email address" error={login.formState.errors.email?.message}><input type="email" autoComplete="email" placeholder="you@example.com" {...login.register('email')}/></Field><Field label="Password" error={login.formState.errors.password?.message}><input type="password" autoComplete="current-password" placeholder="Your password" {...login.register('password')}/></Field><div className="forgot"><Link to="/forgot-password">Forgot password?</Link></div><ErrorText>{serverError}</ErrorText><button className="primary-button" disabled={login.formState.isSubmitting}>{login.formState.isSubmitting ? 'Signing in…' : 'Sign in'}<ArrowRight size={16}/></button></form>}
  <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Inkwell?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p></section><p className="auth-footnote">Thoughtful words deserve a thoughtful home.</p></main>;
}
function Field({label,error,children}:{label:string;error?:string;children:ReactNode}){return <label className="field"><span>{label}</span>{children}{error&&<small>{error}</small>}</label>}
function ErrorText({children}:{children:string}){return children?<p role="alert" className="form-error">{children}</p>:null}
