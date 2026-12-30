import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme, type ThemePref } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';

export function AccountPage() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(fullName.trim());
      showToast('Profile saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await apiFetch('/api/account', { method: 'DELETE' });
      await logout();
      showToast('Account deleted', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete account', 'error');
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">Account</h1>
      <p className="mt-1 text-sm text-muted dark:text-muted-dark">
        Update your profile, appearance preference, and account settings.
      </p>

      <div className="mt-8 space-y-6">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
        >
          <h2 className="text-base font-semibold text-ink dark:text-ink-dark">Profile</h2>
          <div>
            <label
              htmlFor="acct-email"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Email address
            </label>
            <input
              id="acct-email"
              type="email"
              value={user?.email ?? ''}
              disabled
              className="h-12 w-full rounded-xl border border-line bg-surface-subtle px-4 text-sm text-muted dark:border-line-dark dark:bg-surface-subtle-dark dark:text-muted-dark"
            />
          </div>
          <div>
            <label
              htmlFor="acct-name"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Full name
            </label>
            <input
              id="acct-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your display name"
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => void logout().then(() => navigate('/'))}
              className="h-11 rounded-xl border border-line px-5 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
            >
              Log out
            </button>
          </div>
        </form>

        <div className="space-y-3 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <h2 className="text-base font-semibold text-ink dark:text-ink-dark">Appearance</h2>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'dark', 'system'] as ThemePref[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setTheme(opt)}
                className={`h-11 rounded-xl border text-sm font-medium capitalize ${
                  theme === opt
                    ? 'border-primary bg-primary-container text-primary dark:border-primary-dark dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark'
                    : 'border-line bg-surface text-muted dark:border-line-dark dark:bg-bg-dark dark:text-muted-dark'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-danger/30 bg-surface p-6 dark:bg-surface-dark">
          <h2 className="text-base font-semibold text-danger dark:text-red-400">Delete account</h2>
          <p className="mt-1 text-sm text-muted dark:text-muted-dark">
            Permanently remove your profile, saved favorites, and hosted images.
          </p>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-4 h-10 rounded-xl border border-danger/40 px-4 text-sm font-semibold text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            Delete my account
          </button>
        </div>
      </div>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Confirm account deletion"
      >
        <p className="text-sm text-muted dark:text-muted-dark">
          This permanently deletes your OneSpot Tools account and hosted images. This action cannot
          be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="h-10 rounded-xl border border-line px-4 text-sm font-medium text-ink dark:border-line-dark dark:text-ink-dark"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDeleteAccount()}
            className="h-10 rounded-xl bg-danger px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete permanently'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
