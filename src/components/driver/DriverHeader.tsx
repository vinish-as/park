import React, { useState } from 'react';
import { Shield, Wallet, Moon, Sun, Globe, Bell, Car, User, LogIn, QrCode, ShieldCheck, Sparkles, Camera } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { CameraLiveModal } from '../common/CameraLiveModal';
import { getLocalizedUserName, getLocalizedLocationName } from '../../utils/translations';

interface DriverHeaderProps {
  onOpenWallet: () => void;
  onOpenVehicles: () => void;
  onOpenAuth: () => void;
  onOpenQRScanner?: () => void;
}

export const DriverHeader: React.FC<DriverHeaderProps> = ({
  onOpenWallet,
  onOpenVehicles,
  onOpenAuth,
  onOpenQRScanner,
}) => {
  const { user, isAuthenticated, selectedVehicle, activeBooking, language, setLanguage, toggleDarkMode, t, cameraState } = useParking();
  const [showCameraModal, setShowCameraModal] = React.useState(false);

  const localizedUserName = getLocalizedUserName(user.name, language);
  const localizedLocation = getLocalizedLocationName('Srinivas Institute of Technology', language);

  return (
    <header className="sticky top-0 z-30 bg-[#0C1527] text-white px-3 sm:px-4 py-2.5 border-b border-white/10 shadow-lg">
      <div className="flex items-center justify-between">
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00E5FF] to-[#0088FF] text-black font-extrabold flex items-center justify-center text-sm shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            VP
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white">
                {t.appName}
              </span>
              <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
                SIT Hub
              </span>
            </div>
            <p className="text-[10px] text-cyan-400 font-medium line-clamp-1">
              {localizedLocation}
            </p>
          </div>
        </div>

        {/* Right Action Chips */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Python Camera AI Live Stream Status Badge */}
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-all shadow-sm ${
              cameraState.connected
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
            }`}
            title={`Live Python Camera: ${cameraState.connected ? 'Connected' : 'Offline'} (${cameraState.url})`}
          >
            <Camera className="w-3.5 h-3.5 animate-pulse text-[#00E5FF]" />
            <span className="hidden sm:inline">Camera AI</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cameraState.connected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'
              }`}
            />
          </button>

          {/* Quick QR Code Scanner Button */}
          {onOpenQRScanner && (
            <button
              type="button"
              onClick={onOpenQRScanner}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-[#00E5FF] border border-cyan-500/40 text-xs font-bold transition-all shadow-sm"
              title="Scan & Verify QR Pass"
            >
              <QrCode className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span className="hidden sm:inline">Scan QR</span>
            </button>
          )}

          {/* Active Booking Live Indicator */}
          {activeBooking && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono font-bold animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>{activeBooking.slotNumber}</span>
            </div>
          )}

          {/* Quick Vehicle Selector Pill */}
          {selectedVehicle && (
            <button
              onClick={onOpenVehicles}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white transition-colors"
              title="Change active vehicle"
            >
              <Car className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono text-[11px] font-semibold">{selectedVehicle.plateNumber}</span>
            </button>
          )}

          {/* Wallet Balance Chip */}
          <button
            onClick={onOpenWallet}
            className="flex items-center gap-1 px-2 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs text-white transition-colors"
            title="Wallet Balance"
          >
            <Wallet className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span className="font-bold text-[11px]">₹{user.walletBalance}</span>
          </button>

          {/* User Account / Sign In Pill */}
          {isAuthenticated ? (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white transition-colors"
              title={`Logged in as ${localizedUserName} (Click to switch account)`}
            >
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-black flex items-center justify-center text-[10px] font-black">
                {localizedUserName[0] || user.name[0]}
              </div>
              <span className="hidden sm:inline font-semibold text-[11px] max-w-[75px] truncate">
                {localizedUserName.split(' ')[0]}
              </span>
              {user.isAadhaarVerified && (
                <ShieldCheck className="w-3 h-3 text-emerald-400 hidden sm:inline" />
              )}
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md transition-all"
              title="Sign In or Register"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.signIn}</span>
            </button>
          )}

          {/* 4 Language Option Buttons: Kannada, English, Tamil, Hindi */}
          <div className="hidden sm:inline-flex items-center p-0.5 rounded-xl bg-black/40 border border-white/10 gap-0.5">
            {/* Kannada Option */}
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                language === 'kn'
                  ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-md ring-1 ring-amber-300 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
              title="ಕನ್ನಡ (Kannada)"
            >
              <span>🇮🇳</span>
              <span>ಕನ್ನಡ</span>
              {language === 'kn' && <span className="text-[9px]">✓</span>}
            </button>

            {/* English Option */}
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                language === 'en'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md ring-1 ring-cyan-300 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
              title="English"
            >
              <span>🇬🇧</span>
              <span>EN</span>
              {language === 'en' && <span className="text-[9px]">✓</span>}
            </button>

            {/* Tamil Option */}
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                language === 'ta'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md ring-1 ring-emerald-300 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
              title="தமிழ் (Tamil)"
            >
              <span>🇮🇳</span>
              <span>தமிழ்</span>
              {language === 'ta' && <span className="text-[9px]">✓</span>}
            </button>

            {/* Hindi Option */}
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                language === 'hi'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md ring-1 ring-orange-300 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
              title="हिंदी (Hindi)"
            >
              <span>🇮🇳</span>
              <span>हिंदी</span>
              {language === 'hi' && <span className="text-[9px]">✓</span>}
            </button>
          </div>

          {/* Mobile Fast Kannada / English Toggle */}
          <button
            type="button"
            onClick={() => setLanguage(language === 'kn' ? 'en' : 'kn')}
            className={`sm:hidden px-2 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all ${
              language === 'kn'
                ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-md border border-amber-300'
                : 'bg-white/10 text-slate-200 border border-white/15'
            }`}
            title="Toggle Kannada / English"
          >
            <span>{language === 'kn' ? 'ಕನ್ನಡ ✓' : 'KN'}</span>
          </button>

          {/* Multilingual Selector with All 12 Languages */}
          <LanguageSelector compact={true} align="right" />

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors"
            title="Toggle Theme"
          >
            {user.darkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Python Camera Live Telemetry & Connection Modal */}
      <CameraLiveModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
      />
    </header>
  );
};
