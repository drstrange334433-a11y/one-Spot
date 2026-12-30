import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { validateAlias, validateShortenUrl } from '../../shared/validation';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ToolPageHeader } from '../components/ToolCard';

export function LinkShortenerPage() {
  const tool = TOOL_BY_SLUG.get('link-shortener')!;
  const { user, publicConfig } = useAuth();
  const navigate = useNavigate();

  const [targetUrl, setTargetUrl] = useState(() => new URLSearchParams(window.location.search).get('target') ?? '');
  const [alias, setAlias] = useState(() => new URLSearchParams(window.location.search).get('alias') ?? '');
  const [password, setPassword] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const anonBlocked = !user && !publicConfig.allowAnonymousShortLinks;
  const previewCode = alias.trim() || 'your-link';
  const previewUrl = `${window.location.origin}/${previewCode}`;
  const makeAlias = () => {
    const words = ['share', 'spark', 'go', 'click', 'spot', 'hello'];
    const word = words[Math.floor(Math.random() * words.length)];
    const suffix = Math.random().toString(36).slice(2, 6);
    setAlias(`${word}-${suffix}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const urlCheck = validateShortenUrl(targetUrl, { selfHost: window.location.host });
    if (!urlCheck.valid) {
      setError(urlCheck.error ?? 'Invalid URL.');
      return;
    }

    const aliasCheck = validateAlias(alias);
    if (!aliasCheck.valid) {
      setError(aliasCheck.error ?? 'Invalid alias.');
      return;
    }

    setBusy(true);
    try {
      const res = await apiFetch<{
        id: string;
        code: string;
        targetUrl: string;
        expiresAt: string | null;
        hasPassword: boolean;
      }>('/api/links', {
        method: 'POST',
        body: JSON.stringify({
          targetUrl: urlCheck.normalized,
          alias: aliasCheck.normalized || undefined,
          password: password.trim() || undefined,
          expiresAt: expiresAt || undefined,
        }),
      });
      navigate('/tools/link-shortener/result', { state: { link: res } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not shorten this link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      {anonBlocked && (
        <div className="mb-6 rounded-2xl border border-warning/30 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          Anonymous link creation is currently turned off.{' '}
          <Link to="/login?next=/tools/link-shortener" className="font-semibold underline">
            Sign in
          </Link>{' '}
          to create a short link.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark"
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="shorten-url"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Paste your long URL
            </label>
            <input
              id="shorten-url"
              type="text"
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="Paste any long URL (up to 8,192 characters)"
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark dark:placeholder:text-muted-dark"
            />
          </div>

          <div>
            <label
              htmlFor="shorten-alias"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Customize your short link (optional)
            </label>
            <div className="flex overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-bg-dark">
              <span className="flex shrink-0 items-center border-r border-line bg-surface-subtle px-3 text-xs text-muted dark:border-line-dark dark:bg-surface-subtle-dark dark:text-muted-dark">
                {window.location.host}/
              </span>
              <input
                id="shorten-alias"
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32))}
                placeholder="my-custom-link"
                maxLength={32}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-ink placeholder:text-muted focus:outline-none dark:text-ink-dark"
              />
            </div>
            <p className="mt-1 text-xs text-muted dark:text-muted-dark">
              Leave blank for an automatic short link. Or choose 3–32 letters, numbers, hyphens, or underscores.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted dark:text-muted-dark">Quick aliases:</span>
              {['whatsapp', 'messenger', 'instagram', 'facebook', 'tiktok', 'youtube', 'telegram'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAlias(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    alias === preset
                      ? 'border-primary bg-primary-container text-primary dark:border-primary-dark dark:bg-primary-container-dark/50 dark:text-primary-dark'
                      : 'border-line bg-surface text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted dark:text-muted-dark">
              Your short link uses this site's domain and redirects visitors to the destination URL. You can change the ending any time before creating it.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              aria-expanded={showOptions}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline dark:text-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">
                {showOptions ? 'expand_less' : 'tune'}
              </span>
              {showOptions ? 'Hide password and expiry settings' : 'Password protection or expiry'}
            </button>
          </div>

          {showOptions && (
            <div className="animate-surface-enter space-y-4 rounded-xl border border-line bg-surface-subtle/60 p-4 dark:border-line-dark dark:bg-surface-subtle-dark/60">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="shorten-password"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Password protection (optional)
                  </label>
                  <input
                    id="shorten-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Require a passcode"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  />
                </div>
                <div>
                  <label
                    htmlFor="shorten-expiry"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Expiration date (optional)
                  </label>
                  <input
                    id="shorten-expiry"
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || anonBlocked}
            className="create-link-button flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark dark:hover:bg-primary-hover-dark"
          >
            <span className="material-symbols-outlined text-[18px]">link</span>
            {busy ? 'Creating short link...' : 'Shorten link'}
          </button>
        </div>
      </form>

      {!user && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-primary-container p-5 sm:flex-row sm:items-center dark:border-primary-dark/30 dark:bg-primary-container-dark/40">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary dark:bg-surface-dark dark:text-primary-dark">
              <span className="material-symbols-outlined text-[20px]">bar_chart</span>
            </span>
            <div>
              <p className="text-sm font-semibold text-on-primary-container dark:text-on-primary-container-dark">
                Track clicks on your links
              </p>
              <p className="text-xs text-muted dark:text-muted-dark">
                Create a free account to manage links, view daily clicks, and edit destinations.
              </p>
            </div>
          </div>
          <Link
            to="/login?mode=signup&next=/tools/link-shortener"
            className="inline-flex h-10 shrink-0 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
          >
            Sign up free
          </Link>
        </div>
      )}
    </div>
  );
}
