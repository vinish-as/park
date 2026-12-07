import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  Mail,
  Car,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useParking } from '../../context/ParkingContext';
import { SignUpData } from '../../types';
import { DemoGoogleAccount, OAuthProviderModal } from './OAuthProviderModal';
import { requestDriverOtp, verifyDriverOtp } from '../../utils/apiClient';

interface AuthPageProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  onBackToPortal?: () => void;
  initialMode?: 'signin' | 'signup';
  isPage?: boolean;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
  onBackToPortal,
  initialMode = 'signin',
  isPage = false,
}) => {
  const { loginUser, loginDemoUser, signupUser } = useParking();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  // Sign In State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isOtpStep, setIsOtpStep] = useState(false);

  // 6-box OTP State
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const signupOtpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpTimer, setOtpTimer] = useState<number>(30);
  const [canResend, setCanResend] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Sign Up State
  const [fullName, setFullName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [signupErrors, setSignupErrors] = useState<{ [key: string]: string }>({});
  const [signupOtp, setSignupOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [signupOtpSent, setSignupOtpSent] = useState(false);
  const [signupOtpError, setSignupOtpError] = useState<string | null>(null);

  // OAuth Modal State
  const [oauthProvider, setOauthProvider] = useState<'google' | 'microsoft' | null>(null);

  // General Loading & Welcome banner
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<string | null>(null);

  // Resend OTP countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if ((isOtpStep || signupOtpSent) && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOtpStep, otpTimer, signupOtpSent]);

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setPhoneError(null);
    setOtpError(null);
    setSignupOtpError(null);
    setSignupErrors({});
    setSignupOtpSent(false);
    setSignupOtp(['', '', '', '', '', '']);
    setIsOtpStep(false);
    setCanResend(false);
    setOtpTimer(30);
  };

  if (!isOpen) return null;

  const triggerSuccessConfetti = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#0E9F8E', '#F5A524', '#0B1F3A'],
      });
    } catch {
      // Confetti fallback
    }
  };

  // 1. Phone number validation
  const validatePhone = (num: string): boolean => {
    const cleaned = num.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setPhoneError('Enter a 10-digit mobile number');
      return false;
    }
    setPhoneError(null);
    return true;
  };

  // 2. Handle Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingOtp) return;

    if (!validatePhone(phoneNumber)) return;

    setIsSendingOtp(true);
    const result = await requestDriverOtp(phoneNumber);
    setIsSendingOtp(false);
    if (!result.success) {
      setOtpError(result.error || 'Unable to send a verification code. Please try again.');
      return;
    }
    setOtpError(null);
    setOtp(['', '', '', '', '', '']);
    setOtpTimer(30);
    setCanResend(false);
    setIsOtpStep(true);
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  // 3. Handle 6-Box OTP Change
  const handleOtpChange = (index: number, value: string) => {
    // Only accept numeric digit
    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setOtpError(null);

    // Auto-focus next box
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // 4. Handle Verify OTP
  const handleVerifyOtp = async () => {
    const fullCode = otp.join('');
    if (fullCode.length !== 6) {
      setOtpError('Enter the complete 6-digit verification code');
      return;
    }

    setIsSubmitting(true);
    const result = await verifyDriverOtp(phoneNumber, fullCode);
    if (!result.success) {
      setIsSubmitting(false);
      setOtpError(result.error || 'The verification code was rejected.');
      return;
    }
    const authenticated = await loginUser(phoneNumber);
    setIsSubmitting(false);
    if (!authenticated) {
      setOtpError('The verified session could not be confirmed. Please request a new code.');
      return;
    }
    triggerSuccessConfetti();
    setWelcomeUser(`+91 ${phoneNumber}`);
    setTimeout(() => {
      setWelcomeUser(null);
      setIsOtpStep(false);
      handleFinish();
    }, 1200);
  };

  // 5. Handle Sign Up
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: { [key: string]: string } = {};
    if (!fullName.trim()) {
      errors.name = 'Please enter your full name';
    }
    const cleanPhone = signupPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      errors.phone = 'Enter a 10-digit mobile number';
    }

    if (Object.keys(errors).length > 0) {
      setSignupErrors(errors);
      return;
    }

    setIsSubmitting(true);
    if (!signupOtpSent) {
      const result = await requestDriverOtp(cleanPhone);
      setIsSubmitting(false);
      if (!result.success) {
        setSignupOtpError(result.error || 'Unable to send a verification code.');
        return;
      }
      setSignupOtpSent(true);
      setSignupOtp(['', '', '', '', '', '']);
      setSignupOtpError(null);
      setOtpTimer(30);
      setCanResend(false);
      setTimeout(() => signupOtpRefs.current[0]?.focus(), 100);
      return;
    }

    const code = signupOtp.join('');
    if (code.length !== 6) {
      setIsSubmitting(false);
      setSignupOtpError('Enter the complete 6-digit verification code.');
      return;
    }

    const verified = await verifyDriverOtp(cleanPhone, code);
    if (!verified.success) {
      setIsSubmitting(false);
      setSignupOtpError(verified.error || 'The verification code was rejected.');
      return;
    }

    const newUserData: SignUpData = {
      name: fullName.trim(),
      phone: cleanPhone,
      email: signupEmail.trim() || `${cleanPhone}@visionpark.in`,
      plateNumber: vehiclePlate.trim().toUpperCase(),
      vehicleNickname: vehiclePlate.trim() ? 'Registered Vehicle' : 'My Vehicle',
      vehicleType: 'car',
      isEV: false,
      initialWalletBalance: 300,
      aadhaarNumber: undefined,
      isAadhaarVerified: false,
    };
    const createdUser = await signupUser(newUserData);
    setIsSubmitting(false);
    if (!createdUser) {
      setSignupOtpError('Phone verification could not be confirmed. Please request a new code.');
      return;
    }
    triggerSuccessConfetti();
    setWelcomeUser(createdUser.name);
    setTimeout(() => {
      setWelcomeUser(null);
      setSignupOtpSent(false);
      handleFinish();
    }, 1200);
  };

  const handleFinish = () => {
    if (onSuccess) onSuccess();
    else if (onClose) onClose();
  };

  const handleDemoGoogleLogin = (account: DemoGoogleAccount) => {
    loginDemoUser(account.name, account.email);
    setOauthProvider(null);
    handleFinish();
  };

  const handleResendOtp = async (forSignup = false) => {
    if (isSendingOtp) return;
    const phone = forSignup ? signupPhone : phoneNumber;
    setIsSendingOtp(true);
    const result = await requestDriverOtp(phone);
    setIsSendingOtp(false);
    if (!result.success) {
      if (forSignup) setSignupOtpError(result.error || 'Unable to resend verification code.');
      else setOtpError(result.error || 'Unable to resend verification code.');
      return;
    }
    if (forSignup) {
      setSignupOtp(['', '', '', '', '', '']);
      setSignupOtpError(null);
    } else {
      setOtp(['', '', '', '', '', '']);
      setOtpError(null);
    }
    setOtpTimer(30);
    setCanResend(false);
  };

  if (!isPage && !isOpen) return null;

  const formContent = (
    <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5 no-scrollbar pb-8">
      {/* 1. Logo mark (teal rounded square with parking icon) + VisionPark wordmark */}
      <div className="flex items-center gap-2.5 pt-1">
        <div className="w-9 h-9 rounded-[12px] bg-[#0E9F8E] text-white font-bold flex items-center justify-center text-base shadow-sm">
          P
        </div>
        <span className="text-[22px] font-medium tracking-tight text-[#0B1F3A] dark:text-[#F1F5F9]">
          VisionPark
        </span>
      </div>

            {/* Welcome banner if session confirmed */}
            {welcomeUser ? (
              <div className="py-8 text-center space-y-3 animate-fade-in">
                <div className="w-14 h-14 rounded-full bg-[#0E9F8E]/15 text-[#0E9F8E] dark:text-[#14B8A6] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-[20px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                  Welcome back!
                </h4>
                <p className="text-[14px] text-[#5B6B7C] dark:text-[#94A3B8]">
                  Signed in as {welcomeUser}
                </p>
              </div>
            ) : (
              <>
                {/* 2. Segmented control: "Sign in" | "Sign up" (switching tabs, not a separate page) */}
                <div className="grid grid-cols-2 p-1 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155]">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`min-h-[40px] py-2 text-[14px] font-medium rounded-[10px] transition-all ${
                      mode === 'signin'
                        ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm'
                        : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`min-h-[40px] py-2 text-[14px] font-medium rounded-[10px] transition-all ${
                      mode === 'signup'
                        ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm'
                        : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    Sign up
                  </button>
                </div>

                {/* 3. Heading "Welcome back" (sign in) or "Create your account" (sign up), with one line of subtext */}
                <div>
                  <h3 className="text-[22px] sm:text-[24px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] leading-tight">
                    {mode === 'signin'
                      ? isOtpStep
                        ? 'Verify your number'
                        : 'Welcome back'
                      : 'Create your account'}
                  </h3>
                  <p className="text-[14px] text-[#5B6B7C] dark:text-[#94A3B8] mt-1">
                    {mode === 'signin'
                      ? isOtpStep
                        ? `Enter the 6-digit code sent to +91 ${phoneNumber}`
                        : 'Sign in with your mobile number to reserve parking'
                      : 'Fast contactless parking entry and live slot tracking'}
                  </p>
                </div>

                {/* 4. SIGN IN VIEW */}
                {mode === 'signin' && (
                  !isOtpStep ? (
                    /* Step 1: Phone number with +91 prefix, then "Send OTP" button */
                    <form onSubmit={handleSendOtp} className="space-y-4">
                      <div>
                        <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1.5">
                          Phone number
                        </label>
                        <div
                          className={`flex items-center rounded-[12px] border bg-[#F5F8FA] dark:bg-[#0F172A] px-3.5 py-2.5 transition-colors ${
                            phoneError
                              ? 'border-[#E5484D] ring-1 ring-[#E5484D]'
                              : 'border-[#DDE5EC] dark:border-[#334155] focus-within:border-[#0E9F8E] focus-within:ring-1 focus-within:ring-[#0E9F8E]'
                          }`}
                        >
                          <span className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mr-2.5 border-r border-[#DDE5EC] dark:border-[#334155] pr-2.5">
                            +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={phoneNumber}
                            onChange={(e) => {
                              setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                              setPhoneError(null);
                            }}
                            placeholder="Enter 10-digit number"
                            className="w-full bg-transparent text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none"
                            required
                          />
                          <Phone className="w-4 h-4 text-[#5B6B7C] dark:text-[#94A3B8] ml-2" />
                        </div>
                        {phoneError && (
                          <p className="text-[12px] text-[#E5484D] mt-1.5">
                            {phoneError}
                          </p>
                        )}
                        {otpError && (
                          <p className="text-[12px] text-[#E5484D] mt-1.5">{otpError}</p>
                        )}
                      </div>

                      {/* Primary button: One primary button per screen */}
                      <button
                        type="submit"
                        disabled={isSendingOtp}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {isSendingOtp ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending OTP...</span>
                          </>
                        ) : (
                          <>
                            <span>Send OTP</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    /* Step 2: 6-box OTP input with auto-focus and 30 second resend timer */
                    <div className="space-y-4 animate-fade-in">
                      <div>
                        <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-2 text-center">
                          Verification code
                        </label>
                        <div className="flex justify-between gap-1.5 sm:gap-2">
                          {otp.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={(el) => { otpRefs.current[idx] = el; }}
                              type="tel"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => handleOtpChange(idx, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                              className="w-12 h-12 text-center text-[18px] font-medium rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#0E9F8E] focus:ring-1 focus:ring-[#0E9F8E]"
                            />
                          ))}
                        </div>
                        {otpError && (
                          <p className="text-[12px] text-[#E5484D] mt-2 text-center">
                            {otpError}
                          </p>
                        )}
                      </div>

                      {/* Resend Timer & Auto-read simulation */}
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[#5B6B7C] dark:text-[#94A3B8]">
                          {canResend ? (
                            <button
                              type="button"
                              onClick={() => handleResendOtp()}
                              disabled={isSendingOtp}
                              className="text-[#0E9F8E] dark:text-[#14B8A6] font-medium hover:underline"
                            >
                              Resend OTP
                            </button>
                          ) : (
                            `Resend OTP in ${otpTimer}s`
                          )}
                        </span>

                      </div>

                      {/* Single Primary Button */}
                      <button
                        type="button"
                        onClick={() => handleVerifyOtp()}
                        disabled={isSubmitting}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <span>Verify & Sign in</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsOtpStep(false)}
                        className="w-full text-center text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]"
                      >
                        ← Change mobile number
                      </button>
                    </div>
                  )
                )}

                {/* 5. SIGN UP VIEW */}
                {mode === 'signup' && (
                  <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                        Full name
                      </label>
                      <div
                        className={`flex items-center rounded-[12px] border bg-[#F5F8FA] dark:bg-[#0F172A] px-3.5 py-2.5 ${
                          signupErrors.name
                            ? 'border-[#E5484D]'
                            : 'border-[#DDE5EC] dark:border-[#334155] focus-within:border-[#0E9F8E]'
                        }`}
                      >
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setSignupErrors((prev) => ({ ...prev, name: '' }));
                          }}
                          placeholder="e.g. Ramesh Gowda"
                          className="w-full bg-transparent text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none"
                          required
                        />
                        <User className="w-4 h-4 text-[#5B6B7C] dark:text-[#94A3B8] ml-2" />
                      </div>
                      {signupErrors.name && (
                        <p className="text-[12px] text-[#E5484D] mt-1">{signupErrors.name}</p>
                      )}
                    </div>

                    {/* Phone Number with +91 Prefix */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                        Phone number
                      </label>
                      <div
                        className={`flex items-center rounded-[12px] border bg-[#F5F8FA] dark:bg-[#0F172A] px-3.5 py-2.5 ${
                          signupErrors.phone
                            ? 'border-[#E5484D]'
                            : 'border-[#DDE5EC] dark:border-[#334155] focus-within:border-[#0E9F8E]'
                        }`}
                      >
                        <span className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mr-2.5 border-r border-[#DDE5EC] dark:border-[#334155] pr-2.5">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={signupPhone}
                          onChange={(e) => {
                            setSignupPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                            setSignupErrors((prev) => ({ ...prev, phone: '' }));
                            setSignupOtpSent(false);
                            setSignupOtp(['', '', '', '', '', '']);
                            setSignupOtpError(null);
                          }}
                          placeholder="10-digit mobile number"
                          className="w-full bg-transparent text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none"
                          required
                        />
                        <Phone className="w-4 h-4 text-[#5B6B7C] dark:text-[#94A3B8] ml-2" />
                      </div>
                      {signupErrors.phone && (
                        <p className="text-[12px] text-[#E5484D] mt-1">{signupErrors.phone}</p>
                      )}
                      {signupOtpError && !signupOtpSent && (
                        <p className="text-[12px] text-[#E5484D] mt-1">{signupOtpError}</p>
                      )}
                    </div>

                    {signupOtpSent && (
                      <div className="space-y-2">
                        <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] text-center">
                          Verify your phone number
                        </label>
                        <div className="flex justify-between gap-1.5 sm:gap-2">
                          {signupOtp.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={(element) => { signupOtpRefs.current[idx] = element; }}
                              type="tel"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => {
                                const nextDigit = e.target.value.replace(/\D/g, '').slice(-1);
                                setSignupOtp((previous) => {
                                  const updated = [...previous];
                                  updated[idx] = nextDigit;
                                  return updated;
                                });
                                setSignupOtpError(null);
                                if (nextDigit && idx < 5) signupOtpRefs.current[idx + 1]?.focus();
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Backspace' && !signupOtp[idx] && idx > 0) {
                                  signupOtpRefs.current[idx - 1]?.focus();
                                }
                              }}
                              className="w-10 h-11 sm:w-12 sm:h-12 text-center text-[18px] font-medium rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#0E9F8E] focus:ring-1 focus:ring-[#0E9F8E]"
                              aria-label={`Verification digit ${idx + 1}`}
                            />
                          ))}
                        </div>
                        {signupOtpError && (
                          <p className="text-[12px] text-[#E5484D] text-center">{signupOtpError}</p>
                        )}
                        <div className="text-center text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                          {canResend ? (
                            <button
                              type="button"
                              onClick={() => handleResendOtp(true)}
                              disabled={isSendingOtp}
                              className="text-[#0E9F8E] dark:text-[#14B8A6] font-medium hover:underline"
                            >
                              {isSendingOtp ? 'Sending code...' : 'Resend verification code'}
                            </button>
                          ) : (
                            `Resend code in ${otpTimer}s`
                          )}
                        </div>
                      </div>
                    )}

                    {/* Email (Optional) */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                        Email <span className="text-[#5B6B7C] dark:text-[#94A3B8] font-normal">(optional)</span>
                      </label>
                      <div className="flex items-center rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] px-3.5 py-2.5 focus-within:border-[#0E9F8E]">
                        <input
                          type="email"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="name@domain.com"
                          className="w-full bg-transparent text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none"
                        />
                        <Mail className="w-4 h-4 text-[#5B6B7C] dark:text-[#94A3B8] ml-2" />
                      </div>
                    </div>

                    {/* Vehicle Number (Optional, can be added later) */}
                    <div>
                      <label className="block text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                        Vehicle number <span className="text-[#5B6B7C] dark:text-[#94A3B8] font-normal">(optional, can be added later)</span>
                      </label>
                      <div className="flex items-center rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] px-3.5 py-2.5 focus-within:border-[#0E9F8E]">
                        <input
                          type="text"
                          value={vehiclePlate}
                          onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                          placeholder="e.g. KA 19 AB 2024"
                          className="w-full bg-transparent text-[14px] font-mono text-[#0B1F3A] dark:text-[#F1F5F9] uppercase focus:outline-none"
                        />
                        <Car className="w-4 h-4 text-[#5B6B7C] dark:text-[#94A3B8] ml-2" />
                      </div>
                    </div>

                    {/* Single Primary Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{signupOtpSent ? 'Verifying phone...' : 'Sending verification code...'}</span>
                        </>
                      ) : (
                        <>
                          <span>{signupOtpSent ? 'Verify & create account' : 'Verify phone & continue'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {/* Terms and Privacy links in small text at bottom of sign up form */}
                    <p className="text-[12px] text-center text-[#5B6B7C] dark:text-[#94A3B8] pt-1 leading-relaxed">
                      By registering, you agree to VisionPark{' '}
                      <span className="text-[#0E9F8E] dark:text-[#14B8A6] underline cursor-pointer">
                        Terms of Service
                      </span>{' '}
                      and{' '}
                      <span className="text-[#0E9F8E] dark:text-[#14B8A6] underline cursor-pointer">
                        Privacy Policy
                      </span>.
                    </p>
                  </form>
                )}

                {/* 6. Divider "or", then an outlined "Continue with Google" button */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-[#DDE5EC] dark:bg-[#334155]" />
                    <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">or</span>
                    <div className="flex-1 h-px bg-[#DDE5EC] dark:bg-[#334155]" />
                  </div>

                  <button
                    type="button"
                    onClick={() => setOauthProvider('google')}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E] transition-colors flex items-center justify-center gap-2.5 shadow-sm"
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
                </div>

                {/* 8. Footer line: "New here? Create account" or "Already have an account? Sign in" */}
                <div className="text-center text-[14px] text-[#5B6B7C] dark:text-[#94A3B8] pt-2">
                  {mode === 'signin' ? (
                    <p>
                      New here?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="text-[#0E9F8E] dark:text-[#14B8A6] font-medium hover:underline"
                      >
                        Create account
                      </button>
                    </p>
                  ) : (
                    <p>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="text-[#0E9F8E] dark:text-[#14B8A6] font-medium hover:underline"
                      >
                        Sign in
                      </button>
                    </p>
                  )}
                </div>

              </>
            )}
          </div>
  );

  if (isPage) {
    return (
      <div className="relative w-full h-full min-h-full bg-white dark:bg-[#1E293B] flex flex-col text-[#0B1F3A] dark:text-[#F1F5F9] overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#DDE5EC] dark:border-[#334155] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md">
          {onBackToPortal ? (
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#0E9F8E]" />
              <span>Back to Portal</span>
            </button>
          ) : (
            <div />
          )}
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] border border-[#0E9F8E]/20">
            User App
          </span>
        </div>

        {formContent}

        <OAuthProviderModal
          provider={oauthProvider}
          isOpen={Boolean(oauthProvider)}
          onClose={() => setOauthProvider(null)}
          onSelectDemoAccount={handleDemoGoogleLogin}
        />
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
        <div className="relative w-full max-w-[420px] bg-white dark:bg-[#1E293B] rounded-[16px] shadow-sm border border-[#DDE5EC] dark:border-[#334155] overflow-hidden my-auto max-h-[94vh] flex flex-col text-[#0B1F3A] dark:text-[#F1F5F9]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#F5F8FA] dark:bg-[#0F172A] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          {formContent}
        </div>
      </div>

      <OAuthProviderModal
        provider={oauthProvider}
        isOpen={Boolean(oauthProvider)}
        onClose={() => setOauthProvider(null)}
        onSelectDemoAccount={handleDemoGoogleLogin}
      />
    </>
  );
};
