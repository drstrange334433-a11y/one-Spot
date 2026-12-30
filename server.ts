import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { TOOLS } from './shared/tools';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  validateAlias,
  validateEmail,
  validatePassword,
  validateShortenUrl,
} from './shared/validation';
import {
  attachAuth,
  createSession,
  hashLinkPasswordPbkdf2,
  hashPasswordScrypt,
  requireAdmin,
  requireAuth,
  revokeSession,
  toPublicUser,
  verifyLinkPasswordPbkdf2,
  verifyPasswordScrypt,
  type AuthedRequest,
} from './server/auth';
import {
  formatGeminiError,
  isGeminiConfigured,
  runAiTextTool,
  runAssistantChat,
} from './server/gemini';
import {
  generateShortCode,
  getStore,
  getUsageCount,
  hasAdmin,
  hashIp,
  incrementUsage,
  pruneExpiredImages,
  saveStore,
  todayKey,
  UPLOADS_DIR,
} from './server/store';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));
app.use(attachAuth);

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function getClientIpHash(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : typeof fwd === 'string' ? fwd.split(',')[0] : req.ip;
  return hashIp((raw || 'unknown').trim());
}

function getDeviceType(ua: string | undefined): string {
  const s = (ua || '').toLowerCase();
  if (/tablet|ipad/.test(s)) return 'Tablet';
  if (/mobile|android|iphone|ipod/.test(s)) return 'Mobile';
  return 'Desktop';
}

function getReferrerHost(ref: string | undefined): string {
  if (!ref) return 'Direct';
  try {
    return new URL(ref).hostname.replace(/^www\./, '') || 'Direct';
  } catch {
    return 'Direct';
  }
}

function publicSettingsPayload() {
  const store = getStore();
  const enabledTools: Record<string, boolean> = {};
  for (const t of TOOLS) {
    enabledTools[t.slug] = store.tools[t.slug]?.isEnabled !== false;
  }
  return {
    announcementBanner: store.settings.announcementBanner,
    allowAnonymousShortLinks: store.settings.allowAnonymousShortLinks,
    aiDailyLimitAnon: store.settings.aiDailyLimitAnon,
    aiDailyLimitUser: store.settings.aiDailyLimitUser,
    aiConfigured: isGeminiConfigured(),
    hasAdmin: hasAdmin(),
    enabledTools,
  };
}

// ---------------------------------------------------------------------------
// Public Config & Tools
// ---------------------------------------------------------------------------
app.get('/api/settings/public', (_req, res) => {
  res.json(publicSettingsPayload());
});

app.get('/api/tools', (_req, res) => {
  const store = getStore();
  res.json({
    tools: TOOLS.map((t) => ({
      ...t,
      isEnabled: store.tools[t.slug]?.isEnabled !== false,
    })),
  });
});

