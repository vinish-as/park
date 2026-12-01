import React, { useState } from 'react';
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, ShieldCheck, CreditCard, Sparkles, CheckCircle2 } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';

export const WalletView: React.FC = () => {
  const { user, topUpWallet, bookings } = useParking();
  const [topUpAmount, setTopUpAmount] = useState<number>(500);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleTopUp = (amount: number) => {
    topUpWallet(amount);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 2500);
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in font-sans">
      {/* Wallet Balance Card */}
      <div className="p-5 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#0E9F8E]/10 dark:bg-[#14B8A6]/20 text-[#0E9F8E] dark:text-[#14B8A6] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] block">Available balance</span>
              <div className="text-[28px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] leading-none mt-0.5">
                ₹{user.walletBalance.toLocaleString()}
              </div>
            </div>
          </div>

          <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]">
            Active
          </span>
        </div>

        {/* Quick Top-up Selector */}
        <div className="pt-3 border-t border-[#DDE5EC] dark:border-[#334155] space-y-3">
          <span className="text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8] block">
            Add money to wallet
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[200, 500, 1000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setTopUpAmount(amt)}
                className={`min-h-[44px] py-2 rounded-[12px] border text-[14px] font-medium transition-colors ${
                  topUpAmount === amt
                    ? 'border-[#0E9F8E] dark:border-[#14B8A6] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]'
                    : 'border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E]'
                }`}
              >
                +₹{amt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleTopUp(topUpAmount)}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] text-white text-[14px] font-medium shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Top up ₹{topUpAmount}</span>
          </button>
        </div>
      </div>

      {showSuccessToast && (
        <div className="p-3.5 rounded-[12px] bg-[#0E9F8E]/10 border border-[#0E9F8E]/30 text-[#0E9F8E] dark:text-[#14B8A6] text-[13px] flex items-center gap-2 animate-fade-in font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Wallet topped up successfully with ₹{topUpAmount}!</span>
        </div>
      )}

      {/* Auto FastPass Card */}
      <div className="p-4 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
              Contactless ANPR Auto-Debit
            </h4>
            <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
              Automatic barrier lift at gate exits
            </p>
          </div>
        </div>
        <span className="text-[12px] font-medium text-[#0E9F8E] dark:text-[#14B8A6]">
          Enabled
        </span>
      </div>

      {/* Recent Wallet Transactions */}
      <div className="p-4 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
            Recent Transactions
          </h4>
          <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
            {bookings.length} passes
          </span>
        </div>

        <div className="space-y-2">
          {bookings.slice(0, 4).map((b) => (
            <div
              key={b.id}
              className="p-3 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#E5484D]/10 text-[#E5484D] flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate">
                    {b.locationName}
                  </p>
                  <p className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] font-mono">
                    Slot {b.slotNumber} · {new Date(b.startTime).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[13px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] block">
                  -₹{b.totalAmount}
                </span>
                <span className="text-[11px] text-[#0E9F8E] dark:text-[#14B8A6] uppercase font-medium">
                  Settled
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

