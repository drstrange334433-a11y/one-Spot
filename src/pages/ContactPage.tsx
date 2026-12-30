import React, { useState } from 'react';
import { SUPPORT_EMAIL } from '../../shared/tools';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Tool request');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ name, email, topic, message }),
      });
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
      showToast('Message received. Thank you!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-2">
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            About &amp; Contact
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted dark:text-muted-dark">
            OneSpot Tools brings everyday link, PDF, image, text, utility, and AI workflows into one
            fast, distraction-free workspace. Most tools run directly inside your browser for speed
            and privacy.
          </p>

          <div className="mt-6 rounded-2xl border border-line bg-surface p-5 dark:border-line-dark dark:bg-surface-dark">
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Direct email</h2>
            <p className="mt-1 text-sm text-primary dark:text-primary-dark">{SUPPORT_EMAIL}</p>
            <p className="mt-3 text-xs leading-relaxed text-muted dark:text-muted-dark">
              Use the form to suggest a new tool, report a bug, or ask a question about OneSpot
              Tools.
            </p>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
            {sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400">
                  <span className="material-symbols-outlined filled text-[24px]">check_circle</span>
                </span>
                <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
                  Message sent
                </h2>
                <p className="mt-1 text-sm text-muted dark:text-muted-dark">
                  Thanks for reaching out. Our team has received your note.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 inline-flex h-11 items-center rounded-xl border border-line px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  >
                    <option value="Tool request">Tool request</option>
                    <option value="Bug report">Bug report</option>
                    <option value="Account help">Account help</option>
                    <option value="General">General feedback</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help or what tool you would love to see..."
                    className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
                >
                  {busy ? 'Sending...' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
