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
      <div className="fixed bottom-20 sm:bottom-6 right-4 z-50 flex items-center gap-2 animate-bounce">
        <button
          onClick={() => setIsMinimized(false)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-full shadow-2xl border text-xs font-bold transition-all ${
            isOverstayed && !isFinePaid
              ? 'bg-rose-600 text-white border-rose-300 ring-4 ring-rose-500/30'
              : 'bg-amber-500 text-black border-amber-300 ring-4 ring-amber-400/30'
          }`}
          title="Expand Active Parking Alarm Banner"
        >
          {muted ? (
            <BellOff className="w-4 h-4 text-slate-800" />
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
          className={`px-3 py-2 rounded-full text-xs font-bold shadow-xl border transition-all ${
            isOverstayed && !isFinePaid
              ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white border-white/30 hover:brightness-110'
              : 'bg-gradient-to-r from-[#00E5FF] to-[#0088FF] text-black border-white/30 hover:brightness-110'
          }`}
        >
          {isOverstayed && !isFinePaid ? `Pay Fine (₹${fineInfo?.fineAmount || 50})` : 'View Pass'}
        </button>

        <button
          type="button"
          onClick={handleDismissNotification}
          className="p-2 rounded-full bg-black/80 hover:bg-rose-600 text-slate-300 hover:text-white border border-white/20 transition-all shadow-lg"
          title="Cancel & Dismiss Notification Everywhere"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <aside
      role="region"
      aria-label="Parking Alert Banner"
      className="fixed top-14 sm:top-16 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div
        className={`max-w-4xl mx-auto rounded-2xl sm:rounded-3xl border shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl p-3 sm:p-4 pointer-events-auto transition-all ${
          isOverstayed && !isFinePaid
            ? 'bg-[#15070B]/95 border-rose-500/60 ring-2 ring-rose-500/30 shadow-rose-950/50'
            : 'bg-[#161005]/95 border-amber-500/60 ring-2 ring-amber-500/30 shadow-amber-950/50'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Left: Alert Icon & Information */}
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                isOverstayed && !isFinePaid
                  ? 'bg-gradient-to-br from-rose-500 to-red-600 text-white animate-pulse'
                  : 'bg-gradient-to-br from-amber-400 to-yellow-500 text-black animate-pulse'
              }`}
            >
              {isOverstayed && !isFinePaid ? (
                <AlertTriangle className="w-5 h-5 text-white animate-bounce" />
              ) : (
                <BellRing className="w-5 h-5 text-black" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                    isOverstayed && !isFinePaid
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {isOverstayed
                    ? isFinePaid
                      ? 'OVERSTAY CLEARED'
                      : '🚨 OVERSTAY PENALTY'
                    : '⚠️ 5-MIN EXPIRY ALERT'}
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-300">
                  Slot: <strong className="text-white">{activeBooking.slotNumber}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 mt-0.5">
                <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {isOverstayed
                    ? isFinePaid
                      ? `Fine Paid (₹${activeBooking.overstayFineAmount}) · Exit Pass Ready`
                      : `Session Expired! Fine: ₹${fineInfo?.fineAmount || 50} (+₹2/min)`
                    : `Your parking session expires in ${formatCountdown(remainingSecs)}!`}
                </h4>
              </div>

              <p className="text-[10px] sm:text-[11px] text-slate-300 line-clamp-1">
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
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                muted
                  ? 'bg-white/10 hover:bg-white/20 text-slate-300 border-white/15'
                  : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse'
              }`}
              title={muted ? 'Alarm Sound is Muted (Click to Unmute)' : 'Alarm Sound is Ringing (Click to Mute Alarm)'}
            >
              {muted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-black animate-spin" style={{ animationDuration: '3s' }} />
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
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 via-red-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white text-xs font-bold transition-all shadow-[0_0_20px_rgba(244,63,94,0.5)] active:scale-95"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pay Fine (₹{fineInfo?.fineAmount || 50})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleViewPass}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all active:scale-95"
                  title="View Parking Pass & QR Code"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>View Pass</span>
                </button>
              </>
            ) : (
              /* If Active Parking (< 5 mins remaining or fine paid): Show View Pass & Extend */
              <>
                <button
                  type="button"
                  onClick={handleViewPass}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#0088FF] hover:from-[#00F59B] hover:to-[#00E5FF] text-black text-xs font-bold transition-all shadow-[0_0_15px_rgba(0,229,255,0.4)] active:scale-95"
                >
                  <QrCode className="w-3.5 h-3.5 text-black" />
                  <span>View Pass</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleExtend}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all active:scale-95"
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
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white border border-white/10 transition-all"
              title="Minimize Alert"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>

            {/* Cancel & Dismiss Notification Everywhere */}
            <button
              type="button"
              onClick={handleDismissNotification}
              className="flex items-center gap-1 p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 text-slate-400 border border-white/10 hover:border-rose-500/40 transition-all"
              title="Cancel & Dismiss Alert Notification Everywhere"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
