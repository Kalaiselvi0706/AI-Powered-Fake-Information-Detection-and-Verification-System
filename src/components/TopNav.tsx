import { useState, useRef, useEffect } from 'react';
import type { AppScreen, NotificationItem, UserProfile } from '../types';
import { getInitials } from '../utils/formatters';
import { BrandLogoMark } from './OpticalLensGraphic';

interface TopNavProps {
  activeScreen: AppScreen;
  user: UserProfile;
  notifications: NotificationItem[];
  onNavigate: (screen: AppScreen, verificationId?: string) => void;
  onMarkNotificationsRead: () => void;
}

const NAV_ITEMS: Array<{ id: AppScreen; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'verify', label: 'Verify Information' },
  { id: 'history', label: 'History' },
  { id: 'sources', label: 'Trusted Sources' },
];

export function TopNav({
  activeScreen,
  user,
  notifications,
  onNavigate,
  onMarkNotificationsRead,
}: TopNavProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const initials = getInitials(user.fullName);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const isNavActive = (id: AppScreen) => {
    if (id === 'verify' && activeScreen === 'result') return true;
    return activeScreen === id;
  };

  return (
    <header className="sticky top-0 z-30 glass-nav">
      <div className="max-w-7xl mx-auto px-page-margin lg:px-gutter-xl h-20 flex items-center justify-between gap-gutter-md">
        {/* Brand Mark & Name */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-gutter-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-pill shrink-0">
            <BrandLogoMark size={24} />
          </span>
          <span className="font-headline font-bold text-headline-md brand-holo-text tracking-tight">
            TruthLens
          </span>
        </button>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-gutter-xs p-1.5 rounded-full glass-pill"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'px-gutter-md py-2 rounded-full bg-light-surface-container-lowest/90 dark:bg-slate-800/90 text-light-primary dark:text-dark-primary font-label text-label-lg shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer'
                    : 'px-gutter-md py-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-lowest/50 dark:hover:bg-slate-800/50 font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer'
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Notifications & Profile */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full glass-pill text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary"
                />
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Recent notifications"
                className="absolute right-0 mt-3 w-80 sm:w-96 rounded-xl glass-panel p-gutter-md shadow-2xl z-50 flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-light-surface-container-lowest/70 dark:border-slate-700/60">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkNotificationsRead}
                      className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-4 text-center">
                    You are all caught up.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-xs max-h-72 overflow-y-auto">
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (item.verificationId) {
                            onNavigate('result', item.verificationId);
                          } else {
                            onNavigate('history');
                          }
                        }}
                        className="glass-card rounded-lg p-3 text-left flex flex-col gap-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            {item.title}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {item.time}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                          {item.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="User profile"
            aria-current={activeScreen === 'profile' ? 'page' : undefined}
            onClick={() => onNavigate('profile')}
            className={
              activeScreen === 'profile'
                ? 'inline-flex items-center gap-gutter-sm pl-1.5 pr-3 py-1.5 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 border border-light-primary/40 ring-2 ring-light-primary/25 shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                : 'inline-flex items-center gap-gutter-sm pl-1.5 pr-3 py-1.5 rounded-full glass-pill hover:bg-light-surface-container-lowest/80 dark:hover:bg-slate-800/80 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
            }
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-md shrink-0">
              {initials}
            </span>
            <span
              className={
                activeScreen === 'profile'
                  ? 'hidden sm:inline font-label text-label-lg text-light-primary dark:text-dark-primary'
                  : 'hidden sm:inline font-label text-label-lg text-light-on-surface dark:text-dark-on-surface'
              }
            >
              {user.fullName}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <nav
        aria-label="Mobile Primary"
        className="flex md:hidden items-center gap-gutter-xs px-page-margin pb-3 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={
                active
                  ? 'shrink-0 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-slate-800/90 text-light-primary dark:text-dark-primary font-label text-label-md whitespace-nowrap cursor-pointer'
                  : 'shrink-0 px-3 py-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md whitespace-nowrap cursor-pointer'
              }
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
