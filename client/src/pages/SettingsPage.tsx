import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { SiteShell } from '../components/SiteShell';

type Theme = 'light' | 'dark' | 'system';
function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function SettingsPage() {
  const user = useAuth(state => state.user);
  const updateUser = useAuth(state => state.updateUser);
  const theme = useAuth(state => state.user?.theme ?? 'system');
  const clear = useAuth(state => state.clear);
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [links, setLinks] = useState((user?.links ?? []).join(', '));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy('profile');
    setError('');
    setMessage('');
    try {
      const result = await api.patch('/settings/profile', {
        displayName,
        bio,
        avatarUrl,
        links: links.split(',').map(value => value.trim()).filter(Boolean).slice(0, 5),
      });
      if (user && result.data?.data?.user) updateUser({ ...user, ...result.data.data.user });
      setMessage('Profile saved.');
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setBusy('');
    }
  };
  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setBusy('password');
    setError('');
    try {
      await api.patch('/settings/password', { currentPassword, newPassword });
      await api.post('/auth/logout');
      clear();
      navigate('/login');
    } catch (passwordError) {
      setError(messageOf(passwordError));
    } finally {
      setBusy('');
    }
  };
  const saveTheme = async (value: Theme) => {
    setBusy('theme');
    setError('');
    try {
      await api.patch('/settings/theme', { theme: value });
      localStorage.setItem('inkwell-theme', value);
      if (user) updateUser({ ...user, theme: value });
    } catch (themeError) {
      setError(messageOf(themeError));
    } finally {
      setBusy('');
    }
  };
  const remove = async () => {
    if (!window.confirm('Permanently delete your account and your published stories? This cannot be undone.')) return;
    setBusy('delete');
    setError('');
    try {
      await api.post('/auth/logout');
      await api.delete('/settings/account');
      clear();
      navigate('/register');
    } catch (deleteError) {
      setError(messageOf(deleteError));
    } finally {
      setBusy('');
    }
  };

  return (
    <SiteShell>
      <div className="standard-page settings-page">
        <p className="eyebrow">MAKE IT YOURS</p>
        <h1 className="page-title">Settings</h1>
        <p className="page-intro">Tune your profile and how Inkwell feels to read.</p>
        {error && <p className="form-error settings-error" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}
        <form className="settings-section" onSubmit={save}>
          <h2>Profile</h2>
          <p>Help readers know the person behind the stories.</p>
          <label>Display name<input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={60} required /></label>
          <label>Short bio<textarea value={bio} onChange={event => setBio(event.target.value)} maxLength={280} /></label>
          <label>Avatar image URL<input type="url" value={avatarUrl} onChange={event => setAvatarUrl(event.target.value)} placeholder="https://…" /></label>
          <label>Links (up to five, comma separated)<input value={links} onChange={event => setLinks(event.target.value)} placeholder="https://your-site.com, https://…" /></label>
          <button type="submit" className="primary-button" disabled={Boolean(busy)}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button>
        </form>
        <form className="settings-section" onSubmit={changePassword}>
          <h2>Change password</h2>
          <p>Changing your password will sign you out on this device.</p>
          <label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /></label>
          <label>New password<input type="password" autoComplete="new-password" minLength={10} value={newPassword} onChange={event => setNewPassword(event.target.value)} required /></label>
          <button type="submit" className="secondary-button" disabled={Boolean(busy)}>{busy === 'password' ? 'Updating…' : 'Update password'}</button>
        </form>
        <section className="settings-section">
          <h2>Appearance</h2>
          <p>Choose a calm reading palette, or follow your device setting.</p>
          <div className="theme-options">
            {(['light', 'dark', 'system'] as const).map(option => (
              <button type="button" key={option} aria-pressed={theme === option} disabled={Boolean(busy)} onClick={() => void saveTheme(option)}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </section>
        <section className="settings-section danger-zone">
          <h2>Delete account</h2>
          <p>This permanently removes your account, stories and social activity.</p>
          <button type="button" className="danger-button" onClick={() => void remove()} disabled={Boolean(busy)}>{busy === 'delete' ? 'Deleting…' : 'Delete my account'}</button>
        </section>
      </div>
    </SiteShell>
  );
}
