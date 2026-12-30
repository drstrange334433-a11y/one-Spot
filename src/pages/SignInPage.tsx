import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { validateEmail, validatePassword } from '../../shared/validation';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function SignInPage() {
  const { login, signup, publicConfig } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const initialMode = params.get('mode') === 'signup' ? 'signup' : 'login';
  const nextPath = params.get('next') || '/dashboard';
  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error ?? 'Invalid email.');
      return;
    }
    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      setError(pwCheck.error ?? 'Invalid password.');
      return;
    }

    setBusy(true);
    try {
      const profile =
        mode === 'signup'
          ? await signup(emailCheck.normalized!, password, fullName.trim())
          : await login(emailCheck.normalized!, password);
      showToast(mode === 'signup' ? 'Account created!' : 'Welcome back!', 'success');
      if (profile.role === 'admin' && safeNext === '/dashboard') {
        navigate('/admin', { replace: true });
      } else {
        navigate(safeNext, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark">
            <span className="material-symbols-outlined filled text-[20px]">widgets</span>
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink dark:text-ink-dark">
              {mode === 'signup' ? 'Create your account' : 'Log in to OneSpot Tools'}
            </h1>
            <p className="text-xs text-muted dark:text-muted-dark">
              Track short links, host images, and save favorite tools.
            </p>
          </div>
        </div>

        {!publicConfig.hasAdmin && (
          <div className="mb-5 rounded-xl border border-primary/25 bg-primary-container px-4 py-3 text-xs leading-relaxed text-on-primary-container dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-on-primary-container-dark">
            First-run setup: the first account created will automatically become the site
            administrator.
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 rounded-xl border border-line p-1 dark:border-line-dark">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`h-9 rounded-lg text-sm font-medium ${
              mode === 'login'
                ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                : 'text-muted dark:text-muted-dark'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`h-9 rounded-lg text-sm font-medium ${
              mode === 'signup'
                ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                : 'text-muted dark:text-muted-dark'
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Rivera"
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="text-sm font-medium text-ink dark:text-ink-dark"
              >
                Password
              </label>
              {mode === 'login' && (
                <Link
                  to="/reset-password"
                  className="text-xs font-medium text-primary hover:underline dark:text-primary-dark"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
          >
            {busy
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create account'
                : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
}
