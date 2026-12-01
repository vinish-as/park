import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellRing,
  BellOff,
  Clock,
  AlertTriangle,
  Flame,
  CreditCard,
  ChevronRight,
  Sparkles,
  Volume2,
  VolumeX,
  PlusCircle,
  QrCode,
  X,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import {
  isAlarmMuted,
  setAlarmMuted,
  toggleAlarmMuted,
  subscribeAlarmMute,
  startContinuousAlarm,
  stopContinuousAlarm,
  playFiveMinuteWarningSound,
} from '../../utils/audio';
import { getLocalizedLocationName, getLocalizedUserName } from '../../utils/translations';

interface GlobalActiveParkingAlertProps {
  onNavigateToActiveParking?: (action?: 'view_pass' | 'pay_fine' | 'extend') => void;
  onOpenExtendModal?: () => void;
}

export const GlobalActiveParkingAlert: React.FC<GlobalActiveParkingAlertProps> = ({
  onNavigateToActiveParking,
  onOpenExtendModal,
}) => {
  const {
    activeBooking,
    calculateOverstayFine,
    language,
    t,
    setDriverTab,
    setActiveParkingModal,
  } = useParking();
  const [muted, setMuted] = useState<boolean>(isAlarmMuted());
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [remainingSecs, setRemainingSecs] = useState<number>(0);
  const [isOverstayed, setIsOverstayed] = useState<boolean>(false);
  const [dismissedBookingId, setDismissedBookingId] = useState<string | null>(() => {
    return sessionStorage.getItem('vp_alert_dismissed') || null;
  });

  // Sync mute subscription
  useEffect(() => {
    const unsub = subscribeAlarmMute((val) => setMuted(val));
    return unsub;
  }, []);

  const isFinePaid = Boolean(activeBooking?.overstayFinePaid);
  const isDismissed = Boolean(activeBooking && dismissedBookingId === activeBooking.id);

  // Monitor timer and continuous alarm trigger
  useEffect(() => {
    if (!activeBooking || isFinePaid || isDismissed) {
      stopContinuousAlarm();
      return;
    }

    const checkTime = () => {
      const now = Date.now();
      const endEpoch = new Date(activeBooking.endTime).getTime();
      const diff = Math.floor((endEpoch - now) / 1000);
      setRemainingSecs(diff);

      const overstay = diff < 0;
      setIsOverstayed(overstay);

      // Trigger continuous pulsing alarm only when active and not paid and not dismissed
      if (((diff <= 300 && diff > 0) || overstay) && !activeBooking.overstayFinePaid) {
        startContinuousAlarm();
      } else {
        stopContinuousAlarm();
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 1000);
    return () => {
      clearInterval(interval);
      stopContinuousAlarm();
    };
  }, [activeBooking, isFinePaid, isDismissed]);

  if (!activeBooking) return null;

  // If fine payment is done, do NOT show the notification banner or alarm anywhere
  if (isFinePaid) {
    return null;
  }

  // If user cancelled/dismissed notification, do NOT show it anywhere
  if (isDismissed) {
    return null;
  }

  // Only show banner if <= 5 minutes (300 seconds) remaining OR overstayed
  const shouldShow = (remainingSecs <= 300 && remainingSecs > 0) || isOverstayed;
  if (!shouldShow) return null;

  const fineInfo = isOverstayed ? calculateOverstayFine(activeBooking, Date.now()) : null;

  const formatCountdown = (secs: number) => {
    const abs = Math.abs(secs);
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const localizedLocation = getLocalizedLocationName(activeBooking.locationName, language);

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = toggleAlarmMuted();
    setMuted(nextMuted);
  };

  const handleDismissNotification = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (activeBooking) {
      sessionStorage.setItem('vp_alert_dismissed', activeBooking.id);
      setDismissedBookingId(activeBooking.id);
    }
    stopContinuousAlarm();
    setAlarmMuted(true);
  };

  const handleViewPass = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDriverTab('active');
    setActiveParkingModal('receipt');
    if (onNavigateToActiveParking) {
      onNavigateToActiveParking('view_pass');
    }
  };

  const handlePayFine = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDriverTab('active');
    setActiveParkingModal('fine');
    if (onNavigateToActiveParking) {
      onNavigateToActiveParking('pay_fine');
    }
  };

  const handleExtend = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDriverTab('active');
    setActiveParkingModal('extend');
    if (onOpenExtendModal) {
      onOpenExtendModal();
    }
    if (onNavigateToActiveParking) {
      onNavigateToActiveParking('extend');
    }
  };

  if (isMinimized) {
    return (
      <div className="absolute bottom-16 right-3 z-50 flex items-center gap-2">
        <button
          onClick={() => setIsMinimized(false)}
          className={`flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full shadow-lg border text-xs font-semibold transition-all ${
            isOverstayed && !isFinePaid
              ? 'bg-[#E5484D] text-white border-white/20'
              : 'bg-[#F5A524] text-[#0B1F3A] border-black/10'
          }`}
          title="Expand Active Parking Alert"
        >
          {muted ? (
            <BellOff className="w-4 h-4" />
          ) : (
            <BellRing className="w-4 h-4 animate-pulse" />
          )}
          <span className="font-mono">
            {isOverstayed ? `+${formatCountdown(remainingSecs)}` : formatCountdown(remainingSecs)}
          </span>
          <Maximize2 className="w-3.5 h-3.5 opacity-80" />
        </button>

        <button
          type="button"
          onClick={isOverstayed && !isFinePaid ? handlePayFine : handleViewPass}
          className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold shadow-md transition-all ${
            isOverstayed && !isFinePaid
              ? 'bg-[#E5484D] text-white'
              : 'bg-[#0E9F8E] text-white'
          }`}
        >
          {isOverstayed && !isFinePaid ? `Pay Fine (₹${fineInfo?.fineAmount || 50})` : 'View Pass'}
        </button>

        <button
          type="button"
          onClick={handleDismissNotification}
          className="w-10 h-10 rounded-full bg-[#0B1F3A] hover:bg-black text-white flex items-center justify-center transition-all shadow-md"
          title="Dismiss Alert"
          aria-label="Dismiss Alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside
      role="region"
      aria-label="Parking Alert Banner"
      className="absolute top-11 left-0 right-0 z-40 px-3 pointer-events-none"
    >
      <div
        className={`max-w-3xl mx-auto rounded-[16px] border shadow-lg backdrop-blur-md p-3.5 sm:p-4 pointer-events-auto transition-all ${
          isOverstayed && !isFinePaid
            ? 'bg-[#15070B]/95 border-[#E5484D]/40 text-white'
            : 'bg-[#1E293B]/95 border-[#F5A524]/40 text-white'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Left: Alert Icon & Information */}
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                isOverstayed && !isFinePaid
                  ? 'bg-[#E5484D] text-white'
                  : 'bg-[#F5A524] text-[#0B1F3A]'
              }`}
            >
              {isOverstayed && !isFinePaid ? (
                <AlertTriangle className="w-5 h-5 text-white" />
              ) : (
                <BellRing className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full border ${
                    isOverstayed && !isFinePaid
                      ? 'bg-[#E5484D]/20 text-[#E5484D] border-[#E5484D]/40'
                      : 'bg-[#F5A524]/20 text-[#F5A524] border-[#F5A524]/40'
                  }`}
                >
                  {isOverstayed
                    ? isFinePaid
                      ? 'OVERSTAY CLEARED'
                      : 'OVERSTAY PENALTY'
                    : '5-MIN EXPIRY ALERT'}
                </span>
                <span className="text-[11px] font-mono font-medium text-slate-300">
                  Slot: <strong className="text-white">{activeBooking.slotNumber}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 mt-0.5">
                <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  {isOverstayed
                    ? isFinePaid
                      ? `Fine Paid (₹${activeBooking.overstayFineAmount}) · Exit Pass Ready`
                      : `Session Expired! Fine: ₹${fineInfo?.fineAmount || 50} (+₹2/min)`
                    : `Your parking session expires in ${formatCountdown(remainingSecs)}!`}
                </h4>
              </div>

              <p className="text-[11px] text-slate-300 line-clamp-1">
                📍 {localizedLocation} · {activeBooking.vehiclePlate}
              </p>
            </div>
          </div>

          {/* Right: Actions & Alarm Mute Toggle */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 flex-wrap">
            {/* Alarm Mute / Unmute Button */}
            <button
              type="button"
              onClick={handleToggleMute}
              className={`min-h-[40px] flex items-center gap-1.5 px-3 py-2 rounded-[12px] text-xs font-medium border transition-all ${
                muted
                  ? 'bg-white/10 hover:bg-white/20 text-slate-300 border-white/15'
                  : 'bg-[#F5A524] text-[#0B1F3A] border-[#F5A524]'
              }`}
              title={muted ? 'Alarm Sound is Muted' : 'Alarm Sound is Ringing'}
            >
              {muted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Mute</span>
                </>
              )}
            </button>

            {/* If Overstayed and fine not paid: Show Pay Fine & View Pass */}
            {isOverstayed && !isFinePaid ? (
              <>
                <button
                  type="button"
                  onClick={handlePayFine}
                  className="min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#E5484D] hover:bg-red-600 text-white text-xs font-semibold transition-all"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pay Fine (₹{fineInfo?.fineAmount || 50})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleViewPass}
                  className="min-h-[40px] flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/20 transition-all"
                  title="View Parking Pass & QR Code"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#0E9F8E]" />
                  <span>View Pass</span>
                </button>
              </>
            ) : (
              /* If Active Parking (< 5 mins remaining or fine paid): Show View Pass & Extend */
              <>
                <button
                  type="button"
                  onClick={handleViewPass}
                  className="min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-xs font-medium transition-all"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>View Pass</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleExtend}
                  className="min-h-[40px] flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-medium transition-all"
                  title="Extend Parking Time"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Extend</span>
                </button>
              </>
            )}

            {/* Minimize Pill */}
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="w-10 h-10 rounded-[12px] bg-white/5 hover:bg-white/15 text-slate-300 flex items-center justify-center border border-white/10 transition-all"
              title="Minimize Alert"
              aria-label="Minimize Alert"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>

            {/* Cancel & Dismiss Notification Everywhere */}
            <button
              type="button"
              onClick={handleDismissNotification}
              className="w-10 h-10 rounded-[12px] bg-white/5 hover:bg-[#E5484D]/20 hover:text-[#E5484D] text-slate-300 flex items-center justify-center border border-white/10 transition-all"
              title="Dismiss Alert"
              aria-label="Dismiss Alert"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
