import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../../shared/tools';
import { validateEmail } from '../../shared/validation';
import { apiFetch } from '../lib/api';

export function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    const check = validateEmail(email);
    if (!check.valid) {
      setError(check.error ?? 'Invalid email.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/reset-request', {
        method: 'POST',
        body: JSON.stringify({ email: check.normalized }),
      });
      setStatusMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request a password reset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
          <span className="material-symbols-outlined text-[22px]">lock_reset</span>
        </span>
        <h1 className="mt-4 text-2xl font-bold text-ink dark:text-ink-dark">Reset password</h1>
        <p className="mt-1.5 text-sm text-muted dark:text-muted-dark">
          Enter your email address and we will send recovery instructions if email delivery is
          configured.
        </p>

        {statusMessage ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-primary/20 bg-primary-container p-4 text-sm text-on-primary-container dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-on-primary-container-dark">
              {statusMessage}
            </div>
            <p className="text-xs text-muted dark:text-muted-dark">
              Need help? Contact {SUPPORT_EMAIL}.
            </p>
            <Link
              to="/login"
              className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
            >
              Back to Log in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
              {busy ? 'Submitting...' : 'Send reset link'}
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="text-sm font-medium text-primary hover:underline dark:text-primary-dark"
              >
                Back to Log in
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
