export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous?: boolean;
}

const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

const AMBIGUOUS = /[O0Il1]/g;

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value: number;
  do {
    globalThis.crypto.getRandomValues(arr);
    value = arr[0];
  } while (value >= limit);
  return value % max;
}

export function generatePassword(options: PasswordOptions): string {
  const clean = (s: string) => (options.excludeAmbiguous ? s.replace(AMBIGUOUS, '') : s);
  const pools: string[] = [];
  if (options.uppercase) pools.push(clean(CHARSETS.upper));
  if (options.lowercase) pools.push(clean(CHARSETS.lower));
  if (options.numbers) pools.push(clean(CHARSETS.numbers));
  if (options.symbols) pools.push(clean(CHARSETS.symbols));

  const validPools = pools.filter((p) => p.length > 0);
  if (validPools.length === 0) {
    throw new Error('Select at least one character type.');
  }

  const length = Math.max(4, Math.min(128, Math.round(options.length)));
  const combined = validPools.join('');
  const chars: string[] = [];

  for (const pool of validPools) {
    if (chars.length < length) {
      chars.push(pool[secureRandomInt(pool.length)]);
    }
  }
  while (chars.length < length) {
    chars.push(combined[secureRandomInt(combined.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export interface PasswordStrength {
  score: 1 | 2 | 3 | 4;
  label: 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  entropyBits: number;
  colorClass: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 1, label: 'Weak', entropyBits: 0, colorClass: 'bg-danger' };
  }
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 28;
  const entropyBits = Math.round(password.length * Math.log2(Math.max(pool, 1)));

  if (entropyBits < 40) return { score: 1, label: 'Weak', entropyBits, colorClass: 'bg-danger' };
  if (entropyBits < 64) return { score: 2, label: 'Fair', entropyBits, colorClass: 'bg-warning' };
  if (entropyBits < 90) return { score: 3, label: 'Strong', entropyBits, colorClass: 'bg-success' };
  return { score: 4, label: 'Very strong', entropyBits, colorClass: 'bg-primary dark:bg-primary-dark' };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildWhatsAppUrl(countryCode: string, phone: string, message?: string): string {
  const cc = countryCode.replace(/\D/g, '');
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  if (!cc || !digits) return '';
  const base = `https://wa.me/${cc}${digits}`;
  const trimmed = (message ?? '').trim();
  return trimmed ? `${base}?text=${encodeURIComponent(trimmed)}` : base;
}

export function parsePageRanges(input: string, maxPage: number): number[] {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Enter at least one page or range (for example, 1-3, 5).');
  }
  const result = new Set<number>();
  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > maxPage) {
        throw new Error(`Page ${p} is out of range (1–${maxPage}).`);
      }
      result.add(p);
    } else if (/^(\d+)\s*-\s*(\d+)$/.test(part)) {
      const match = part.match(/^(\d+)\s*-\s*(\d+)$/)!;
      const start = Number(match[1]);
      const end = Number(match[2]);
      if (start < 1 || end > maxPage || start > end) {
        throw new Error(`Range "${part}" is invalid for a ${maxPage}-page PDF.`);
      }
      for (let i = start; i <= end; i++) result.add(i);
    } else {
      throw new Error(`Could not understand "${part}". Use formats like 1-3, 5.`);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}
