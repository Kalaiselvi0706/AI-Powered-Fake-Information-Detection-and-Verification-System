import { useState, useEffect, useCallback } from 'react';
import type {
  AnalysisLanguage,
  AppScreen,
  NotificationItem,
  UserProfile,
  VerificationRecord,
} from './types';
import { formatShortDate } from './utils/formatters';
import { TopNav } from './components/TopNav';
import { DashboardView } from './components/DashboardView';
import { VerifyView } from './components/VerifyView';
import { ResultView } from './components/ResultView';
import { HistoryView } from './components/HistoryView';
import { TrustedSourcesView } from './components/TrustedSourcesView';
import { ProfileView } from './components/ProfileView';
import { AuthView } from './components/AuthView';
import {
  analyzeVerification,
  deleteHistory,
  getVerificationHistory,
} from './services/api';
import { expressApiUrl } from './config/api';

function buildNotifications(verifications: VerificationRecord[]): NotificationItem[] {
  return verifications.slice(0, 4).map((item, idx) => {
    const verdictLabel =
      item.status === 'verified'
        ? 'Verified'
        : item.status === 'fake'
          ? 'Likely Fake'
          : 'Unverified';
    return {
      id: `notif-${item.id}`,
      title: `Verification Complete: ${verdictLabel}`,
      detail: item.claim,
      time: formatShortDate(item.createdAt),
      unread: idx < 2,
      verificationId: item.id,
    };
  });
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [verifications, setVerifications] = useState<VerificationRecord[]>([]);
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [selectedVerificationId, setSelectedVerificationId] = useState<string | null>(null);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => new Set());
  const [bannerError, setBannerError] = useState<string | null>(null);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch(expressApiUrl('/api/me'));
      let verJson: { verifications: VerificationRecord[] } = { verifications: [] };
      try {
        verJson = await getVerificationHistory();
      } catch (error) {
        setBannerError(
          error instanceof Error
            ? error.message
            : 'Failed to load verification history from the Flask server.'
        );
      }

      const list = verJson.verifications ?? [];
      setVerifications(list);
      if (list.length > 0) {
        setSelectedVerificationId((prev) => prev ?? list[0].id);
      }

      if (meRes.ok) {
        const meJson = (await meRes.json()) as { user: UserProfile };
        setUser(meJson.user);
        setScreen((prev) => (prev === 'login' || prev === 'register' ? 'dashboard' : prev));
      } else {
        setUser(null);
        setScreen('login');
      }
    } catch {
      setBannerError('Unable to reach the TruthLens verification server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  // Apply Light Glass vs System theme preference cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      if (user?.theme === 'System' && media.matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [user?.theme]);

  const handleNavigate = useCallback((nextScreen: AppScreen, verificationId?: string) => {
    if (verificationId) {
      setSelectedVerificationId(verificationId);
    }
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAnalyze = useCallback(
    async (payload: {
      claim: string;
      imageDataUrl?: string;
      imageName?: string;
      language: AnalysisLanguage;
    }): Promise<VerificationRecord> => {
      const created = await analyzeVerification(payload);
      setVerifications((prev) => [created, ...prev]);
      setSelectedVerificationId(created.id);
      return created;
    },
    []
  );

  const handleDeleteVerification = useCallback(
    async (id: string) => {
      try {
        await deleteHistory(id);
        setVerifications((prev) => {
          const next = prev.filter((item) => item.id !== id);
          if (selectedVerificationId === id) {
            setSelectedVerificationId(next[0]?.id ?? null);
          }
          return next;
        });
      } catch (error) {
        setBannerError(
          error instanceof Error
            ? error.message
            : 'Failed to delete verification item from the Flask server.'
        );
      }
    },
    [selectedVerificationId]
  );

  const handleUpdateUser = useCallback(
    async (patch: Partial<UserProfile> & { newPassword?: string }) => {
      const res = await fetch(expressApiUrl('/api/me'), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Failed to update settings.');
      }
      setUser(data.user);
    },
    []
  );

  const handleDeleteAccount = useCallback(async () => {
    const res = await fetch(expressApiUrl('/api/me'), { method: 'DELETE' });
    if (res.ok) {
      setUser(null);
      setScreen('register');
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await fetch(expressApiUrl('/api/auth/logout'), { method: 'POST' });
    setUser(null);
    setScreen('login');
  }, []);

  const handleLogin = useCallback(
    async (payload: { email: string; password: string }) => {
      const res = await fetch(expressApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Unable to sign in.');
      }
      setUser(data.user);
      try {
        const verJson = await getVerificationHistory();
        setVerifications(verJson.verifications ?? []);
      } catch (error) {
        setBannerError(
          error instanceof Error
            ? error.message
            : 'Failed to load verification history from the Flask server.'
        );
      }
      setScreen('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleRegister = useCallback(
    async (payload: { fullName: string; email: string; password: string }) => {
      const res = await fetch(expressApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Unable to create account.');
      }
      setUser(data.user);
      try {
        const verJson = await getVerificationHistory();
        setVerifications(verJson.verifications ?? []);
      } catch (error) {
        setBannerError(
          error instanceof Error
            ? error.message
            : 'Failed to load verification history from the Flask server.'
        );
      }
      setScreen('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const notifications: NotificationItem[] = user?.notificationsEnabled
    ? buildNotifications(verifications).map((n) => ({
        ...n,
        unread: n.unread && !readNotifIds.has(n.id),
      }))
    : [];

  const handleMarkNotificationsRead = useCallback(() => {
    setReadNotifIds(new Set(buildNotifications(verifications).map((n) => n.id)));
  }, [verifications]);

  const activeResultRecord =
    verifications.find((item) => item.id === selectedVerificationId) ?? verifications[0] ?? null;

  if (loading) {
    return (
      <div className="relative min-h-screen holo-canvas flex items-center justify-center p-gutter-lg">
        <div className="holo-ribbon-1" aria-hidden="true" />
        <div className="holo-ribbon-2" aria-hidden="true" />
        <div className="glass-panel rounded-2xl p-gutter-xl flex items-center gap-gutter-md relative z-10">
          <span
            className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary animate-spin"
            aria-hidden="true"
          >
            progress_activity
          </span>
          <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
            Loading TruthLens...
          </span>
        </div>
      </div>
    );
  }

  if (!user || screen === 'login' || screen === 'register') {
    return (
      <AuthView
        initialMode={screen === 'register' ? 'register' : 'login'}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col holo-canvas overflow-x-clip">
      {/* Floating luminous holographic background ribbons */}
      <div className="holo-ribbon-1" aria-hidden="true" />
      <div className="holo-ribbon-2" aria-hidden="true" />

      <TopNav
        activeScreen={screen}
        user={user}
        notifications={notifications}
        onNavigate={handleNavigate}
        onMarkNotificationsRead={handleMarkNotificationsRead}
      />

      {bannerError && (
        <div className="relative z-20 max-w-7xl w-full mx-auto px-page-margin lg:px-gutter-xl pt-gutter-md">
          <div
            role="alert"
            className="glass-card rounded-xl px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md border-light-error/30 bg-light-error/10"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="material-symbols-outlined text-title-md text-light-error dark:text-dark-error"
                aria-hidden="true"
              >
                error
              </span>
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {bannerError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {screen === 'dashboard' && (
        <DashboardView
          verifications={verifications}
          defaultLanguage={user.language}
          onAnalyze={handleAnalyze}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'verify' && (
        <VerifyView
          defaultLanguage={user.language}
          onAnalyze={handleAnalyze}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'result' && activeResultRecord && (
        <ResultView record={activeResultRecord} onNavigate={handleNavigate} />
      )}

      {screen === 'result' && !activeResultRecord && (
        <VerifyView
          defaultLanguage={user.language}
          onAnalyze={handleAnalyze}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'history' && (
        <HistoryView
          verifications={verifications}
          onDelete={handleDeleteVerification}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'sources' && <TrustedSourcesView />}

      {screen === 'profile' && (
        <ProfileView
          user={user}
          onUpdateUser={handleUpdateUser}
          onDeleteAccount={handleDeleteAccount}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
