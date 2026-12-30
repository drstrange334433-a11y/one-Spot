import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { AdminLayout } from '../../components/AdminLayout';

interface OverviewData {
  totalUsers: number;
  totalLinks: number;
  totalClicks: number;
  openReports: number;
  unreadMessages: number;
  aiCallsToday: number;
  enabledToolCount: number;
  totalTools: number;
  recentReports: Array<{ id: string; targetUrl: string; reason: string; createdAt: string }>;
}

export function AdminDashboard() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<OverviewData>('/api/admin/overview')
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Total Users', value: data?.totalUsers ?? '—', icon: 'group' },
    { label: 'Short Links', value: data?.totalLinks ?? '—', icon: 'link' },
    { label: 'Total Clicks', value: data?.totalClicks ?? '—', icon: 'ads_click' },
    { label: 'Open Reports', value: data?.openReports ?? '—', icon: 'flag' },
    { label: 'Unread Messages', value: data?.unreadMessages ?? '—', icon: 'mail' },
    {
      label: 'Enabled Tools',
      value: data ? `${data.enabledToolCount}/${data.totalTools}` : '—',
      icon: 'widgets',
    },
  ];

  return (
    <AdminLayout
      title="Admin Overview"
      subtitle="Live metrics across users, short links, reports, and tool availability."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex items-center justify-between rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
          >
            <div>
              <p className="text-xs font-medium text-muted dark:text-muted-dark">{card.label}</p>
              <p className="mt-1 text-2xl font-bold text-ink dark:text-ink-dark">{card.value}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
              <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Recent Reports</h2>
            <Link
              to="/admin/links"
              className="text-xs font-semibold text-primary hover:underline dark:text-primary-dark"
            >
              Review all
            </Link>
          </div>
          {!data || data.recentReports.length === 0 ? (
            <p className="text-sm text-muted dark:text-muted-dark">No open abuse reports.</p>
          ) : (
            <ul className="divide-y divide-line dark:divide-line-dark">
              {data.recentReports.map((r) => (
                <li key={r.id} className="py-3">
                  <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                    {r.targetUrl}
                  </p>
                  <p className="text-xs text-muted dark:text-muted-dark">
                    {r.reason} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <h2 className="mb-4 text-sm font-semibold text-ink dark:text-ink-dark">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: 'Moderate links', to: '/admin/links', icon: 'link' },
              { label: 'Manage users', to: '/admin/users', icon: 'group' },
              { label: 'Toggle tools', to: '/admin/tools', icon: 'widgets' },
              { label: 'Site settings', to: '/admin/settings', icon: 'settings' },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-subtle/60 px-4 py-3 text-sm font-medium text-ink hover:border-primary/40 dark:border-line-dark dark:bg-surface-subtle-dark/60 dark:text-ink-dark"
              >
                <span className="material-symbols-outlined text-[18px] text-primary dark:text-primary-dark">
                  {a.icon}
                </span>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
