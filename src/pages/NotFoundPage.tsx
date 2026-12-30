import React from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
        <span className="material-symbols-outlined text-[32px]">explore_off</span>
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted dark:text-muted-dark">
        The page or tool you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
        >
          Go home
        </Link>
        <Link
          to="/tools"
          className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
        >
          Browse tools
        </Link>
      </div>
    </div>
  );
}
