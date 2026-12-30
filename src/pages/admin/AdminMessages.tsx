import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/AdminLayout';

interface MessageRow {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
}

export function AdminMessages() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<MessageRow[]>([]);

  const load = useCallback(async () => {
    const res = await apiFetch<{ messages: MessageRow[] }>('/api/admin/messages');
    setMessages(res.messages ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: MessageRow['status']) => {
    await apiFetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    showToast(`Marked as ${status}`, 'success');
  };

  return (
    <AdminLayout title="Messages" subtitle="Contact submissions and tool requests from users.">
      {messages.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">
                      {m.name}
                    </h2>
                    <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-muted dark:bg-surface-subtle-dark dark:text-muted-dark">
                      {m.topic}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${
                        m.status === 'unread'
                          ? 'bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark'
                          : 'bg-surface-subtle text-muted dark:bg-surface-subtle-dark dark:text-muted-dark'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted dark:text-muted-dark">
                    {m.email} · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  {m.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => void setStatus(m.id, 'read')}
                      className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-ink dark:border-line-dark dark:text-ink-dark"
                    >
                      Mark read
                    </button>
                  )}
                  {m.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => void setStatus(m.id, 'archived')}
                      className="h-8 rounded-lg border border-line px-3 text-xs font-medium text-muted dark:border-line-dark dark:text-muted-dark"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink dark:text-ink-dark">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
