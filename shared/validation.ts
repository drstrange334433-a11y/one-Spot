import { RESERVED_CODES } from './tools';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized?: string;
}

const DEFAULT_BLOCKED_DOMAINS = [
  'malware-test.invalid',
  'phishing-example.invalid',
];

export function validateShortenUrl(
  raw: string,
  options?: { selfHost?: string; blockedDomains?: string[] }
): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a destination URL.' };
  }
  if (trimmed.length > 8192) {
    return { valid: false, error: 'URL must be 8,192 characters or fewer.' };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: 'Enter a valid web URL (for example, https://example.com).' };
  }

  const protocol = parsed.protocol.toLowerCase();
  if (protocol !== 'http:' && protocol !== 'https:') {
    return { valid: false, error: 'Only http:// and https:// links are allowed.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || (!hostname.includes('.') && hostname !== 'localhost')) {
    return { valid: false, error: 'Enter a valid domain name.' };
  }

  if (options?.selfHost) {
    const cleanSelf = options.selfHost.toLowerCase().split(':')[0];
    if (hostname === cleanSelf && !parsed.pathname.startsWith('/tools')) {
      return { valid: false, error: 'You cannot shorten a link that already points to this domain.' };
    }
  }

  const blocklist = [...DEFAULT_BLOCKED_DOMAINS, ...(options?.blockedDomains ?? [])].map((d) =>
    d.toLowerCase().trim()
  );
  if (blocklist.some((blocked) => blocked && (hostname === blocked || hostname.endsWith(`.${blocked}`)))) {
    return { valid: false, error: 'This domain has been blocked for safety reasons.' };
  }

  return { valid: true, normalized: parsed.toString() };
}

export function validateAlias(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalized: '' };
  }
  if (trimmed.length < 3 || trimmed.length > 32) {
    return { valid: false, error: 'Custom alias must be between 3 and 32 characters.' };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return { valid: false, error: 'Use only letters, numbers, hyphens (-), or underscores (_).' };
  }
  if (RESERVED_CODES.has(trimmed.toLowerCase())) {
    return { valid: false, error: 'That alias is reserved by OneSpot Tools. Please pick another.' };
  }
  return { valid: true, normalized: trimmed };
}

export function validatePassword(raw: string): ValidationResult {
  if (raw.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (raw.length > 128) {
    return { valid: false, error: 'Password must be 128 characters or fewer.' };
  }
  return { valid: true, normalized: raw };
}

export function validateEmail(raw: string): ValidationResult {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return { valid: false, error: 'Please enter your email address.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  return { valid: true, normalized: trimmed };
}

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateFileUpload(
  file: { name: string; size: number; type: string },
  kind: 'pdf' | 'image-upload' | 'image-local'
): ValidationResult {
  if (kind === 'pdf') {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) return { valid: false, error: 'Only PDF files are supported.' };
    if (file.size > MAX_PDF_BYTES) return { valid: false, error: 'File exceeds the 50 MB limit.' };
    return { valid: true };
  }
  if (kind === 'image-upload') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return { valid: false, error: 'Upload a JPG, PNG, or WebP image.' };
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      return { valid: false, error: 'Image exceeds the 5 MB upload limit.' };
    }
    return { valid: true };
  }
  const okLocal = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name);
  if (!okLocal) return { valid: false, error: 'Please select a JPG, PNG, or WebP image.' };
  if (file.size > MAX_PDF_BYTES) return { valid: false, error: 'Image exceeds the 50 MB limit.' };
  return { valid: true };
}
