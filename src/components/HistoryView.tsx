import { useState, useMemo } from 'react';
import type { AppScreen, VerificationRecord, VerificationStatus } from '../types';
import { formatDateTime, getDateBucket, getStatusMeta } from '../utils/formatters';
import { OpticalLensGraphic } from './OpticalLensGraphic';

interface HistoryViewProps {
  verifications: VerificationRecord[];
  onDelete: (id: string) => Promise<void>;
  onNavigate: (screen: AppScreen, verificationId?: string) => void;
}

export function HistoryView({
  verifications,
  onDelete,
  onNavigate,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const stats = useMemo(() => {
    return {
      total: verifications.length,
      verified: verifications.filter((v) => v.status === 'verified').length,
      fake: verifications.filter((v) => v.status === 'fake').length,
      unverified: verifications.filter((v) => v.status === 'unverified').length,
    };
  }, [verifications]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return verifications.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !query ||
        item.claim.toLowerCase().includes(query) ||
        item.shortSummary.toLowerCase().includes(query) ||
        item.aiAnalysis.toLowerCase().includes(query);
      const bucket = getDateBucket(item.createdAt);
      const matchesDate =
        dateFilter === 'all' ||
        (dateFilter === 'today' && bucket === 'today') ||
        (dateFilter === 'week' && (bucket === 'today' || bucket === 'week')) ||
        (dateFilter === 'month' &&
          (bucket === 'today' || bucket === 'week' || bucket === 'month'));
      return matchesStatus && matchesQuery && matchesDate;
    });
  }, [verifications, searchQuery, statusFilter, dateFilter]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main
      id="history-page"
      className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl"
    >
      {/* PAGE HEADING */}
      <section aria-labelledby="history-heading" className="flex flex-col gap-gutter-xs">
        <h1
          id="history-heading"
          className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
        >
          Verification History
        </h1>
        <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
          Track and review your previously verified information.
        </p>
      </section>

      {/* STATISTICS CARDS */}
      <section aria-label="History statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Checks
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-icy-blue-soft/80 dark:bg-blue-950/60 text-light-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                analytics
              </span>
            </span>
          </div>
          <p className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {stats.total}
          </p>
        </article>

        <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Verified
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-icy-blue-soft dark:bg-blue-950/60 text-light-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                verified
              </span>
            </span>
          </div>
          <p className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
            {stats.verified}
          </p>
        </article>

        <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Likely Fake
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-error-container/80 dark:bg-red-950/60 text-light-error dark:text-dark-error">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                gpp_bad
              </span>
            </span>
          </div>
          <p className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-error dark:text-dark-error tabular-nums">
            {stats.fake}
          </p>
        </article>

        <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Unverified
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-lavender-soft dark:bg-indigo-950/60 text-light-secondary dark:text-dark-secondary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                pending
              </span>
            </span>
          </div>
          <p className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-secondary dark:text-dark-secondary tabular-nums">
            {stats.unverified}
          </p>
        </article>
      </section>

      {/* SEARCH AND FILTERS */}
      <section
        aria-label="Search and filter verification history"
        className="glass-panel rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
      >
        <div className="relative flex-1 min-w-0">
          <label htmlFor="history-search" className="sr-only">
            Search previously checked information
          </label>
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="history-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search previously checked information..."
            className="input-glass w-full pl-11 pr-gutter-md py-2.5 rounded-md border border-light-surface-container-lowest/90 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded-full glass-pill"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'verified', label: 'Verified' },
                { id: 'fake', label: 'Likely Fake' },
                { id: 'unverified', label: 'Unverified' },
              ] as const
            ).map((btn) => {
              const active = statusFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(btn.id)}
                  className={
                    active
                      ? 'px-3 py-1.5 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                      : 'px-3 py-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                  }
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <label htmlFor="date-filter" className="sr-only">
              Filter by date
            </label>
            <select
              id="date-filter"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(e.target.value as 'all' | 'today' | 'week' | 'month')
              }
              className="input-glass rounded-md border border-light-surface-container-lowest/90 pl-3.5 pr-9 py-2 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
        </div>
      </section>

      {/* HISTORY LIST OR EMPTY STATE */}
      <section
        aria-label="Verification history list"
        className="glass-panel rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm"
      >
        {filtered.length > 0 ? (
          <div className="flex flex-col gap-gutter-sm">
            {filtered.map((item) => {
              const meta = getStatusMeta(item.status);
              return (
                <article
                  key={item.id}
                  className="glass-card rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs max-w-prose">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap ${meta.badgeClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                        <span>{meta.label}</span>
                      </span>
                      <time
                        dateTime={item.createdAt}
                        className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                      >
                        {formatDateTime(item.createdAt)}
                      </time>
                      {item.demoMode && (
                        <span className="font-label text-label-md text-light-secondary dark:text-dark-secondary bg-lavender-soft dark:bg-indigo-950/60 px-2.5 py-1 rounded-full whitespace-nowrap">
                          Demo Sample - Not Live AI Verification
                        </span>
                      )}
                    </div>
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                      {item.claim}
                    </p>
                  </div>

                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('result', item.id)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-md glass-pill text-light-primary dark:text-dark-primary hover:bg-light-surface-container-lowest/95 font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        visibility
                      </span>
                      <span>View Result</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete history item"
                      className="inline-flex items-center justify-center w-10 h-10 rounded-md glass-pill text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete_outline
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="py-gutter-xl px-gutter-md flex flex-col items-center justify-center text-center gap-gutter-md">
            <div className="w-44 h-44 flex items-center justify-center">
              <OpticalLensGraphic
                alt="TruthLens holographic verification lens"
                className="w-full h-full object-contain lens-blend"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs max-w-md">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {verifications.length === 0
                  ? 'No verification history yet.'
                  : 'No matching verification records.'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {verifications.length === 0
                  ? 'When you check news, claims, or screenshots, your verified records will appear here.'
                  : 'Try adjusting your search query or clearing the active status and date filters.'}
              </p>
            </div>
            {verifications.length === 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('verify')}
                className="btn-holo inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  fact_check
                </span>
                <span>Verify Information</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setDateFilter('all');
                }}
                className="glass-pill inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md text-light-primary dark:text-dark-primary font-label text-label-lg cursor-pointer"
              >
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
