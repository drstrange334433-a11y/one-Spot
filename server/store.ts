import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { TOOLS } from '../shared/tools';

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  passwordSalt: string;
  role: 'user' | 'admin';
  isDisabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface StoredLink {
  id: string;
  code: string;
  targetUrl: string;
  userId: string | null;
  passwordHash: string | null;
  passwordSalt: string | null;
  expiresAt: string | null;
  isDisabled: boolean;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredClick {
  id: number;
  linkId: string;
  clickedAt: string;
  country: string;
  referrer: string;
  device: string;
}

export interface StoredImage {
  id: string;
  userId: string;
  filename: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  expiresAt: string;
  createdAt: string;
}

export interface StoredReport {
  id: string;
  targetUrl: string;
  reason: string;
  details: string;
  reporterEmail: string;
  status: 'open' | 'reviewed' | 'dismissed';
  createdAt: string;
}

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
}

export interface StoredBlockedDomain {
  domain: string;
  reason: string;
  createdAt: string;
}

export interface SiteSettings {
  announcementBanner: string;
  aiDailyLimitAnon: number;
  aiDailyLimitUser: number;
  allowAnonymousShortLinks: boolean;
}

export interface StoreData {
  users: StoredUser[];
  sessions: StoredSession[];
  links: StoredLink[];
  clicks: StoredClick[];
  images: StoredImage[];
  favorites: Array<{ userId: string; toolSlug: string; createdAt: string }>;
  reports: StoredReport[];
  messages: StoredMessage[];
  blockedDomains: StoredBlockedDomain[];
  tools: Record<string, { isEnabled: boolean; runCount: number }>;
  settings: SiteSettings;
  usage: Record<string, number>;
  nextClickId: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STORE_FILE = path.join(DATA_DIR, 'onespot-store.json');

const RUNTIME_IP_SALT = process.env.IP_HASH_SALT || crypto.randomBytes(32).toString('hex');

export function hashIp(ip: string): string {
  return crypto
    .createHmac('sha256', RUNTIME_IP_SALT)
    .update(ip || 'unknown')
    .digest('hex')
    .slice(0, 24);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function defaultStore(): StoreData {
  const tools: Record<string, { isEnabled: boolean; runCount: number }> = {};
  for (const t of TOOLS) {
    tools[t.slug] = { isEnabled: true, runCount: 0 };
  }
  return {
    users: [],
    sessions: [],
    links: [],
    clicks: [],
    images: [],
    favorites: [],
    reports: [],
    messages: [],
    blockedDomains: [],
    tools,
    settings: {
      announcementBanner: '',
      aiDailyLimitAnon: 10,
      aiDailyLimitUser: 50,
      allowAnonymousShortLinks: true,
    },
    usage: {},
    nextClickId: 1,
  };
}

let cachedStore: StoreData | null = null;

function ensureDirs(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getStore(): StoreData {
  if (cachedStore) return cachedStore;
  ensureDirs();
  if (fs.existsSync(STORE_FILE)) {
    try {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      const base = defaultStore();
      cachedStore = {
        ...base,
        ...parsed,
        tools: { ...base.tools, ...(parsed.tools ?? {}) },
        settings: { ...base.settings, ...(parsed.settings ?? {}) },
      };
      return cachedStore;
    } catch {
      cachedStore = defaultStore();
      return cachedStore;
    }
  }
  cachedStore = defaultStore();
  saveStore();
  return cachedStore;
}

export function saveStore(): void {
  if (!cachedStore) return;
  ensureDirs();
  const tmpFile = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(cachedStore, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getUsageCount(scope: string, actorHash: string): number {
  const store = getStore();
  const key = `${scope}:${todayKey()}:${actorHash}`;
  return store.usage[key] ?? 0;
}

export function incrementUsage(scope: string, actorHash: string): number {
  const store = getStore();
  const day = todayKey();
  const key = `${scope}:${day}:${actorHash}`;
  store.usage[key] = (store.usage[key] ?? 0) + 1;
  // Prune old day keys occasionally
  for (const k of Object.keys(store.usage)) {
    const parts = k.split(':');
    if (parts[1] && parts[1] < day) {
      delete store.usage[k];
    }
  }
  saveStore();
  return store.usage[key];
}

export function hasAdmin(): boolean {
  return getStore().users.some((u) => u.role === 'admin' && !u.isDisabled);
}

export function generateShortCode(length = 6): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const store = getStore();
  const existing = new Set(store.links.map((l) => l.code.toLowerCase()));
  for (let attempt = 0; attempt < 20; attempt++) {
    const bytes = crypto.randomBytes(length);
    let code = '';
    for (let i = 0; i < length; i++) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    if (!existing.has(code.toLowerCase())) return code;
  }
  return crypto.randomBytes(5).toString('base64url').slice(0, 7);
}

export function pruneExpiredImages(): void {
  const store = getStore();
  const now = Date.now();
  const keep: StoredImage[] = [];
  let changed = false;
  for (const img of store.images) {
    if (new Date(img.expiresAt).getTime() <= now) {
      changed = true;
      const fullPath = path.join(UPLOADS_DIR, path.basename(img.filename));
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore unlink errors
        }
      }
    } else {
      keep.push(img);
    }
  }
  if (changed) {
    store.images = keep;
    saveStore();
  }
}
