import { useState, useRef } from 'react';
import type { FormEvent, ChangeEvent, DragEvent } from 'react';
import type { AnalysisLanguage, AppScreen, VerificationRecord } from '../types';

interface VerifyViewProps {
  defaultLanguage: AnalysisLanguage;
  onAnalyze: (payload: {
    claim: string;
    imageDataUrl?: string;
    imageName?: string;
    language: AnalysisLanguage;
  }) => Promise<VerificationRecord>;
  onNavigate: (screen: AppScreen, verificationId?: string) => void;
}

export function VerifyView({
  defaultLanguage,
  onAnalyze,
  onNavigate,
}: VerifyViewProps) {
  const [mode, setMode] = useState<'text' | 'upload'>('text');
  const [language, setLanguage] = useState<AnalysisLanguage>(defaultLanguage);
  const [claimText, setClaimText] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function loadImageFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setFeedbackError('Please select a valid PNG, JPG, or WebP screenshot image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFeedbackError('Screenshot exceeds 10 MB limit. Please upload a smaller image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setImageName(file.name);
        setFeedbackError(null);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = claimText.trim();

    if (mode === 'text' && !trimmed) {
      setFeedbackError(
        `Please paste a news excerpt, message, or claim in ${language} to begin verification.`
      );
      textareaRef.current?.focus();
      return;
    }

    if (mode === 'upload' && !imageDataUrl) {
      setFeedbackError(
        'Please upload or drop a screenshot image to extract and verify its claim.'
      );
      return;
    }

    setFeedbackError(null);
    setIsAnalyzing(true);
    try {
      const record = await onAnalyze({
        claim: mode === 'text' ? trimmed : '',
        imageDataUrl: mode === 'upload' ? imageDataUrl : undefined,
        imageName: mode === 'upload' ? imageName : undefined,
        language,
      });
      onNavigate('result', record.id);
    } catch (err: unknown) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze this information right now. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main
      id="verify-page"
      className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl lg:py-section flex flex-col gap-gutter-xl"
    >
      {/* PAGE HEADING */}
      <section aria-labelledby="page-heading" className="flex flex-col gap-gutter-xs">
        <h1
          id="page-heading"
          className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
        >
          Verify Information
        </h1>
        <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
          Check information before you believe or share it.
        </p>
      </section>

      {/* MAIN VERIFICATION INPUT AREA */}
      <section aria-label="Verification Input" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-xl glass-backplate"
        />

        <div className="relative rounded-xl glass-panel p-gutter-lg sm:p-gutter-xl lg:p-section overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 iridescent-sheen opacity-75"
          />

          <div className="relative z-10 flex flex-col gap-gutter-lg">
            {/* Top Controls: Input Mode Tabs & Language Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div
                role="tablist"
                aria-label="Verification input mode"
                className="inline-flex items-center gap-gutter-xs p-1.5 rounded-full glass-pill self-start"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'text'}
                  onClick={() => {
                    setMode('text');
                    setFeedbackError(null);
                  }}
                  className={
                    mode === 'text'
                      ? 'inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-lg shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                      : 'inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap'
                  }
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    edit_note
                  </span>
                  <span>Enter Text</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'upload'}
                  onClick={() => {
                    setMode('upload');
                    setFeedbackError(null);
                  }}
                  className={
                    mode === 'upload'
                      ? 'inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-lg shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                      : 'inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap'
                  }
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_photo_alternate
                  </span>
                  <span>Upload Screenshot</span>
                </button>
              </div>

              {/* Language Selector */}
              <div className="flex items-center gap-gutter-sm self-start sm:self-auto">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    translate
                  </span>
                  <span>Language</span>
                </span>
                <div
                  role="group"
                  aria-label="Language selector"
                  className="inline-flex items-center gap-gutter-xs p-1 rounded-full glass-pill"
                >
                  {(['English', 'Tamil'] as const).map((lang) => {
                    const active = language === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setLanguage(lang)}
                        className={
                          active
                            ? 'px-3 py-1.5 rounded-full bg-light-surface-container-lowest/95 dark:bg-slate-800/95 text-light-primary dark:text-dark-primary font-label text-label-md shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap'
                            : 'px-3 py-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap'
                        }
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
              {mode === 'text' ? (
                <div role="tabpanel" className="flex flex-col gap-gutter-sm">
                  <label htmlFor="claim-textarea" className="sr-only">
                    Paste the news, message or claim you want to verify
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="claim-textarea"
                    name="claim"
                    rows={7}
                    maxLength={2000}
                    value={claimText}
                    onChange={(e) => setClaimText(e.target.value)}
                    placeholder="Paste the news, message or claim you want to verify..."
                    className="input-glass w-full rounded-lg border border-light-surface-container-lowest/90 px-gutter-md py-gutter-md font-body text-body-lg text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary resize-y"
                  />

                  <div className="flex items-center justify-between gap-gutter-md">
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Supports headlines, social posts, and forwarded messages.
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {claimText.length.toLocaleString()} / 2,000 characters
                    </span>
                  </div>
                </div>
              ) : (
                <div role="tabpanel" className="flex flex-col gap-gutter-sm">
                  <div
                    onDragEnter={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragOver(false);
                    }}
                    onDrop={handleDrop}
                    className={`dropzone-glass rounded-lg p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-56 ${
                      isDragOver ? 'is-dragover' : ''
                    }`}
                  >
                    {imageDataUrl ? (
                      <div className="flex flex-col items-center gap-gutter-md w-full max-w-md">
                        <img
                          src={imageDataUrl}
                          alt="Uploaded screenshot preview"
                          className="max-h-48 rounded-lg object-contain border border-white/70 shadow-md"
                        />
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <span className="font-body text-body-sm text-light-primary dark:text-dark-primary px-3 py-1 rounded-full bg-icy-blue-soft/90 dark:bg-blue-950/60 border border-icy-blue/60">
                            Selected: {imageName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setImageDataUrl(undefined);
                              setImageName(undefined);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="px-3 py-1 rounded-full glass-pill font-label text-label-md text-light-error cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <span className="inline-flex items-center justify-center w-14 h-14 rounded-full glass-pill text-light-primary dark:text-dark-primary">
                          <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                            cloud_upload
                          </span>
                        </span>
                        <div className="flex flex-col gap-gutter-xs max-w-md">
                          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                            Drag and drop a screenshot here
                          </p>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            PNG, JPG, or WebP up to 10 MB. TruthLens extracts embedded text and
                            visual cues automatically.
                          </p>
                        </div>
                        <input
                          ref={fileInputRef}
                          id="screenshot-file"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                        <label
                          htmlFor="screenshot-file"
                          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md glass-pill cursor-pointer text-light-primary dark:text-dark-primary hover:bg-light-surface-container-lowest/90 transition-colors duration-150 focus-within:ring-2 focus-within:ring-light-primary"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            upload_file
                          </span>
                          <span className="font-label text-label-lg">Upload Image</span>
                        </label>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Primary Analyze CTA Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-xs border-t border-light-surface-container-lowest/70 dark:border-slate-700/60">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Analysis language: {language}
                </span>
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

            {feedbackError && (
              <div
                role="alert"
                className="rounded-lg glass-card p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md bg-lavender-soft text-light-secondary">
                    Attention
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {feedbackError}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section aria-labelledby="how-heading" className="flex flex-col gap-gutter-md">
        <h2
          id="how-heading"
          className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
        >
          How It Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-icy-blue-soft/90 dark:bg-blue-950/60 text-light-primary dark:text-dark-primary shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  post_add
                </span>
              </span>
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                Step 1
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Submit Information
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Paste text or upload a screenshot of any news article, message, or claim.
            </p>
          </article>

          <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-lavender-soft dark:bg-indigo-950/60 text-light-secondary dark:text-dark-secondary shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <span className="font-label text-label-md text-light-secondary dark:text-dark-secondary">
                Step 2
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              AI Analyses the Claim
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              TruthLens cross-checks claims against trusted records and evidence signals.
            </p>
          </article>

          <article className="glass-card rounded-xl p-gutter-lg h-full flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-icy-blue-soft/90 dark:bg-blue-950/60 text-light-primary dark:text-dark-primary shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  verified_user
                </span>
              </span>
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                Step 3
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              View Verification Results
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Review a clear status classification with supporting evidence summaries.
            </p>
          </article>
        </div>
      </section>

      {/* HELPFUL NOTE */}
      <aside
        aria-label="Verification disclaimer"
        className="glass-pill rounded-xl px-gutter-lg py-gutter-md flex items-center gap-gutter-md"
      >
        <span
          className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
          aria-hidden="true"
        >
          info
        </span>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          AI-generated results are based on available evidence. Always review trusted sources.
        </p>
      </aside>
    </main>
  );
}
