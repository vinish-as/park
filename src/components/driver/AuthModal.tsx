import React, { useState } from 'react';
import { Phone, ShieldCheck, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { requestDriverOtp, verifyDriverOtp } from '../../utils/apiClient';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, loginUser } = useParking();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }

    setIsVerifying(true);
    const result = await requestDriverOtp(digits);
    setIsVerifying(false);
    if (!result.success) {
      setError(result.error || 'Unable to send a verification code.');
      return;
    }
    setError(null);
    setOtp('');
    setStep('otp');
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the complete 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    const result = await verifyDriverOtp(phoneNumber, otp);
    if (!result.success) {
      setIsVerifying(false);
      setError(result.error || 'The verification code was rejected.');
      return;
    }

    const authenticated = await loginUser(phoneNumber);
    setIsVerifying(false);
    if (!authenticated) {
      setError('The verified session could not be confirmed. Please request a new code.');
      return;
    }
    setError(null);
    setSuccess(true);
    setTimeout(() => {
      onClose();
      setSuccess(false);
      setStep('phone');
      setPhoneNumber('');
      setOtp('');
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#142036] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 overflow-hidden">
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
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-sm font-bold hover:bg-slate-200"
            aria-label="Close sign-in"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-14 h-14 text-[#2FAE7B] animate-bounce mb-3" />
            <h4 className="text-lg font-bold text-[#12213A] dark:text-white">
              Welcome, {user.name}!
            </h4>
            <p className="text-xs text-slate-500 mt-1">Phone verified with the backend</p>
          </div>
        ) : step === 'phone' ? (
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
                  inputMode="numeric"
                  value={phoneNumber}
                  onChange={(event) => {
                    setPhoneNumber(event.target.value.replace(/\D/g, '').slice(0, 10));
                    setError(null);
                  }}
                  placeholder="Enter 10-digit number"
                  className="w-full bg-transparent text-sm font-semibold text-[#12213A] dark:text-white focus:outline-none"
                  required
                />
                <Phone className="w-4 h-4 text-slate-400 ml-1" />
              </div>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-3 rounded-xl bg-[#12213A] dark:bg-[#1D4E8F] text-white font-semibold text-sm hover:bg-[#1D4E8F] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              <span>{isVerifying ? 'Requesting code...' : 'Send Verification OTP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div>
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#2E9CCA]/10 text-[#2E9CCA] mx-auto flex items-center justify-center mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-sm text-[#12213A] dark:text-white">Verify Phone Number</h4>
              <p className="text-xs text-slate-500 mt-0.5">Enter the 6-digit code sent to +91 {phoneNumber}</p>
            </div>
            <div className="mb-4">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
                placeholder="• • • • • •"
                className="w-full py-3 text-center font-mono text-2xl font-bold tracking-[0.5em] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-[#12213A] dark:text-white focus:outline-none focus:border-[#2E9CCA]"
                autoFocus
              />
            </div>
            {error && <p className="mb-3 text-xs text-red-600 text-center">{error}</p>}
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isVerifying}
              className="w-full py-3 rounded-xl bg-[#2FAE7B] text-white font-semibold text-sm hover:bg-[#279469] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isVerifying ? (
                <span>Verifying with server...</span>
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
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setError(null);
                }}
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
