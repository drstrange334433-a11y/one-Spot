import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchTools } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { ToolCard } from '../components/ToolCard';

export function SearchPage() {
  const { publicConfig } = useAuth();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const results = searchTools(query, publicConfig.enabledTools);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            Search Results
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base dark:text-muted-dark">
            {query.trim() ? (
              <>
                {results.length} {results.length === 1 ? 'tool' : 'tools'} found for{' '}
                <strong className="text-ink dark:text-ink-dark">&ldquo;{query}&rdquo;</strong>
              </>
            ) : (
              <>Showing all {results.length} tools</>
            )}
          </p>
        </div>

        <div className="w-full sm:w-80">
          <label htmlFor="search-page-input" className="sr-only">
            Search tools
          </label>
          <input
            id="search-page-input"
            type="search"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setParams(next ? { q: next } : {}, { replace: true });
            }}
            placeholder="Search tools..."
            className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-muted-dark"
          />
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-line bg-surface p-12 text-center shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-muted dark:bg-surface-subtle-dark dark:text-muted-dark">
            <span className="material-symbols-outlined text-[24px]">search_off</span>
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
            No tools matched &ldquo;{query}&rdquo;
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted dark:text-muted-dark">
            Try a simpler term like &ldquo;pdf&rdquo;, &ldquo;qr&rdquo;, &ldquo;password&rdquo;, or
            browse every tool below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/tools"
              className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
            >
              Browse all tools
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
            >
              Request a tool
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
