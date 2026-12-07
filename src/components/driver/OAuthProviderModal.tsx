import React from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

export interface DemoGoogleAccount {
  name: string;
  email: string;
}

const DEMO_GOOGLE_ACCOUNTS: DemoGoogleAccount[] = [
  { name: 'Alex Morgan', email: 'alex.morgan@gmail.com' },
  { name: 'Sam Taylor', email: 'sam.taylor@gmail.com' },
  { name: 'Jordan Lee', email: 'jordan.lee@gmail.com' },
];

interface OAuthProviderModalProps {
  provider: 'google' | 'microsoft' | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectDemoAccount: (account: DemoGoogleAccount) => void;
}

export const OAuthProviderModal: React.FC<OAuthProviderModalProps> = ({
  provider,
  isOpen,
  onClose,
  onSelectDemoAccount,
}) => {
  if (!isOpen || !provider) return null;

  const providerName = provider === 'google' ? 'Google' : 'Microsoft';

  if (provider === 'google') {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
        <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl dark:border-slate-700 dark:bg-[#111A2E] dark:text-white">
          <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
            <div>
              <h4 className="text-sm font-bold">Choose an account</h4>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Continue to VisionPark.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10"
              aria-label="Close"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1 p-3">
            {DEMO_GOOGLE_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => onSelectDemoAccount(account)}
                className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4285F4] text-sm font-semibold text-white">
                  {account.name.split(' ').map((part) => part[0]).join('')}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{account.name}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    {account.email}
                  </span>
                </span>
              </button>
            ))}
          </div>

        </div>
      </div>
    );
  }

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
