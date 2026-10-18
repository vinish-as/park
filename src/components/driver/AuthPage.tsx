import React, { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  Lock,
  User,
  Zap,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Fingerprint,
  Sparkles,
  X,
  CreditCard,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useParking } from '../../context/ParkingContext';
import { SignUpData, UserProfile } from '../../types';
import { resolveAadhaarName, AadhaarKYCResult } from '../../data/mockData';
import { OAuthProviderModal } from './OAuthProviderModal';

interface AuthPageProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
}) => {
  const { loginUser, loginAsDemoUser, signupUser, demoUsers, vehicleTypes, language, setLanguage, t } = useParking();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [signInMethod, setSignInMethod] = useState<'phone' | 'email' | 'oauth'>('phone');

  // Sign In Form State
  const [phone, setPhone] = useState('94481 22910');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [email, setEmail] = useState('ramesh.gowda@mangaluru.in');
  const [password, setPassword] = useState('••••••••');

  // Sign Up Form State with Aadhaar
  const [aadhaarInput, setAadhaarInput] = useState<string>('5521 8840 1920');
  const [isVerifyingAadhaar, setIsVerifyingAadhaar] = useState<boolean>(false);
  const [aadhaarKYC, setAadhaarKYC] = useState<AadhaarKYCResult | null>(null);

  const [signUpData, setSignUpData] = useState<SignUpData>({
    name: 'Ramesh Basavaraj Gowda',
    email: 'ramesh.gowda@mangaluru.in',
    phone: '94481 22910',
    plateNumber: 'KA 19 AB 2024',
    vehicleNickname: 'Toyota Innova Hycross',
    vehicleType: 'suv',
    isEV: false,
    initialWalletBalance: 350,
    aadhaarNumber: '5521 8840 1920',
    isAadhaarVerified: true,
  });

  // OAuth Modal State
  const [oauthProvider, setOauthProvider] = useState<'google' | 'microsoft' | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<string | null>(null);

  // Automatically verify Aadhaar when 12 digits are entered
  const handleAadhaarChange = (value: string) => {
    // Format as XXXX XXXX XXXX
    const raw = value.replace(/\D/g, '').slice(0, 12);
    let formatted = raw;
    if (raw.length > 8) {
      formatted = `${raw.slice(0, 4)} ${raw.slice(4, 8)} ${raw.slice(8)}`;
    } else if (raw.length > 4) {
      formatted = `${raw.slice(0, 4)} ${raw.slice(4)}`;
    }
    setAadhaarInput(formatted);

    if (raw.length === 12) {
      setIsVerifyingAadhaar(true);
      setTimeout(() => {
        const result = resolveAadhaarName(raw);
        setAadhaarKYC(result);
        setIsVerifyingAadhaar(false);
        if (result.isValid) {
          // Auto populate legal name from Aadhaar
          setSignUpData((prev) => ({
            ...prev,
            name: result.name,
            aadhaarNumber: formatted,
            isAadhaarVerified: true,
          }));
        }
      }, 700);
    } else {
      setAadhaarKYC(null);
    }
  };

  useEffect(() => {
    if (isOpen && mode === 'signup' && !aadhaarKYC && aadhaarInput.replace(/\D/g, '').length === 12) {
      const result = resolveAadhaarName(aadhaarInput.replace(/\D/g, ''));
      setAadhaarKYC(result);
      if (result.isValid) {
        setSignUpData((prev) => ({
          ...prev,
          name: result.name,
          aadhaarNumber: aadhaarInput,
          isAadhaarVerified: true,
        }));
      }
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const triggerSuccessConfetti = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#00E5FF', '#00F59B', '#1E3A8A', '#F59E0B'],
      });
    } catch {
      // Confetti fallback
    }
  };

  // Handle Sign In with Phone OTP
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 8) return;
    setOtpStep(true);
  };

  const handleVerifyOtp = (_code?: string) => {
    setIsLoading(true);
    setTimeout(() => {
      loginUser(phone);
      setIsLoading(false);
      triggerSuccessConfetti();
      setWelcomeUser(phone);
      setTimeout(() => {
        setWelcomeUser(null);
        setOtpStep(false);
        onClose();
      }, 1200);
    }, 600);
  };

  // Handle Sign In with Email
  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      loginUser(email);
      setIsLoading(false);
      triggerSuccessConfetti();
      setWelcomeUser(email);
      setTimeout(() => {
        setWelcomeUser(null);
        onClose();
      }, 1200);
    }, 500);
  };

  // Handle 1-Click Demo Driver Login
  const handleDemoLogin = (userId: string, userName: string) => {
    loginAsDemoUser(userId);
    triggerSuccessConfetti();
    setWelcomeUser(userName);
    setTimeout(() => {
      setWelcomeUser(null);
      onClose();
    }, 1000);
  };

  // Handle Biometric Login
  const handleBiometricLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      loginAsDemoUser('usr-901');
      setIsLoading(false);
      triggerSuccessConfetti();
      setWelcomeUser('Vikram Malhotra (Touch ID Verified)');
      setTimeout(() => {
        setWelcomeUser(null);
        onClose();
      }, 1000);
    }, 400);
  };

  // Handle OAuth Success
  const handleOAuthSuccess = (oauthUser: Partial<UserProfile>) => {
    if (oauthUser.email) {
      loginUser(oauthUser.email);
    } else if (oauthUser.name) {
      loginUser(oauthUser.name);
    }
    triggerSuccessConfetti();
    setWelcomeUser(`${oauthUser.name || 'User'} (${oauthUser.authProvider?.toUpperCase()})`);
    setTimeout(() => {
      setWelcomeUser(null);
      onClose();
    }, 1200);
  };

  // Handle Sign Up Registration
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpData.name || !signUpData.phone || !signUpData.plateNumber) {
      alert('Please complete all mandatory fields including Aadhaar ID, Mobile and Vehicle Plate.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const newUser = signupUser(signUpData);
      setIsLoading(false);
      triggerSuccessConfetti();
      setWelcomeUser(newUser.name);
      setTimeout(() => {
        setWelcomeUser(null);
        onClose();
      }, 1400);
    }, 600);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto animate-fade-in">
        <div className="relative w-full max-w-md bg-white dark:bg-[#0E1726] rounded-3xl shadow-2xl border border-slate-200 dark:border-cyan-500/30 overflow-hidden my-auto max-h-[94vh] flex flex-col text-slate-800 dark:text-white">
          {/* Top Header */}
          <div className="relative p-5 bg-gradient-to-br from-[#0C1527] via-[#14233D] to-[#0C1527] text-white border-b border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-[#0099FF] text-black font-extrabold flex items-center justify-center text-base shadow-lg">
                  VP
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg leading-tight text-white flex items-center gap-1.5">
                    <span>VisionPark Access</span>
                    <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 text-[9px] font-mono">
                      UIDAI e-KYC
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300">Intelligent Autonomous Parking Hub</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Language Option Buttons: Kannada, English, Tamil, Hindi */}
            <div className="mt-3 flex items-center justify-between gap-1 p-1 rounded-2xl bg-black/40 border border-white/10 text-xs">
              <span className="text-[10px] text-slate-400 font-semibold px-1.5 hidden sm:inline">
                Language:
              </span>
              <div className="grid grid-cols-4 gap-1 w-full sm:w-auto">
                {/* Kannada Option */}
                <button
                  type="button"
                  onClick={() => setLanguage('kn')}
                  className={`py-1 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    language === 'kn'
                      ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-md ring-1 ring-amber-300'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>🇮🇳</span>
                  <span>ಕನ್ನಡ</span>
                </button>

                {/* English Option */}
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`py-1 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    language === 'en'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md ring-1 ring-cyan-300'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>🇬🇧</span>
                  <span>EN</span>
                </button>

                {/* Tamil Option */}
                <button
                  type="button"
                  onClick={() => setLanguage('ta')}
                  className={`py-1 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    language === 'ta'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md ring-1 ring-emerald-300'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>🇮🇳</span>
                  <span>தமிழ்</span>
                </button>

                {/* Hindi Option */}
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`py-1 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    language === 'hi'
                      ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md ring-1 ring-orange-300'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>🇮🇳</span>
                  <span>हिंदी</span>
                </button>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            {!welcomeUser && (
              <div className="mt-3 grid grid-cols-2 p-1 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setOtpStep(false);
                  }}
                  className={`py-2 text-xs font-bold rounded-xl transition-all ${
                    mode === 'signin'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setOtpStep(false);
                  }}
                  className={`py-2 text-xs font-bold rounded-xl transition-all ${
                    mode === 'signup'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.signUp}
                </button>
              </div>
            )}
          </div>

          {/* Modal Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* Welcome User Animation */}
            {welcomeUser ? (
              <div className="py-10 text-center flex flex-col items-center justify-center space-y-3 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 animate-bounce">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h4 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  Welcome, {welcomeUser}!
                </h4>
                <p className="text-xs text-slate-400">
                  Syncing verified ANPR passes, Aadhaar e-KYC & wallet balance...
                </p>
              </div>
            ) : mode === 'signin' ? (
              /* ================= SIGN IN VIEW ================= */
              <div className="space-y-4">
                {/* Social Logins: Google & Microsoft */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Instant Enterprise Single Sign-On:
                  </span>

                  {/* Google Sign In */}
                  <button
                    type="button"
                    onClick={() => setOauthProvider('google')}
                    className="w-full py-2.5 px-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F33] hover:border-[#00E5FF] hover:bg-slate-50 dark:hover:bg-[#182842] flex items-center justify-between text-xs font-bold text-slate-800 dark:text-white shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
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
                      <span>{t.signInWithGoogle}</span>
                    </div>
                    <span className="text-[10px] text-cyan-500 font-mono">1-Tap OAuth →</span>
                  </button>

                  {/* Microsoft Sign In */}
                  <button
                    type="button"
                    onClick={() => setOauthProvider('microsoft')}
                    className="w-full py-2.5 px-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F33] hover:border-[#00E5FF] hover:bg-slate-50 dark:hover:bg-[#182842] flex items-center justify-between text-xs font-bold text-slate-800 dark:text-white shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <svg className="w-4 h-4" viewBox="0 0 21 21">
                        <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                        <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                        <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                        <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                      </svg>
                      <span>{t.signInWithMicrosoft}</span>
                    </div>
                    <span className="text-[10px] text-cyan-500 font-mono">1-Tap Live →</span>
                  </button>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-2 my-2">
                  <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
                  <span className="text-[10px] text-slate-400 uppercase font-mono">or continue with</span>
                  <div className="flex-1 h-px bg-slate-200 dark:bg-white/10" />
                </div>

                {/* Method Toggle: Mobile OTP vs Email */}
                <div className="flex items-center justify-center gap-4 text-xs font-semibold pb-1 border-b border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod('phone');
                      setOtpStep(false);
                    }}
                    className={`pb-1 transition-colors relative flex items-center gap-1.5 ${
                      signInMethod === 'phone'
                        ? 'text-cyan-600 dark:text-[#00E5FF] font-bold'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Mobile OTP</span>
                    {signInMethod === 'phone' && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#00E5FF] rounded-full" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSignInMethod('email');
                      setOtpStep(false);
                    }}
                    className={`pb-1 transition-colors relative flex items-center gap-1.5 ${
                      signInMethod === 'email'
                        ? 'text-cyan-600 dark:text-[#00E5FF] font-bold'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email & Password</span>
                    {signInMethod === 'email' && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#00E5FF] rounded-full" />
                    )}
                  </button>
                </div>

                {signInMethod === 'phone' ? (
                  !otpStep ? (
                    /* Phone Input Step */
                    <form onSubmit={handleSendOtp} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Registered Mobile Number
                        </label>
                        <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] px-3 py-2.5 focus-within:border-[#00E5FF] transition-colors">
                          <span className="text-xs font-bold text-slate-500 mr-2 border-r border-slate-200 dark:border-slate-700 pr-2">
                            🇮🇳 +91
                          </span>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. 94481 22910"
                            className="w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
                            required
                          />
                          <Phone className="w-4 h-4 text-slate-400 ml-1" />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md"
                      >
                        <span>Send Instant OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  ) : (
                    /* OTP Verification Step */
                    <div className="space-y-3 text-center animate-fade-in">
                      <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-[#00E5FF] mx-auto flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                        Enter 4-Digit Security Code
                      </h4>
                      <p className="text-xs text-slate-400">Sent to +91 {phone}</p>

                      <input
                        type="text"
                        maxLength={4}
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value);
                          if (e.target.value.length === 4) handleVerifyOtp(e.target.value);
                        }}
                        placeholder="• • • •"
                        className="w-full py-2.5 text-center font-mono text-2xl font-bold tracking-[1em] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] text-slate-900 dark:text-white focus:outline-none focus:border-[#00E5FF]"
                        autoFocus
                      />

                      {/* Demo OTP Pill */}
                      <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs">
                        <span className="text-amber-800 dark:text-amber-300 font-mono text-[11px]">
                          Auto Demo OTP: <strong>4481</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpCode('4481');
                            handleVerifyOtp('4481');
                          }}
                          className="px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-white font-bold text-[11px]"
                        >
                          Auto Fill & Sign In
                        </button>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setOtpStep(false)}
                          className="flex-1 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white underline"
                        >
                          Change Number
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifyOtp(otpCode || '4481')}
                          disabled={isLoading}
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 transition-all shadow-md"
                        >
                          {isLoading ? 'Verifying...' : 'Verify & Enter'}
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  /* Email & Password Form */
                  <form onSubmit={handleEmailSignIn} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] px-3 py-2.5 focus-within:border-[#00E5FF]">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                          required
                        />
                        <Mail className="w-4 h-4 text-slate-400 ml-1" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Password
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] px-3 py-2.5 focus-within:border-[#00E5FF]">
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-transparent text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                          required
                        />
                        <Lock className="w-4 h-4 text-slate-400 ml-1" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <span>{isLoading ? 'Signing In...' : 'Sign In with Email'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {/* 1-Click Test Driver Logins */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    1-Click Verified Demo Drivers:
                  </span>
                  <div className="space-y-1.5">
                    {demoUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleDemoLogin(u.id, u.name)}
                        className="w-full p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#131F33] hover:border-[#00E5FF] hover:bg-cyan-50/50 dark:hover:bg-[#192A44] flex items-center justify-between text-left transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-[#00E5FF] flex items-center justify-center font-bold text-xs">
                            {u.name[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-slate-900 dark:text-white truncate flex items-center gap-1">
                              <span>{u.name}</span>
                              {u.isAadhaarVerified && (
                                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                              )}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                              {u.vehicles[0]?.plateNumber} · {u.aadhaarNumber ? `Aadhaar: ${u.aadhaarNumber.slice(-4)}` : u.phone}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40">
                          ₹{u.walletBalance}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Biometric Quick Login */}
                <button
                  type="button"
                  onClick={handleBiometricLogin}
                  className="w-full py-2.5 px-3 rounded-2xl border border-cyan-500/30 bg-cyan-50/40 dark:bg-[#131F33] text-xs font-bold text-cyan-800 dark:text-[#00E5FF] hover:bg-cyan-50 flex items-center justify-center gap-2 transition-colors"
                >
                  <Fingerprint className="w-4 h-4 text-cyan-500" />
                  <span>Biometric Quick-Unlock (Touch ID / Face ID)</span>
                </button>
              </div>
            ) : (
              /* ================= SIGN UP / REGISTRATION VIEW WITH AADHAAR ================= */
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                {/* Aadhaar ID Verification Box */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-[#101F33] to-[#0A1220] border border-cyan-500/40 space-y-2.5 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#00E5FF] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>{t.aadhaarId}</span>
                    </span>
                    <span className="text-[9px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                      UIDAI e-KYC
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Enter 12-Digit Aadhaar Number (Auto-derives Legal Name)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={aadhaarInput}
                        onChange={(e) => handleAadhaarChange(e.target.value)}
                        placeholder="XXXX XXXX XXXX (e.g. 5521 8840 1920)"
                        className="w-full p-2.5 rounded-xl border border-cyan-500/50 bg-black/50 text-white font-mono text-sm font-bold tracking-wider placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
                        required
                      />
                      {isVerifyingAadhaar ? (
                        <RefreshCw className="w-4 h-4 text-[#00E5FF] animate-spin absolute right-3 top-3" />
                      ) : aadhaarKYC?.isValid ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-3" />
                      ) : null}
                    </div>
                  </div>

                  {/* Aadhaar Verified Cardholder Name Hologram Card */}
                  {aadhaarKYC?.isValid ? (
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1 animate-fade-in">
                      <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{t.aadhaarVerified}</span>
                        </span>
                        <span className="font-mono">{aadhaarKYC.maskedAadhaar}</span>
                      </div>
                      <div className="text-sm font-extrabold text-white">
                        {aadhaarKYC.name}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2">
                        <span>Gender: {aadhaarKYC.gender}</span>
                        <span>·</span>
                        <span>State: {aadhaarKYC.state}</span>
                        <span>·</span>
                        <span>YOB: {aadhaarKYC.dobYear}</span>
                      </div>
                    </div>
                  ) : isVerifyingAadhaar ? (
                    <div className="p-2 rounded-xl bg-cyan-950/30 text-[11px] text-[#00E5FF] flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{t.aadhaarFetching}</span>
                    </div>
                  ) : null}
                </div>

                {/* Person Legal Name (Derived or manual) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Legal Name (Derived from Aadhaar)
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] px-3 py-2">
                    <input
                      type="text"
                      value={signUpData.name}
                      onChange={(e) => setSignUpData({ ...signUpData, name: e.target.value })}
                      placeholder="e.g. Ramesh Basavaraj Gowda"
                      className="w-full bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                      required
                    />
                    <User className="w-4 h-4 text-slate-400 ml-1" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={signUpData.phone}
                      onChange={(e) => setSignUpData({ ...signUpData, phone: e.target.value })}
                      placeholder="94481 22910"
                      className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                      placeholder="ramesh@mangaluru.in"
                      className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#10192A] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Primary Vehicle Registration */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#10192A] border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF] block">
                    Vehicle for Contactless ANPR Gates:
                  </span>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      License Plate Number
                    </label>
                    <input
                      type="text"
                      value={signUpData.plateNumber}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, plateNumber: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g. KA 19 AB 2024"
                      className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#142036] font-mono text-xs font-bold uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Nickname
                      </label>
                      <input
                        type="text"
                        value={signUpData.vehicleNickname}
                        onChange={(e) =>
                          setSignUpData({ ...signUpData, vehicleNickname: e.target.value })
                        }
                        placeholder="e.g. Toyota Innova"
                        className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#142036] text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Vehicle Type
                      </label>
                      <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                        {vehicleTypes.map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setSignUpData({ ...signUpData, vehicleType: type })}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                              signUpData.vehicleType === type
                                ? 'border-[#00E5FF] bg-cyan-500/20 text-cyan-700 dark:text-[#00E5FF]'
                                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="signup-ev"
                      checked={signUpData.isEV}
                      onChange={(e) => setSignUpData({ ...signUpData, isEV: e.target.checked })}
                      className="w-4 h-4 text-emerald-500 rounded"
                    />
                    <label
                      htmlFor="signup-ev"
                      className="text-xs text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1"
                    >
                      <Zap className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Electric Vehicle (EV Charging Priority Bay)</span>
                    </label>
                  </div>
                </div>

                {/* Promotional Bonus Pill */}
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                  <span className="text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Aadhaar e-KYC Welcome Credit:</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    +₹350 Free
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  <span>{isLoading ? 'Registering with UIDAI...' : 'Verify Aadhaar & Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Continue as Guest option */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-slate-200 font-medium underline"
              >
                {t.continueAsGuest} →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* OAuth Provider Modal (Google / Microsoft) */}
      <OAuthProviderModal
        provider={oauthProvider}
        isOpen={Boolean(oauthProvider)}
        onClose={() => setOauthProvider(null)}
        onSelectAccount={handleOAuthSuccess}
      />
    </>
  );
};
