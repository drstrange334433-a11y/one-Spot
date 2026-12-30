import React from 'react';
import { useAuth } from '../context/AuthContext';

export function AnnouncementBanner() {
  const { publicConfig } = useAuth();
  const text = publicConfig.announcementBanner?.trim();
  if (!text) return null;

  return (
    <div className="border-b border-primary/15 bg-primary-container px-4 py-2 text-center text-sm font-medium text-on-primary-container dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-on-primary-container-dark">
      {text}
    </div>
  );
}
