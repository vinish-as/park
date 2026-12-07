import React from 'react';
import { LogIn, X } from 'lucide-react';

interface GuestAccessModalProps {
  isOpen: boolean;
  onSignIn: () => void;
  onContinue: () => void;
}

export const GuestAccessModal: React.FC<GuestAccessModalProps> = ({
  isOpen,
  onSignIn,
  onContinue,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-access-title"
        className="relative w-full max-w-sm rounded-[20px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] p-5 shadow-xl"
      >
        <button
          type="button"
          onClick={onContinue}
          aria-label="Continue browsing"
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-[#5B6B7C] dark:text-[#94A3B8] hover:bg-[#F5F8FA] dark:hover:bg-[#0F172A]"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="w-11 h-11 rounded-[14px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] flex items-center justify-center mb-3">
          <LogIn className="w-5 h-5" />
        </div>
        <h2
          id="guest-access-title"
          className="text-[18px] font-semibold text-[#0B1F3A] dark:text-[#F1F5F9]"
        >
          Sign in to continue
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5B6B7C] dark:text-[#94A3B8]">
          Please sign in or create an account to access this feature.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[44px] rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[13px] font-semibold transition-colors"
          >
            Sign In / Sign Up
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[44px] rounded-[12px] border border-[#DDE5EC] dark:border-[#475569] bg-white dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] text-[13px] font-semibold transition-colors hover:border-[#0E9F8E]"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
};
