import React from 'react';
import { Search, Clock, History, User, Wallet, Sparkles } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';

export type DriverTab = 'explore' | 'active' | 'history' | 'profile';

interface BottomNavProps {
  activeTab: DriverTab;
  onSelectTab: (tab: DriverTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { activeBooking, t } = useParking();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#142036]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-2 px-3 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* Tab 1: Explore Map */}
        <button
          onClick={() => onSelectTab('explore')}
          className={`flex flex-col items-center gap-1 transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'explore'
              ? 'text-[#1D4E8F] dark:text-[#2E9CCA] font-bold'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
          }`}
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px]">{t.explore}</span>
          {activeTab === 'explore' && (
            <span className="absolute -bottom-1 w-5 h-1 rounded-full bg-[#2E9CCA]" />
          )}
        </button>

        {/* Tab 2: Active Parking (Pulsing badge if active) */}
        <button
          onClick={() => onSelectTab('active')}
          className={`flex flex-col items-center gap-1 transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'active'
              ? 'text-[#1D4E8F] dark:text-[#2E9CCA] font-bold'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
          }`}
        >
          <div className="relative">
            <Clock className="w-5 h-5" />
            {activeBooking && (
              <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#2FAE7B] border-2 border-white dark:border-[#142036] animate-ping" />
            )}
            {activeBooking && (
              <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#2FAE7B] border-2 border-white dark:border-[#142036]" />
            )}
          </div>
          <span className="text-[10px]">{t.activeSession}</span>
          {activeTab === 'active' && (
            <span className="absolute -bottom-1 w-5 h-1 rounded-full bg-[#2E9CCA]" />
          )}
        </button>

        {/* Tab 3: History & Receipts */}
        <button
          onClick={() => onSelectTab('history')}
          className={`flex flex-col items-center gap-1 transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'history'
              ? 'text-[#1D4E8F] dark:text-[#2E9CCA] font-bold'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
          }`}
        >
          <History className="w-5 h-5" />
          <span className="text-[10px]">History</span>
          {activeTab === 'history' && (
            <span className="absolute -bottom-1 w-5 h-1 rounded-full bg-[#2E9CCA]" />
          )}
        </button>

        {/* Tab 4: Profile & Garage */}
        <button
          onClick={() => onSelectTab('profile')}
          className={`flex flex-col items-center gap-1 transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'profile'
              ? 'text-[#1D4E8F] dark:text-[#2E9CCA] font-bold'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">Profile</span>
          {activeTab === 'profile' && (
            <span className="absolute -bottom-1 w-5 h-1 rounded-full bg-[#2E9CCA]" />
          )}
        </button>
      </div>
    </nav>
  );
};