app.post('/api/tools/run', (req, res) => {
  const slug = String(req.body?.slug || '');
  const store = getStore();
  if (store.tools[slug]) {
    store.tools[slug].runCount += 1;
    saveStore();
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Auth & Account
// ---------------------------------------------------------------------------
app.post('/api/auth/signup', async (req, res) => {
  try {
    const emailCheck = validateEmail(String(req.body?.email || ''));
    if (!emailCheck.valid) {
      res.status(400).json({ error: 'invalid_email', message: emailCheck.error });
      return;
    }
    const pwCheck = validatePassword(String(req.body?.password || ''));
    if (!pwCheck.valid) {
      res.status(400).json({ error: 'invalid_password', message: pwCheck.error });
      return;
    }
    const fullName = String(req.body?.fullName || '').trim().slice(0, 80);

    const store = getStore();
    if (store.users.some((u) => u.email === emailCheck.normalized)) {
      res.status(409).json({
        error: 'email_exists',
        message: 'An account with this email already exists. Please log in instead.',
      });
      return;
    }

    const { hash, salt } = await hashPasswordScrypt(pwCheck.normalized!);
    const now = new Date().toISOString();
    const isFirstAdmin = !hasAdmin();

    const user = {
      id: crypto.randomUUID(),
      email: emailCheck.normalized!,
      fullName,
      passwordHash: hash,
      passwordSalt: salt,
      role: isFirstAdmin ? ('admin' as const) : ('user' as const),
      isDisabled: false,
      createdAt: now,
      updatedAt: now,
    };

    store.users.push(user);
    saveStore();

    const token = createSession(user.id);
    res.status(201).json({ token, user: toPublicUser(user), favorites: [] });
  } catch {
    res.status(500).json({ error: 'server_error', message: 'Could not create account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const emailCheck = validateEmail(String(req.body?.email || ''));
    if (!emailCheck.valid) {
      res.status(400).json({ error: 'invalid_email', message: emailCheck.error });
      return;
    }
    const password = String(req.body?.password || '');
    const store = getStore();
    const user = store.users.find((u) => u.email === emailCheck.normalized);
    if (!user) {
      res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password.' });
      return;
    }
    if (user.isDisabled) {
      res.status(403).json({
        error: 'account_disabled',
        message: 'This account has been disabled by an administrator.',
      });
      return;
    }
    const ok = await verifyPasswordScrypt(password, user.passwordHash, user.passwordSalt);
    if (!ok) {
      res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password.' });
      return;
    }
    const token = createSession(user.id);
    const favorites = store.favorites
      .filter((f) => f.userId === user.id)
      .map((f) => f.toolSlug);
    res.json({ token, user: toPublicUser(user), favorites });
  } catch {
    res.status(500).json({ error: 'server_error', message: 'Could not sign in.' });
  }
});

app.post('/api/auth/logout', (req: AuthedRequest, res) => {
  if (req.sessionToken) revokeSession(req.sessionToken);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const favorites = store.favorites
    .filter((f) => f.userId === req.user!.id)
    .map((f) => f.toolSlug);
  res.json({ user: toPublicUser(req.user!), favorites });
});

app.post('/api/auth/reset-request', (req, res) => {
  const emailCheck = validateEmail(String(req.body?.email || ''));
  if (!emailCheck.valid) {
    res.status(400).json({ error: 'invalid_email', message: emailCheck.error });
    return;
  }
  res.json({
    ok: true,
    message:
      'Email delivery is not configured in this preview environment. In production with Supabase Auth, a password recovery link is sent directly to your inbox.',
  });
});

app.patch('/api/account', requireAuth, (req: AuthedRequest, res) => {
  const fullName = String(req.body?.fullName || '').trim().slice(0, 80);
  const store = getStore();
  const target = store.users.find((u) => u.id === req.user!.id);
  if (!target) {
    res.status(404).json({ error: 'not_found', message: 'User not found.' });
    return;
  }
  target.fullName = fullName;
  target.updatedAt = new Date().toISOString();
  saveStore();
  res.json({ user: toPublicUser(target) });
});

app.delete('/api/account', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const uid = req.user!.id;
  // Delete user's hosted images from disk
  for (const img of store.images.filter((i) => i.userId === uid)) {
    const filePath = path.join(UPLOADS_DIR, path.basename(img.filename));
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // ignore
      }
    }
  }
  store.images = store.images.filter((i) => i.userId !== uid);
  store.favorites = store.favorites.filter((f) => f.userId !== uid);
  store.sessions = store.sessions.filter((s) => s.userId !== uid);
  for (const link of store.links) {
    if (link.userId === uid) link.userId = null;
  }
  store.users = store.users.filter((u) => u.id !== uid);
  saveStore();
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Favorites
// ---------------------------------------------------------------------------
app.get('/api/favorites', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  res.json({
    favorites: store.favorites
      .filter((f) => f.userId === req.user!.id)
      .map((f) => f.toolSlug),
  });
});

app.post('/api/favorites', requireAuth, (req: AuthedRequest, res) => {
  const toolSlug = String(req.body?.toolSlug || '');
  if (!TOOLS.some((t) => t.slug === toolSlug)) {
    res.status(400).json({ error: 'invalid_tool', message: 'Unknown tool.' });
    return;
  }
  const store = getStore();
  const exists = store.favorites.some(
    (f) => f.userId === req.user!.id && f.toolSlug === toolSlug
  );
  if (!exists) {
    store.favorites.push({
      userId: req.user!.id,
      toolSlug,
      createdAt: new Date().toISOString(),
    });
    saveStore();
  }
  res.json({ ok: true });
});

app.delete('/api/favorites/:slug', requireAuth, (req: AuthedRequest, res) => {
  const slug = req.params.slug;
  const store = getStore();
  store.favorites = store.favorites.filter(
    (f) => !(f.userId === req.user!.id && f.toolSlug === slug)
  );
  saveStore();
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Short Links
// ---------------------------------------------------------------------------
app.post('/api/links', async (req: AuthedRequest, res) => {
  try {
    const store = getStore();
    if (!req.user && !store.settings.allowAnonymousShortLinks) {
      res.status(403).json({
        error: 'signin_required',
        message: 'Please sign in to create a short link.',
      });
      return;
    }

    const urlCheck = validateShortenUrl(String(req.body?.targetUrl || ''), {
      selfHost: req.get('host') || undefined,
      blockedDomains: store.blockedDomains.map((d) => d.domain),
    });
    if (!urlCheck.valid) {
      res.status(400).json({ error: 'invalid_url', message: urlCheck.error });
      return;
    }

    const aliasRaw = String(req.body?.alias || '').trim();
    const aliasCheck = validateAlias(aliasRaw);
    if (!aliasCheck.valid) {
      res.status(400).json({ error: 'invalid_alias', message: aliasCheck.error });
      return;
    }

    let code = aliasCheck.normalized || '';
    if (code) {
      if (store.links.some((l) => l.code.toLowerCase() === code.toLowerCase())) {
        res.status(409).json({
          error: 'alias_taken',
          message: 'That custom alias is already in use. Please choose another.',
        });
        return;
      }
    } else {
      code = generateShortCode(6);
    }

    let passwordHash: string | null = null;
    let passwordSalt: string | null = null;
    const rawPassword = String(req.body?.password || '').trim();
    if (rawPassword) {
      if (rawPassword.length > 128) {
        res.status(400).json({ error: 'invalid_password', message: 'Password is too long.' });
        return;
      }
      const hashed = await hashLinkPasswordPbkdf2(rawPassword);
      passwordHash = hashed.hash;
      passwordSalt = hashed.salt;
    }

    let expiresAt: string | null = null;
    if (req.body?.expiresAt) {
      const d = new Date(`${String(req.body.expiresAt)}T23:59:59.999Z`);
      if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
        res.status(400).json({
          error: 'invalid_expiry',
          message: 'Choose an expiration date in the future.',
        });
        return;
      }
      expiresAt = d.toISOString();
    }

    const now = new Date().toISOString();
    const link = {
      id: crypto.randomUUID(),
      code,
      targetUrl: urlCheck.normalized!,
      userId: req.user?.id ?? null,
      passwordHash,
      passwordSalt,
      expiresAt,
      isDisabled: false,
      clickCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    store.links.unshift(link);
    if (store.tools['link-shortener']) store.tools['link-shortener'].runCount += 1;
    saveStore();

    res.status(201).json({
      id: link.id,
      code: link.code,
      targetUrl: link.targetUrl,
      expiresAt: link.expiresAt,
      hasPassword: Boolean(link.passwordHash),
      createdAt: link.createdAt,
    });
  } catch {
    res.status(500).json({ error: 'server_error', message: 'Could not create short link.' });
  }
});

app.get('/api/links', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const links = store.links
    .filter((l) => l.userId === req.user!.id)
    .map((l) => ({
      id: l.id,
      code: l.code,
      targetUrl: l.targetUrl,
      clickCount: l.clickCount,
      isDisabled: l.isDisabled,
      hasPassword: Boolean(l.passwordHash),
      expiresAt: l.expiresAt,
      createdAt: l.createdAt,
    }));
  res.json({ links });
});

app.get('/api/links/:id/analytics', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const link = store.links.find(
    (l) => l.id === req.params.id && (l.userId === req.user!.id || req.user!.role === 'admin')
  );
  if (!link) {
    res.status(404).json({ error: 'not_found', message: 'Link not found.' });
    return;
  }

  const clicks = store.clicks.filter((c) => c.linkId === link.id);
  const dailyMap = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    dailyMap.set(d, 0);
  }
  const countryMap = new Map<string, number>();
  const refMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();

  for (const c of clicks) {
    const day = c.clickedAt.slice(0, 10);
    if (dailyMap.has(day)) dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
    countryMap.set(c.country, (countryMap.get(c.country) ?? 0) + 1);
    refMap.set(c.referrer, (refMap.get(c.referrer) ?? 0) + 1);
    deviceMap.set(c.device, (deviceMap.get(c.device) ?? 0) + 1);
  }

  const toSorted = (m: Map<string, number>) =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

  res.json({
    link: {
      id: link.id,
      code: link.code,
      targetUrl: link.targetUrl,
      clickCount: link.clickCount,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
    },
    daily: Array.from(dailyMap.entries()).map(([day, count]) => ({ day, count })),
    countries: toSorted(countryMap),
    referrers: toSorted(refMap),
    devices: toSorted(deviceMap),
  });
});

app.patch('/api/links/:id', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const link = store.links.find((l) => l.id === req.params.id && l.userId === req.user!.id);
  if (!link) {
    res.status(404).json({ error: 'not_found', message: 'Link not found.' });
    return;
  }
  if (typeof req.body?.targetUrl === 'string') {
    const check = validateShortenUrl(req.body.targetUrl, {
      selfHost: req.get('host') || undefined,
      blockedDomains: store.blockedDomains.map((d) => d.domain),
    });
    if (!check.valid) {
      res.status(400).json({ error: 'invalid_url', message: check.error });
      return;
    }
    link.targetUrl = check.normalized!;
  }
  link.updatedAt = new Date().toISOString();
  saveStore();
  res.json({
    link: {
      id: link.id,
      code: link.code,
      targetUrl: link.targetUrl,
      clickCount: link.clickCount,
      isDisabled: link.isDisabled,
      hasPassword: Boolean(link.passwordHash),
      expiresAt: link.expiresAt,
      createdAt: link.createdAt,
    },
  });
});

app.delete('/api/links/:id', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const idx = store.links.findIndex((l) => l.id === req.params.id && l.userId === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'not_found', message: 'Link not found.' });
    return;
  }
  const removed = store.links.splice(idx, 1)[0];
  store.clicks = store.clicks.filter((c) => c.linkId !== removed.id);
  saveStore();
  res.json({ ok: true });
});

