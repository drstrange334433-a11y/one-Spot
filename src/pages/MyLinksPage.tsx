import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';

interface LinkRow {
  id: string;
  code: string;
  targetUrl: string;
  clickCount: number;
  isDisabled: boolean;
  hasPassword: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export function MyLinksPage() {
  const { showToast } = useToast();
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<LinkRow | null>(null);
  const [editTarget, setEditTarget] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ links: LinkRow[] }>('/api/links');
      setLinks(res.links ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = links.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return l.code.toLowerCase().includes(q) || l.targetUrl.toLowerCase().includes(q);
  });

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${code}`);
      showToast('Short link copied', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ link: LinkRow }>(`/api/links/${encodeURIComponent(editing.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ targetUrl: editTarget }),
      });
      setLinks((prev) => prev.map((l) => (l.id === editing.id ? res.link : l)));
      setEditing(null);
      showToast('Destination updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/links/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setLinks((prev) => prev.filter((l) => l.id !== id));
      showToast('Link deleted', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            My Links
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Search, edit, inspect analytics, or remove your short links.
          </p>
        </div>
        <Link
          to="/tools/link-shortener"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
        >
          <span className="material-symbols-outlined text-[18px]">add_link</span>
          New Short Link
        </Link>
      </div>

      <div className="mt-6">
        <label htmlFor="my-links-search" className="sr-only">
          Search your links
        </label>
        <input
          id="my-links-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by alias or destination URL..."
          className="h-11 w-full max-w-md rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        />
      </div>

      {loading ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark">
          Loading your links...
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-10 text-center shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
            <span className="material-symbols-outlined text-[24px]">link_off</span>
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink dark:text-ink-dark">
            {query ? 'No matching links' : 'No short links yet'}
          </h2>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            {query
              ? 'Try another search term.'
              : 'Shorten your first URL to track clicks and manage it here.'}
          </p>
          {!query && (
            <Link
              to="/tools/link-shortener"
              className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
            >
              Create short link
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((link) => (
            <div
              key={link.id}
              className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between dark:border-line-dark dark:bg-surface-dark"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-primary dark:text-primary-dark">
                    {`${window.location.host}/${link.code}`}
                  </span>
                  {link.hasPassword && (
                    <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-muted dark:bg-surface-subtle-dark dark:text-muted-dark">
                      Protected
                    </span>
                  )}
                  {link.isDisabled && (
                    <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger dark:bg-red-950/40 dark:text-red-300">
                      Disabled
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-muted dark:text-muted-dark">
                  {link.targetUrl}
                </p>
                <p className="mt-1 text-xs text-muted dark:text-muted-dark">
                  <strong className="text-ink dark:text-ink-dark">
                    {link.clickCount.toLocaleString()}
                  </strong>{' '}
                  clicks · Created {new Date(link.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(link.code)}
                  className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
                >
                  Copy
                </button>
                <Link
                  to={`/dashboard/links/${link.id}`}
                  className="inline-flex h-9 items-center rounded-lg bg-primary-container px-3 text-xs font-semibold text-primary dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark"
                >
                  Stats
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(link);
                    setEditTarget(link.targetUrl);
                  }}
                  className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(link.id)}
                  className="inline-flex h-9 items-center rounded-lg border border-danger/30 px-3 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit destination URL">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-dest"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Destination URL
            </label>
            <input
              id="edit-dest"
              type="url"
              required
              value={editTarget}
              onChange={(e) => setEditTarget(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-10 rounded-xl border border-line px-4 text-sm font-medium text-ink dark:border-line-dark dark:text-ink-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
