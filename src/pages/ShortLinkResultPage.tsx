import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import QRCode from 'qrcode';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface ResultLinkState {
  id: string;
  code: string;
  targetUrl: string;
  expiresAt: string | null;
  hasPassword: boolean;
}

export function ShortLinkResultPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const stateLink = (location.state as { link?: ResultLinkState } | null)?.link;
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const shortUrl = stateLink ? `${window.location.origin}/${stateLink.code}` : '';

  useEffect(() => {
    if (!shortUrl) return;
    let active = true;
    QRCode.toDataURL(shortUrl, {
      width: 360,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [shortUrl]);

  if (!stateLink) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink dark:text-ink-dark">No recent short link</h1>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">
          Create a short link first to copy its URL and QR code.
        </p>
        <Link
          to="/tools/link-shortener"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
        >
          Open Link Shortener
        </Link>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      showToast('Short link copied to clipboard', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Short link', url: shortUrl });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    await handleCopy();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-success dark:bg-green-950/40 dark:text-green-400">
          <span className="material-symbols-outlined filled text-[24px]">check_circle</span>
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[32px] dark:text-ink-dark">
            Your short link is ready
          </h1>
          <p className="mt-1 truncate text-sm text-muted dark:text-muted-dark">
            Destination: {stateLink.targetUrl}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-5 md:items-center">
          <div className="space-y-5 md:col-span-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted dark:text-muted-dark">
                Short URL
              </p>
              <div className="rounded-xl border border-line bg-surface-subtle px-4 py-3.5 font-mono text-base font-semibold text-primary break-all dark:border-line-dark dark:bg-surface-subtle-dark dark:text-primary-dark">
                {shortUrl}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
              >
                <span className="material-symbols-outlined text-[18px]">content_copy</span>
                Copy
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
                Share
              </button>
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                Open
              </a>
            </div>

            {(stateLink.hasPassword || stateLink.expiresAt) && (
              <div className="flex flex-wrap gap-3 text-xs text-muted dark:text-muted-dark">
                {stateLink.hasPassword && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 dark:bg-surface-subtle-dark">
                    <span className="material-symbols-outlined text-[15px]">lock</span>
                    Password protected
                  </span>
                )}
                {stateLink.expiresAt && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1 dark:bg-surface-subtle-dark">
                    <span className="material-symbols-outlined text-[15px]">event</span>
                    Expires {new Date(stateLink.expiresAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-line pt-4 text-sm dark:border-line-dark">
              <Link
                to="/tools/link-shortener"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline dark:text-primary-dark"
              >
                <span className="material-symbols-outlined text-[18px]">add_link</span>
                Create another
              </Link>
              <Link
                to={`/report?url=${encodeURIComponent(shortUrl)}`}
                className="text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
              >
                Report link
              </Link>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="flex flex-col items-center rounded-2xl border border-line bg-surface-subtle/60 p-5 dark:border-line-dark dark:bg-surface-subtle-dark/60">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${shortUrl}`}
                  className="h-44 w-44 rounded-xl border border-line bg-white p-2 dark:border-line-dark"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-xl bg-surface text-muted dark:bg-surface-dark">
                  Generating QR...
                </div>
              )}
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`onespot-${stateLink.code}-qr.png`}
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Download PNG
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {!user ? (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/15 bg-primary-container p-5 sm:flex-row sm:items-center dark:border-primary-dark/30 dark:bg-primary-container-dark/40">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary dark:bg-surface-dark dark:text-primary-dark">
              <span className="material-symbols-outlined text-[20px]">bar_chart</span>
            </span>
            <div>
              <p className="text-sm font-semibold text-on-primary-container dark:text-on-primary-container-dark">
                Want to track clicks on this link?
              </p>
              <p className="text-xs text-muted dark:text-muted-dark">
                Sign up for a free account to see daily clicks, top countries, and referrers.
              </p>
            </div>
          </div>
          <Link
            to="/login?mode=signup&next=/dashboard/links"
            className="inline-flex h-10 shrink-0 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
          >
            Sign up to track clicks
          </Link>
        </div>
      ) : (
        <div className="mt-6 text-right">
          <Link
            to={`/dashboard/links/${stateLink.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline dark:text-primary-dark"
          >
            View analytics for this link
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      )}
    </div>
  );
}
