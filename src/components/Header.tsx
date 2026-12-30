import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../../shared/tools';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };

export function Header() {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [catOpen, setCatOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      window.alert('To install OneSpot, open your browser menu and choose “Install app” or “Add to Home Screen”.');
      return;
    }
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setMobileSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/tools');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur dark:border-line-dark dark:bg-surface-dark/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src="/icon.svg" alt="" className="header-brand-mark h-10 w-10 shrink-0 object-contain" />
            <span className="text-[17px] font-bold tracking-tight text-ink dark:text-ink-dark">
              OneSpot Tools
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <Link
              to="/tools"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark"
            >
              All Tools
            </Link>
            <div className="relative">
              <button
                type="button"
                aria-expanded={catOpen}
                onClick={() => setCatOpen((v) => !v)}
                onBlur={() => window.setTimeout(() => setCatOpen(false), 160)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark"
              >
                Categories
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
              {catOpen && (
                <div className="animate-surface-enter absolute left-0 top-full mt-2 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl dark:border-line-dark dark:bg-surface-dark">
                  {CATEGORIES.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/category/${c.slug}`}
                      onClick={() => setCatOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{ color: resolvedTheme === 'dark' ? c.darkColor : c.color }}
                      >
                        {c.icon}
                      </span>
                      <span>{c.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {user && (
              <Link
                to="/dashboard/links"
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark"
              >
                My Links
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary-container dark:text-primary-dark dark:hover:bg-primary-container-dark/40"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden max-w-sm flex-1 lg:block" role="search">
          <label htmlFor="header-search" className="sr-only">
            Search tools
          </label>
          <div className="relative">
            <span
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-muted dark:text-muted-dark"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 20+ tools..."
              className="h-10 w-full rounded-xl border border-line bg-surface-subtle pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-surface dark:border-line-dark dark:bg-surface-subtle-dark dark:text-ink-dark dark:placeholder:text-muted-dark dark:focus:border-primary-dark dark:focus:bg-surface-dark"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Search tools"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-subtle lg:hidden dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>

          <button
            type="button"
            onClick={() => void handleInstall()}
            aria-label="Install OneSpot Tools"
            title="Install OneSpot on this device"
            className="inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-xl border border-primary/20 bg-primary-container text-sm font-semibold text-primary hover:-translate-y-0.5 hover:shadow-sm sm:w-auto sm:px-3 dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-primary-dark"
          >
            <span className="material-symbols-outlined text-[18px]">install_mobile</span>
            <span className="hidden sm:inline">Install</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
          >
            <span className="material-symbols-outlined text-[20px]">
              {resolvedTheme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="hidden h-10 items-center gap-2 rounded-xl border border-primary/20 bg-primary-container px-3.5 text-sm font-medium text-primary hover:bg-primary/10 md:inline-flex dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-on-primary-container-dark"
            >
              <span className="material-symbols-outlined text-[18px]">person</span>
              <span className="max-w-[130px] truncate">{user.fullName || user.email.split('@')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden h-10 items-center rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle md:inline-flex dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
            >
              Log in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-subtle md:hidden dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-line bg-surface px-4 py-3 lg:hidden dark:border-line-dark dark:bg-surface-dark">
          <form onSubmit={handleSearch} className="flex gap-2" role="search">
            <label htmlFor="mobile-search" className="sr-only">
              Search tools
            </label>
            <input
              id="mobile-search"
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools..."
              className="h-11 flex-1 rounded-xl border border-line bg-surface-subtle px-3.5 text-sm text-ink placeholder:text-muted dark:border-line-dark dark:bg-surface-subtle-dark dark:text-ink-dark dark:placeholder:text-muted-dark"
            />
            <button
              type="submit"
              className="h-11 rounded-xl bg-primary px-4 text-sm font-medium text-white dark:bg-primary-dark dark:text-on-primary-dark"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 py-4 md:hidden dark:border-line-dark dark:bg-surface-dark">
          <div className="flex flex-col gap-1">
            <Link
              to="/tools"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
            >
              All Tools
            </Link>
            <div className="mt-1 grid grid-cols-2 gap-1.5 px-1 py-1">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  to={`/category/${c.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-surface-subtle px-3 py-2 text-xs font-medium text-ink dark:bg-surface-subtle-dark dark:text-ink-dark"
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ color: resolvedTheme === 'dark' ? c.darkColor : c.color }}
                  >
                    {c.icon}
                  </span>
                  {c.name}
                </Link>
              ))}
            </div>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
                >
                  Dashboard
                </Link>
                <Link
                  to="/dashboard/links"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
                >
                  My Links
                </Link>
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
                >
                  Account
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-primary dark:text-primary-dark"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="mt-1 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-medium text-white dark:bg-primary-dark dark:text-on-primary-dark"
              >
                Log in / Sign up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
