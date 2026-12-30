import { useState } from 'react';
import type { FormEvent } from 'react';
import { BrandLogoMark } from './OpticalLensGraphic';
import { VerificationShieldGraphic } from './AIVisuals';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onRegister: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<void>;
}

export function AuthView({
  initialMode = 'login',
  onLogin,
  onRegister,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginEmailErr, setLoginEmailErr] = useState('');
  const [loginPassErr, setLoginPassErr] = useState('');
  const [loginStatus, setLoginStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regNameErr, setRegNameErr] = useState('');
  const [regEmailErr, setRegEmailErr] = useState('');
  const [regPassErr, setRegPassErr] = useState('');
  const [regConfirmErr, setRegConfirmErr] = useState('');
  const [regStatus, setRegStatus] = useState<string | null>(null);

  function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    let valid = true;
    if (!loginEmail.trim()) {
      setLoginEmailErr('Email address is required.');
      valid = false;
    } else if (!isValidEmail(loginEmail)) {
      setLoginEmailErr('Please enter a valid email address.');
      valid = false;
    } else {
      setLoginEmailErr('');
    }

    if (!loginPassword) {
      setLoginPassErr('Password is required.');
      valid = false;
    } else {
      setLoginPassErr('');
    }

    if (!valid) {
      setLoginStatus(null);
      return;
    }

    setSubmitting(true);
    setLoginStatus('Credentials verified. Signing you in to TruthLens...');
    try {
      await onLogin({ email: loginEmail.trim(), password: loginPassword });
    } catch (err: unknown) {
      setLoginStatus(null);
      setLoginPassErr(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    let valid = true;

    if (!regName.trim()) {
      setRegNameErr('Full name is required.');
      valid = false;
    } else {
      setRegNameErr('');
    }

    if (!regEmail.trim()) {
      setRegEmailErr('Email address is required.');
      valid = false;
    } else if (!isValidEmail(regEmail)) {
      setRegEmailErr('Please enter a valid email address.');
      valid = false;
    } else {
      setRegEmailErr('');
    }

    if (!regPassword || regPassword.length < 8) {
      setRegPassErr('Password must be at least 8 characters.');
      valid = false;
    } else {
      setRegPassErr('');
    }

    if (!regConfirm || regConfirm !== regPassword) {
      setRegConfirmErr('Passwords do not match.');
      valid = false;
    } else {
      setRegConfirmErr('');
    }

    if (!valid) {
      setRegStatus(null);
      return;
    }

    setSubmitting(true);
    setRegStatus('Account ready. Welcome to TruthLens.');
    try {
      await onRegister({
        fullName: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
    } catch (err: unknown) {
      setRegStatus(null);
      setRegEmailErr(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden holo-canvas grid grid-cols-1 lg:grid-cols-[55fr_45fr]">
      {/* Luminous Holographic Light Ribbons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 w-[560px] h-[560px] rounded-full holo-ribbon-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-12 w-[520px] h-[520px] rounded-full holo-ribbon-2"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/3 w-[540px] h-[540px] rounded-full holo-ribbon-1"
      />

      {/* LEFT SECTION (55% width): AI verification shield */}
      <section
        aria-label="TruthLens Optical Stage"
        className="relative z-10 hidden lg:flex flex-col justify-between p-gutter-xl xl:p-section"
      >
        <div className="relative z-10 flex items-start">
          <div className="inline-flex items-center gap-gutter-lg">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl glass-pill shrink-0">
              <BrandLogoMark size={48} />
            </div>
            <div className="flex flex-col">
              <span className="font-headline font-bold text-[68px] xl:text-[82px] brand-holo-text tracking-tight leading-none">
                TruthLens
              </span>
              <p className="font-body text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-normal mt-2">
                See Beyond the Information.
              </p>
            </div>
          </div>
        </div>

        <div className="relative my-auto flex items-center justify-center py-gutter-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[480px] h-[480px] xl:w-[540px] xl:h-[540px] rounded-full glass-ring float-slow opacity-75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-10 translate-y-6 w-[390px] h-[390px] xl:w-[440px] xl:h-[440px] rounded-full glass-ring float-reverse opacity-70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-10 top-6 w-28 h-28 rounded-full glass-ring float-slow opacity-90"
          />

          <div className="relative z-10 w-[460px] h-[460px] xl:w-[540px] xl:h-[540px] flex items-center justify-center">
            <VerificationShieldGraphic className="w-full h-full object-contain drop-shadow-2xl ai-visual-enter" />
          </div>
        </div>
      </section>

      {/* RIGHT SECTION (45% width): Frosted-Glass Authentication Panel */}
      <section className="relative z-10 flex flex-col items-center justify-center px-page-margin py-gutter-xl lg:px-gutter-xl xl:px-section">
        {/* Mobile Brand & Compact 3D Lens Visual */}
        <div className="flex lg:hidden flex-col items-center gap-gutter-md mb-gutter-lg w-full max-w-lg text-center">
          <div className="inline-flex items-center gap-gutter-md">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl glass-pill shrink-0">
              <BrandLogoMark size={34} />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-headline font-bold text-[46px] brand-holo-text tracking-tight leading-none">
                TruthLens
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                See Beyond the Information.
              </p>
            </div>
          </div>
          <div className="relative w-56 h-44 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-40 h-40 rounded-full glass-ring opacity-75"
            />
            <VerificationShieldGraphic className="relative z-10 w-44 h-44 object-contain ai-visual-enter" />
          </div>
        </div>

        {/* Layered Frosted-Glass Container Stack */}
        <div className="relative w-full max-w-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-xl glass-backplate"
          />

          <div className="relative w-full rounded-xl glass-panel p-gutter-lg sm:p-gutter-xl lg:p-section overflow-hidden auth-panel-enter">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 iridescent-sheen opacity-75"
            />

            <div className="relative z-10">
              {mode === 'login' ? (
                <div>
                  <header className="flex flex-col gap-gutter-sm mb-gutter-xl">
                    <div className="hidden lg:flex items-center gap-gutter-sm mb-gutter-xs">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-pill">
                        <BrandLogoMark size={18} />
                      </span>
                      <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                        TruthLens
                      </span>
                    </div>
                    <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                      Welcome Back
                    </h1>
                    <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      Your journey to discovering the truth starts here.
                    </p>
                  </header>

                  <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-lg" noValidate>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        Email address
                      </span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        <input
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={loginEmail}
                          onChange={(e) => {
                            setLoginEmail(e.target.value);
                            setLoginEmailErr('');
                          }}
                          placeholder="name@company.com"
                          className={`input-glass w-full pl-11 pr-gutter-md py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            loginEmailErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                      </div>
                      {loginEmailErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {loginEmailErr}
                        </span>
                      )}
                    </label>

                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="login-password"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Password
                      </label>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          lock
                        </span>
                        <input
                          id="login-password"
                          type={showLoginPass ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => {
                            setLoginPassword(e.target.value);
                            setLoginPassErr('');
                          }}
                          placeholder="Enter your password"
                          className={`input-glass w-full pl-11 pr-12 py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            loginPassErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPass((prev) => !prev)}
                          aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 z-10 inline-flex items-center justify-center p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-container-lowest/70 hover:text-light-on-surface cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {showLoginPass ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {loginPassErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {loginPassErr}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-gutter-md">
                      <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded-sm border-light-outline-variant bg-light-surface-container-lowest/80 text-light-primary focus:ring-2 focus:ring-light-primary/25"
                        />
                        <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Remember me
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setLoginStatus('Enter your email above to receive a password reset link.')
                        }
                        className="font-label text-label-md text-light-primary dark:text-dark-primary hover:text-light-secondary transition-colors duration-150 cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {loginStatus && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="rounded-md px-gutter-md py-3 bg-icy-blue-soft/80 dark:bg-blue-950/60 border border-icy-blue/60 text-light-on-surface dark:text-dark-on-surface"
                      >
                        <p className="font-body text-body-sm">{loginStatus}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-holo w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-4 rounded-md text-light-on-primary hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                    >
                      <span className="font-label text-label-lg">
                        {submitting ? 'Signing In...' : 'Sign In'}
                      </span>
                    </button>
                  </form>

                  <footer className="mt-gutter-xl pt-gutter-lg border-t border-light-surface-container-lowest/70 dark:border-slate-700/60 text-center">
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('register');
                          setLoginStatus(null);
                        }}
                        className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:text-light-secondary transition-colors duration-150 ml-1 cursor-pointer"
                      >
                        Create Account
                      </button>
                    </p>
                  </footer>
                </div>
              ) : (
                <div>
                  <header className="flex flex-col gap-gutter-sm mb-gutter-lg">
                    <div className="hidden lg:flex items-center gap-gutter-sm mb-gutter-xs">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-pill">
                        <BrandLogoMark size={18} />
                      </span>
                      <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                        TruthLens
                      </span>
                    </div>
                    <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                      Create Your Account
                    </h1>
                    <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      Join TruthLens and make information verification easier.
                    </p>
                  </header>

                  <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-gutter-md" noValidate>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        Full name
                      </span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          person
                        </span>
                        <input
                          type="text"
                          autoComplete="name"
                          value={regName}
                          onChange={(e) => {
                            setRegName(e.target.value);
                            setRegNameErr('');
                          }}
                          placeholder="Elena Vance"
                          className={`input-glass w-full pl-11 pr-gutter-md py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            regNameErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                      </div>
                      {regNameErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {regNameErr}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        Email address
                      </span>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          mail
                        </span>
                        <input
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={regEmail}
                          onChange={(e) => {
                            setRegEmail(e.target.value);
                            setRegEmailErr('');
                          }}
                          placeholder="name@company.com"
                          className={`input-glass w-full pl-11 pr-gutter-md py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            regEmailErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                      </div>
                      {regEmailErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {regEmailErr}
                        </span>
                      )}
                    </label>

                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="register-password"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Password
                      </label>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          lock
                        </span>
                        <input
                          id="register-password"
                          type={showRegPass ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={regPassword}
                          onChange={(e) => {
                            setRegPassword(e.target.value);
                            setRegPassErr('');
                          }}
                          placeholder="Create a password"
                          className={`input-glass w-full pl-11 pr-12 py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            regPassErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPass((prev) => !prev)}
                          aria-label={showRegPass ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 z-10 inline-flex items-center justify-center p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-container-lowest/70 hover:text-light-on-surface cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {showRegPass ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {regPassErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {regPassErr}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="register-confirm-password"
                        className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Confirm password
                      </label>
                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 pointer-events-none z-10"
                          aria-hidden="true"
                        >
                          verified_user
                        </span>
                        <input
                          id="register-confirm-password"
                          type={showRegConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={regConfirm}
                          onChange={(e) => {
                            setRegConfirm(e.target.value);
                            setRegConfirmErr('');
                          }}
                          placeholder="Re-enter your password"
                          className={`input-glass w-full pl-11 pr-12 py-3.5 rounded-md border text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/75 focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary ${
                            regConfirmErr
                              ? 'border-light-error bg-light-error-container/20'
                              : 'border-light-surface-container-lowest/90'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegConfirm((prev) => !prev)}
                          aria-label={showRegConfirm ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 z-10 inline-flex items-center justify-center p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-container-lowest/70 hover:text-light-on-surface cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {showRegConfirm ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {regConfirmErr && (
                        <span role="alert" className="font-body text-body-sm text-light-error">
                          {regConfirmErr}
                        </span>
                      )}
                    </div>

                    {regStatus && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="rounded-md px-gutter-md py-3 bg-icy-blue-soft/80 dark:bg-blue-950/60 border border-icy-blue/60 text-light-on-surface dark:text-dark-on-surface"
                      >
                        <p className="font-body text-body-sm">{regStatus}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-holo w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-4 rounded-md text-light-on-primary hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                    >
                      <span className="font-label text-label-lg">
                        {submitting ? 'Creating Account...' : 'Create Account'}
                      </span>
                    </button>
                  </form>

                  <footer className="mt-gutter-lg pt-gutter-md border-t border-light-surface-container-lowest/70 dark:border-slate-700/60 text-center">
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login');
                          setRegStatus(null);
                        }}
                        className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:text-light-secondary transition-colors duration-150 ml-1 cursor-pointer"
                      >
                        Sign In
                      </button>
                    </p>
                  </footer>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