app.post('/api/links/resolve', async (req, res) => {
  const code = String(req.body?.code || '').trim();
  const password = String(req.body?.password || '');
  const store = getStore();
  const link = store.links.find((l) => l.code.toLowerCase() === code.toLowerCase());
  if (!link) {
    res.status(404).json({ error: 'not_found', message: 'Short link not found.' });
    return;
  }
  if (link.isDisabled) {
    res.status(410).json({ error: 'disabled', message: 'This link has been disabled.' });
    return;
  }
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= Date.now()) {
    res.status(410).json({ error: 'expired', message: 'This link has expired.' });
    return;
  }
  if (link.passwordHash && link.passwordSalt) {
    if (!password) {
      res.json({ status: 'password_required' });
      return;
    }
    const ok = await verifyLinkPasswordPbkdf2(password, link.passwordHash, link.passwordSalt);
    if (!ok) {
      res.status(401).json({ error: 'wrong_password', message: 'Incorrect password.' });
      return;
    }
  }

  link.clickCount += 1;
  store.clicks.push({
    id: store.nextClickId++,
    linkId: link.id,
    clickedAt: new Date().toISOString(),
    country: String(req.headers['cf-ipcountry'] || 'Direct'),
    referrer: getReferrerHost(req.headers.referer),
    device: getDeviceType(req.headers['user-agent']),
  });
  saveStore();

  res.json({ status: 'ok', targetUrl: link.targetUrl });
});

