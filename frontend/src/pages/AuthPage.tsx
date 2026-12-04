import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useSoulSync } from '../context/SoulSyncContext';
import { soulSyncApi } from '../services/soulSyncApi';

export const AuthPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'register';
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showForgotBanner, setShowForgotBanner] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { registerOrLogin, loginDemoAccount, showToast } = useSoulSync();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get('mode') === 'login' ? 'login' : 'register';
    setMode(paramMode);
  }, [searchParams]);

  const switchMode = (nextMode: 'register' | 'login') => {
    setMode(nextMode);
    setError(null);
    setShowForgotBanner(false);
    setResetSent(false);
    if (nextMode === 'login') {
      setSearchParams({ mode: 'login' });
    } else {
      setSearchParams({});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password should be at least 8 characters long.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please double-check.');
        return;
      }
    }

    setLoading(true);
    try {
      await registerOrLogin({
        mode,
        fullName: mode === 'register' ? fullName : undefined,
        email: trimmedEmail,
        password,
      });
      if (mode === 'register') {
        showToast('Account created. Let’s tailor your personal baseline.', 'lavender');
        navigate('/onboarding');
      } else {
        showToast('Welcome back to your Soul Sync space.', 'mint');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sign-in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginDemoAccount();
      showToast('Signed in as Maya Lin (Demo Account).', 'mint');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load demo account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setShowForgotBanner(true);
    if (!email.trim() || !email.includes('@')) {
      setResetSent(false);
      setResetMessage('Enter your email above and click again to request a password reset.');
      return;
    }

    try {
      const res = await soulSyncApi.requestPasswordReset(email.trim());
      setResetSent(true);
      setResetMessage(res.message);
      if (res.devResetToken) {
        setDevResetToken(res.devResetToken);
        setResetTokenInput(res.devResetToken);
      }
    } catch (err) {
      setResetSent(false);
      setResetMessage(err instanceof Error ? err.message : 'Could not prepare password reset.');
    }
  };

  const handleCompletePasswordReset = async () => {
    setError(null);
    if (!resetTokenInput.trim() || resetNewPassword.length < 8) {
      setError('Enter the reset token and a new password of at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await soulSyncApi.resetPassword({
        email: email.trim(),
        token: resetTokenInput.trim(),
        newPassword: resetNewPassword,
      });
      setShowForgotBanner(false);
      setDevResetToken(null);
      setResetTokenInput('');
      setResetNewPassword('');
      switchMode('login');
      showToast(res.message, 'mint');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  const isReg = mode === 'register';

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 p-4 sm:p-6 lg:p-10 gap-8 items-stretch max-w-7xl mx-auto">
      {/* Left Brand & Value Panel */}
      <aside className="lg:col-span-5 neo-card rounded-xl p-8 sm:p-10 flex flex-col justify-between gap-8">
        <BrandMark to="/" />

        <div className="flex flex-col gap-5 max-w-md">
          <span className="inline-flex self-start px-3.5 py-1 rounded-full neo-lavender font-label text-label-sm text-primary">
            {isReg ? 'Step 1 of 3 · Account' : 'Welcome Back · Soul Sync'}
          </span>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
            Your private space for daily balance.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Track hydration, sleep, pastel mood bubbles, and screen habits in one calm lavender workspace.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg neo-mint">
              <span className="w-3 h-3 rounded-full bg-mint inline-block mb-2" />
              <p className="font-title text-title-md text-on-surface">Mood Bubbles</p>
              <p className="font-body text-body-md text-on-surface-variant">
                Interactive 4-quadrant check-in
              </p>
            </div>
            <div className="p-4 rounded-lg neo-sky">
              <span className="w-3 h-3 rounded-full bg-sky inline-block mb-2" />
              <p className="font-title text-title-md text-on-surface">Weekly Reports</p>
              <p className="font-body text-body-md text-on-surface-variant">
                7-day supportive trends
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg neo-coral flex items-center gap-3">
          <Lock className="w-5 h-5 text-on-error-container shrink-0" aria-hidden="true" />
          <p className="font-body text-label-sm text-on-error-container">
            Your wellness reflections are private, user-controlled, and never used for medical diagnosis.
          </p>
        </div>
      </aside>

      {/* Right Auth Card */}
      <main className="lg:col-span-7 flex items-center justify-center">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-xl neo-card flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-on-surface">
              {isReg ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {isReg
                ? 'Begin tracking your physical, mental, and daily lifestyle patterns.'
                : 'Sign in to continue your daily check-ins and personal insights.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full neo-inset" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={isReg}
              onClick={() => switchMode('register')}
              className={
                isReg
                  ? 'py-2.5 rounded-full neo-btn text-primary font-label text-label-lg'
                  : 'py-2.5 rounded-full text-on-surface-variant font-label text-label-lg hover:text-on-surface'
              }
            >
              Register
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isReg}
              onClick={() => switchMode('login')}
              className={
                !isReg
                  ? 'py-2.5 rounded-full neo-btn text-primary font-label text-label-lg'
                  : 'py-2.5 rounded-full text-on-surface-variant font-label text-label-lg hover:text-on-surface'
              }
            >
              Log In
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-md neo-coral text-on-error-container font-body text-body-md"
            >
              {error}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {isReg && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-on-surface">Full name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maya Lin"
                  required
                  className="w-full px-4 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">Email</span>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-4 text-primary pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya@soulsync.app"
                  inputMode="email"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-4 text-primary pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  className="w-full pl-11 pr-12 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 p-1 text-on-surface-variant hover:text-on-surface"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {isReg && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-on-surface">Confirm password</span>
                <div className="relative flex items-center">
                  <ShieldCheck
                    className="w-4 h-4 absolute left-4 text-primary pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    required
                    className="w-full pl-11 pr-12 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 p-1 text-on-surface-variant hover:text-on-surface"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>
            )}

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {showForgotBanner && (
              <div className="p-3.5 rounded-md neo-sky flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <Info className="w-4 h-4 text-sky shrink-0" aria-hidden="true" />
                  <p className="font-body text-body-md text-on-surface">
                    {resetMessage ||
                      (resetSent
                        ? `Password reset guidance prepared for ${email}.`
                        : 'Enter your email above and click again to receive a reset link.')}
                  </p>
                </div>
                {resetSent && (
                  <div className="flex flex-col gap-2 pt-1">
                    {devResetToken && (
                      <p className="font-label text-label-sm text-primary">
                        Dev reset token pre-filled: <code>{devResetToken}</code>
                      </p>
                    )}
                    <input
                      type="text"
                      value={resetTokenInput}
                      onChange={(e) => setResetTokenInput(e.target.value)}
                      placeholder="Paste reset token"
                      className="w-full px-3 py-2 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <input
                      type="password"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      className="w-full px-3 py-2 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={handleCompletePasswordReset}
                      disabled={loading}
                      className="self-start px-4 py-2 rounded-full neo-btn text-primary font-label text-label-sm"
                    >
                      Update Password
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full neo-btn-primary text-on-primary font-label text-label-lg disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{isReg ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <span>{isReg ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-3">
            <span className="font-body text-label-sm text-on-surface-variant">
              Want to explore immediately?
            </span>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full neo-lavender text-primary font-label text-label-sm hover:opacity-95"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo Account</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
