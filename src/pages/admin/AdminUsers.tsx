import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/AdminLayout';

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
  isDisabled: boolean;
  linkCount: number;
  createdAt: string;
}

export function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);

  const load = useCallback(async () => {
    const res = await apiFetch<{ users: AdminUserRow[] }>('/api/admin/users');
    setUsers(res.users ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const patchUser = async (id: string, body: { role?: 'user' | 'admin'; isDisabled?: boolean }) => {
    try {
      const res = await apiFetch<{ user: AdminUserRow }>(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...res.user } : u)));
      showToast('User updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  return (
    <AdminLayout title="Users" subtitle="Manage member accounts, roles, and access status.">
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-line bg-surface-subtle text-xs font-semibold text-muted dark:border-line-dark dark:bg-surface-subtle-dark dark:text-muted-dark">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Links</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line dark:divide-line-dark">
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink dark:text-ink-dark">
                      {u.fullName || 'Member'}
                    </p>
                    <p className="text-xs text-muted dark:text-muted-dark">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-ink dark:text-ink-dark">{u.role}</td>
                  <td className="px-4 py-3 text-muted dark:text-muted-dark">{u.linkCount}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                        u.isDisabled
                          ? 'bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-300'
                          : 'bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400'
                      }`}
                    >
                      {u.isDisabled ? 'Disabled' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          void patchUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' })
                        }
                        className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle disabled:opacity-40 dark:border-line-dark dark:text-ink-dark"
                      >
                        {u.role === 'admin' ? 'Make user' : 'Make admin'}
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => void patchUser(u.id, { isDisabled: !u.isDisabled })}
                        className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle disabled:opacity-40 dark:border-line-dark dark:text-ink-dark"
                      >
                        {u.isDisabled ? 'Enable' : 'Disable'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
