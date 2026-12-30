import React from 'react';
import { TOOLS } from '../../../shared/tools';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/AdminLayout';
import { CategoryIconTile } from '../../components/ToolCard';

export function AdminTools() {
  const { publicConfig, refreshConfig } = useAuth();
  const { showToast } = useToast();

  const toggle = async (slug: string, currentEnabled: boolean) => {
    try {
      await apiFetch(`/api/admin/tools/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify({ isEnabled: !currentEnabled }),
      });
      await refreshConfig();
      showToast(
        `${slug} ${currentEnabled ? 'disabled' : 'enabled'}`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  return (
    <AdminLayout
      title="Tools"
      subtitle="Turn individual tools on or off across the public catalog."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const enabled = publicConfig.enabledTools[tool.slug] !== false;
          return (
            <div
              key={tool.slug}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
            >
              <div className="flex min-w-0 items-center gap-3">
                <CategoryIconTile categorySlug={tool.category} icon={tool.icon} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">
                    {tool.name}
                  </p>
                  <p className="text-xs capitalize text-muted dark:text-muted-dark">
                    {tool.category} · {tool.mode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={`Toggle ${tool.name}`}
                onClick={() => void toggle(tool.slug, enabled)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  enabled
                    ? 'bg-primary dark:bg-primary-dark'
                    : 'bg-outline/50 dark:bg-outline-dark/60'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    enabled ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
