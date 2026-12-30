import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { ToolPageHeader } from '../components/ToolCard';

type Platform = 'instagram' | 'messenger' | 'facebook' | 'tiktok' | 'youtube' | 'telegram' | 'linkedin';
const PLATFORMS: Array<{ id: Platform; name: string; prefix: string; hint: string; alias: string; icon: string }> = [
  { id: 'instagram', name: 'Instagram', prefix: '@', hint: 'Your Instagram username', alias: 'instagram', icon: 'photo_camera' },
  { id: 'messenger', name: 'Messenger', prefix: '', hint: 'Your Facebook username or page name', alias: 'messenger', icon: 'chat' },
  { id: 'facebook', name: 'Facebook', prefix: '', hint: 'Your Facebook page username', alias: 'facebook', icon: 'public' },
  { id: 'tiktok', name: 'TikTok', prefix: '@', hint: 'Your TikTok username', alias: 'tiktok', icon: 'music_note' },
  { id: 'youtube', name: 'YouTube', prefix: '@', hint: 'Your channel handle', alias: 'youtube', icon: 'smart_display' },
  { id: 'telegram', name: 'Telegram', prefix: '@', hint: 'Your Telegram username', alias: 'telegram', icon: 'send' },
  { id: 'linkedin', name: 'LinkedIn', prefix: '', hint: 'Your LinkedIn public profile slug', alias: 'linkedin', icon: 'work' },
];

function buildDestination(platform: Platform, value: string): string {
  const clean = value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  if (/^https?:\/\//i.test(value.trim())) return new URL(value.trim()).toString();
  if (!clean || /[\s?#]/.test(clean)) throw new Error('Enter a valid username or a complete profile URL.');
  switch (platform) {
    case 'instagram': return `https://www.instagram.com/${encodeURIComponent(clean)}/`;
    case 'messenger': return `https://m.me/${encodeURIComponent(clean)}`;
    case 'facebook': return `https://www.facebook.com/${encodeURIComponent(clean)}`;
    case 'tiktok': return `https://www.tiktok.com/@${encodeURIComponent(clean)}`;
    case 'youtube': return `https://www.youtube.com/@${encodeURIComponent(clean)}`;
    case 'telegram': return `https://t.me/${encodeURIComponent(clean)}`;
    case 'linkedin': return `https://www.linkedin.com/in/${encodeURIComponent(clean)}`;
  }
}

export function SocialLinkPage() {
  const tool = TOOL_BY_SLUG.get('social-link-builder')!;
  const navigate = useNavigate();
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [username, setUsername] = useState('');
  const [alias, setAlias] = useState('instagram');
  const [error, setError] = useState('');
  const selected = useMemo(() => PLATFORMS.find((item) => item.id === platform)!, [platform]);
  const destination = useMemo(() => {
    try { return username.trim() ? buildDestination(platform, username) : ''; } catch { return ''; }
  }, [platform, username]);

  const changePlatform = (next: Platform) => {
    setPlatform(next);
    setAlias(PLATFORMS.find((item) => item.id === next)!.alias);
    setError('');
  };

  const shorten = () => {
    setError('');
    try {
      const target = buildDestination(platform, username);
      navigate(`/tools/link-shortener?target=${encodeURIComponent(target)}&alias=${encodeURIComponent(alias.trim())}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enter a valid profile.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="mb-6 flex flex-wrap gap-2">
          {PLATFORMS.map((item) => (
            <button key={item.id} type="button" onClick={() => changePlatform(item.id)} aria-pressed={platform === item.id}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all ${platform === item.id ? 'border-primary bg-primary-container text-primary shadow-sm dark:border-primary-dark dark:bg-primary-container-dark/50 dark:text-primary-dark' : 'border-line bg-surface text-muted hover:border-primary/40 dark:border-line-dark dark:bg-bg-dark dark:text-muted-dark'}`}>
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>{item.name}
            </button>
          ))}
        </div>
        <label htmlFor="social-username" className="mb-2 block text-sm font-semibold text-ink dark:text-ink-dark">{selected.name} username or profile URL</label>
        <div className="flex overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-bg-dark">
          {selected.prefix && <span className="flex items-center border-r border-line bg-surface-subtle px-3 text-sm text-muted dark:border-line-dark dark:bg-surface-subtle-dark">{selected.prefix}</span>}
          <input id="social-username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder={selected.hint} className="h-12 min-w-0 flex-1 bg-transparent px-4 text-sm text-ink outline-none dark:text-ink-dark" autoComplete="off" />
        </div>
        <label htmlFor="social-alias" className="mb-2 mt-5 block text-sm font-semibold text-ink dark:text-ink-dark">Your branded short-link name</label>
        <div className="flex overflow-hidden rounded-xl border border-line bg-surface dark:border-line-dark dark:bg-bg-dark">
          <span className="flex items-center border-r border-line bg-surface-subtle px-3 text-xs text-muted dark:border-line-dark dark:bg-surface-subtle-dark">{window.location.host}/</span>
          <input id="social-alias" value={alias} onChange={(event) => setAlias(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32))} maxLength={32} className="h-12 min-w-0 flex-1 bg-transparent px-4 text-sm font-semibold text-ink outline-none dark:text-ink-dark" />
        </div>
        {destination && <p className="mt-3 break-all rounded-xl bg-surface-subtle p-3 text-xs text-muted dark:bg-surface-subtle-dark dark:text-muted-dark">Destination preview: {destination}</p>}
        {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
        <button type="button" onClick={shorten} disabled={!username.trim() || !alias.trim()} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-[var(--shadow-soft)] hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark">
          <span className="material-symbols-outlined text-[19px]">link</span> Continue to create my short link
        </button>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted dark:text-muted-dark">Next, OneSpot will save your profile URL and create a short link on this website. Availability of usernames is controlled by each social platform.</p>
      </section>
    </div>
  );
}