// ---------------------------------------------------------------------------
// Hosted Images (Image to URL)
// ---------------------------------------------------------------------------
app.get('/api/images', requireAuth, (req: AuthedRequest, res) => {
  pruneExpiredImages();
  const store = getStore();
  const images = store.images
    .filter((i) => i.userId === req.user!.id)
    .map((i) => ({
      id: i.id,
      url: `/api/images/${i.id}`,
      mimeType: i.mimeType,
      sizeBytes: i.sizeBytes,
      expiresAt: i.expiresAt,
      createdAt: i.createdAt,
    }));
  res.json({ images });
});

app.post('/api/images', requireAuth, (req: AuthedRequest, res) => {
  try {
    pruneExpiredImages();
    const dataUrl = String(req.body?.dataUrl || '');
    const ttlDays = [1, 7, 30].includes(Number(req.body?.ttlDays))
      ? Number(req.body.ttlDays)
      : 7;

    const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'invalid_image', message: 'Upload a valid JPG, PNG, or WebP image.' });
      return;
    }
    const mimeType = match[1] as 'image/jpeg' | 'image/png' | 'image/webp';
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      res.status(400).json({ error: 'invalid_type', message: 'Unsupported image type.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
      res.status(400).json({ error: 'file_too_large', message: 'Image must be 5 MB or smaller.' });
      return;
    }

    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
    const id = crypto.randomUUID();
    const filename = `${id}.${ext}`;
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlDays * 86_400_000).toISOString();
    const record = {
      id,
      userId: req.user!.id,
      filename,
      mimeType,
      sizeBytes: buffer.length,
      expiresAt,
      createdAt: now.toISOString(),
    };
    const store = getStore();
    store.images.unshift(record);
    saveStore();

    res.status(201).json({
      image: {
        id: record.id,
        url: `/api/images/${record.id}`,
        mimeType: record.mimeType,
        sizeBytes: record.sizeBytes,
        expiresAt: record.expiresAt,
        createdAt: record.createdAt,
      },
    });
  } catch {
    res.status(500).json({ error: 'upload_failed', message: 'Could not save uploaded image.' });
  }
});

