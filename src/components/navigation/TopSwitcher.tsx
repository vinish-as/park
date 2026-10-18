import React from 'react';
import { Smartphone, LayoutDashboard, Camera, Palette, Monitor, RefreshCw, Radio, Sparkles, ShieldCheck, Lock, BellRing } from 'lucide-react';
import { LanguageSelector } from '../common/LanguageSelector';
import { useParking } from '../../context/ParkingContext';

export type AppViewMode = 'driver' | 'admin' | 'simulator' | 'sms_alerts' | 'design_system';

interface TopSwitcherProps {
  currentMode: AppViewMode;
  onSelectMode: (mode: AppViewMode) => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  onResetData: () => void;
  onOpenDataManager?: () => void;
}

export const TopSwitcher: React.FC<TopSwitcherProps> = ({
  currentMode,
  onSelectMode,
  isPhoneFrame,
  onTogglePhoneFrame,
  onResetData,
  onOpenDataManager,
}) => {
  const { currentAdmin, isAdminAuthenticated, adminUsers } = useParking();
  const pendingCount = adminUsers.filter((a) => a.status === 'pending').length;
  return (
    <header className="sticky top-0 z-50 px-3 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto rounded-2xl bg-[#0B132B]/85 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_20px_rgba(0,229,255,0.08)] px-3.5 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Campus Node */}
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5FF] via-[#1D4E8F] to-[#0B132B] p-[1px] shadow-sm flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-[#070D18] flex items-center justify-center font-display font-black text-sm text-[#00E5FF]">
                VP
              </div>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#00F59B] border-2 border-[#070D18] animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
                VisionPark
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30">
                  v2.5
                </span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#00F59B]/15 text-[#00F59B] border border-[#00F59B]/30">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                SIT MANGALURU LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Srinivas Institute of Technology · Intelligent ANPR & IoT Matrix
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs - Driver App & Admin Controls */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070D18]/90 border border-white/10 shadow-inner">
          <button
            onClick={() => onSelectMode('driver')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              currentMode === 'driver'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-[1.02]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Driver App</span>
          </button>

          {/* Admin Login / Admin Hub */}
          <button
            onClick={() => onSelectMode('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 relative ${
              currentMode === 'admin'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-[1.02]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {isAdminAuthenticated ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F59B]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>{isAdminAuthenticated ? 'Admin Hub' : 'Admin Login'}</span>
            {pendingCount > 0 && !isAdminAuthenticated && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>

          {/* Admin-Exclusive Control Tabs (Unlocked only after Admin Login) */}
          {isAdminAuthenticated && (
            <>
              <button
                onClick={() => onSelectMode('simulator')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  currentMode === 'simulator'
                    ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Camera className="w-3.5 h-3.5 text-[#00F59B]" />
                <span>AI CCTV HUD</span>
              </button>

              <button
                onClick={() => onSelectMode('sms_alerts')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  currentMode === 'sms_alerts'
                    ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <BellRing className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Twilio SMS Alerts</span>
              </button>

              <button
                onClick={() => onSelectMode('design_system')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  currentMode === 'design_system'
                    ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_15px_rgba(0,229,255,0.4)] scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Palette className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span className="hidden sm:inline">Design System</span>
              </button>
            </>
          )}
        </div>

        {/* Quick Tools: Language Switcher, Frame Toggle & Pilot Reset */}
        <div className="flex items-center gap-2">
          {/* 1-Click Kannada / Language Switcher */}
          <LanguageSelector compact={false} showName={true} align="right" />

          {currentMode === 'driver' && (
            <button
              onClick={onTogglePhoneFrame}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isPhoneFrame
                  ? 'bg-[#00E5FF]/15 border-[#00E5FF]/40 text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.2)]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title="Toggle iPhone Frame / Full Screen view"
            >
              {isPhoneFrame ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
              <span>{isPhoneFrame ? 'Phone Frame' : 'Full Screen'}</span>
            </button>
          )}

          <button
            onClick={() => {
              if (confirm('Reset demo state to Srinivas Institute of Technology pilot defaults?')) {
                onResetData();
              }
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-[#00E5FF] border border-white/10 hover:border-[#00E5FF]/40 transition-all text-xs flex items-center gap-1"
            title="Reset Mock Data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline text-[11px]">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};
