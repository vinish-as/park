import React, { useState } from 'react';
import { Wallet, Moon, Sun, QrCode, Camera, LogOut } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { CameraLiveModal } from '../common/CameraLiveModal';
import { getLocalizedUserName } from '../../utils/translations';

interface DriverHeaderProps {
  onOpenWallet: () => void;
  onOpenAuth: () => void;
  onOpenQRScanner?: () => void;
  onSwitchPortal?: () => void;
}

export const DriverHeader: React.FC<DriverHeaderProps> = ({
  onOpenWallet,
  onOpenAuth,
  onOpenQRScanner,
  onSwitchPortal,
}) => {
  const {
    user,
    isAuthenticated,
    isGuest,
    language,
    toggleDarkMode,
    cameraState,
  } = useParking();
  const [showCameraModal, setShowCameraModal] = useState(false);

  const localizedUserName = getLocalizedUserName(user.name, language);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md text-[#0B1F3A] dark:text-[#F1F5F9] px-3 py-2.5 border-b border-[#DDE5EC] dark:border-[#334155] shadow-sm select-none flex-shrink-0">
      <div className="flex items-center justify-between gap-2 w-full">
        {/* Left: Logo mark (teal rounded square with parking icon) + VisionPark wordmark - Protected with flex-shrink-0 */}
        <div
          onClick={onSwitchPortal}
          className={`flex items-center gap-2 flex-shrink-0 ${onSwitchPortal ? 'cursor-pointer group' : ''}`}
          title={onSwitchPortal ? 'Switch Portal / Sign Out' : undefined}
        >
          <div className="w-8 h-8 rounded-[10px] bg-[#0E9F8E] dark:bg-[#14B8A6] text-white font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0 group-hover:scale-95 transition-transform">
            P
          </div>
          <div className="flex-shrink-0">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[16px] font-bold tracking-tight text-[#0B1F3A] dark:text-[#F1F5F9]">
                VisionPark
              </span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[5px] bg-[#0E9F8E]/10 dark:bg-[#14B8A6]/20 text-[#0E9F8E] dark:text-[#14B8A6] border border-[#0E9F8E]/25">
                SIT
              </span>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <p className="text-[10.5px] text-[#5B6B7C] dark:text-[#94A3B8] leading-none whitespace-nowrap">
                Campus Parking
              </p>
              {isGuest && (
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F5A524]/15 text-[#B45309] dark:text-[#F5A524] border border-[#F5A524]/30 whitespace-nowrap">
                  Guest Mode
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Action Chips: Compact & non-overlapping for mobile frame */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Live Camera AI mini-pill */}
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className={`flex items-center gap-1 px-2 py-1.5 min-h-[34px] rounded-[10px] border text-[11px] font-medium transition-colors ${
              cameraState.connected
                ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] border-[#0E9F8E]/30'
                : 'bg-[#E5484D]/10 text-[#E5484D] border-[#E5484D]/30'
            }`}
            title={`Camera AI: ${cameraState.connected ? 'Online' : 'Offline'}`}
          >
            <Camera className="w-3.5 h-3.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cameraState.connected ? 'bg-[#0E9F8E] dark:bg-[#14B8A6]' : 'bg-[#E5484D]'
              }`}
            />
          </button>

          {/* Quick QR Pass Button */}
          {onOpenQRScanner && !isGuest && (
            <button
              type="button"
              onClick={onOpenQRScanner}
              className="w-[34px] h-[34px] rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center justify-center hover:border-[#0E9F8E] transition-colors"
              title="Scan QR Entry/Exit Pass"
            >
              <QrCode className="w-3.5 h-3.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
            </button>
          )}

          {/* Wallet Balance Chip */}
          {!isGuest && (
            <button
              onClick={onOpenWallet}
              className="flex items-center gap-1 px-2 py-1.5 min-h-[34px] rounded-[10px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[11.5px] font-semibold text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E] transition-colors"
              title="Wallet Balance"
            >
              <Wallet className="w-3.5 h-3.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
              <span>₹{user.walletBalance}</span>
            </button>
          )}

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="w-[34px] h-[34px] rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] transition-colors"
            title="Toggle theme (Light / Dark)"
            aria-label="Toggle theme"
          >
            {user.darkMode ? <Sun className="w-3.5 h-3.5 text-[#F5A524]" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* User Avatar / Account Pill */}
          <button
            onClick={onOpenAuth}
            className={`h-[34px] rounded-[10px] bg-[#0E9F8E] text-white hover:bg-[#0B7F72] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] flex items-center justify-center text-[12px] font-bold transition-colors shadow-sm ${
              isGuest ? 'min-w-[58px] px-2' : 'w-[34px]'
            }`}
            title={isAuthenticated ? `Logged in as ${localizedUserName}` : 'Sign in to VisionPark'}
          >
            {isGuest ? (
              'Sign In'
            ) : isAuthenticated ? (
              (localizedUserName[0] || user.name[0] || 'U').toUpperCase()
            ) : (
              'In'
            )}
          </button>

          {/* Switch Portal / Sign Out button */}
          {onSwitchPortal && (
            <button
              onClick={onSwitchPortal}
              className="w-[34px] h-[34px] rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#EF4444] transition-colors"
              title="Switch Portal / Sign Out"
              aria-label="Switch Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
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
