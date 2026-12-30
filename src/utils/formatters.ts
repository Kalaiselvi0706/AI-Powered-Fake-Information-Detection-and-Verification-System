import type { VerificationRecord, VerificationStatus } from '../types';

export function countVerificationStatuses(verifications: VerificationRecord[]) {
  return {
    total: verifications.length,
    verified: verifications.filter((v) => v.status === 'verified').length,
    fake: verifications.filter((v) => v.status === 'fake').length,
    unverified: verifications.filter((v) => v.status === 'unverified').length,
  };
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Dec 09, 2026';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Dec 09, 2026 • 07:42 AM';
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} • ${timePart}`;
}

export function getStatusMeta(status: VerificationStatus) {
  switch (status) {
    case 'verified':
      return {
        label: 'Verified',
        icon: 'verified',
        badgeClass: 'bg-icy-blue-soft text-light-primary dark:bg-blue-950/60 dark:text-dark-primary',
        dotClass: 'bg-light-primary dark:bg-dark-primary',
        textClass: 'text-light-primary dark:text-dark-primary',
        barClass: 'bg-light-primary dark:bg-dark-primary',
        wrapClass: 'bg-icy-blue-soft text-light-primary dark:bg-blue-950/60 dark:text-dark-primary',
      };
    case 'fake':
      return {
        label: 'Likely Fake',
        icon: 'gpp_bad',
        badgeClass:
          'bg-light-error-container/85 text-light-error dark:bg-red-950/60 dark:text-dark-error',
        dotClass: 'bg-light-error dark:bg-dark-error',
        textClass: 'text-light-error dark:text-dark-error',
        barClass: 'bg-light-error dark:bg-dark-error',
        wrapClass:
          'bg-light-error-container/85 text-light-error dark:bg-red-950/60 dark:text-dark-error',
      };
    case 'unverified':
    default:
      return {
        label: 'Unverified',
        icon: 'pending',
        badgeClass:
          'bg-lavender-soft text-light-secondary dark:bg-indigo-950/60 dark:text-dark-secondary',
        dotClass: 'bg-light-secondary dark:bg-dark-secondary',
        textClass: 'text-light-secondary dark:text-dark-secondary',
        barClass: 'bg-light-secondary dark:bg-dark-secondary',
        wrapClass:
          'bg-lavender-soft text-light-secondary dark:bg-indigo-950/60 dark:text-dark-secondary',
      };
  }
}

export function getDateBucket(iso: string): 'today' | 'week' | 'month' | 'older' {
  const created = new Date(iso).getTime();
  if (Number.isNaN(created)) return 'month';
  const now = Date.now();
  const diffDays = (now - created) / (1000 * 60 * 60 * 24);
  if (diffDays <= 1 && new Date(iso).toDateString() === new Date().toDateString()) {
    return 'today';
  }
  // Also treat the seeded Dec 09 2026 item as "today" when local clock is Dec 09 2026
  const createdDate = new Date(iso);
  const todayDate = new Date();
  if (
    createdDate.getFullYear() === todayDate.getFullYear() &&
    createdDate.getMonth() === todayDate.getMonth() &&
    createdDate.getDate() === todayDate.getDate()
  ) {
    return 'today';
  }
  if (diffDays <= 7) return 'week';
  if (diffDays <= 30) return 'month';
  return 'older';
}
