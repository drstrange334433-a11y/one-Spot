import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { validateFileUpload } from '../../shared/validation';
import { apiFetch } from '../lib/api';
import { formatBytes } from '../utils/passwordGen';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ToolPageHeader } from '../components/ToolCard';

interface HostedImageItem {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  expiresAt: string;
  createdAt: string;
}

export function ImageToUrlPage() {
  const tool = TOOL_BY_SLUG.get('image-to-url')!;
  const { user } = useAuth();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [days, setDays] = useState<1 | 7 | 30>(7);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState<HostedImageItem[]>([]);
  const [latest, setLatest] = useState<HostedImageItem | null>(null);
  const [error, setError] = useState('');

  const loadImages = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch<{ images: HostedImageItem[] }>('/api/images');
      setImages(res.images ?? []);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setError('');
    const check = validateFileUpload(file, 'image-upload');
    if (!check.valid) {
      setError(check.error || 'Invalid image file.');
      return;
    }

    setBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiFetch<{ image: HostedImageItem }>('/api/images', {
        method: 'POST',
        body: JSON.stringify({ dataUrl, mimeType: file.type, ttlDays: days }),
      });
      setLatest(res.image);
      setImages((prev) => [res.image, ...prev]);
      showToast('Image uploaded and URL created', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/images/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setImages((prev) => prev.filter((i) => i.id !== id));
      if (latest?.id === id) setLatest(null);
      showToast('Image deleted', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete image', 'error');
    }
  };

  const copyUrl = async (url: string) => {
    const full = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    try {
      await navigator.clipboard.writeText(full);
      showToast('Image URL copied', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      {!user ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cat-image-tint text-cat-image dark:bg-green-500/20 dark:text-green-300">
            <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink dark:text-ink-dark">
            Sign in to host images
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted dark:text-muted-dark">
            Image hosting requires a free account so you can manage expiration and delete your
            uploads anytime.
          </p>
          <Link
            to="/login?next=/tools/image-to-url"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
          >
            Log in or sign up
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="sm:w-56">
                <label
                  htmlFor="img-ttl"
                  className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
                >
                  Auto-delete after
                </label>
                <select
                  id="img-ttl"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value) as 1 | 7 | 30)}
                  className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                >
                  <option value={1}>1 day</option>
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                </select>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  void handleUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
              >
                <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                {busy ? 'Uploading...' : 'Upload JPG, PNG, or WebP (max 5 MB)'}
              </button>
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
                {error}
              </p>
            )}

            {latest && (
              <div className="flex flex-col gap-4 rounded-xl border border-success/30 bg-green-50/70 p-4 sm:flex-row sm:items-center dark:bg-green-950/25">
                <img
                  src={latest.url}
                  alt="Latest uploaded preview"
                  className="h-16 w-16 rounded-xl border border-line bg-white object-cover dark:border-line-dark"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-success">Uploaded successfully</p>
                  <p className="mt-0.5 truncate font-mono text-sm text-ink dark:text-ink-dark">
                    {`${window.location.origin}${latest.url}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyUrl(latest.url)}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  Copy URL
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
            <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
              Your hosted images ({images.length})
            </h2>
            {images.length === 0 ? (
              <p className="mt-3 text-sm text-muted dark:text-muted-dark">
                No uploaded images yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line dark:divide-line-dark">
                {images.map((img) => (
                  <li key={img.id} className="flex flex-wrap items-center gap-4 py-3">
                    <img
                      src={img.url}
                      alt="Hosted image"
                      className="h-12 w-12 rounded-lg border border-line bg-white object-cover dark:border-line-dark"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs text-ink dark:text-ink-dark">
                        {`${window.location.origin}${img.url}`}
                      </p>
                      <p className="text-xs text-muted dark:text-muted-dark">
                        {formatBytes(img.sizeBytes)} · Expires{' '}
                        {new Date(img.expiresAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyUrl(img.url)}
                        className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(img.id)}
                        className="inline-flex h-9 items-center rounded-lg border border-danger/30 px-3 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
