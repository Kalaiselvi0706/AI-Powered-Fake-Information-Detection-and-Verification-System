import { useState, useEffect } from 'react';
import type { AppScreen, VerificationRecord, VerificationStatus } from '../types';
import { formatShortDate, getStatusMeta } from '../utils/formatters';

interface ResultViewProps {
  record: VerificationRecord;
  onNavigate: (screen: AppScreen, verificationId?: string) => void;
}

const PREVIEW_STATES: Record<
  VerificationStatus,
  {
    subtitle: string;
    confidence: number;
    analysis: string;
  }
> = {
  verified: {
    subtitle: 'Corroborated by multiple independent primary records and official releases.',
    confidence: 91,
    analysis:
      'Primary documentation from official institutional registries aligns with the submitted claim across dates, figures, and named policy statements.',
  },
  fake: {
    subtitle: 'Multiple authoritative central bank statements directly contradict this claim.',
    confidence: 86,
    analysis:
      'Cross-referencing against official policy calendars from the Bank for International Settlements (BIS), the Federal Reserve, and the European Central Bank found no announcement of a unified mandatory digital currency for Q2 2027. The phrasing matches recurring fabricated financial-mandate templates circulating on unverified messaging channels.',
  },
  unverified: {
    subtitle:
      'Available public evidence is currently insufficient to confirm or refute this claim.',
    confidence: 48,
    analysis:
      'Preliminary technical reports mention related discussions, but no official confirmation or formal rebuttal has been published by primary institutions yet.',
  },
};

