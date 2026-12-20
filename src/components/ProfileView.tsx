import { useState } from 'react';
import type { FormEvent } from 'react';
import type { AnalysisLanguage, ThemePreference, UserProfile } from '../types';
import { getInitials } from '../utils/formatters';

interface ProfileViewProps {
  user: UserProfile;
  onUpdateUser: (patch: Partial<UserProfile> & { newPassword?: string }) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfileView({
  user,
  onUpdateUser,
  onDeleteAccount,
  onLogout,
}: ProfileViewProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullNameInput, setFullNameInput] = useState(user.fullName);
  const [emailInput, setEmailInput] = useState(user.email);

  const [activeAccountModal, setActiveAccountModal] = useState<
    'password' | 'email' | 'privacy' | 'terms' | 'delete' | null
  >(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [newEmailInput, setNewEmailInput] = useState(user.email);

  const initials = getInitials(user.fullName);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!fullNameInput.trim() || !emailInput.trim()) return;
    await onUpdateUser({
      fullName: fullNameInput.trim(),
      email: emailInput.trim(),
    });
    setEditingProfile(false);
    setFeedback('Profile details updated.');
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword !== confirmNewPassword) {
      setFeedback('Password must be at least 8 characters and match confirmation.');
      return;
    }
    await onUpdateUser({ newPassword });
    setNewPassword('');
    setConfirmNewPassword('');
    setActiveAccountModal(null);
    setFeedback('Password updated successfully.');
  }

  async function handleUpdateEmail(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmailInput.trim())) {
      setFeedback('Please enter a valid email address.');
      return;
    }
    await onUpdateUser({ email: newEmailInput.trim() });
    setEmailInput(newEmailInput.trim());
    setActiveAccountModal(null);
    setFeedback(`Email updated to ${newEmailInput.trim()}.`);
  }

  async function handleLanguageChange(lang: AnalysisLanguage) {
    await onUpdateUser({ language: lang });
    setFeedback(`Language preference updated to ${lang}.`);
  }

  async function handleThemeChange(theme: ThemePreference) {
    await onUpdateUser({ theme });
    setFeedback(`Theme preference set to ${theme}.`);
  }

  async function handleToggleNotifications() {
    const next = !user.notificationsEnabled;
    await onUpdateUser({ notificationsEnabled: next });
    setFeedback(next ? 'Verification notifications enabled.' : 'Verification notifications muted.');
  }

  async function handleToggleTwoFactor() {
    const next = !user.twoFactorEnabled;
    await onUpdateUser({ twoFactorEnabled: next });
    setFeedback(
      next
        ? 'Two-factor authentication is active on your account.'
        : 'Two-factor authentication paused.'
    );
  }

  return (
    <main
      id="profile-page"
      className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl"
    >
      {/* PAGE HEADING */}
      <section aria-labelledby="profile-heading" className="flex flex-col gap-gutter-xs">
        <h1
          id="profile-heading"
          className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
        >
          My Profile
        </h1>
        <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
          Manage your account and preferences.
        </p>
      </section>

      {/* PROFILE INFORMATION CARD */}
      <section aria-label="Profile Information" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-xl glass-backplate"
        />

        <div className="relative rounded-xl glass-panel p-gutter-lg sm:p-gutter-xl overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 iridescent-sheen opacity-70"
          />

          <div className="relative z-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
              <div className="flex items-center gap-gutter-lg">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full glass-pill p-1 shrink-0">
                  <span className="w-full h-full rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md">
                    {initials}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {user.fullName}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFullNameInput(user.fullName);
                  setEmailInput(user.email);
                  setEditingProfile((prev) => !prev);
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md glass-pill text-light-primary dark:text-dark-primary hover:bg-light-surface-container-lowest/95 font-label text-label-lg transition-colors duration-150 cursor-pointer self-start sm:self-auto whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {editingProfile ? 'close' : 'edit'}
                </span>
                <span>{editingProfile ? 'Cancel Edit' : 'Edit Profile'}</span>
              </button>
            </div>

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                className="glass-card rounded-lg p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Full name
                  </span>
                  <input
                    type="text"
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    className="input-glass rounded-md border border-light-surface-container-lowest/90 px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Email address
                  </span>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="input-glass rounded-md border border-light-surface-container-lowest/90 px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface"
                    required
                  />
                </label>

                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="btn-holo px-gutter-lg py-2.5 rounded-md text-light-on-primary font-label text-label-lg cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* SETTINGS FEEDBACK BANNER */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="glass-pill rounded-xl px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-sm text-light-primary dark:text-dark-primary"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {feedback}
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setFeedback(null)}
            className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* ACCOUNT SETTINGS & PREFERENCES GRID */}
      <section
        aria-label="Account and Preference Settings"
        className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch"
      >
        {/* ACCOUNT SETTINGS CARD */}
        <div className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl h-full flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-icy-blue-soft dark:bg-blue-950/60 text-light-primary dark:text-dark-primary shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                manage_accounts
              </span>
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Account Settings
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() =>
                setActiveAccountModal((prev) => (prev === 'password' ? null : 'password'))
              }
              className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md text-left w-full cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  lock_reset
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Change Password
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Update your sign-in credentials
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>

            {activeAccountModal === 'password' && (
              <form
                onSubmit={handleUpdatePassword}
                className="glass-card rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
              >
                <input
                  type="password"
                  placeholder="New password (min 8 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-glass rounded-md border border-light-surface-container-lowest/90 px-3 py-2 text-body-md"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="input-glass rounded-md border border-light-surface-container-lowest/90 px-3 py-2 text-body-md"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveAccountModal(null)}
                    className="px-3 py-1.5 rounded-md glass-pill font-label text-label-md cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-holo px-4 py-1.5 rounded-md text-light-on-primary font-label text-label-md cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setNewEmailInput(user.email);
                setActiveAccountModal((prev) => (prev === 'email' ? null : 'email'));
              }}
              className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md text-left w-full cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  alternate_email
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Update Email
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user.email}
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>

            {activeAccountModal === 'email' && (
              <form
                onSubmit={handleUpdateEmail}
                className="glass-card rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
              >
                <input
                  type="email"
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  className="input-glass rounded-md border border-light-surface-container-lowest/90 px-3 py-2 text-body-md"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveAccountModal(null)}
                    className="px-3 py-1.5 rounded-md glass-pill font-label text-label-md cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-holo px-4 py-1.5 rounded-md text-light-on-primary font-label text-label-md cursor-pointer"
                  >
                    Save Email
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={handleToggleTwoFactor}
              className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md text-left w-full cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-secondary dark:text-dark-secondary"
                  aria-hidden="true"
                >
                  verified_user
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Account Security
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user.twoFactorEnabled
                      ? 'Two-factor protection enabled'
                      : 'Two-factor protection paused'}
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {/* PREFERENCES CARD */}
        <div className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl h-full flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lavender-soft dark:bg-indigo-950/60 text-light-secondary dark:text-dark-secondary shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                tune
              </span>
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Preferences
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {/* Language */}
            <div className="glass-card rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  translate
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Language
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Interface and analysis language
                  </span>
                </div>
              </div>

              <div role="group" aria-label="Language preference" className="inline-flex items-center gap-gutter-xs p-1 rounded-full glass-pill">
                {(['English', 'Tamil'] as const).map((lang) => {
                  const active = user.language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleLanguageChange(lang)}
                      className={
                        active
                          ? 'px-3 py-1 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                          : 'px-3 py-1 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                      }
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  notifications_active
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Notification Preferences
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Verification alerts and weekly digest
                  </span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={user.notificationsEnabled}
                aria-label="Toggle notification preferences"
                onClick={handleToggleNotifications}
                className={
                  user.notificationsEnabled
                    ? 'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-light-primary p-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                    : 'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-light-outline-variant dark:bg-slate-700 p-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                }
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-light-on-primary shadow-sm transition-transform duration-150 ${
                    user.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Theme Preferences */}
            <div className="glass-card rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-title-lg text-light-secondary dark:text-dark-secondary"
                  aria-hidden="true"
                >
                  palette
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Theme Preferences
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Holographic Glass appearance
                  </span>
                </div>
              </div>

              <div role="group" aria-label="Theme preference" className="inline-flex items-center gap-gutter-xs p-1 rounded-full glass-pill">
                {(['Light Glass', 'System'] as const).map((themeOpt) => {
                  const active = user.theme === themeOpt;
                  return (
                    <button
                      key={themeOpt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleThemeChange(themeOpt)}
                      className={
                        active
                          ? 'px-3 py-1 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                          : 'px-3 py-1 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                      }
                    >
                      {themeOpt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY & ACCOUNT CARD */}
      <section
        aria-labelledby="privacy-heading"
        className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-pill text-light-primary dark:text-dark-primary shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              admin_panel_settings
            </span>
          </span>
          <h2
            id="privacy-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Privacy &amp; Account
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() =>
              setActiveAccountModal((prev) => (prev === 'privacy' ? null : 'privacy'))
            }
            className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer text-left"
          >
            <div className="flex items-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                policy
              </span>
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Privacy Policy
              </span>
            </div>
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveAccountModal((prev) => (prev === 'terms' ? null : 'terms'))
            }
            className="glass-card rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer text-left"
          >
            <div className="flex items-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                description
              </span>
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Terms &amp; Conditions
              </span>
            </div>
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </button>
        </div>

        {(activeAccountModal === 'privacy' || activeAccountModal === 'terms') && (
          <div className="glass-card rounded-lg p-gutter-md flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {activeAccountModal === 'privacy'
                  ? 'TruthLens Privacy Policy'
                  : 'TruthLens Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveAccountModal(null)}
                className="font-label text-label-md text-light-primary cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {activeAccountModal === 'privacy'
                ? 'Submitted claims and screenshots are processed strictly to cross-check public factual records and maintain your personal verification history. You can delete any verification record or your account at any time.'
                : 'TruthLens provides AI-assisted evidence synthesis based on publicly available sources. Verification classifications assist critical reading and should always be reviewed alongside primary references.'}
            </p>
          </div>
        )}

        {activeAccountModal === 'delete' && (
          <div className="glass-card rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-light-error/40">
            <p className="font-body text-body-md text-light-error dark:text-dark-error">
              Are you sure you want to delete your account and sign out?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveAccountModal(null)}
                className="px-3 py-1.5 rounded-md glass-pill font-label text-label-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onDeleteAccount}
                className="px-4 py-1.5 rounded-md bg-light-error text-light-on-error font-label text-label-md cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}

        {/* Account Actions Row */}
        <div className="pt-gutter-sm border-t border-light-surface-container-lowest/75 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() =>
              setActiveAccountModal((prev) => (prev === 'delete' ? null : 'delete'))
            }
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-md bg-light-error-container/70 dark:bg-red-950/60 text-light-error dark:text-dark-error hover:bg-light-error-container font-label text-label-lg transition-colors duration-150 cursor-pointer self-start whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              delete_forever
            </span>
            <span>Delete Account</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="btn-holo inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md text-light-on-primary font-label text-label-lg cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </section>
    </main>
  );
}
