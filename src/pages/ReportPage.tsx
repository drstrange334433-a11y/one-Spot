import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

export function ReportPage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const [targetUrl, setTargetUrl] = useState(params.get('url') ?? '');
  const [reason, setReason] = useState('Phishing or scam');
  const [details, setDetails] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!targetUrl.trim()) {
      setError('Please enter the short link or URL you are reporting.');
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ targetUrl, reason, details, reporterEmail }),
      });
      setSent(true);
      showToast('Report submitted for review.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit report.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
        Report Abuse
      </h1>
      <p className="mt-2 text-sm text-muted sm:text-base dark:text-muted-dark">
        Flag phishing, malware, spam, or harmful content linked through OneSpot Tools.
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        {sent ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400">
              <span className="material-symbols-outlined filled text-[24px]">verified_user</span>
            </span>
            <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
              Report received
            </h2>
            <p className="mt-1 text-sm text-muted dark:text-muted-dark">
              Thank you for helping keep OneSpot Tools safe. An administrator will review this link.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setTargetUrl('');
                setDetails('');
              }}
              className="mt-6 inline-flex h-11 items-center rounded-xl border border-line px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
            >
              Submit another report
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="report-url"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Link or URL to report
              </label>
              <input
                id="report-url"
                type="text"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder={`${window.location.origin}/abc123`}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>

            <div>
              <label
                htmlFor="report-reason"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Reason
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value="Phishing or scam">Phishing or scam</option>
                <option value="Malware or harmful download">Malware or harmful download</option>
                <option value="Spam">Spam</option>
                <option value="Copyright or impersonation">Copyright or impersonation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Additional details (optional)
              </label>
              <textarea
                id="report-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share any context that helps us investigate."
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>

            <div>
              <label
                htmlFor="report-email"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Your email (optional)
              </label>
              <input
                id="report-email"
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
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
              className="flex h-12 w-full items-center justify-center rounded-xl bg-danger px-6 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              {busy ? 'Submitting...' : 'Submit report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
