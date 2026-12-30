import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CategoryIconTile } from '../components/ToolCard';

interface UserLinkItem {
  id: string;
  code: string;
  targetUrl: string;
  clickCount: number;
  isDisabled: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export function DashboardPage() {
  const { user, favorites } = useAuth();
  const [links, setLinks] = useState<UserLinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ links: UserLinkItem[] }>('/api/links')
      .then((res) => {
        if (active) setLinks(res.links ?? []);
      })
      .catch(() => {
        // ignore
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeLinks = links.filter((l) => !l.isDisabled);
  const totalClicks = links.reduce((sum, l) => sum + (l.clickCount || 0), 0);
  const favoriteTools = favorites
    .map((slug) => TOOL_BY_SLUG.get(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const greetingName = user?.fullName?.split(' ')[0] || user?.email.split('@')[0] || 'there';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            Welcome back, {greetingName}
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Manage your short links, view click stats, and jump into favorite tools.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/tools/link-shortener"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
          >
            <span className="material-symbols-outlined text-[18px]">link</span>
            New Short Link
          </Link>
          <Link
            to="/tools/qr-code"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
          >
            <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
            Create QR
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div>
            <p className="text-xs font-medium text-muted dark:text-muted-dark">Active Short Links</p>
            <p className="mt-1 text-3xl font-bold text-ink dark:text-ink-dark">
              {loading ? '—' : activeLinks.length}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
            <span className="material-symbols-outlined">link</span>
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div>
            <p className="text-xs font-medium text-muted dark:text-muted-dark">Total Clicks</p>
            <p className="mt-1 text-3xl font-bold text-primary dark:text-primary-dark">
              {loading ? '—' : totalClicks.toLocaleString()}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cat-utilities-tint text-cat-utilities dark:bg-cyan-500/20 dark:text-cyan-300">
            <span className="material-symbols-outlined">ads_click</span>
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div>
            <p className="text-xs font-medium text-muted dark:text-muted-dark">Favorite Tools</p>
            <p className="mt-1 text-3xl font-bold text-ink dark:text-ink-dark">
              {favoriteTools.length}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cat-ai-tint text-cat-ai dark:bg-violet-500/20 dark:text-violet-300">
            <span className="material-symbols-outlined filled">star</span>
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-3 dark:border-line-dark dark:bg-surface-dark">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
              Recent Short Links
            </h2>
            <Link
              to="/dashboard/links"
              className="text-sm font-medium text-primary hover:underline dark:text-primary-dark"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-sm text-muted dark:text-muted-dark">Loading links...</p>
          ) : links.length === 0 ? (
            <div className="rounded-xl bg-surface-subtle p-6 text-center dark:bg-surface-subtle-dark">
              <p className="text-sm font-medium text-ink dark:text-ink-dark">
                No short links yet
              </p>
              <p className="mt-1 text-xs text-muted dark:text-muted-dark">
                Create your first short link to start tracking clicks.
              </p>
              <Link
                to="/tools/link-shortener"
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
              >
                Create short link
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line dark:divide-line-dark">
              {links.slice(0, 5).map((link) => (
                <li key={link.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-primary dark:text-primary-dark">
                      {`${window.location.host}/${link.code}`}
                    </p>
                    <p className="truncate text-xs text-muted dark:text-muted-dark">
                      {link.targetUrl}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-ink dark:text-ink-dark">
                      {link.clickCount.toLocaleString()} clicks
                    </span>
                    <Link
                      to={`/dashboard/links/${link.id}`}
                      className="inline-flex h-9 items-center rounded-lg bg-surface-subtle px-3 text-xs font-semibold text-ink hover:bg-primary-container hover:text-primary dark:bg-surface-subtle-dark dark:text-ink-dark"
                    >
                      Stats
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-2 dark:border-line-dark dark:bg-surface-dark">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink dark:text-ink-dark">Favorite Tools</h2>
            <Link
              to="/account"
              className="text-xs font-medium text-muted hover:text-ink dark:text-muted-dark"
            >
              Account
            </Link>
          </div>

          {favoriteTools.length === 0 ? (
            <div className="rounded-xl bg-surface-subtle p-6 text-center dark:bg-surface-subtle-dark">
              <p className="text-sm text-muted dark:text-muted-dark">
                Star any tool to pin it here for quick access.
              </p>
              <Link
                to="/tools"
                className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline dark:text-primary-dark"
              >
                Browse tools
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {favoriteTools.map((tool) => (
                <Link
                  key={tool.slug}
                  to={tool.route}
                  className="flex items-center gap-3 rounded-xl border border-line bg-surface-subtle/50 p-3 hover:border-primary/40 dark:border-line-dark dark:bg-surface-subtle-dark/50"
                >
                  <CategoryIconTile categorySlug={tool.category} icon={tool.icon} size="sm" />
                  <span className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                    {tool.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
