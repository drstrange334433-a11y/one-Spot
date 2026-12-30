import React, { useState } from 'react';
import { CATEGORIES, TOOLS, type CategorySlug } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { ToolCard } from '../components/ToolCard';

export function AllToolsPage() {
  const { publicConfig } = useAuth();
  const [selectedCat, setSelectedCat] = useState<'all' | CategorySlug>('all');
  const [filterText, setFilterText] = useState('');

  const enabledTools = TOOLS.filter((t) => publicConfig.enabledTools[t.slug] !== false);
  const filtered = enabledTools.filter((t) => {
    if (selectedCat !== 'all' && t.category !== selectedCat) return false;
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return [t.name, t.shortDescription, t.category, ...t.keywords].join(' ').toLowerCase().includes(q);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            All Tools
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base dark:text-muted-dark">
            {filtered.length} {filtered.length === 1 ? 'tool' : 'tools'} ready to use.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor="all-tools-filter" className="sr-only">
            Filter tools
          </label>
          <div className="relative">
            <span
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-muted dark:text-muted-dark"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="all-tools-filter"
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter by name or keyword..."
              className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-muted-dark"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCat === 'all'}
          onClick={() => setSelectedCat('all')}
          className={`h-9 rounded-xl px-3.5 text-sm font-medium ${
            selectedCat === 'all'
              ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
              : 'border border-line bg-surface text-muted hover:text-ink dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark dark:hover:text-ink-dark'
          }`}
        >
          All ({enabledTools.length})
        </button>
        {CATEGORIES.map((c) => {
          const count = enabledTools.filter((t) => t.category === c.slug).length;
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={selectedCat === c.slug}
              onClick={() => setSelectedCat(c.slug)}
              className={`h-9 rounded-xl px-3.5 text-sm font-medium ${
                selectedCat === c.slug
                  ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                  : 'border border-line bg-surface text-muted hover:text-ink dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark dark:hover:text-ink-dark'
              }`}
            >
              {c.name} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-line bg-surface p-10 text-center dark:border-line-dark dark:bg-surface-dark">
          <span className="material-symbols-outlined text-[32px] text-muted dark:text-muted-dark">
            search_off
          </span>
          <h2 className="mt-3 text-base font-semibold text-ink dark:text-ink-dark">
            No matching tools
          </h2>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Try another keyword or clear your category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('all');
              setFilterText('');
            }}
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-white dark:bg-primary-dark dark:text-on-primary-dark"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
