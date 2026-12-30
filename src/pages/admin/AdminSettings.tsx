import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/AdminLayout';

interface BlockedDomain {
  domain: string;
  reason: string;
  createdAt: string;
}

export function AdminSettings() {
  const { refreshConfig } = useAuth();
  const { showToast } = useToast();

  const [banner, setBanner] = useState('');
  const [aiAnonLimit, setAiAnonLimit] = useState(10);
  const [aiUserLimit, setAiUserLimit] = useState(50);
  const [allowAnonLinks, setAllowAnonLinks] = useState(true);
  const [domains, setDomains] = useState<BlockedDomain[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [newReason, setNewReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{
      settings: {
        announcementBanner: string;
        aiDailyLimitAnon: number;
        aiDailyLimitUser: number;
        allowAnonymousShortLinks: boolean;
      };
      blockedDomains: BlockedDomain[];
    }>('/api/admin/settings')
      .then((res) => {
        setBanner(res.settings.announcementBanner);
        setAiAnonLimit(res.settings.aiDailyLimitAnon);
        setAiUserLimit(res.settings.aiDailyLimitUser);
        setAllowAnonLinks(res.settings.allowAnonymousShortLinks);
        setDomains(res.blockedDomains ?? []);
      })
      .catch(() => {
        // ignore
      });
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          announcementBanner: banner,
          aiDailyLimitAnon: Number(aiAnonLimit),
          aiDailyLimitUser: Number(aiUserLimit),
          allowAnonymousShortLinks: allowAnonLinks,
        }),
      });
      await refreshConfig();
      showToast('Site settings saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    try {
      const res = await apiFetch<{ blockedDomains: BlockedDomain[] }>(
        '/api/admin/blocked-domains',
        {
          method: 'POST',
          body: JSON.stringify({ domain: newDomain.trim(), reason: newReason.trim() }),
        }
      );
      setDomains(res.blockedDomains);
      setNewDomain('');
      setNewReason('');
      showToast('Domain blocked', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not block domain', 'error');
    }
  };

  const removeDomain = async (domain: string) => {
    const res = await apiFetch<{ blockedDomains: BlockedDomain[] }>(
      `/api/admin/blocked-domains/${encodeURIComponent(domain)}`,
      { method: 'DELETE' }
    );
    setDomains(res.blockedDomains);
    showToast('Domain removed from blocklist', 'success');
  };

  return (
    <AdminLayout
      title="Settings"
      subtitle="Configure announcements, AI daily limits, anonymous link creation, and blocked domains."
    >
      <div className="space-y-6">
        <form
          onSubmit={saveSettings}
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
        >
          <h2 className="text-base font-semibold text-ink dark:text-ink-dark">General settings</h2>
          <div>
            <label
              htmlFor="set-banner"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Announcement banner (leave blank to hide)
            </label>
            <input
              id="set-banner"
              type="text"
              value={banner}
              onChange={(e) => setBanner(e.target.value)}
              placeholder="Scheduled maintenance Sunday at 02:00 UTC."
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-anon-limit"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                AI daily limit (guests)
              </label>
              <input
                id="set-anon-limit"
                type="number"
                min={0}
                max={1000}
                value={aiAnonLimit}
                onChange={(e) => setAiAnonLimit(Number(e.target.value))}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
            <div>
              <label
                htmlFor="set-user-limit"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                AI daily limit (signed-in users)
              </label>
              <input
                id="set-user-limit"
                type="number"
                min={0}
                max={5000}
                value={aiUserLimit}
                onChange={(e) => setAiUserLimit(Number(e.target.value))}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3.5 text-sm font-medium text-ink dark:border-line-dark dark:text-ink-dark">
            <input
              type="checkbox"
              checked={allowAnonLinks}
              onChange={(e) => setAllowAnonLinks(e.target.checked)}
              className="h-4 w-4 accent-primary dark:accent-primary-dark"
            />
            Allow anonymous visitors to create short links
          </label>

          <button
            type="submit"
            disabled={saving}
            className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
          >
            {saving ? 'Saving...' : 'Save settings'}
          </button>
        </form>

        <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <h2 className="text-base font-semibold text-ink dark:text-ink-dark">Blocked domains</h2>
          <form onSubmit={addDomain} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              aria-label="Domain to block"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="spam-site.com"
              className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
            <input
              type="text"
              aria-label="Reason for blocking"
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder="Reason (optional)"
              className="h-11 rounded-xl border border-line bg-surface px-3.5 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
            <button
              type="submit"
              className="h-11 rounded-xl bg-danger px-4 text-sm font-semibold text-white"
            >
              Block domain
            </button>
          </form>

          {domains.length === 0 ? (
            <p className="text-sm text-muted dark:text-muted-dark">No custom blocked domains.</p>
          ) : (
            <ul className="divide-y divide-line dark:divide-line-dark">
              {domains.map((d) => (
                <li key={d.domain} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-ink dark:text-ink-dark">
                      {d.domain}
                    </p>
                    {d.reason && (
                      <p className="text-xs text-muted dark:text-muted-dark">{d.reason}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeDomain(d.domain)}
                    className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-danger hover:bg-red-50 dark:border-line-dark dark:hover:bg-red-950/30"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