export function ResultView({ record, onNavigate }: ResultViewProps) {
  const [previewOverride, setPreviewOverride] = useState<VerificationStatus | null>(null);

  useEffect(() => {
    setPreviewOverride(null);
  }, [record.id]);

  const activeStatus = previewOverride ?? record.status;
  const meta = getStatusMeta(activeStatus);

  const isActual = previewOverride === null || previewOverride === record.status;
  const displayedSubtitle = isActual
    ? record.statusSubtitle
    : PREVIEW_STATES[activeStatus].subtitle;
  const displayedConfidence = isActual
    ? record.confidence
    : PREVIEW_STATES[activeStatus].confidence;
  const displayedAnalysis = isActual
    ? record.aiAnalysis
    : PREVIEW_STATES[activeStatus].analysis;

  return (
    <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl">
      {/* RESULT HEADER & SUBMITTED CLAIM PREVIEW */}
      <section aria-labelledby="result-heading" className="flex flex-col gap-gutter-md">
        {record.demoMode && (
          <div
            role="status"
            className="glass-card rounded-xl px-gutter-lg py-gutter-md border border-light-secondary/30 dark:border-dark-secondary/30"
          >
            <p className="font-label text-label-lg text-light-secondary dark:text-dark-secondary">
              Demo Sample - Not Live AI Verification
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This result is a predefined illustrative sample shown because Gemini quota is unavailable.
            </p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              id="result-heading"
              className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              Verification Results
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Analyzed {formatShortDate(record.createdAt)} • {record.language} •{' '}
              {record.sourcesChecked} Primary Sources Checked
            </p>
          </div>

          {/* Interactive State Previewer */}
          <div
            role="group"
            aria-label="Preview verification status state"
            className="inline-flex items-center gap-gutter-xs p-1 rounded-full glass-pill self-start sm:self-auto"
          >
            {(
              [
                { key: 'verified', label: 'Verified' },
                { key: 'fake', label: 'Likely Fake' },
                { key: 'unverified', label: 'Unverified' },
              ] as const
            ).map((btn) => {
              const pressed = activeStatus === btn.key;
              const btnMeta = getStatusMeta(btn.key);
              return (
                <button
                  key={btn.key}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() =>
                    setPreviewOverride(btn.key === record.status ? null : btn.key)
                  }
                  className={
                    pressed
                      ? `px-3 py-1.5 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 ${btnMeta.textClass} font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap`
                      : 'px-3 py-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                  }
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submitted Claim Preview */}
        <div className="glass-card rounded-xl px-gutter-lg py-gutter-md flex items-start gap-gutter-md">
          <span
            className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary mt-0.5 shrink-0"
            aria-hidden="true"
          >
            format_quote
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Submitted Information
              </span>
              {record.imageName && (
                <span className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                  · Screenshot: {record.imageName}
                </span>
              )}
            </div>
            <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
              “{record.claim}”
            </p>
          </div>
        </div>
      </section>

      {/* MAIN VISUAL FOCUS: VERIFICATION STATUS & CONFIDENCE INDICATOR */}
      <section aria-label="Verification Verdict" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-xl glass-backplate"
        />

        <div className="relative rounded-xl glass-panel p-gutter-lg sm:p-gutter-xl lg:p-section overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 iridescent-sheen opacity-75"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            {/* Prominent Status Hero */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center gap-gutter-lg">
              <div
                className={`inline-flex items-center justify-center w-20 h-20 rounded-xl shrink-0 shadow-sm ${meta.wrapClass}`}
              >
                <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
                  {meta.icon}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Verification Status
                </span>
                <h2 className={`font-headline text-headline-lg-mobile lg:text-headline-lg ${meta.textClass}`}>
                  {meta.label}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                  {displayedSubtitle}
                </p>
              </div>
            </div>

            {/* Evidence-Based Confidence Indicator */}
            <div className="lg:col-span-5 glass-card rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-md">
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Evidence Confidence
                </span>
                <span className={`font-headline text-headline-md tabular-nums ${meta.textClass}`}>
                  {displayedConfidence}%
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-light-surface-container/90 dark:bg-slate-800/90 overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                  style={{ width: `${displayedConfidence}%` }}
                />
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Based on available public evidence. AI verification assists judgment and is not 100%
                definitive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI ANALYSIS */}
      <section
        aria-labelledby="ai-analysis-heading"
        className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg glass-pill text-light-secondary dark:text-dark-secondary shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <h2
            id="ai-analysis-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            AI Analysis
          </h2>
        </div>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
          {displayedAnalysis}
        </p>
      </section>

      {/* EVIDENCE & SOURCES */}
      <section id="evidence-sources" aria-labelledby="evidence-heading" className="flex flex-col gap-gutter-md">
        <h2
          id="evidence-heading"
          className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Evidence &amp; Sources
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
          {/* Supporting Evidence Column */}
          <div className="glass-panel rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-icy-blue-soft dark:bg-blue-950/60 text-light-primary dark:text-dark-primary">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    check_circle
                  </span>
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Supporting Evidence
                </h3>
              </div>
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary bg-icy-blue-soft dark:bg-blue-950/60 px-2.5 py-1 rounded-full whitespace-nowrap">
                {record.supportingEvidence.length === 1
                  ? '1 Related Context'
                  : `${record.supportingEvidence.length} Supporting`}
              </span>
            </div>

            {record.supportingEvidence.length === 0 ? (
              <div className="glass-card rounded-lg p-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No corroborating primary records were found supporting this claim.
                </p>
              </div>
            ) : (
              record.supportingEvidence.map((item, idx) => (
                <article key={idx} className="glass-card rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {item.sourceName}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Source</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.summary}
                  </p>
                </article>
              ))
            )}
          </div>

          {/* Contradicting Evidence Column */}
          <div className="glass-panel rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-light-error-container/85 dark:bg-red-950/60 text-light-error dark:text-dark-error">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    cancel
                  </span>
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Contradicting Evidence
                </h3>
              </div>
              <span className="font-label text-label-md text-light-error dark:text-dark-error bg-light-error-container/85 dark:bg-red-950/60 px-2.5 py-1 rounded-full whitespace-nowrap">
                {record.contradictingEvidence.length === 1
                  ? '1 Direct Refutation'
                  : `${record.contradictingEvidence.length} Direct Refutations`}
              </span>
            </div>

            {record.contradictingEvidence.length === 0 ? (
              <div className="glass-card rounded-lg p-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No direct refutations were identified across checked public sources.
                </p>
              </div>
            ) : (
              record.contradictingEvidence.map((item, idx) => (
                <article key={idx} className="glass-card rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {item.sourceName}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Source</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.summary}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ACTION BUTTONS */}
      <section aria-label="Next actions" className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-md glass-pill text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-lowest/90 font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-md glass-pill text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-lowest/90 font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              history
            </span>
            <span>View History</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('verify')}
          className="btn-holo inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md text-light-on-primary font-label text-label-lg cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            fact_check
          </span>
          <span>Verify Another Information</span>
        </button>
      </section>
    </main>
  );
}
