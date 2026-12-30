import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, CATEGORY_BY_SLUG, getToolsByCategory } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { CategoryIconTile, ToolCard } from '../components/ToolCard';
import { NotFoundPage } from './NotFoundPage';

export function CategoryPage() {
  const { slug } = useParams();
  const { publicConfig } = useAuth();
  const cat = slug ? CATEGORY_BY_SLUG.get(slug as never) : undefined;

  if (!cat) return <NotFoundPage />;

  const tools = getToolsByCategory(cat.slug).filter(
    (t) => publicConfig.enabledTools[t.slug] !== false
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <CategoryIconTile categorySlug={cat.slug} icon={cat.icon} size="lg" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
              {cat.name} Tools
            </h1>
            <p className="mt-1 text-sm text-muted sm:text-base dark:text-muted-dark">
              {cat.description}
            </p>
          </div>
        </div>
        <Link
          to="/tools"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
        >
          All categories
        </Link>
      </div>

      {tools.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center dark:border-line-dark dark:bg-surface-dark">
          <p className="text-sm text-muted dark:text-muted-dark">
            All tools in this category are currently disabled by an administrator.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}

      <div className="mt-12 border-t border-line pt-8 dark:border-line-dark">
        <h2 className="mb-4 text-sm font-semibold text-ink dark:text-ink-dark">
          Explore other categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-primary/40 dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