app.get('/api/images/:id', (req, res) => {
  pruneExpiredImages();
  const store = getStore();
  const img = store.images.find((i) => i.id === req.params.id);
  if (!img) {
    res.status(404).send('Image not found or expired.');
    return;
  }
  const fullPath = path.join(UPLOADS_DIR, path.basename(img.filename));
  if (!fs.existsSync(fullPath)) {
    res.status(404).send('Image file unavailable.');
    return;
  }
  res.setHeader('Content-Type', img.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(fullPath);
});

app.delete('/api/images/:id', requireAuth, (req: AuthedRequest, res) => {
  const store = getStore();
  const idx = store.images.findIndex(
    (i) => i.id === req.params.id && (i.userId === req.user!.id || req.user!.role === 'admin')
  );
  if (idx === -1) {
    res.status(404).json({ error: 'not_found', message: 'Image not found.' });
    return;
  }
  const [removed] = store.images.splice(idx, 1);
  const fullPath = path.join(UPLOADS_DIR, path.basename(removed.filename));
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore
    }
  }
  saveStore();
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Reports & Contact Messages
// ---------------------------------------------------------------------------
app.post('/api/reports', (req, res) => {
  const targetUrl = String(req.body?.targetUrl || '').trim().slice(0, 1024);
  const reason = String(req.body?.reason || 'Other').trim().slice(0, 120);
  const details = String(req.body?.details || '').trim().slice(0, 2000);
  const reporterEmail = String(req.body?.reporterEmail || '').trim().slice(0, 200);
  if (!targetUrl) {
    res.status(400).json({ error: 'missing_url', message: 'Please provide the link to report.' });
    return;
  }
  const store = getStore();
  store.reports.unshift({
    id: crypto.randomUUID(),
    targetUrl,
    reason,
    details,
    reporterEmail,
    status: 'open',
    createdAt: new Date().toISOString(),
  });
  saveStore();
  res.status(201).json({ ok: true });
});

app.post('/api/messages', (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 120);
  const emailCheck = validateEmail(String(req.body?.email || ''));
  const topic = String(req.body?.topic || 'General').trim().slice(0, 80);
  const message = String(req.body?.message || '').trim().slice(0, 4000);
  if (!name || !emailCheck.valid || !message) {
    res.status(400).json({
      error: 'invalid_input',
      message: 'Please enter your name, a valid email, and a message.',
    });
    return;
  }
  const store = getStore();
  store.messages.unshift({
    id: crypto.randomUUID(),
    name,
    email: emailCheck.normalized!,
    topic,
    message,
    status: 'unread',
    createdAt: new Date().toISOString(),
  });
  saveStore();
  res.status(201).json({ ok: true });
});

