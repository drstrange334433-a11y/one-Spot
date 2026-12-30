import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../shared/tools';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface dark:border-line-dark dark:bg-surface-dark">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 sm:pb-10 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark">
                <span className="material-symbols-outlined filled text-[18px]">widgets</span>
              </span>
              <span className="text-base font-bold text-ink dark:text-ink-dark">OneSpot Tools</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted dark:text-muted-dark">
              One clean place for everyday links, PDF, image, text, utility, and AI tools.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Categories</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted dark:text-muted-dark">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/category/${c.slug}`}
                    className="hover:text-primary dark:hover:text-primary-dark"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Company &amp; Safety</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted dark:text-muted-dark">
              <li>
                <Link to="/contact" className="hover:text-primary dark:hover:text-primary-dark">
                  About &amp; Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-primary dark:hover:text-primary-dark">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-primary dark:hover:text-primary-dark">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-primary dark:hover:text-primary-dark">
                  Report Abuse
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center dark:border-line-dark dark:text-muted-dark">
          <p>© {new Date().getFullYear()} OneSpot Tools. All rights reserved.</p>
          <p>English (LTR)</p>
        </div>
      </div>
    </footer>
  );
}
