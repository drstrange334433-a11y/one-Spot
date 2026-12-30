import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: 'dashboard', end: true },
  { to: '/admin/links', label: 'Links & Reports', icon: 'link', end: false },
  { to: '/admin/users', label: 'Users', icon: 'group', end: false },
  { to: '/admin/tools', label: 'Tools', icon: 'widgets', end: false },
  { to: '/admin/settings', label: 'Settings', icon: 'settings', end: false },
  { to: '/admin/messages', label: 'Messages', icon: 'mail', end: false },
];

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-ink dark:bg-bg-dark dark:text-ink-dark">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex dark:border-line-dark dark:bg-surface-dark">
          <div className="flex h-16 items-center gap-2.5 border-b border-line px-5 dark:border-line-dark">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark">
              <span className="material-symbols-outlined filled text-[18px]">shield_person</span>
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-ink dark:text-ink-dark">
                OneSpot Admin
              </p>
              <p className="text-[11px] text-muted dark:text-muted-dark">Console</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium ${
                    isActive
                      ? 'bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark'
                      : 'text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="space-y-2 border-t border-line p-3 dark:border-line-dark">
            <Link
              to="/"
              className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to site
            </Link>
            <button
              type="button"
              onClick={() => {
                void logout().then(() => navigate('/'));
              }}
              className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Log out
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6 dark:border-line-dark dark:bg-surface-dark/95">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open admin menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink lg:hidden dark:border-line-dark dark:text-ink-dark"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
              <h1 className="truncate text-base font-semibold text-ink sm:text-lg dark:text-ink-dark">
                {title}
              </h1>
            </div>
            <div className="flex items-center gap-2">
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
              <span className="hidden rounded-xl bg-surface-subtle px-3 py-1.5 text-xs font-medium text-muted sm:inline-block dark:bg-surface-subtle-dark dark:text-muted-dark">
                {user?.email}
              </span>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {subtitle && (
              <p className="mb-6 text-sm text-muted dark:text-muted-dark">{subtitle}</p>
            )}
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/50 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="flex h-full w-64 flex-col bg-surface p-3 shadow-2xl dark:bg-surface-dark">
            <div className="mb-3 flex items-center justify-between px-2 py-2">
              <span className="text-sm font-bold text-ink dark:text-ink-dark">OneSpot Admin</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close admin menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted dark:text-muted-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {ADMIN_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium ${
                      isActive
                        ? 'bg-primary-container text-primary dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark'
                        : 'text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <Link
              to="/"
              onClick={() => setDrawerOpen(false)}
              className="flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted dark:text-muted-dark"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to site
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