// ---------------------------------------------------------------------------
// AI Endpoints (Server-Side Gemini via Interactions API)
// ---------------------------------------------------------------------------
app.get('/api/ai/quota', (req: AuthedRequest, res) => {
  const store = getStore();
  const limit = req.user ? store.settings.aiDailyLimitUser : store.settings.aiDailyLimitAnon;
  const actor = req.user ? `user:${req.user.id}` : `ip:${getClientIpHash(req)}`;
  const used = getUsageCount('ai', actor);
  res.json({ used, limit, remaining: Math.max(0, limit - used) });
});

app.post('/api/ai/assistant', async (req: AuthedRequest, res) => {
  try {
    const message = String(req.body?.message || '').trim().slice(0, 2000);
    if (!message) {
      res.status(400).json({ error: 'empty_message', message: 'Please enter a message.' });
      return;
    }
    const store = getStore();
    const limit = req.user ? store.settings.aiDailyLimitUser : store.settings.aiDailyLimitAnon;
    const actor = req.user ? `user:${req.user.id}` : `ip:${getClientIpHash(req)}`;
    const used = getUsageCount('ai', actor);
    if (used >= limit) {
      res.status(429).json({
        error: 'daily_limit_reached',
        message: 'You have reached today’s AI usage limit. Please try again tomorrow.',
      });
      return;
    }

    const enabledSlugs = TOOLS.filter((t) => store.tools[t.slug]?.isEnabled !== false).map(
      (t) => t.slug
    );
    const history = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8).map((h: { role?: string; text?: string }) => ({
          role: h.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          text: String(h.text || '').slice(0, 1000),
        }))
      : [];

    const result = await runAssistantChat({
      message,
      history,
      enabledSlugs,
      highThinking: Boolean(req.body?.highThinking),
    });

    incrementUsage('ai', actor);
    res.json(result);
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
  }
});

