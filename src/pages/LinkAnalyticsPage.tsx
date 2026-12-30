import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface AnalyticsResponse {
  link: {
    id: string;
    code: string;
    targetUrl: string;
    clickCount: number;
    createdAt: string;
    expiresAt: string | null;
  };
  daily: Array<{ day: string; count: number }>;
  countries: Array<{ name: string; count: number }>;
  referrers: Array<{ name: string; count: number }>;
  devices: Array<{ name: string; count: number }>;
}

function BreakdownCard({
  title,
  items,
}: {
  title: string;
  items: Array<{ name: string; count: number }>;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
      <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-xs text-muted dark:text-muted-dark">No clicks recorded yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="truncate font-medium text-ink dark:text-ink-dark">{item.name}</span>
                <span className="text-muted dark:text-muted-dark">{item.count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-subtle dark:bg-surface-subtle-dark">
                <div
                  className="h-full rounded-full bg-primary dark:bg-primary-dark"
                  style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LinkAnalyticsPage() {
  const { id } = useParams();
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiFetch<AnalyticsResponse>(`/api/links/${encodeURIComponent(id)}/analytics`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load analytics.');
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm font-medium text-danger dark:text-red-400">{error}</p>
        <Link
          to="/dashboard/links"
          className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-white dark:bg-primary-dark dark:text-on-primary-dark"
        >
          Back to My Links
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted dark:text-muted-dark">
        Loading link analytics...
      </div>
    );
  }

  const maxDaily = Math.max(1, ...data.daily.map((d) => d.count));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/dashboard/links"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline dark:text-primary-dark"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to My Links
        </Link>
        <h1 className="mt-3 break-all font-mono text-2xl font-bold text-ink sm:text-3xl dark:text-ink-dark">
          {`${window.location.host}/${data.link.code}`}
        </h1>
        <p className="mt-1 truncate text-sm text-muted dark:text-muted-dark">
          Destination: {data.link.targetUrl}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <p className="text-xs font-medium text-muted dark:text-muted-dark">Total Clicks</p>
          <p className="mt-1 text-3xl font-bold text-primary dark:text-primary-dark">
            {data.link.clickCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <p className="text-xs font-medium text-muted dark:text-muted-dark">Created</p>
          <p className="mt-1 text-lg font-semibold text-ink dark:text-ink-dark">
            {new Date(data.link.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <p className="text-xs font-medium text-muted dark:text-muted-dark">Expires</p>
          <p className="mt-1 text-lg font-semibold text-ink dark:text-ink-dark">
            {data.link.expiresAt ? new Date(data.link.expiresAt).toLocaleDateString() : 'Never'}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
        <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Clicks (last 14 days)</h2>
        <div className="mt-6 flex h-40 items-end gap-2">
          {data.daily.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-lg bg-primary transition-all dark:bg-primary-dark"
                style={{
                  height: `${Math.max(d.count > 0 ? 12 : 4, Math.round((d.count / maxDaily) * 120))}px`,
                  opacity: d.count > 0 ? 1 : 0.2,
                }}
                title={`${d.day}: ${d.count} clicks`}
              />
              <span className="hidden text-[10px] text-muted sm:block dark:text-muted-dark">
                {d.day.slice(5)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <BreakdownCard title="Countries" items={data.countries} />
        <BreakdownCard title="Referrers" items={data.referrers} />
        <BreakdownCard title="Devices" items={data.devices} />
      </div>
    </div>
  );
}
