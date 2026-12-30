import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_BY_SLUG, type ToolMeta } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function CategoryIconTile({
  categorySlug,
  icon,
  size = 'md',
}: {
  categorySlug: string;
  icon: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const { resolvedTheme } = useTheme();
  const cat = CATEGORY_BY_SLUG.get(categorySlug as never);
  const bg = resolvedTheme === 'dark' ? cat?.darkTint : cat?.tint;
  const color = resolvedTheme === 'dark' ? cat?.darkColor : cat?.color;
  const dims =
    size === 'sm' ? 'h-9 w-9 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-xl' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'lg' ? 'text-[24px]' : 'text-[20px]';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${dims}`}
      style={{ backgroundColor: bg ?? '#EEF2FF', color: color ?? '#4F46E5' }}
      aria-hidden="true"
    >
      <span className={`material-symbols-outlined ${iconSize}`}>{icon}</span>
    </span>
  );
}

export function ToolCard({ tool, showFavorite = true }: { tool: ToolMeta; showFavorite?: boolean }) {
  const { user, favorites, toggleFavorite } = useAuth();
  const isFav = favorites.includes(tool.slug);

  return (
    <div className="tool-card group relative flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] hover:border-primary/40 dark:border-line-dark dark:bg-surface-dark dark:hover:border-primary-dark/50">
      <div className="mb-4 flex items-start justify-between gap-3">
        <CategoryIconTile categorySlug={tool.category} icon={tool.icon} />
        <div className="flex items-center gap-1">
          {showFavorite && user && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void toggleFavorite(tool.slug);
              }}
              aria-label={isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
              className={`z-10 flex h-8 w-8 items-center justify-center rounded-lg ${
                isFav
                  ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/15'
                  : 'text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark'
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] ${isFav ? 'filled' : ''}`}>
                star
              </span>
            </button>
          )}
          <span
            className="material-symbols-outlined text-[18px] text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary dark:text-muted-dark dark:group-hover:text-primary-dark"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </div>
      </div>

      <Link
        to={tool.route}
        className="before:absolute before:inset-0 before:rounded-2xl focus:outline-none"
      >
        <h3 className="text-base font-semibold text-ink dark:text-ink-dark">{tool.name}</h3>
      </Link>
      <p className="mt-1.5 text-sm leading-relaxed text-muted dark:text-muted-dark">
        {tool.shortDescription}
      </p>
    </div>
  );
}

export function ToolPageHeader({
  tool,
}: {
  tool: ToolMeta;
}) {
  const { user, favorites, toggleFavorite } = useAuth();
  const isFav = favorites.includes(tool.slug);

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-4">
        <CategoryIconTile categorySlug={tool.category} icon={tool.icon} size="lg" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[32px] sm:leading-[1.15] dark:text-ink-dark">
            {tool.name}
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base dark:text-muted-dark">
            {tool.shortDescription}
          </p>
        </div>
      </div>
      {user && (
        <button
          type="button"
          onClick={() => void toggleFavorite(tool.slug)}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-xl border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
        >
          <span
            className={`material-symbols-outlined text-[18px] ${isFav ? 'filled text-amber-500' : 'text-muted dark:text-muted-dark'}`}
          >
            star
          </span>
          {isFav ? 'Saved' : 'Save tool'}
        </button>
      )}
    </div>
  );
}
