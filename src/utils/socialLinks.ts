export type SocialPlatform = 'instagram' | 'messenger' | 'facebook' | 'tiktok' | 'youtube' | 'telegram' | 'linkedin';

export function buildSocialProfileUrl(platform: SocialPlatform, value: string): string {
  const input = value.trim();
  if (!input) throw new Error('Enter a username or profile URL.');
  if (/^https?:\/\//i.test(input)) {
    const parsed = new URL(input);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Only HTTP or HTTPS profile URLs are supported.');
    return parsed.toString();
  }
  const clean = input.replace(/^@/, '').replace(/\/$/, '');
  if (!clean || /[\s?#]/.test(clean)) throw new Error('Enter a valid username without spaces.');
  const encoded = encodeURIComponent(clean);
  switch (platform) {
    case 'instagram': return `https://www.instagram.com/${encoded}/`;
    case 'messenger': return `https://m.me/${encoded}`;
    case 'facebook': return `https://www.facebook.com/${encoded}`;
    case 'tiktok': return `https://www.tiktok.com/@${encoded}`;
    case 'youtube': return `https://www.youtube.com/@${encoded}`;
    case 'telegram': return `https://t.me/${encoded}`;
    case 'linkedin': return `https://www.linkedin.com/in/${encoded}`;
  }
}
