import React, { useState } from 'react';
import {
  Car,
  Bike,
  Zap,
  Plus,
  Trash2,
  Wallet,
  Globe,
  Moon,
  Sun,
  Fingerprint,
  RotateCcw,
  ShieldCheck,
  LogIn,
  LogOut,
  Users,
  Layers,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { VehicleType } from '../../types';
import { Language, getLocalizedUserName } from '../../utils/translations';
import { AuthPage } from './AuthPage';
import { VehicleTypesManagerModal } from '../common/VehicleTypesManagerModal';

export const UserProfileView: React.FC = () => {
  const {
    user,
    isAuthenticated,
    logoutUser,
    selectedVehicle,
    setSelectedVehicleId,
    addVehicle,
    removeVehicle,
    topUpWallet,
    language,
    setLanguage,
    toggleDarkMode,
    resetToDefaults,
    vehicleTypes,
    t,
  } = useParking();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'signin' | 'signup'>('signin');
  const [showTypesModal, setShowTypesModal] = useState(false);

  const localizedName = getLocalizedUserName(user.name, language);
  const localizedAadhaarName = getLocalizedUserName(user.aadhaarVerifiedName || user.name, language);

  // Add vehicle modal state
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [plateNumber, setPlateNumber] = useState('');
  const [nickname, setNickname] = useState('');
  const [vehicleType, setVehicleType] = useState<string>('car');
  const [isEV, setIsEV] = useState(false);

  // Wallet topup state
  const [showTopupModal, setShowTopupModal] = useState(false);

  const handleAddVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plateNumber.trim()) return;

    addVehicle({
      plateNumber: plateNumber.toUpperCase().trim(),
      nickname: nickname.trim() || `${vehicleType.toUpperCase()} ${plateNumber.slice(-4)}`,
      type: vehicleType,
      isEV,
      isDefault: user.vehicles.length === 0,
    });

    setPlateNumber('');
    setNickname('');
    setIsEV(false);
    setShowAddVehicleModal(false);
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in">
      {/* Profile Header Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0C1527] via-[#14233D] to-[#0C1527] text-white shadow-xl border border-cyan-500/30 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-black flex items-center justify-center text-xl font-extrabold font-display shadow-lg">
            {localizedName.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-display font-bold text-lg text-white">{localizedName}</h3>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-300 font-mono">{user.phone}</p>
            <p className="text-[11px] text-slate-400">{user.email}</p>
          </div>
        </div>

        {/* Aadhaar e-KYC Badge */}
        <div className="mt-3 p-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[10px] text-emerald-300 font-semibold block">
                UIDAI Aadhaar Verified
              </span>
              <span className="font-bold text-white text-xs">
                {localizedAadhaarName}
              </span>
            </div>
          </div>
          <span className="font-mono text-[10px] text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded">
            {user.aadhaarNumber ? `Aadhaar: ${user.aadhaarNumber}` : 'ID Linked ✓'}
          </span>
        </div>

        {/* Wallet Balance Strip */}
        <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">
              {t.walletBalance}
            </span>
            <span className="font-mono font-bold text-xl text-[#00E5FF]">₹{user.walletBalance}</span>
          </div>
          <button
            onClick={() => setShowTopupModal(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-md active:scale-95 transition-all"
          >
            + Top-up
          </button>
        </div>
      </div>

      {/* Vehicle Garage Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4 className="font-display font-bold text-sm text-[#12213A] dark:text-white">
            {t.myVehicles}
          </h4>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTypesModal(true)}
              className="text-xs font-semibold text-slate-500 hover:text-[#2E9CCA] dark:hover:text-[#00E5FF] flex items-center gap-1 transition-colors"
              title="Manage vehicle categories and stored data"
            >
              <Layers className="w-3.5 h-3.5 text-[#2E9CCA]" />
              <span>Types & Data</span>
            </button>
            <button
              onClick={() => setShowAddVehicleModal(true)}
              className="text-xs font-semibold text-[#1D4E8F] dark:text-[#2E9CCA] flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addVehicle}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {user.vehicles.map((v) => {
            const isSelected = selectedVehicle?.id === v.id;

            return (
              <div
                key={v.id}
                onClick={() => setSelectedVehicleId(v.id)}
                className={`p-3.5 rounded-2xl bg-white dark:bg-[#162235] border transition-all cursor-pointer flex items-center justify-between shadow-sm ${
                  isSelected
                    ? 'border-[#2E9CCA] ring-2 ring-[#2E9CCA]/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#2E9CCA]/20 text-[#1D4E8F] dark:text-[#2E9CCA]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {v.type === 'bike' ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#12213A] dark:text-white">
                        {v.plateNumber}
                      </span>
                      {v.isEV && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center gap-0.5">
                          <Zap className="w-2.5 h-2.5" /> EV
                        </span>
                      )}
                      {isSelected && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{v.nickname}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {user.vehicles.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeVehicle(v.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Remove vehicle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* App Preferences & Settings */}
      <div className="p-4 rounded-3xl bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
        <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">
          Preferences & Controls
        </h4>

        {/* Language Selection: 4 Primary Option Buttons (Kannada, English, Tamil, Hindi) */}
        <div className="space-y-2 py-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Globe className="w-4 h-4 text-[#00E5FF]" />
              <span className="font-semibold">App Language</span>
            </div>
            <span className="text-[10px] text-cyan-500 font-mono font-bold uppercase">
              Selected: {language}
            </span>
          </div>

          {/* 4 Option Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#10192A] border border-slate-200 dark:border-slate-800">
            {/* Kannada Option */}
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                language === 'kn'
                  ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-md ring-1 ring-amber-300'
                  : 'bg-white dark:bg-[#15233B] text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
              }`}
            >
              <span>🇮🇳</span>
              <span>ಕನ್ನಡ (KN)</span>
              {language === 'kn' && <span className="text-[10px]">✓</span>}
            </button>

            {/* English Option */}
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                language === 'en'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md ring-1 ring-cyan-300'
                  : 'bg-white dark:bg-[#15233B] text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
              }`}
            >
              <span>🇬🇧</span>
              <span>English (EN)</span>
              {language === 'en' && <span className="text-[10px]">✓</span>}
            </button>

            {/* Tamil Option */}
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                language === 'ta'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md ring-1 ring-emerald-300'
                  : 'bg-white dark:bg-[#15233B] text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
              }`}
            >
              <span>🇮🇳</span>
              <span>தமிழ் (TA)</span>
              {language === 'ta' && <span className="text-[10px]">✓</span>}
            </button>

            {/* Hindi Option */}
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                language === 'hi'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md ring-1 ring-orange-300'
                  : 'bg-white dark:bg-[#15233B] text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
              }`}
            >
              <span>🇮🇳</span>
              <span>हिंदी (HI)</span>
              {language === 'hi' && <span className="text-[10px]">✓</span>}
            </button>
          </div>
        </div>

        {/* Dark Mode */}
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            {user.darkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            <span>Dark Theme</span>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`w-11 h-6 rounded-full transition-colors relative ${
              user.darkMode ? 'bg-[#2E9CCA]' : 'bg-slate-200'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                user.darkMode ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>

        {/* Biometric Toggle */}
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Fingerprint className="w-4 h-4 text-[#2FAE7B]" />
            <span>Biometric Quick-Unlock</span>
          </div>
          <span className="text-[11px] font-semibold text-[#2FAE7B]">Active</span>
        </div>

        {/* Reset Demo Data */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => {
              if (confirm('Reset mock demo data back to clean pilot state?')) {
                resetToDefaults();
              }
            }}
            className="w-full py-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 font-semibold text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data to Initial Pilot State</span>
          </button>
        </div>
      </div>

      {/* Driver Account & Auth Management Card */}
      <div className="p-4 rounded-3xl bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">
            Driver Authentication & Account
          </h4>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isAuthenticated
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40'
                : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40'
            }`}
          >
            {isAuthenticated ? '● Authenticated' : '○ Guest Session'}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <div>
            <p className="font-bold text-xs text-[#12213A] dark:text-white">{user.name}</p>
            <p className="text-[10px] text-slate-500 font-mono">{user.phone} · {user.email}</p>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">
            Member: {user.memberSince || 'Active'}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setAuthInitialMode('signin');
              setShowAuthModal(true);
            }}
            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-[#1E2D48] dark:hover:bg-[#253757] text-[#12213A] dark:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-[#2E9CCA]" />
            <span>Switch / Sign In</span>
          </button>

          <button
            onClick={() => {
              setAuthInitialMode('signup');
              setShowAuthModal(true);
            }}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#2E9CCA] hover:bg-[#2587b0] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign Up New</span>
          </button>

          {isAuthenticated && (
            <button
              onClick={() => {
                if (confirm('Log out from current VisionPark driver account?')) {
                  logoutUser();
                }
              }}
              className="py-2.5 px-3 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {showAddVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-[#142036] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-display font-bold text-base text-[#12213A] dark:text-white mb-1">
              Add Vehicle to Garage
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Registered plates are matched automatically at gate ANPR cameras.
            </p>

            <form onSubmit={handleAddVehicleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  License Plate Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. KA 01 MJ 1234"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] font-mono text-sm font-bold uppercase focus:outline-none focus:ring-1 focus:ring-[#2E9CCA]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Vehicle Nickname
                </label>
                <input
                  type="text"
                  placeholder="e.g. Red City Car"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-xs focus:outline-none focus:ring-1 focus:ring-[#2E9CCA]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Vehicle Type
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowTypesModal(true)}
                    className="text-[11px] text-[#2E9CCA] font-semibold hover:underline flex items-center gap-0.5"
                  >
                    + Manage Types
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 bg-slate-50 dark:bg-[#10192A] rounded-xl border border-slate-200 dark:border-slate-800">
                  {vehicleTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVehicleType(type)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold uppercase transition-all ${
                        vehicleType === type
                          ? 'border-[#2E9CCA] bg-[#2E9CCA]/15 text-[#1D4E8F] dark:text-[#2E9CCA] shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="ev-checkbox"
                  checked={isEV}
                  onChange={(e) => setIsEV(e.target.checked)}
                  className="w-4 h-4 text-[#2FAE7B] rounded"
                />
                <label htmlFor="ev-checkbox" className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  This is an Electric Vehicle (EV)
                </label>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#12213A] dark:bg-[#2E9CCA] text-white text-xs font-semibold shadow-md hover:bg-[#1D4E8F]"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Topup Wallet Modal */}
      {showTopupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-[#142036] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#2E9CCA]/20 text-[#2E9CCA] mx-auto flex items-center justify-center mb-2">
              <Wallet className="w-6 h-6" />
            </div>
            <h4 className="font-display font-bold text-base text-[#12213A] dark:text-white mb-1">
              Top-up VisionPark Wallet
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Instant 1-tap checkout for all parking slots.
            </p>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {[200, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    topUpWallet(amt);
                    setShowTopupModal(false);
                  }}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA] hover:bg-[#EBF7FC] dark:hover:bg-[#1E2D48] text-[#12213A] dark:text-white font-mono font-bold text-sm transition-all"
                >
                  +₹{amt}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowTopupModal(false)}
              className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Driver Authentication Modal */}
      <AuthPage
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authInitialMode}
      />

      {/* Manual Vehicle Types & Data Management Modal */}
      <VehicleTypesManagerModal
        isOpen={showTypesModal}
        onClose={() => setShowTypesModal(false)}
      />
    </div>
  );
};
