import React, { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, ArrowRight, UserCheck, Lock } from 'lucide-react';
import { UserProfile } from '../../types';

interface OAuthProviderModalProps {
  provider: 'google' | 'microsoft' | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (user: Partial<UserProfile>) => void;
}

export const OAuthProviderModal: React.FC<OAuthProviderModalProps> = ({
  provider,
  isOpen,
  onClose,
  onSelectAccount,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen || !provider) return null;

  const googleAccounts = [
    {
      name: 'Vikram Malhotra',
      email: 'vikram.m@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      aadhaarNumber: '7841 9023 4410',
      aadhaarVerifiedName: 'Vikram Ravindra Malhotra',
    },
    {
      name: 'Dr. Priya Sharma',
      email: 'priya.sharma@healthhub.org',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
      aadhaarNumber: '9912 3456 7890',
      aadhaarVerifiedName: 'Dr. Priya Anand Sharma',
    },
    {
      name: 'Ramesh Basavaraj Gowda',
      email: 'ramesh.gowda@mangaluru.in',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      aadhaarNumber: '5521 8840 1920',
      aadhaarVerifiedName: 'Ramesh Basavaraj Gowda',
    },
  ];

  const microsoftAccounts = [
    {
      name: 'Rahul Suresh Verma',
      email: 'rahul.verma@outlook.com',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      aadhaarNumber: '3340 7712 9054',
      aadhaarVerifiedName: 'Rahul Suresh Verma',
    },
    {
      name: 'Arjun Venkatesh Rao',
      email: 'arjun.rao@live.in',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80',
      aadhaarNumber: '1234 5678 9012',
      aadhaarVerifiedName: 'Arjun Venkatesh Rao',
    },
  ];

  const accounts = provider === 'google' ? googleAccounts : microsoftAccounts;

  const handlePick = (acc: typeof accounts[0], idx: number) => {
    setSelectedIdx(idx);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onSelectAccount({
        name: acc.name,
        email: acc.email,
        aadhaarNumber: acc.aadhaarNumber,
        isAadhaarVerified: true,
        aadhaarVerifiedName: acc.aadhaarVerifiedName,
        authProvider: provider,
        avatarUrl: acc.avatar,
      });
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-sm bg-white dark:bg-[#111A2E] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden my-auto text-slate-800 dark:text-white">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {provider === 'google' ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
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
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 21 21">
                <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
              </svg>
            )}
            <div>
              <h4 className="font-bold text-xs">
                Sign in with {provider === 'google' ? 'Google' : 'Microsoft'}
              </h4>
              <p className="text-[10px] text-slate-400">Choose an account for VisionPark</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-xs"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Account List */}
        <div className="p-3 space-y-1.5">
          {accounts.map((acc, idx) => (
            <button
              key={acc.email}
              type="button"
              disabled={isLoading}
              onClick={() => handlePick(acc, idx)}
              className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                selectedIdx === idx
                  ? 'border-[#00E5FF] bg-cyan-500/10 ring-1 ring-cyan-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={acc.avatar}
                  alt={acc.name}
                  className="w-9 h-9 rounded-full object-cover border border-white/20"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                    {acc.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                    {acc.email}
                  </div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-2.5 h-2.5" />
                    <span>Aadhaar e-KYC Linked</span>
                  </div>
                </div>
              </div>

              {selectedIdx === idx && isLoading ? (
                <div className="w-4 h-4 border-2 border-[#00E5FF] border-t-transparent rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4 text-slate-400" />
              )}
            </button>
          ))}

          {/* Add Another Account Row */}
          <button
            type="button"
            onClick={() => {
              handlePick(
                {
                  name: 'New Authorized User',
                  email: provider === 'google' ? 'new.user@gmail.com' : 'new.user@live.com',
                  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
                  aadhaarNumber: '4481 2025 6677',
                  aadhaarVerifiedName: 'Ananya S. Hegde',
                },
                99
              );
            }}
            className="w-full p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-center gap-2 transition-colors"
          >
            <span>+ Use another {provider === 'google' ? 'Google' : 'Microsoft'} account</span>
          </button>
        </div>

        {/* Security Footer */}
        <div className="p-3 bg-slate-50 dark:bg-[#0A101C] border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3 text-slate-400" />
          <span>OAuth 2.0 PKCE 256-bit Encrypted Token Exchange</span>
        </div>
      </div>
    </div>
  );
};
