import React, { useState } from 'react';
import { Phone, ShieldCheck, Fingerprint, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user } = useParking();
  const [phoneNumber, setPhoneNumber] = useState('98201 44521');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) return;
    setStep('otp');
  };

  const handleVerifyOtp = (code: string) => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setStep('phone');
      }, 1000);
    }, 600);
  };

  const handleBiometricLogin = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 800);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#142036] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 overflow-hidden">
        {/* Top Brand Logo */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#12213A] flex items-center justify-center text-[#2E9CCA] font-display font-bold text-xl shadow-md">
              VP
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white leading-tight">
                VisionPark
              </h3>
              <p className="text-xs text-slate-500">Sign in to your driver account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-sm font-bold hover:bg-slate-200"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-14 h-14 text-[#2FAE7B] animate-bounce mb-3" />
            <h4 className="text-lg font-bold text-[#12213A] dark:text-white">Welcome, {user.name}!</h4>
            <p className="text-xs text-slate-500 mt-1">Logged in with +91 {phoneNumber}</p>
          </div>
        ) : step === 'phone' ? (
          <div>
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Mobile Phone Number
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] px-3 py-2.5 focus-within:border-[#2E9CCA] transition-colors">
                  <span className="text-sm font-semibold text-slate-500 mr-2 border-r border-slate-200 dark:border-slate-700 pr-2">
                    🇮🇳 +91
                  </span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter 10-digit number"
                    className="w-full bg-transparent text-sm font-semibold text-[#12213A] dark:text-white focus:outline-none"
                    required
                  />
                  <Phone className="w-4 h-4 text-slate-400 ml-1" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#12213A] dark:bg-[#1D4E8F] text-white font-semibold text-sm hover:bg-[#1D4E8F] active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <span>Send Verification OTP</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Autofill Hint */}
            <div className="mt-3 p-2.5 rounded-xl bg-[#EBF7FC] dark:bg-[#12213A] border border-[#2E9CCA]/30 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300">Demo registered driver:</span>
              <button
                type="button"
                onClick={() => {
                  setPhoneNumber('98201 44521');
                  setStep('otp');
                }}
                className="font-bold text-[#1D4E8F] dark:text-[#2E9CCA] hover:underline"
              >
                Use Demo Login →
              </button>
            </div>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-[#142036] px-2 text-slate-400 font-semibold">Or continue with</span>
              </div>
            </div>

            {/* Alternative Logins */}
            <div className="space-y-2">
              <button
                onClick={() => handleVerifyOtp('GOOGLE_AUTH')}
                type="button"
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-xs font-semibold text-[#12213A] dark:text-white hover:bg-slate-50 dark:hover:bg-[#1c2a42] flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                onClick={handleBiometricLogin}
                type="button"
                className="w-full py-2.5 px-4 rounded-xl border border-[#2E9CCA]/40 bg-[#EBF7FC]/50 dark:bg-[#12213A] text-xs font-semibold text-[#1D4E8F] dark:text-[#2E9CCA] hover:bg-[#EBF7FC] flex items-center justify-center gap-2 transition-colors"
              >
                <Fingerprint className="w-4 h-4 text-[#2E9CCA]" />
                <span>Biometric Quick-Unlock (Touch ID / Face ID)</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#2E9CCA]/10 text-[#2E9CCA] mx-auto flex items-center justify-center mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-sm text-[#12213A] dark:text-white">Verify Phone Number</h4>
              <p className="text-xs text-slate-500 mt-0.5">Enter code sent to +91 {phoneNumber}</p>
            </div>

            {/* OTP Input */}
            <div className="mb-4">
              <input
                type="text"
                maxLength={4}
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  if (e.target.value.length === 4) handleVerifyOtp(e.target.value);
                }}
                placeholder="• • • •"
                className="w-full py-3 text-center font-mono text-2xl font-bold tracking-[1em] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-[#12213A] dark:text-white focus:outline-none focus:border-[#2E9CCA]"
                autoFocus
              />
            </div>

            {/* Quick autofill chip */}
            <div className="mb-4 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs">
              <span className="text-amber-800 dark:text-amber-300 font-mono">Demo OTP Code: <strong>4481</strong></span>
              <button
                type="button"
                onClick={() => {
                  setOtp('4481');
                  handleVerifyOtp('4481');
                }}
                className="px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-white font-bold text-[11px]"
              >
                Auto Fill & Verify
              </button>
            </div>

            <button
              onClick={() => handleVerifyOtp(otp || '4481')}
              disabled={isVerifying}
              className="w-full py-3 rounded-xl bg-[#2FAE7B] text-white font-semibold text-sm hover:bg-[#279469] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isVerifying ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Verify & Enter VisionPark</span>
                </>
              )}
            </button>

            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-xs text-slate-500 hover:text-[#12213A] dark:hover:text-white underline"
              >
                Change Phone Number
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
