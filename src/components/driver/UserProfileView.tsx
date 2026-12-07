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
import { getLocalizedUserName } from '../../utils/translations';
import { AuthPage } from './AuthPage';
import { VehicleTypesManagerModal } from '../common/VehicleTypesManagerModal';

interface UserProfileViewProps {
  onSwitchPortal?: () => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ onSwitchPortal }) => {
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
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in font-sans">
      {/* Profile Header Card */}
      <div className="p-5 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm text-[#0B1F3A] dark:text-[#F1F5F9] space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-[14px] bg-[#0E9F8E] dark:bg-[#14B8A6] text-white flex items-center justify-center text-lg font-medium shadow-sm">
            {localizedName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate">
                {localizedName}
              </h3>
              <ShieldCheck className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6] shrink-0" />
            </div>
            {user.phone && (
              <p className="text-[13px] text-[#5B6B7C] dark:text-[#94A3B8] font-mono">{user.phone}</p>
            )}
            <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] truncate">{user.email}</p>
          </div>
        </div>

        {/* Aadhaar e-KYC Badge */}
        {user.isAadhaarVerified && (
          <div className="p-3 rounded-[12px] bg-[#0E9F8E]/10 border border-[#0E9F8E]/25 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6]" />
              <div>
                <span className="text-[11px] text-[#0E9F8E] dark:text-[#14B8A6] font-medium block">
                  UIDAI Aadhaar Verified
                </span>
                <span className="font-medium text-[#0B1F3A] dark:text-[#F1F5F9] text-[13px]">
                  {localizedAadhaarName}
                </span>
              </div>
            </div>
            <span className="font-mono text-[11px] text-[#0E9F8E] dark:text-[#14B8A6] bg-white dark:bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-[#0E9F8E]/30">
              Verified ✓
            </span>
          </div>
        )}

        {/* Wallet Balance Strip */}
        <div className="pt-3 border-t border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between">
          <div>
            <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] block">
              {t.walletBalance}
            </span>
            <span className="font-medium text-[22px] text-[#0E9F8E] dark:text-[#14B8A6]">
              ₹{user.walletBalance}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowTopupModal(true)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[13px] font-medium shadow-sm active:scale-95 transition-all"
          >
            + Top up
          </button>
        </div>
      </div>

      {/* Vehicle Garage Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-[16px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
            {t.myVehicles}
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTypesModal(true)}
              className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0E9F8E] flex items-center gap-1 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Types</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddVehicleModal(true)}
              className="text-[13px] font-medium text-[#0E9F8E] dark:text-[#14B8A6] flex items-center gap-1 hover:underline"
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
                className={`p-3.5 rounded-[16px] bg-white dark:bg-[#1E293B] border transition-all cursor-pointer flex items-center justify-between shadow-sm ${
                  isSelected
                    ? 'border-[#0E9F8E] dark:border-[#14B8A6] ring-1 ring-[#0E9F8E]'
                    : 'border-[#DDE5EC] dark:border-[#334155] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-[12px] flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]'
                        : 'bg-[#F5F8FA] dark:bg-[#0F172A] text-[#5B6B7C] dark:text-[#94A3B8]'
                    }`}
                  >
                    {v.type === 'bike' ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9]">
                        {v.plateNumber}
                      </span>
                      {v.isEV && (
                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] flex items-center gap-0.5">
                          <Zap className="w-2.5 h-2.5" /> EV
                        </span>
                      )}
                      {isSelected && (
                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">{v.nickname}</p>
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
                      className="p-1.5 rounded-[8px] text-[#5B6B7C] hover:text-[#E5484D] hover:bg-[#F5F8FA] dark:hover:bg-[#0F172A] transition-colors"
                      title="Remove vehicle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* App Preferences & Settings */}
      <div className="p-4 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm space-y-3.5">
        <h4 className="text-[12px] uppercase tracking-wider font-medium text-[#5B6B7C] dark:text-[#94A3B8]">
          Preferences & Controls
        </h4>

        {/* Language Selection: 4 Primary Option Buttons */}
        <div className="space-y-2 py-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#0B1F3A] dark:text-[#F1F5F9]">
              <Globe className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6]" />
              <span className="text-[14px] font-medium">App Language</span>
            </div>
            <span className="text-[11px] text-[#0E9F8E] dark:text-[#14B8A6] font-mono uppercase">
              {language}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155]">
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`min-h-[40px] py-1.5 px-2 rounded-[10px] text-[12px] font-medium transition-colors ${
                language === 'kn'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155]'
                  : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A]'
              }`}
            >
              ಕನ್ನಡ (KN)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[40px] py-1.5 px-2 rounded-[10px] text-[12px] font-medium transition-colors ${
                language === 'en'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155]'
                  : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A]'
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`min-h-[40px] py-1.5 px-2 rounded-[10px] text-[12px] font-medium transition-colors ${
                language === 'ta'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155]'
                  : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A]'
              }`}
            >
              தமிழ் (TA)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`min-h-[40px] py-1.5 px-2 rounded-[10px] text-[12px] font-medium transition-colors ${
                language === 'hi'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155]'
                  : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A]'
              }`}
            >
              हिंदी (HI)
            </button>
          </div>
        </div>

        {/* Section 5: Dark Theme manual switch */}
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-[#0B1F3A] dark:text-[#F1F5F9]">
            {user.darkMode ? <Moon className="w-4 h-4 text-[#F5A524]" /> : <Sun className="w-4 h-4 text-[#5B6B7C]" />}
            <span className="text-[14px] font-medium">Dark Mode (Teal Accent)</span>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              user.darkMode ? 'bg-[#14B8A6]' : 'bg-[#DDE5EC]'
            }`}
            aria-label="Toggle dark mode"
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                user.darkMode ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-[#0B1F3A] dark:text-[#F1F5F9]">
            <Fingerprint className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6]" />
            <span className="text-[14px] font-medium">Biometric sign-in</span>
          </div>
          <span className="text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8]">
            Not configured
          </span>
        </div>

        {/* Reset Demo Data */}
        <div className="pt-2 border-t border-[#DDE5EC] dark:border-[#334155]">
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset mock demo data back to clean pilot state?')) {
                resetToDefaults();
              }
            }}
            className="w-full min-h-[40px] py-2 rounded-[12px] text-[#5B6B7C] hover:text-[#E5484D] hover:bg-[#F5F8FA] dark:hover:bg-[#0F172A] transition-colors flex items-center justify-center gap-1.5 text-[13px] font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data to Initial State</span>
          </button>
        </div>
      </div>

      {/* Driver Account & Auth Management Card */}
      <div className="p-4 rounded-[16px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[12px] uppercase tracking-wider font-medium text-[#5B6B7C] dark:text-[#94A3B8]">
            Account & Session
          </h4>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-[6px] ${
              isAuthenticated
                ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]'
                : 'bg-[#F5A524]/10 text-[#F5A524]'
            }`}
          >
            {isAuthenticated ? '● Authenticated' : '○ Guest Session'}
          </span>
        </div>

        <div className="p-3 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between">
          <div className="min-w-0">
            <p className="font-medium text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] truncate">{user.name}</p>
            <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] font-mono">
              {user.phone || user.email}
            </p>
          </div>
          <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8]">
            Member: Active
          </span>
        </div>

        {/* Account Actions & Prominent Log Out */}
        <div className="space-y-2.5 pt-2 border-t border-[#DDE5EC] dark:border-[#334155]">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthInitialMode('signin');
                setShowAuthModal(true);
              }}
              className="min-h-[44px] py-2 px-3 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] hover:bg-[#DDE5EC] dark:hover:bg-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-[13px] flex items-center justify-center gap-1.5 transition-colors border border-[#DDE5EC] dark:border-[#334155]"
            >
              <Users className="w-4 h-4 text-[#0E9F8E]" />
              <span>Switch Account</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthInitialMode('signup');
                setShowAuthModal(true);
              }}
              className="min-h-[44px] py-2 px-3 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-[13px] flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign Up New</span>
            </button>
          </div>

          {/* Prominent Full-Width Log Out Button */}
          <button
            type="button"
            onClick={() => {
              if (confirm('Log out from current VisionPark driver account?')) {
                logoutUser();
                if (onSwitchPortal) onSwitchPortal();
              }
            }}
            className="w-full min-h-[46px] rounded-[12px] bg-[#E5484D]/10 hover:bg-[#E5484D]/20 text-[#E5484D] border border-[#E5484D]/30 font-medium text-[14px] flex items-center justify-center gap-2 transition-colors shadow-sm"
            title="Log Out & Return to Portal"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out & Return to Portal</span>
          </button>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {showAddVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="w-full max-w-sm bg-white dark:bg-[#1E293B] rounded-[20px] p-6 shadow-sm border border-[#DDE5EC] dark:border-[#334155]">
            <h4 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
              Add Vehicle
            </h4>
            <p className="text-[13px] text-[#5B6B7C] dark:text-[#94A3B8] mb-4">
              Plates are recognized automatically at ANPR gates.
            </p>

            <form onSubmit={handleAddVehicleSubmit} className="space-y-3">
              <div>
                <label className="block text-[13px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                  License plate number
                </label>
                <input
                  type="text"
                  placeholder="e.g. KA 19 AB 2024"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  className="w-full p-2.5 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] font-mono text-[14px] uppercase focus:outline-none focus:border-[#0E9F8E]"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                  Vehicle nickname
                </label>
                <input
                  type="text"
                  placeholder="e.g. White Creta"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full p-2.5 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[14px] focus:outline-none focus:border-[#0E9F8E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] mb-1">
                  Vehicle type
                </label>
                <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#F5F8FA] dark:bg-[#0F172A] rounded-[12px] border border-[#DDE5EC] dark:border-[#334155]">
                  {vehicleTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVehicleType(type)}
                      className={`px-3 py-1.5 rounded-[8px] border text-[12px] font-medium uppercase transition-colors ${
                        vehicleType === type
                          ? 'border-[#0E9F8E] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]'
                          : 'border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#1E293B]'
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
                  className="w-4 h-4 rounded text-[#0E9F8E]"
                />
                <label htmlFor="ev-checkbox" className="text-[13px] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium">
                  Electric vehicle (EV charging priority)
                </label>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(false)}
                  className="flex-1 min-h-[44px] py-2 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] text-[13px] font-medium text-[#5B6B7C] dark:text-[#94A3B8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] py-2 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[13px] font-medium shadow-sm"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="w-full max-w-sm bg-white dark:bg-[#1E293B] rounded-[20px] p-6 shadow-sm border border-[#DDE5EC] dark:border-[#334155] text-center space-y-4">
            <div className="w-12 h-12 rounded-[14px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] mx-auto flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                Top-up Wallet
              </h4>
              <p className="text-[13px] text-[#5B6B7C] dark:text-[#94A3B8] mt-0.5">
                Instant checkout for contactless gate exit.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[200, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    topUpWallet(amt);
                    setShowTopupModal(false);
                  }}
                  className="min-h-[44px] p-2.5 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] hover:border-[#0E9F8E] text-[#0B1F3A] dark:text-[#F1F5F9] font-mono font-medium text-[14px] transition-colors"
                >
                  +₹{amt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowTopupModal(false)}
              className="w-full min-h-[44px] py-2 rounded-[12px] border border-[#DDE5EC] dark:border-[#334155] text-[13px] font-medium text-[#5B6B7C] dark:text-[#94A3B8]"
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

      {/* Manual Vehicle Types Modal */}
      <VehicleTypesManagerModal
        isOpen={showTypesModal}
        onClose={() => setShowTypesModal(false)}
      />
    </div>
  );
};
