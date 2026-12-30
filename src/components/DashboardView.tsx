import { useState, useRef } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import type { AnalysisLanguage, AppScreen, VerificationRecord } from '../types';
import {
  countVerificationStatuses,
  formatShortDate,
  getStatusMeta,
} from '../utils/formatters';
import { DigitalGlobeGraphic } from './AIVisuals';

interface DashboardViewProps {
  verifications: VerificationRecord[];
  defaultLanguage: AnalysisLanguage;
  onAnalyze: (payload: {
    claim: string;
    imageDataUrl?: string;
    imageName?: string;
    language: AnalysisLanguage;
  }) => Promise<VerificationRecord>;
  onNavigate: (screen: AppScreen, verificationId?: string) => void;
}

export function DashboardView({
  verifications,
  defaultLanguage,
  onAnalyze,
  onNavigate,
}: DashboardViewProps) {
  const [claimText, setClaimText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inlineResult, setInlineResult] = useState<VerificationRecord | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const stats = countVerificationStatuses(verifications);

  const recentFour = verifications.slice(0, 4);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image exceeds 10 MB limit. Please choose a smaller screenshot.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setImageName(file.name);
        setErrorMsg(null);
        setValidationMsg(null);
      }
    };
    reader.readAsDataURL(file);
  }

  function clearAttachment() {
    setImageDataUrl(undefined);
    setImageName(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = claimText.trim();
    if (!trimmed && !imageDataUrl) {
      setInlineResult(null);
      setErrorMsg(null);
      setValidationMsg(
        'Please paste a claim, article excerpt, or upload a screenshot to run an evidence check.'
      );
      textareaRef.current?.focus();
      return;
    }

    setValidationMsg(null);
    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      const created = await onAnalyze({
        claim: trimmed,
        imageDataUrl,
        imageName,
        language: defaultLanguage,
      });
      setInlineResult(created);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Verification failed. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main
      id="dashboard"
      className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl"
    >
      {/* WELCOME SECTION */}
      <section aria-labelledby="welcome-heading" className="relative flex items-center justify-between gap-gutter-xl overflow-hidden rounded-xl px-gutter-md sm:px-gutter-lg py-gutter-sm">
        <div className="flex flex-col gap-gutter-xs relative z-10">
          <h1
            id="welcome-heading"
            className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            Welcome to TruthLens
          </h1>
          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
            Discover the truth behind the information you see.
          </p>
        </div>
        <div className="hidden sm:flex relative z-10 items-center justify-center w-44 h-44 lg:w-52 lg:h-52 shrink-0">
          <div aria-hidden="true" className="absolute inset-5 rounded-full bg-icy-blue/20 dark:bg-blue-500/10 blur-2xl"/>
          <DigitalGlobeGraphic className="w-full h-full float-slow"/>
        </div>
      </section>

      {/* MAIN VERIFICATION SECTION */}
      <section id="verify-information" aria-labelledby="verify-heading" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-xl glass-backplate"
        />

        <div className="relative rounded-xl glass-panel p-gutter-lg sm:p-gutter-xl lg:p-section overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 iridescent-sheen opacity-70"
          />

          <div className="relative z-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg glass-pill text-light-primary dark:text-dark-primary shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    fact_check
                  </span>
                </span>
                <div className="flex flex-col">
                  <h2
                    id="verify-heading"
                    className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
                  >
                    Verify Information
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Cross-check news articles, social claims, or uploaded screenshots in seconds.
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full glass-pill font-label text-label-md text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  auto_awesome
                </span>
                <span>AI Evidence Engine Ready</span>
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <label htmlFor="dashboard-claim-input" className="sr-only">
                Information or claim to verify
              </label>
              <textarea
                ref={textareaRef}
                id="dashboard-claim-input"
                name="claim"
                rows={5}
                value={claimText}
                onChange={(e) => setClaimText(e.target.value)}
                placeholder="Paste news, claims or information here..."
                className="input-glass w-full rounded-lg border border-light-surface-container-lowest/90 px-gutter-md py-gutter-md font-body text-body-lg text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary resize-y"
              />

              {/* Actions Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <input
                    ref={fileInputRef}
                    id="dashboard-screenshot-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <label
                    htmlFor="dashboard-screenshot-upload"
                    className="inline-flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md glass-pill cursor-pointer text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-lowest/85 dark:hover:bg-slate-800/80 transition-colors duration-150 focus-within:ring-2 focus-within:ring-light-primary whitespace-nowrap shrink-0"
                  >
                    <span
                      className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    >
                      add_photo_alternate
                    </span>
                    <span className="font-label text-label-lg">Upload Screenshot</span>
                  </label>

                  {imageName && (
                    <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface px-2.5 py-1 rounded-full bg-icy-blue-soft/80 dark:bg-blue-950/60 border border-icy-blue/50">
                      <span className="truncate max-w-48">Attached: {imageName}</span>
                      <button
                        type="button"
                        aria-label="Remove attached screenshot"
                        onClick={clearAttachment}
                        className="inline-flex items-center justify-center hover:text-light-error cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="btn-holo inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md text-light-on-primary font-label text-label-lg cursor-pointer disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${isAnalyzing ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  >
                    {isAnalyzing ? 'progress_activity' : 'search_check'}
                  </span>
                  <span>{isAnalyzing ? 'Analyzing Evidence...' : 'Analyze Information'}</span>
                </button>
              </div>
            </form>

            {/* Validation / Error Banner */}
            {validationMsg && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg glass-card p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full font-label text-label-md bg-lavender-soft text-light-secondary">
                    Unverified
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Input required
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {validationMsg}
                </p>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg glass-card p-gutter-md flex flex-col gap-gutter-xs border-light-error/40"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full font-label text-label-md bg-light-error-container/85 text-light-error">
                    Verification Error
                  </span>
                </div>
                <p className="font-body text-body-md text-light-error dark:text-dark-error">
                  {errorMsg}
                </p>
              </div>
            )}

            {/* Inline Verification Output */}
            {inlineResult && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg glass-card p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md ${
                        getStatusMeta(inlineResult.status).badgeClass
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          getStatusMeta(inlineResult.status).dotClass
                        }`}
                        aria-hidden="true"
                      />
                      <span>{getStatusMeta(inlineResult.status).label}</span>
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {inlineResult.confidence}% Evidence Confidence
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Just now
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {inlineResult.aiAnalysis}
                </p>
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate('result', inlineResult.id)}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    <span>View Full Evidence Breakdown</span>
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* QUICK STATISTICS */}
      <section aria-labelledby="stats-heading" className="flex flex-col gap-gutter-md">
        <h2
          id="stats-heading"
          className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Quick Statistics
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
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
              {stats.total.toLocaleString()}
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
              {stats.verified.toLocaleString()}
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
              {stats.fake.toLocaleString()}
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
              {stats.unverified.toLocaleString()}
            </p>
          </article>
        </div>
      </section>

      {/* RECENT VERIFICATIONS */}
      <section id="recent-verifications" aria-labelledby="recent-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <h2
            id="recent-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Recent Verifications
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-150 cursor-pointer"
          >
            View Full History
          </button>
        </div>

        <div className="glass-panel rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm">
          {recentFour.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center gap-3">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No recent verifications yet. Submit a claim above to get started.
              </p>
            </div>
          ) : (
            recentFour.map((item) => {
              const meta = getStatusMeta(item.status);
              return (
                <article
                  key={item.id}
                  onClick={() => onNavigate('result', item.id)}
                  className="glass-card rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md cursor-pointer"
                >
                  <div className="flex flex-col gap-gutter-xs max-w-prose">
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                      {item.claim}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {item.shortSummary}
                    </p>
                  </div>
                  <div className="flex sm:flex-col sm:items-end justify-between gap-gutter-xs shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap ${meta.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                    <time
                      dateTime={item.createdAt}
                      className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap"
                    >
                      {formatShortDate(item.createdAt)}
                    </time>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
