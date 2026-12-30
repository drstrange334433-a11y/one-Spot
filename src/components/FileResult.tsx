import React from 'react';
import { Link } from 'react-router-dom';
import { TOOLS } from '../../shared/tools';
import { formatBytes } from '../utils/passwordGen';

export interface FileResultState {
  status: 'processing' | 'success' | 'error';
  progress?: number;
  statusLabel?: string;
  originalBytes?: number;
  outputBytes?: number;
  downloadName?: string;
  downloadUrl?: string;
  errorMessage?: string;
  summary?: string;
}

export function FileResult({
  result,
  currentSlug,
  onReset,
  onRetry,
}: {
  result: FileResultState;
  currentSlug: string;
  onReset: () => void;
  onRetry?: () => void;
}) {
  const related = TOOLS.filter((t) => t.category === 'pdf' && t.slug !== currentSlug).slice(0, 3);

  if (result.status === 'processing') {
    const pct = Math.max(5, Math.min(100, Math.round(result.progress ?? 40)));
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-line bg-surface p-8 text-center shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
          <span className="material-symbols-outlined animate-spin text-[24px]">
            progress_activity
          </span>
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
          {result.statusLabel || 'Processing your file locally...'}
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-muted-dark">
          Everything happens inside your browser for privacy.
        </p>
        <div className="mx-auto mt-5 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-surface-subtle dark:bg-surface-subtle-dark">
          <div
            className="h-full rounded-full bg-primary transition-all duration-150 dark:bg-primary-dark"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-xs font-medium text-muted dark:text-muted-dark">{pct}%</p>
      </div>
    );
  }

  if (result.status === 'error') {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-danger/30 bg-surface p-8 text-center shadow-[var(--shadow-card)] dark:bg-surface-dark"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-300">
          <span className="material-symbols-outlined text-[24px]">error</span>
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
          Could not finish processing
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted dark:text-muted-dark">
          {result.errorMessage || 'Please check your file and try again.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              Try again
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
          >
            Choose different files
          </button>
        </div>
      </div>
    );
  }

  const savedBytes =
    result.originalBytes && result.outputBytes
      ? result.originalBytes - result.outputBytes
      : null;
  const savedPct =
    savedBytes !== null && result.originalBytes && result.originalBytes > 0
      ? Math.round((savedBytes / result.originalBytes) * 100)
      : null;

  return (
    <div className="space-y-6">
      <div
        aria-live="polite"
        className="rounded-2xl border border-line bg-surface p-8 text-center shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400">
          <span className="material-symbols-outlined filled text-[26px]">check_circle</span>
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink dark:text-ink-dark">Your file is ready</h2>
        {result.summary && (
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">{result.summary}</p>
        )}

        {(result.originalBytes || result.outputBytes) && (
          <div className="mx-auto mt-5 flex max-w-md flex-wrap items-center justify-center gap-3 rounded-xl bg-surface-subtle px-4 py-3 text-sm dark:bg-surface-subtle-dark">
            {result.originalBytes ? (
              <span className="text-muted dark:text-muted-dark">
                Original: <strong className="text-ink dark:text-ink-dark">{formatBytes(result.originalBytes)}</strong>
              </span>
            ) : null}
            {result.outputBytes ? (
              <span className="text-muted dark:text-muted-dark">
                New: <strong className="text-ink dark:text-ink-dark">{formatBytes(result.outputBytes)}</strong>
              </span>
            ) : null}
            {savedPct !== null && savedPct > 0 && (
              <span className="font-semibold text-success">-{savedPct}% smaller</span>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {result.downloadUrl && (
            <a
              href={result.downloadUrl}
              download={result.downloadName || 'onespot-output.pdf'}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Download {result.downloadName || 'file'}
            </a>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
          >
            Process another
          </button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-ink dark:text-ink-dark">Related PDF tools</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {related.map((tool) => (
            <Link
              key={tool.slug}
              to={tool.route}
              className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 text-sm font-medium text-ink hover:border-primary/40 dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              <span>{tool.name}</span>
              <span className="material-symbols-outlined text-[18px] text-muted dark:text-muted-dark">
                arrow_forward
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
