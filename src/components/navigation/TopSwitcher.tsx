import React from 'react';
import { Smartphone, LayoutDashboard, Camera, Palette, Monitor, RefreshCw, ShieldCheck, Lock, BellRing } from 'lucide-react';
import { LanguageSelector } from '../common/LanguageSelector';
import { useParking } from '../../context/ParkingContext';

export type AppViewMode = 'driver' | 'admin' | 'simulator' | 'sms_alerts' | 'design_system';

interface TopSwitcherProps {
  currentMode: AppViewMode;
  onSelectMode: (mode: AppViewMode) => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  onResetData: () => void;
}

export const TopSwitcher: React.FC<TopSwitcherProps> = ({
  currentMode,
  onSelectMode,
  isPhoneFrame,
  onTogglePhoneFrame,
  onResetData,
}) => {
  const { isAdminAuthenticated, adminUsers } = useParking();
  const pendingCount = adminUsers.filter((a) => a.status === 'pending').length;

  return (
    <header className="sticky top-0 z-50 px-3 py-2 select-none">
      <div className="max-w-7xl mx-auto rounded-[16px] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md border border-[#DDE5EC] dark:border-[#334155] shadow-sm px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 text-[#0B1F3A] dark:text-[#F1F5F9]">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#0E9F8E] dark:bg-[#14B8A6] text-white font-bold flex items-center justify-center text-sm shadow-sm">
            P
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-medium tracking-tight text-[#0B1F3A] dark:text-[#F1F5F9]">
                VisionPark
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]">
                v2.5
              </span>
            </div>
            <p className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] hidden sm:block">
              Srinivas Institute of Technology
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs: User App vs Admin Console */}
        <div className="flex items-center gap-1 p-1 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155]">
          {/* User / Driver App Button (Teal when active) */}
          <button
            type="button"
            onClick={() => onSelectMode('driver')}
            className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors ${
              currentMode === 'driver'
                ? 'bg-[#0E9F8E] dark:bg-[#14B8A6] text-white shadow-sm'
                : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>User App</span>
          </button>

          {/* Admin Hub Button (Amber when active) */}
          <button
            type="button"
            onClick={() => onSelectMode('admin')}
            className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors relative ${
              currentMode === 'admin'
                ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            {isAdminAuthenticated ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>{isAdminAuthenticated ? 'Admin Console' : 'Admin Login'}</span>
            {pendingCount > 0 && !isAdminAuthenticated && (
              <span className="w-2 h-2 rounded-full bg-[#F5A524] animate-pulse" />
            )}
          </button>

          {/* Admin-Exclusive Control Tabs (Unlocked only after Admin Login) */}
          {isAdminAuthenticated && (
            <>
              <button
                type="button"
                onClick={() => onSelectMode('simulator')}
                className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors ${
                  currentMode === 'simulator'
                    ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>AI CCTV</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('sms_alerts')}
                className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors ${
                  currentMode === 'sms_alerts'
                    ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <BellRing className="w-4 h-4" />
                <span className="hidden sm:inline">Twilio SMS</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('design_system')}
                className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors ${
                  currentMode === 'design_system'
                    ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">Design Tokens</span>
              </button>
            </>
          )}
        </div>

        {/* Quick Tools */}
        <div className="flex items-center gap-2">
          <LanguageSelector compact={false} showName={true} align="right" />

          {currentMode === 'driver' && (
            <button
              type="button"
              onClick={onTogglePhoneFrame}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-[10px] text-[12px] font-medium border transition-colors ${
                isPhoneFrame
                  ? 'bg-[#0E9F8E]/10 border-[#0E9F8E]/30 text-[#0E9F8E] dark:text-[#14B8A6]'
                  : 'bg-white dark:bg-[#0F172A] border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8]'
              }`}
              title="Toggle Phone Frame / Full Screen"
            >
              {isPhoneFrame ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
              <span>{isPhoneFrame ? 'Phone Frame' : 'Full Screen'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (confirm('Reset demo state to clean pilot defaults?')) {
                onResetData();
              }
            }}
            className="p-2 min-h-[38px] rounded-[10px] bg-white dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0E9F8E] transition-colors text-[12px] flex items-center gap-1"
            title="Reset Mock Data"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden lg:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
