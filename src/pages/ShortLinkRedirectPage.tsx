import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { isSafeHttpUrl } from '../../shared/validation';
import { apiFetch, ApiError } from '../lib/api';

type ResolveState =
  | { status: 'loading' }
  | { status: 'protected'; code: string; error?: string }
  | { status: 'unavailable'; reason: 'expired' | 'disabled' | 'not_found' }
  | { status: 'redirecting'; targetUrl: string };

export function ShortLinkRedirectPage() {
  const { code } = useParams();
  const [state, setState] = useState<ResolveState>({ status: 'loading' });
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolve = async (pw?: string) => {
    if (!code) {
      setState({ status: 'unavailable', reason: 'not_found' });
      return;
    }
    try {
      const res = await apiFetch<{
        status: 'ok' | 'password_required';
        targetUrl?: string;
      }>('/api/links/resolve', {
        method: 'POST',
        body: JSON.stringify({ code, password: pw || undefined }),
      });

      if (res.status === 'password_required') {
        setState({ status: 'protected', code });
        return;
      }

      if (res.targetUrl && isSafeHttpUrl(res.targetUrl)) {
        setState({ status: 'redirecting', targetUrl: res.targetUrl });
        window.location.replace(res.targetUrl);
      } else {
        setState({ status: 'unavailable', reason: 'not_found' });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'wrong_password') {
          setState({ status: 'protected', code, error: 'Incorrect password. Please try again.' });
          return;
        }
        if (err.code === 'expired') {
          setState({ status: 'unavailable', reason: 'expired' });
          return;
        }
        if (err.code === 'disabled') {
          setState({ status: 'unavailable', reason: 'disabled' });
          return;
        }
      }
      setState({ status: 'unavailable', reason: 'not_found' });
    }
  };

  useEffect(() => {
    setState({ status: 'loading' });
    void resolve();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setState((prev) =>
        prev.status === 'protected' ? { ...prev, error: 'Enter the link password.' } : prev
      );
      return;
    }
    setSubmitting(true);
    await resolve(password);
    setSubmitting(false);
  };

  if (state.status === 'loading' || state.status === 'redirecting') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
          <span className="material-symbols-outlined animate-spin text-[28px]">
            progress_activity
          </span>
        </span>
        <h1 className="mt-5 text-xl font-semibold text-ink dark:text-ink-dark">
          {state.status === 'redirecting' ? 'Redirecting you now...' : 'Opening short link...'}
        </h1>
        {state.status === 'redirecting' && (
          <a
            href={state.targetUrl}
            className="mt-3 text-sm font-medium text-primary hover:underline dark:text-primary-dark"
          >
            Click here if you are not redirected automatically
          </a>
        )}
      </div>
    );
  }

  if (state.status === 'protected') {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </span>
          <h1 className="mt-4 text-2xl font-bold text-ink dark:text-ink-dark">
            Password required
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            The short link <strong className="text-ink dark:text-ink-dark">/{state.code}</strong> is
            protected. Enter the passcode to continue.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="unlock-password"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Passcode
              </label>
              <input
                id="unlock-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter link password"
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>

            {state.error && (
              <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
            >
              {submitting ? 'Checking...' : 'Unlock & continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const info =
    state.reason === 'expired'
      ? {
          icon: 'schedule',
          title: 'This link has expired',
          desc: 'The expiration date set by the link owner has passed.',
        }
      : state.reason === 'disabled'
        ? {
            icon: 'block',
            title: 'Link unavailable',
            desc: 'This link has been disabled for safety or by its owner.',
          }
        : {
            icon: 'link_off',
            title: 'Short link not found',
            desc: `We could not find a link matching "/${code ?? ''}".`,
          };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-300">
        <span className="material-symbols-outlined text-[28px]">{info.icon}</span>
      </span>
      <h1 className="mt-5 text-2xl font-bold text-ink dark:text-ink-dark">{info.title}</h1>
      <p className="mt-2 text-sm text-muted dark:text-muted-dark">{info.desc}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/tools/link-shortener"
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
        >
          Shorten a link
        </Link>
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-medium text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
