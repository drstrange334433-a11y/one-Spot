import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ToolCard } from '../components/ToolCard';

export function HomePage() {
  const { publicConfig } = useAuth();
  const { resolvedTheme } = useTheme();
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');

  const enabledTools = TOOLS.filter((t) => publicConfig.enabledTools[t.slug] !== false);
  const featuredTools = enabledTools.filter((t) => t.featured).slice(0, 6);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/tools');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Hero */}
      <section className="hero-glow mx-auto max-w-4xl rounded-[2rem] border border-white/70 bg-white/45 px-3 py-8 text-center shadow-[0_24px_80px_rgba(32,93,190,.10)] backdrop-blur-sm sm:px-8 sm:py-12 dark:border-white/10 dark:bg-slate-900/25">
        <img src="/logo.svg" alt="OneSpot Tools logo" className="brand-logo mx-auto mb-5 h-16 w-60 object-contain sm:h-20 sm:w-72" />
        <h1 className="text-balance text-[36px] font-bold leading-[1.12] tracking-tight text-ink sm:text-[48px] dark:text-ink-dark">
          Every everyday tool,{' '}
          <span className="brand-gradient sm:whitespace-nowrap">
            in one clean spot
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg dark:text-muted-dark">
          Shorten links, edit PDFs, clean up images, format text, run quick calculations, and
          summarize with AI — fast, private, and free to use.
        </p>

        <form
          onSubmit={handleSubmit}
          role="search"
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="hero-search" className="sr-only">
            What do you want to do?
          </label>
          <div className="relative flex-1">
            <span
              className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-muted dark:text-muted-dark"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="hero-search"
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search tools (e.g., merge pdf, qr code, json)..."
              className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-sm text-ink shadow-[var(--shadow-soft)] placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-muted-dark dark:focus:border-primary-dark"
            />
          </div>
          <button
            type="submit"
            className="h-12 shrink-0 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-[var(--shadow-soft)] hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark dark:hover:bg-primary-hover-dark"
          >
            Find tool
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted dark:text-muted-dark">
          <span>Quick links:</span>
          {[
            { label: 'Link Shortener', to: '/tools/link-shortener' },
            { label: 'Merge PDF', to: '/tools/merge-pdf' },
            { label: 'QR Code', to: '/tools/qr-code' },
            { label: 'Word Counter', to: '/tools/word-counter' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-lg border border-line bg-surface px-2.5 py-1 font-medium text-ink hover:border-primary/40 hover:text-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:text-primary-dark"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-16" aria-labelledby="categories-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2
              id="categories-heading"
              className="text-xl font-bold tracking-tight text-ink sm:text-2xl dark:text-ink-dark"
            >
              Browse by category
            </h2>
            <p className="mt-1 text-sm text-muted dark:text-muted-dark">
              Six focused toolkits covering {enabledTools.length} everyday utilities.
            </p>
          </div>
          <Link
            to="/tools"
            className="shrink-0 text-sm font-semibold text-primary hover:underline dark:text-primary-dark"
          >
            View all tools
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const count = enabledTools.filter((t) => t.category === cat.slug).length;
            return (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="group hover-lift flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] hover:border-primary/40 dark:border-line-dark dark:bg-surface-dark dark:hover:border-primary-dark/50"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: resolvedTheme === 'dark' ? cat.darkTint : cat.tint,
                    color: resolvedTheme === 'dark' ? cat.darkColor : cat.color,
                  }}
                >
                  <span className="material-symbols-outlined text-[22px]">{cat.icon}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-ink dark:text-ink-dark">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-medium text-muted dark:text-muted-dark">
                      {count} {count === 1 ? 'tool' : 'tools'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted dark:text-muted-dark">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Tools */}
      <section className="mt-16" aria-labelledby="popular-heading">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2
              id="popular-heading"
              className="text-xl font-bold tracking-tight text-ink sm:text-2xl dark:text-ink-dark"
            >
              Popular tools
            </h2>
            <p className="mt-1 text-sm text-muted dark:text-muted-dark">
              Jump straight into the most-used workflows.
            </p>
          </div>
          <Link
            to="/tools"
            className="shrink-0 text-sm font-semibold text-primary hover:underline dark:text-primary-dark"
          >
            All {enabledTools.length} tools
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Privacy / Speed Strip */}
      <section className="mt-16 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: 'lock',
              title: 'Local-first privacy',
              desc: 'PDF, QR, text, unit, password, and passport tools process files directly in your browser.',
            },
            {
              icon: 'bolt',
              title: 'No account required',
              desc: 'Open any core utility and get work done immediately. Sign in only for link tracking or hosted images.',
            },
            {
              icon: 'auto_awesome',
              title: 'Optional AI help',
              desc: 'Summarize, translate, fix grammar, or ask the AI Assistant which tool fits your task.',
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-primary-dark">
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink dark:text-ink-dark">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted dark:text-muted-dark">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
