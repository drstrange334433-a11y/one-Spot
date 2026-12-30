import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/AdminLayout';

interface AdminLinkRow {
  id: string;
  code: string;
  targetUrl: string;
  ownerEmail: string | null;
  clickCount: number;
  isDisabled: boolean;
  createdAt: string;
}

interface ReportRow {
  id: string;
  targetUrl: string;
  reason: string;
  details: string;
  reporterEmail: string;
  status: 'open' | 'reviewed' | 'dismissed';
  createdAt: string;
}

export function AdminLinks() {
  const { showToast } = useToast();
  const [links, setLinks] = useState<AdminLinkRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [tab, setTab] = useState<'links' | 'reports'>('links');

  const load = useCallback(async () => {
    const [lRes, rRes] = await Promise.all([
      apiFetch<{ links: AdminLinkRow[] }>('/api/admin/links'),
      apiFetch<{ reports: ReportRow[] }>('/api/admin/reports'),
    ]);
    setLinks(lRes.links ?? []);
    setReports(rRes.reports ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleDisable = async (link: AdminLinkRow) => {
    const res = await apiFetch<{ link: AdminLinkRow }>(
      `/api/admin/links/${encodeURIComponent(link.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isDisabled: !link.isDisabled }),
      }
    );
    setLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, ...res.link } : l)));
    showToast(res.link.isDisabled ? 'Link disabled' : 'Link re-enabled', 'success');
  };

  const updateReport = async (id: string, status: ReportRow['status']) => {
    await apiFetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    showToast('Report status updated', 'success');
  };

  return (
    <AdminLayout
      title="Links & Reports"
      subtitle="Inspect all short links, disable unsafe destinations, and resolve abuse reports."
    >
      <div className="mb-5 inline-flex rounded-xl border border-line bg-surface p-1 dark:border-line-dark dark:bg-surface-dark">
        <button
          type="button"
          onClick={() => setTab('links')}
          className={`h-9 rounded-lg px-4 text-sm font-medium ${
            tab === 'links'
              ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
              : 'text-muted dark:text-muted-dark'
          }`}
        >
          Short Links ({links.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`h-9 rounded-lg px-4 text-sm font-medium ${
            tab === 'reports'
              ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
              : 'text-muted dark:text-muted-dark'
          }`}
        >
          Abuse Reports ({reports.length})
        </button>
      </div>

      {tab === 'links' ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs font-semibold text-muted dark:border-line-dark dark:bg-surface-subtle-dark dark:text-muted-dark">
              <tr>
                <th className="px-4 py-3">Alias</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-line-dark">
              {links.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted dark:text-muted-dark">
                    No short links created yet.
                  </td>
                </tr>
              ) : (
                links.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-primary dark:text-primary-dark">
                      /{l.code}
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 text-muted dark:text-muted-dark">
                      {l.targetUrl}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted dark:text-muted-dark">
                      {l.ownerEmail || 'Anonymous'}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink dark:text-ink-dark">
                      {l.clickCount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                          l.isDisabled
                            ? 'bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-300'
                            : 'bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400'
                        }`}
                      >
                        {l.isDisabled ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void toggleDisable(l)}
                        className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
                      >
                        {l.isDisabled ? 'Enable' : 'Disable'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark">
              No abuse reports submitted yet.
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between dark:border-line-dark dark:bg-surface-dark"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink dark:text-ink-dark">{r.targetUrl}</p>
                  <p className="text-xs text-muted dark:text-muted-dark">
                    {r.reason} · {r.reporterEmail || 'No email'} ·{' '}
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                  {r.details && (
                    <p className="mt-1 text-xs text-muted dark:text-muted-dark">{r.details}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-surface-subtle px-2.5 py-1 text-xs font-medium capitalize text-ink dark:bg-surface-subtle-dark dark:text-ink-dark">
                    {r.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => void updateReport(r.id, 'reviewed')}
                    className="h-8 rounded-lg bg-primary px-3 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
                  >
                    Mark reviewed
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateReport(r.id, 'dismissed')}
                    className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-ink dark:border-line-dark dark:text-ink-dark"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </AdminLayout>
  );
}