app.post('/api/ai/text', async (req: AuthedRequest, res) => {
  try {
    const action = req.body?.action;
    if (action !== 'summarize' && action !== 'translate' && action !== 'grammar') {
      res.status(400).json({ error: 'invalid_action', message: 'Unknown AI text action.' });
      return;
    }
    const text = String(req.body?.text || '').trim();
    if (!text) {
      res.status(400).json({ error: 'empty_text', message: 'Paste or type text first.' });
      return;
    }
    if (text.length > 8000) {
      res.status(400).json({
        error: 'text_too_long',
        message: 'Input text must be 8,000 characters or fewer.',
      });
      return;
    }

    const store = getStore();
    const limit = req.user ? store.settings.aiDailyLimitUser : store.settings.aiDailyLimitAnon;
    const actor = req.user ? `user:${req.user.id}` : `ip:${getClientIpHash(req)}`;
    const used = getUsageCount('ai', actor);
    if (used >= limit) {
      res.status(429).json({
        error: 'daily_limit_reached',
        message: 'You have reached today’s AI usage limit. Please try again tomorrow.',
      });
      return;
    }

    const result = await runAiTextTool({
      action,
      text,
      options: req.body?.options ?? {},
      highThinking: Boolean(req.body?.highThinking),
    });

    const nextUsed = incrementUsage('ai', actor);
    const slug =
      action === 'summarize'
        ? 'ai-summarizer'
        : action === 'translate'
          ? 'ai-translator'
          : 'grammar-fix';
    if (store.tools[slug]) store.tools[slug].runCount += 1;
    saveStore();

    res.json({
      ...result,
      quota: { used: nextUsed, limit, remaining: Math.max(0, limit - nextUsed) },
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
  }
});

// ---------------------------------------------------------------------------
// Admin Endpoints
// ---------------------------------------------------------------------------
app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
  const store = getStore();
  const day = todayKey();
  const aiCallsToday = Object.entries(store.usage)
    .filter(([k]) => k.startsWith(`ai:${day}:`))
    .reduce((sum, [, v]) => sum + v, 0);

  res.json({
    totalUsers: store.users.length,
    totalLinks: store.links.length,
    totalClicks: store.links.reduce((s, l) => s + l.clickCount, 0),
    openReports: store.reports.filter((r) => r.status === 'open').length,
    unreadMessages: store.messages.filter((m) => m.status === 'unread').length,
    aiCallsToday,
    enabledToolCount: TOOLS.filter((t) => store.tools[t.slug]?.isEnabled !== false).length,
    totalTools: TOOLS.length,
    recentReports: store.reports.filter((r) => r.status === 'open').slice(0, 5),
  });
});

app.get('/api/admin/links', requireAuth, requireAdmin, (_req, res) => {
  const store = getStore();
  const emailById = new Map(store.users.map((u) => [u.id, u.email]));
  res.json({
    links: store.links.map((l) => ({
      id: l.id,
      code: l.code,
      targetUrl: l.targetUrl,
      ownerEmail: l.userId ? emailById.get(l.userId) ?? null : null,
      clickCount: l.clickCount,
      isDisabled: l.isDisabled,
      createdAt: l.createdAt,
    })),
  });
});

app.patch('/api/admin/links/:id', requireAuth, requireAdmin, (req, res) => {
  const store = getStore();
  const link = store.links.find((l) => l.id === req.params.id);
  if (!link) {
    res.status(404).json({ error: 'not_found', message: 'Link not found.' });
    return;
  }
  if (typeof req.body?.isDisabled === 'boolean') {
    link.isDisabled = req.body.isDisabled;
  }
  link.updatedAt = new Date().toISOString();
  saveStore();
  res.json({
    link: {
      id: link.id,
      code: link.code,
      targetUrl: link.targetUrl,
      clickCount: link.clickCount,
      isDisabled: link.isDisabled,
      createdAt: link.createdAt,
    },
  });
});

app.get('/api/admin/reports', requireAuth, requireAdmin, (_req, res) => {
  res.json({ reports: getStore().reports });
});

app.patch('/api/admin/reports/:id', requireAuth, requireAdmin, (req, res) => {
  const status = req.body?.status;
  if (status !== 'open' && status !== 'reviewed' && status !== 'dismissed') {
    res.status(400).json({ error: 'invalid_status', message: 'Invalid report status.' });
    return;
  }
  const store = getStore();
  const report = store.reports.find((r) => r.id === req.params.id);
  if (!report) {
    res.status(404).json({ error: 'not_found', message: 'Report not found.' });
    return;
  }
  report.status = status;
  saveStore();
  res.json({ report });
});

app.get('/api/admin/users', requireAuth, requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    users: store.users.map((u) => ({
      ...toPublicUser(u),
      linkCount: store.links.filter((l) => l.userId === u.id).length,
    })),
  });
});

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
  const store = getStore();
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'not_found', message: 'User not found.' });
    return;
  }
  if (target.id === req.user!.id) {
    res.status(400).json({
      error: 'cannot_modify_self',
      message: 'You cannot change your own role or disable yourself.',
    });
    return;
  }
  if (req.body?.role === 'admin' || req.body?.role === 'user') {
    target.role = req.body.role;
  }
  if (typeof req.body?.isDisabled === 'boolean') {
    target.isDisabled = req.body.isDisabled;
    if (target.isDisabled) {
      store.sessions = store.sessions.filter((s) => s.userId !== target.id);
    }
  }
  target.updatedAt = new Date().toISOString();
  saveStore();
  res.json({ user: toPublicUser(target) });
});

