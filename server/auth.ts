import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getStore, hashToken, saveStore, type StoredUser } from './store';

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
  isDisabled: boolean;
  createdAt: string;
}

export function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    isDisabled: u.isDisabled,
    createdAt: u.createdAt,
  };
}

export function hashPasswordScrypt(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derived) => {
      if (err) reject(err);
      else resolve({ hash: derived.toString('hex'), salt });
    });
  });
}

export function verifyPasswordScrypt(
  password: string,
  hashHex: string,
  saltHex: string
): Promise<boolean> {
  return new Promise((resolve) => {
    crypto.scrypt(password, saltHex, 64, (err, derived) => {
      if (err) {
        resolve(false);
        return;
      }
      const expected = Buffer.from(hashHex, 'hex');
      if (expected.length !== derived.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(expected, derived));
    });
  });
}

export function hashLinkPasswordPbkdf2(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, 100_000, 32, 'sha256', (err, derived) => {
      if (err) reject(err);
      else resolve({ hash: derived.toString('hex'), salt });
    });
  });
}

export function verifyLinkPasswordPbkdf2(
  password: string,
  hashHex: string,
  saltHex: string
): Promise<boolean> {
  return new Promise((resolve) => {
    crypto.pbkdf2(password, saltHex, 100_000, 32, 'sha256', (err, derived) => {
      if (err) {
        resolve(false);
        return;
      }
      const expected = Buffer.from(hashHex, 'hex');
      if (expected.length !== derived.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(expected, derived));
    });
  });
}

export function createSession(userId: string): string {
  const store = getStore();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // Remove expired sessions
  const nowMs = now.getTime();
  store.sessions = store.sessions.filter((s) => new Date(s.expiresAt).getTime() > nowMs);
  store.sessions.push({
    tokenHash,
    userId,
    createdAt: now.toISOString(),
    expiresAt,
  });
  saveStore();
  return rawToken;
}

export function revokeSession(rawToken: string): void {
  const store = getStore();
  const tokenHash = hashToken(rawToken);
  store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
  saveStore();
}

export interface AuthedRequest extends Request {
  user?: StoredUser;
  sessionToken?: string;
}

export function attachAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const rawToken = auth.slice(7).trim();
    if (rawToken) {
      const store = getStore();
      const tokenHash = hashToken(rawToken);
      const session = store.sessions.find(
        (s) => s.tokenHash === tokenHash && new Date(s.expiresAt).getTime() > Date.now()
      );
      if (session) {
        const user = store.users.find((u) => u.id === session.userId && !u.isDisabled);
        if (user) {
          req.user = user;
          req.sessionToken = rawToken;
        }
      }
    }
  }
  next();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'unauthorized', message: 'Please sign in to continue.' });
    return;
  }
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'forbidden', message: 'Admin access is required.' });
    return;
  }
  next();
}
