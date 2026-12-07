import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Smartphone,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { clearAdminSession, requestAdminChallenge, verifyAdmin2FA } from '../../utils/apiClient';

interface AdminAuthPageProps {
  onSwitchToDriver?: () => void;
  onBackToPortal?: () => void;
  onSuccess?: () => void;
}

export const AdminAuthPage: React.FC<AdminAuthPageProps> = ({
  onSwitchToDriver,
  onBackToPortal,
  onSuccess,
}) => {
  const { loginAdmin } = useParking();

  // Step 1: Email & Password
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: 2FA / Authenticator Code
  const [isSecondStep, setIsSecondStep] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [challengeMessage, setChallengeMessage] = useState<string | null>(null);

  // Status & Lockout State
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  // 5 Failed Attempts lockout state (15 minutes lockout)
  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    return parseInt(localStorage.getItem('vp_admin_failed_attempts') || '0', 10);
  });
  const [lockoutRemainingSecs, setLockoutRemainingSecs] = useState<number>(() => {
    const until = parseInt(localStorage.getItem('vp_admin_locked_until') || '0', 10);
    const diff = Math.floor((until - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  });

  const isLockedOut = lockoutRemainingSecs > 0;

  // Lockout countdown timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (lockoutRemainingSecs > 0) {
      timer = setInterval(() => {
        setLockoutRemainingSecs((prev) => {
          if (prev <= 1) {
            localStorage.removeItem('vp_admin_locked_until');
            localStorage.setItem('vp_admin_failed_attempts', '0');
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutRemainingSecs]);

  const recordFailedAttempt = (customMsg?: string) => {
    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    localStorage.setItem('vp_admin_failed_attempts', nextAttempts.toString());

    if (nextAttempts >= 5) {
      const lockUntil = Date.now() + 15 * 60 * 1000; // 15 minutes
      localStorage.setItem('vp_admin_locked_until', lockUntil.toString());
      setLockoutRemainingSecs(15 * 60);
      setErrorMessage(
        'Account locked for 15 minutes due to 5 consecutive failed attempts. Contact your super admin for assistance.'
      );
    } else {
      setErrorMessage(
        customMsg ||
          `Invalid credentials. ${5 - nextAttempts} attempt${5 - nextAttempts === 1 ? '' : 's'} remaining before 15-minute lockout.`
      );
    }
  };

  // Step 1 Submission: Validate password and advance to 2-step verification
  const handlePrimarySignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut || isSubmitting) return;

    if (!emailInput.trim() || !passwordInput.trim()) {
      setErrorMessage('Please enter both admin email and password.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    const result = await requestAdminChallenge(emailInput.trim(), passwordInput);
    setIsSubmitting(false);
    if (!result.success || !result.challengeId) {
      recordFailedAttempt(result.error || 'Unable to verify administrator credentials.');
      return;
    }
    setChallengeId(result.challengeId);
    setChallengeMessage(result.message || 'A verification code has been requested.');
    setPasswordInput('');
    setAuthCode('');
    setIsSecondStep(true);
  };

  // Step 2 Submission: Verify Authenticator code
  const handleVerify2FACode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut || isSubmitting) return;

    if (!/^\d{6}$/.test(authCode.trim())) {
      setErrorMessage('Enter the complete 6-digit authenticator code.');
      return;
    }

    setIsSubmitting(true);
    if (!challengeId) {
      setIsSubmitting(false);
      setErrorMessage('The verification challenge is missing. Please sign in again.');
      setIsSecondStep(false);
      return;
    }

    const result = await verifyAdmin2FA(challengeId, emailInput.trim(), authCode.trim());
    if (!result.success || !result.admin) {
      setIsSubmitting(false);
      recordFailedAttempt(result.error || 'Invalid authenticator code.');
      return;
    }

    const authenticated = await loginAdmin(result.admin);
    setIsSubmitting(false);
    if (!authenticated) {
      clearAdminSession();
      setErrorMessage('The administrator session could not be verified. Please sign in again.');
      setIsSecondStep(false);
      setChallengeId(null);
      return;
    }

    localStorage.removeItem('vp_admin_failed_attempts');
    localStorage.removeItem('vp_admin_locked_until');
    if (onSuccess) onSuccess();
  };

  return (
    <div className="relative w-full h-full min-h-0 flex items-center justify-center p-4 bg-[#0F172A] text-[#F1F5F9] font-sans overflow-y-auto no-scrollbar">
      <div className="w-full max-w-[420px] rounded-[16px] bg-[#1E293B] border border-[#334155] p-6 sm:p-7 shadow-sm space-y-5 my-auto">
        
        {/* Top switch link back to Portal / Driver App */}
        <div className="flex items-center justify-between">
          {onBackToPortal ? (
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#F5A524]" />
              <span>Back to Portal</span>
            </button>
          ) : (
            <div />
          )}

          {onSwitchToDriver && (
            <button
              type="button"
              onClick={onSwitchToDriver}
              className="text-[12px] font-medium text-[#94A3B8] hover:text-[#F1F5F9] flex items-center gap-1 transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#F5A524]" />
              <span>User app</span>
            </button>
          )}
        </div>

        {/* 1. Shield-lock icon in an amber-on-slate rounded square */}
        <div className="flex items-center justify-center">
          <div className="w-14 h-14 rounded-[16px] bg-[#1E293B] border border-[#334155] flex items-center justify-center text-[#F5A524] shadow-sm">
            <ShieldCheck className="w-7 h-7" strokeWidth={1.75} />
          </div>
        </div>

        {/* 2. Heading "Operator console" with subtext "Admin access only" */}
        <div className="text-center">
          <h2 className="text-[22px] sm:text-[24px] font-medium text-[#F1F5F9] leading-tight">
            Operator console
          </h2>
          <p className="text-[14px] text-[#94A3B8] mt-1">
            Admin access only
          </p>
        </div>

        {/* 15-Minute Lockout Warning Banner */}
        {isLockedOut && (
          <div className="p-3.5 rounded-[12px] bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] text-[13px] space-y-1.5 animate-fade-in">
            <div className="flex items-center gap-2 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Account Locked (Security Policy)</span>
            </div>
            <p className="text-[12px] text-[#F1F5F9]/80 leading-relaxed">
              5 consecutive failed attempts detected. System locked for{' '}
              <strong className="text-white font-mono">
                {Math.floor(lockoutRemainingSecs / 60)}m {lockoutRemainingSecs % 60}s
              </strong>.
            </p>
          </div>
        )}

        {/* Error message */}
        {errorMessage && !isLockedOut && (
          <div className="p-3 rounded-[12px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[13px] flex items-start gap-2 animate-fade-in">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: Email and Password Form */}
        {!isSecondStep ? (
          <form onSubmit={handlePrimarySignIn} className="space-y-4">
            {/* 3. Email field */}
            <div>
              <label className="block text-[14px] font-medium text-[#F1F5F9] mb-1.5">
                Official admin email
              </label>
              <div className="relative flex items-center rounded-[12px] border border-[#334155] bg-[#0F172A] px-3.5 py-2.5 focus-within:border-[#F5A524] focus-within:ring-1 focus-within:ring-[#F5A524]">
                <input
                  type="text"
                  autoComplete="username"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setErrorMessage(null);
                  }}
                  disabled={isLockedOut}
                  placeholder="admin@sitmangaluru.edu.in"
                  className="w-full bg-transparent text-[14px] text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-50"
                  required
                />
                <Mail className="w-4 h-4 text-[#94A3B8] ml-2" />
              </div>
            </div>

            {/* 3. Password field (with show/hide eye icon) */}
            <div>
              <label className="block text-[14px] font-medium text-[#F1F5F9] mb-1.5">
                Password
              </label>
              <div className="relative flex items-center rounded-[12px] border border-[#334155] bg-[#0F172A] px-3.5 py-2.5 focus-within:border-[#F5A524] focus-within:ring-1 focus-within:ring-[#F5A524]">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setErrorMessage(null);
                  }}
                  disabled={isLockedOut}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-[14px] text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#94A3B8] hover:text-[#F1F5F9] ml-2 p-1 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 4. "Forgot password?" link in amber, right-aligned */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotPasswordMsg(!forgotPasswordMsg)}
                className="text-[13px] font-medium text-[#F5A524] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {forgotPasswordMsg && (
              <p className="text-[12px] text-[#94A3B8] bg-[#0F172A] p-2.5 rounded-[10px] border border-[#334155]">
                Password resets must be initiated by your system Super Admin or Organization IT Directorate.
              </p>
            )}

            {/* 5. Amber "Sign in" primary button */}
            <button
              type="submit"
              disabled={isLockedOut || isSubmitting}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#F5A524] hover:bg-[#E59518] text-[#1A1203] text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* STEP 2: Authenticator Code / Security OTP */
          <form onSubmit={handleVerify2FACode} className="space-y-4 animate-fade-in">
            <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] text-center space-y-1">
              <KeyRound className="w-5 h-5 text-[#F5A524] mx-auto mb-1" />
              <h4 className="text-[14px] font-medium text-[#F1F5F9]">
                Two-Factor Security Verification
              </h4>
              <p className="text-[12px] text-[#94A3B8]">
                {challengeMessage || 'Enter the 6-digit security code.'}
              </p>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#F1F5F9] mb-1.5 text-center">
                Security Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={authCode}
                onChange={(e) => {
                  setAuthCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setErrorMessage(null);
                }}
                autoFocus
                placeholder="• • • • • •"
                className="w-full py-3 text-center font-mono text-[20px] font-medium tracking-[0.5em] rounded-[12px] border border-[#334155] bg-[#0F172A] text-[#F1F5F9] focus:outline-none focus:border-[#F5A524]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLockedOut || isSubmitting}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#F5A524] hover:bg-[#E59518] text-[#1A1203] text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying 2FA...</span>
                </>
              ) : (
                <span>Verify & Enter Console</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSecondStep(false);
                setChallengeId(null);
                setChallengeMessage(null);
                setAuthCode('');
              }}
              className="w-full text-center text-[12px] text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              ← Back to credentials
            </button>
          </form>
        )}

        {/* 6. Footer text: "Accounts are created by your organization. Contact your super admin for access." */}
        <div className="pt-2 border-t border-[#334155] text-center">
          <p className="text-[12px] text-[#94A3B8] leading-relaxed">
            Accounts are created by your organization. Contact your super admin for access.
          </p>
        </div>
      </div>
    </div>
  );
};
