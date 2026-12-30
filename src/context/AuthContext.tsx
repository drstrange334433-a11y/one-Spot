import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, setAuthToken } from '../lib/api';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
  isDisabled: boolean;
  createdAt: string;
}

export interface PublicConfig {
  announcementBanner: string;
  allowAnonymousShortLinks: boolean;
  aiDailyLimitAnon: number;
  aiDailyLimitUser: number;
  aiConfigured: boolean;
  hasAdmin: boolean;
  enabledTools: Record<string, boolean>;
}

interface AuthContextValue {
  user: UserProfile | null;
  favorites: string[];
  publicConfig: PublicConfig;
  loading: boolean;
  refreshConfig: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserProfile>;
  signup: (email: string, password: string, fullName: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (fullName: string) => Promise<void>;
  toggleFavorite: (toolSlug: string) => Promise<void>;
  refreshMe: () => Promise<void>;
}

const DEFAULT_CONFIG: PublicConfig = {
  announcementBanner: '',
  allowAnonymousShortLinks: true,
  aiDailyLimitAnon: 10,
  aiDailyLimitUser: 50,
  aiConfigured: true,
  hasAdmin: true,
  enabledTools: {},
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [publicConfig, setPublicConfig] = useState<PublicConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  const refreshConfig = useCallback(async () => {
    try {
      const cfg = await apiFetch<PublicConfig>('/api/settings/public');
      setPublicConfig(cfg);
    } catch {
      // keep defaults if server starting
    }
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile; favorites: string[] }>('/api/auth/me');
      setUser(data.user);
      setFavorites(data.favorites ?? []);
    } catch {
      setUser(null);
      setFavorites([]);
      setAuthToken(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshConfig();
      if (active) await refreshMe();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshConfig, refreshMe]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: UserProfile; favorites: string[] }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    setAuthToken(res.token);
    setUser(res.user);
    setFavorites(res.favorites ?? []);
    await refreshConfig();
    return res.user;
  };

  const signup = async (email: string, password: string, fullName: string) => {
    const res = await apiFetch<{ token: string; user: UserProfile; favorites: string[] }>(
      '/api/auth/signup',
      {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName }),
      }
    );
    setAuthToken(res.token);
    setUser(res.user);
    setFavorites(res.favorites ?? []);
    await refreshConfig();
    return res.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setUser(null);
    setFavorites([]);
  };

  const updateProfile = async (fullName: string) => {
    const res = await apiFetch<{ user: UserProfile }>('/api/account', {
      method: 'PATCH',
      body: JSON.stringify({ fullName }),
    });
    setUser(res.user);
  };

  const toggleFavorite = async (toolSlug: string) => {
    if (!user) return;
    const isFav = favorites.includes(toolSlug);
    if (isFav) {
      await apiFetch(`/api/favorites/${encodeURIComponent(toolSlug)}`, { method: 'DELETE' });
      setFavorites((prev) => prev.filter((s) => s !== toolSlug));
    } else {
      await apiFetch('/api/favorites', {
        method: 'POST',
        body: JSON.stringify({ toolSlug }),
      });
      setFavorites((prev) => (prev.includes(toolSlug) ? prev : [...prev, toolSlug]));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        favorites,
        publicConfig,
        loading,
        refreshConfig,
        login,
        signup,
        logout,
        updateProfile,
        toggleFavorite,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