app.patch('/api/admin/tools/:slug', requireAuth, requireAdmin, (req, res) => {
  const slug = req.params.slug;
  const store = getStore();
  if (!store.tools[slug]) {
    res.status(404).json({ error: 'not_found', message: 'Unknown tool.' });
    return;
  }
  if (typeof req.body?.isEnabled === 'boolean') {
    store.tools[slug].isEnabled = req.body.isEnabled;
  }
  saveStore();
  res.json({ ok: true, isEnabled: store.tools[slug].isEnabled });
});

app.get('/api/admin/settings', requireAuth, requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({ settings: store.settings, blockedDomains: store.blockedDomains });
});

app.put('/api/admin/settings', requireAuth, requireAdmin, (req, res) => {
  const store = getStore();
  if (typeof req.body?.announcementBanner === 'string') {
    store.settings.announcementBanner = req.body.announcementBanner.trim().slice(0, 300);
  }
  if (Number.isFinite(Number(req.body?.aiDailyLimitAnon))) {
    store.settings.aiDailyLimitAnon = Math.max(0, Math.min(1000, Number(req.body.aiDailyLimitAnon)));
  }
  if (Number.isFinite(Number(req.body?.aiDailyLimitUser))) {
    store.settings.aiDailyLimitUser = Math.max(0, Math.min(5000, Number(req.body.aiDailyLimitUser)));
  }
  if (typeof req.body?.allowAnonymousShortLinks === 'boolean') {
    store.settings.allowAnonymousShortLinks = req.body.allowAnonymousShortLinks;
  }
  saveStore();
  res.json({ settings: store.settings });
});

app.post('/api/admin/blocked-domains', requireAuth, requireAdmin, (req, res) => {
  const domain = String(req.body?.domain || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0];
  const reason = String(req.body?.reason || '').trim().slice(0, 200);
  if (!domain || !domain.includes('.')) {
    res.status(400).json({ error: 'invalid_domain', message: 'Enter a valid domain name.' });
    return;
  }
  const store = getStore();
  if (!store.blockedDomains.some((d) => d.domain === domain)) {
    store.blockedDomains.unshift({ domain, reason, createdAt: new Date().toISOString() });
    saveStore();
  }
  res.json({ blockedDomains: store.blockedDomains });
});

app.delete('/api/admin/blocked-domains/:domain', requireAuth, requireAdmin, (req, res) => {
  const domain = req.params.domain.toLowerCase();
  const store = getStore();
  store.blockedDomains = store.blockedDomains.filter((d) => d.domain !== domain);
  saveStore();
  res.json({ blockedDomains: store.blockedDomains });
});

app.get('/api/admin/messages', requireAuth, requireAdmin, (_req, res) => {
  res.json({ messages: getStore().messages });
});

app.patch('/api/admin/messages/:id', requireAuth, requireAdmin, (req, res) => {
  const status = req.body?.status;
  if (status !== 'unread' && status !== 'read' && status !== 'archived') {
    res.status(400).json({ error: 'invalid_status', message: 'Invalid status.' });
    return;
  }
  const store = getStore();
  const msg = store.messages.find((m) => m.id === req.params.id);
  if (!msg) {
    res.status(404).json({ error: 'not_found', message: 'Message not found.' });
    return;
  }
  msg.status = status;
  saveStore();
  res.json({ message: msg });
});

// ---------------------------------------------------------------------------
// Start Server + Vite Middleware
// ---------------------------------------------------------------------------
async function start(): Promise<void> {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'not_found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`OneSpot Tools listening on http://localhost:${port}`);
  });
}

void start();
