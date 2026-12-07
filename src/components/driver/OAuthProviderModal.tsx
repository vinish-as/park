import React from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

interface OAuthProviderModalProps {
  provider: 'google' | 'microsoft' | null;
  isOpen: boolean;
  onClose: () => void;
}

export const OAuthProviderModal: React.FC<OAuthProviderModalProps> = ({
  provider,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !provider) return null;

  const providerName = provider === 'google' ? 'Google' : 'Microsoft';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-sm bg-white dark:bg-[#111A2E] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden my-auto text-slate-800 dark:text-white">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm">Sign in with {providerName}</h4>
            <p className="text-[11px] text-slate-400">Provider authentication is unavailable</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-xs"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 text-center">
          <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold">This sign-in method is not configured.</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Use phone verification to securely access your account.
          </p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-[#0A101C] border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3 text-slate-400" />
          <span>No simulated account selection or authentication is performed.</span>
        </div>
      </div>
    </div>
  );
};
