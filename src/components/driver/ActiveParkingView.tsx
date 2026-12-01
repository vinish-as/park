import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  Plus,
  QrCode,
  MapPin,
  Car,
  Bell,
  CheckCircle,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Sparkles,
  Wallet,
  CreditCard,
  Smartphone,
  ArrowRight,
  Minus,
  Timer,
  Zap,
  Radio,
  Send,
  Lock,
  ShieldAlert,
  BadgeAlert,
  X,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { BookingReceiptModal } from '../common/BookingReceiptModal';
import { sendTwilioSMS } from '../../utils/smsService';
import { playSMSAlertSound, playFiveMinuteWarningSound } from '../../utils/audio';
import { getLocalizedLocationName } from '../../utils/translations';

interface ActiveParkingViewProps {
  onSessionFinished?: () => void;
}

export const ActiveParkingView: React.FC<ActiveParkingViewProps> = ({ onSessionFinished }) => {
  const {
    activeBooking,
    extendBooking,
    completeBooking,
    calculateOverstayFine,
    payOverstayFine,
    user,
    pricingConfig,
    language,
    t,
    activeParkingModal,
    setActiveParkingModal,
  } = useParking();

  const [timeLeftSecs, setTimeLeftSecs] = useState<number>(0);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showFineModal, setShowFineModal] = useState(false);
  const [showExitQr, setShowExitQr] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [twilioSmsStatus, setTwilioSmsStatus] = useState<{ sent: boolean; sid?: string; sending?: boolean } | null>(null);

  // Sync with global activeParkingModal trigger from alert banner or other components
  useEffect(() => {
    if (activeParkingModal === 'fine') {
      setShowFineModal(true);
      setShowExtendModal(false);
      setShowReceiptModal(false);
    } else if (activeParkingModal === 'receipt') {
      setShowReceiptModal(true);
      setShowFineModal(false);
      setShowExtendModal(false);
    } else if (activeParkingModal === 'extend') {
      setShowExtendModal(true);
      setShowFineModal(false);
      setShowReceiptModal(false);
    }
  }, [activeParkingModal]);

  // Extend Modal custom controls
  const [unitMode, setUnitMode] = useState<'mins' | 'hours'>('mins');
  const [inputValue, setInputValue] = useState<string>('30');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'wallet' | 'upi' | 'card'>(
    user.walletBalance >= 40 ? 'wallet' : 'upi'
  );

  // Fine Payment selected method
  const [finePaymentMethod, setFinePaymentMethod] = useState<'wallet' | 'upi' | 'card'>('upi');

  // Trigger Twilio 5-Min SMS with audio notification
  const dispatchTwilio5MinAlert = useCallback(async (booking: typeof activeBooking) => {
    if (!booking) return;
    const storageKey = `twilio_5m_sent_${booking.id}`;
    if (sessionStorage.getItem(storageKey)) {
      setTwilioSmsStatus({ sent: true, sid: sessionStorage.getItem(storageKey) || undefined });
      return;
    }

    // Play 5-minute warning alert sound
    playFiveMinuteWarningSound();

    const phone = user?.phone || '+918765432100';
    const msg = `⚠️ SmartPark Alert: Your parking session at Srinivas Institute (Slot ${booking.slotNumber}) will expire in 5 minutes! Please extend your booking or proceed to exit bay.`;

    setTwilioSmsStatus({ sent: false, sending: true });
    try {
      const res = await sendTwilioSMS({ to: phone, message: msg });
      if (res.success) {
        sessionStorage.setItem(storageKey, res.sid || 'sent');
        setTwilioSmsStatus({ sent: true, sid: res.sid, sending: false });
        playSMSAlertSound(); // Play SMS confirmation chime
        setNotificationToast(
          `📱 Twilio SMS Sent: 5-minute expiry alert dispatched to ${phone} (SID: ${res.sid?.slice(0, 10)}...)`
        );
      } else {
        setTwilioSmsStatus({ sent: false, sending: false });
      }
    } catch {
      setTwilioSmsStatus({ sent: false, sending: false });
    }
  }, [user?.phone]);

  // Precise Wall-Clock Sync Calculation
  const updateClock = useCallback(() => {
    if (!activeBooking) return;
    const now = Date.now();
    const end = new Date(activeBooking.endTime).getTime();
    const diff = Math.floor((end - now) / 1000);
    setTimeLeftSecs(diff);

    // Automatic 5-minute (<= 300s) Twilio SMS alert dispatch
    if (diff > 0 && diff <= 300) {
      dispatchTwilio5MinAlert(activeBooking);
    }

    // Push alert if <= 5 minutes left
    if (diff > 0 && diff <= 300 && !notificationToast) {
      setNotificationToast(
        `⚠️ 5-Minute Warning: Less than 5 minutes left for slot ${activeBooking.slotNumber}. Tap to extend!`
      );
    }
  }, [activeBooking, notificationToast, dispatchTwilio5MinAlert]);

  // Handle active tick, visibility change, and focus sync
  useEffect(() => {
    updateClock();
    const interval = setInterval(updateClock, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateClock();
      }
    };

    const handleFocus = () => {
      updateClock();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [updateClock]);

  if (!activeBooking) {
    return (
      <div className="p-6 text-center max-w-md mx-auto py-16 flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-[#1A2942] text-slate-400 flex items-center justify-center mb-3">
          <Clock className="w-8 h-8" />
        </div>
        <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white">
          No Active Parking Session
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
          You don't have any vehicle currently parked. Find and reserve a smart slot from the map or dashboard!
        </p>
      </div>
    );
  }

  // Overstay Fine calculation
  const fineInfo = calculateOverstayFine(activeBooking, Date.now());
  const isFinePaid = Boolean(activeBooking.overstayFinePaid);
  const isCompleted = activeBooking.status === 'completed';

  // Format timer values: After leaving slot or paying fine, timer is 0
  const isZeroTimer = isFinePaid || isCompleted;
  const isExpired = !isZeroTimer && timeLeftSecs < 0;
  const absSecs = isZeroTimer ? 0 : Math.abs(timeLeftSecs);
  const hours = isZeroTimer ? 0 : Math.floor(absSecs / 3600);
  const minutes = isZeroTimer ? 0 : Math.floor((absSecs % 3600) / 60);
  const seconds = isZeroTimer ? 0 : absSecs % 60;

  // Percentage for circular meter
  const totalDurationSecs = Math.max(1, activeBooking.durationHours * 3600);
  const elapsedSecs = Math.max(0, totalDurationSecs - timeLeftSecs);
  const progressPercent = isZeroTimer ? 100 : isExpired ? 100 : Math.min(100, Math.max(0, (elapsedSecs / totalDurationSecs) * 100));

  // Compute values for custom extension
  const rawNum = parseFloat(inputValue) || 0;
  const totalMinutes = unitMode === 'mins' 
    ? Math.max(1, Math.round(rawNum)) 
    : Math.max(1, Math.round(rawNum * 60));
  
  const additionalHours = totalMinutes / 60;
  const hourlyRate = pricingConfig.baseHourlyRate || 40;
  const baseCost = Math.round(hourlyRate * additionalHours);
  const taxCost = Math.round(baseCost * 0.18);
  const totalCost = baseCost + taxCost;

  const currentEndEpoch = new Date(activeBooking.endTime).getTime();
  const nowEpoch = Date.now();
  const baseEpoch = currentEndEpoch < nowEpoch ? nowEpoch : currentEndEpoch;
  const projectedEndTime = new Date(baseEpoch + totalMinutes * 60 * 1000);

  const handleStepChange = (delta: number) => {
    if (unitMode === 'mins') {
      const cur = parseInt(inputValue) || 0;
      const next = Math.max(5, cur + delta * 15);
      setInputValue(String(next));
    } else {
      const cur = parseFloat(inputValue) || 0;
      const next = Math.max(0.5, Math.round((cur + delta * 0.5) * 10) / 10);
      setInputValue(String(next));
    }
  };

  const handleConfirmExtend = () => {
    if (totalMinutes <= 0) return;
    const success = extendBooking(activeBooking.id, totalMinutes, selectedPaymentMethod);
    if (success) {
      setShowExtendModal(false);
      setNotificationToast(null);
      setSuccessToast(`🎉 Successfully extended parking by ${totalMinutes} mins!`);
      setTimeout(() => setSuccessToast(null), 4000);
      updateClock();
    }
  };

  const handleExitGate = () => {
    completeBooking(activeBooking.id);
    if (onSessionFinished) onSessionFinished();
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 pb-20 animate-fade-in">
      {/* Success Notification Toast */}
      {successToast && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs shadow-md flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{successToast}</span>
        </div>
      )}

      {/* Simulated High-Priority Push Notification Toast */}
      {notificationToast && (
        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs shadow-md flex items-center justify-between gap-2 animate-bounce">
          <div className="flex items-center gap-2 flex-1">
            <Bell className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span className="font-medium line-clamp-2">{notificationToast}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowExtendModal(true)}
              className="px-2 py-1 rounded-lg bg-amber-500 text-white font-bold text-[11px] shadow-sm hover:bg-amber-600 transition-colors"
            >
              Extend Now
            </button>
            <button
              onClick={() => setNotificationToast(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
              title="Dismiss Alert"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Live Parking Card */}
      <div className="relative rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-700 p-6 shadow-xl text-center overflow-hidden">
        {/* Subtle Background Radial */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#EBF7FC] to-transparent dark:from-[#1E2D48]/40 dark:to-transparent pointer-events-none" />

        {/* Location & Slot Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#12213A] text-white text-xs font-semibold mb-3 shadow-sm">
          <MapPin className="w-3 h-3 text-[#2E9CCA]" />
          <span>{getLocalizedLocationName(activeBooking.locationName, language)}</span>
          <span className="text-[#2E9CCA]">·</span>
          <span className="font-mono text-[#2FAE7B] font-bold">Slot {activeBooking.slotNumber}</span>
        </div>

        {/* OVERSTAY / FINE STATUS BADGE */}
        {isExpired && !isFinePaid && (
          <div className="mb-3 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-300 text-xs text-left animate-pulse space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-200">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>OVERSTAY PENALTY ACTIVE</span>
              </div>
              <span className="font-mono font-black text-sm px-2 py-0.5 rounded-lg bg-rose-500 text-white">
                ₹{fineInfo.fineAmount} FINE
              </span>
            </div>
            <p className="text-[11px] leading-relaxed opacity-95">
              Vehicle exceeded scheduled checkout by <strong>{fineInfo.overstayMinutes} minutes</strong> (+{hours}h {minutes}m {seconds}s). Pay fine to unlock contactless exit gate barrier.
            </p>
            <button
              type="button"
              onClick={() => setShowFineModal(true)}
              className="w-full mt-1 py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-bold text-xs shadow-md hover:brightness-110 flex items-center justify-center gap-1.5 transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Pay Overstay Fine (₹{fineInfo.fineAmount}) & Clear Vehicle</span>
            </button>
          </div>
        )}

        {isExpired && isFinePaid && (
          <div className="mb-3 p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between animate-fade-in shadow-sm">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Fine Paid (₹{activeBooking.overstayFineAmount}) — Exit Cleared</span>
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
              UNLOCKED ✓
            </span>
          </div>
        )}

        {/* Circular Progress Countdown Timer */}
        <div className="relative w-52 h-52 mx-auto my-2 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            {/* Background circle track */}
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="7"
              className="dark:stroke-slate-800"
            />
            {/* Progress animated circle */}
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={isExpired ? (isFinePaid ? '#10B981' : '#EF4444') : '#2E9CCA'}
              strokeWidth="7"
              strokeDasharray={326.7}
              strokeDashoffset={326.7 - (326.7 * progressPercent) / 100}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>

          {/* Center Digital Clock */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
              {isFinePaid
                ? 'Session Cleared'
                : isCompleted
                ? 'Session Completed'
                : isExpired
                ? 'Overstay Fine Active'
                : t.timeLeft}
            </span>
            <div
              className={`font-mono font-bold text-3xl tracking-tight ${
                isFinePaid || isCompleted
                  ? 'text-emerald-500'
                  : isExpired
                  ? 'text-rose-500 animate-pulse'
                  : 'text-[#12213A] dark:text-white'
              }`}
            >
              {isExpired && !isZeroTimer && '+'}
              {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:
              {String(seconds).padStart(2, '0')}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {isFinePaid
                ? `Fine Cleared (₹${activeBooking.overstayFineAmount}) · Ready to Exit`
                : isCompleted
                ? 'Vehicle Departed · Gate Passed'
                : isExpired
                ? `Ended at ${new Date(activeBooking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : `Ends at ${new Date(activeBooking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            </span>
          </div>
        </div>

        {/* Twilio SMS Alert Status Badge */}
        <div className="mt-2 flex flex-col items-center gap-1">
          {twilioSmsStatus?.sent ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Twilio 5-Min SMS Alert Sent to {user.phone || '+918765432100'}</span>
            </div>
          ) : timeLeftSecs <= 300 && timeLeftSecs > 0 ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[11px] font-medium animate-pulse">
              <Bell className="w-3.5 h-3.5" />
              <span>5-Min Warning: Dispatched SMS Alert via Twilio...</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[10px] font-mono">
              <Radio className="w-2.5 h-2.5 text-[#00E5FF] animate-pulse" />
              <span>Twilio SMS Alert scheduled at 05:00 remaining</span>
            </div>
          )}
        </div>

        {/* Vehicle Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-[#12213A] dark:text-white mt-2">
          <Car className="w-3.5 h-3.5 text-[#2E9CCA]" />
          <span>{activeBooking.vehiclePlate}</span>
          <span className="text-[10px] font-sans font-normal text-slate-400">({activeBooking.vehicleNickname})</span>
        </div>

        {/* Action Buttons: One-Tap Extend & Exit Pass */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <button
            onClick={() => setShowExtendModal(true)}
            className="min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-[14px] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center gap-1.5 hover:border-[#0E9F8E] active:scale-98 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6]" />
            <span>{t.extendParking}</span>
          </button>

          <button
            onClick={() => {
              if (isExpired && !isFinePaid) {
                setShowFineModal(true);
              } else {
                setShowExitQr(!showExitQr);
              }
            }}
            className={`min-h-[44px] py-2.5 px-4 rounded-[12px] font-medium text-[14px] flex items-center justify-center gap-1.5 active:scale-98 transition-all shadow-sm ${
              isExpired && !isFinePaid
                ? 'bg-[#E5484D] text-white hover:bg-[#d03d42]'
                : 'bg-[#0E9F8E] hover:bg-[#0B7F72] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] text-white'
            }`}
          >
            {isExpired && !isFinePaid ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Pay Fine to Exit</span>
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4" />
                <span>{showExitQr ? 'Hide Exit QR' : 'Show Exit Pass'}</span>
              </>
            )}
          </button>
        </div>

        {/* View Full Official QR Receipt & Pass Button */}
        <button
          onClick={() => setShowReceiptModal(true)}
          className="w-full min-h-[44px] mt-3 py-2 px-4 rounded-[12px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] font-medium text-[13px] flex items-center justify-center gap-2 transition-all"
        >
          <FileText className="w-4 h-4 text-[#0E9F8E] dark:text-[#14B8A6]" />
          <span>View Digital Tax Invoice & QR Receipt</span>
        </button>
      </div>

      {/* Large high-contrast QR entry/exit screen, white background, nothing competing for attention */}
      {showExitQr && (!isExpired || isFinePaid) && (
        <div className="p-6 rounded-[20px] bg-white text-[#0B1F3A] border border-[#DDE5EC] shadow-sm text-center animate-fade-in space-y-4">
          <div>
            <h4 className="text-[20px] font-medium text-[#0B1F3A] leading-tight">
              Contactless Exit Gate Pass
            </h4>
            <p className="text-[13px] text-[#5B6B7C] mt-1">
              Hold up to exit scanner, or camera will automatically scan plate {activeBooking.vehiclePlate}
            </p>
          </div>

          <div className="flex justify-center py-1">
            <QRCodeDisplay
              value={`EXIT|${activeBooking.id}|${activeBooking.vehiclePlate}|${isFinePaid ? 'FINE_PAID' : 'COMPLETED'}`}
              size={240}
              showScanline={false}
              label={`EXIT PASS · #${activeBooking.id}`}
              sublabel={`Slot: ${activeBooking.slotNumber}`}
            />
          </div>

          <button
            onClick={handleExitGate}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-[14px] flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Simulate Passing Exit Gate (Frees Slot)</span>
          </button>
        </div>
      )}

      {/* Overstay Fine Payment Modal */}
      {showFineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="w-full max-w-sm bg-white dark:bg-[#142036] rounded-3xl p-5 shadow-2xl border border-rose-500/30 text-left my-auto space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-500 flex items-center justify-center">
                  <BadgeAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-[#12213A] dark:text-white">
                    Pay Overstay Penalty
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Slot {activeBooking.slotNumber} · {activeBooking.vehiclePlate}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 space-y-2 text-xs text-rose-950 dark:text-rose-200">
              <div className="flex justify-between items-center font-semibold">
                <span>Overstay Elapsed:</span>
                <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">
                  +{hours}h {minutes}m {seconds}s ({fineInfo.overstayMinutes}m)
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-[11px]">
                <span>Base Penalty:</span>
                <span>₹{pricingConfig.baseOverstayFine ?? 50}</span>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-[11px]">
                <span>Overtime Rate:</span>
                <span>{fineInfo.overstayMinutes} mins × ₹{pricingConfig.overstayFinePerMinute ?? 2}/min = ₹{fineInfo.overstayMinutes * (pricingConfig.overstayFinePerMinute ?? 2)}</span>
              </div>
              <div className="h-px bg-rose-200 dark:bg-rose-900 my-1" />
              <div className="flex justify-between items-center text-sm font-bold text-rose-600 dark:text-rose-300">
                <span>Total Penalty Fine:</span>
                <span className="font-mono text-lg font-black">₹{fineInfo.fineAmount}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Select Fine Payment Mode:
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFinePaymentMethod('wallet')}
                  className={`p-2.5 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    finePaymentMethod === 'wallet'
                      ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>Wallet</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">₹{user.walletBalance}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFinePaymentMethod('upi')}
                  className={`p-2.5 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    finePaymentMethod === 'upi'
                      ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>UPI</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">Instant</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFinePaymentMethod('card')}
                  className={`p-2.5 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    finePaymentMethod === 'card'
                      ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">Debit/Credit</span>
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowFineModal(false);
                  setActiveParkingModal(null);
                }}
                className="flex-1 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const success = payOverstayFine(activeBooking.id, finePaymentMethod);
                  if (success) {
                    setShowFineModal(false);
                    setActiveParkingModal(null);
                    setSuccessToast(`🎉 Overstay fine of ₹${fineInfo.fineAmount} cleared! Contactless exit is now unlocked.`);
                    setTimeout(() => setSuccessToast(null), 5000);
                  }
                }}
                className="flex-[1.8] py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-600 to-rose-600 bg-[length:200%_auto] hover:bg-right text-white text-xs font-bold shadow-lg shadow-rose-500/30 flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Pay ₹{fineInfo.fineAmount} & Unlock Vehicle</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Flexible Extend Parking Modal */}
      {showExtendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
          <div className="w-full max-w-sm bg-white dark:bg-[#142036] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-700 text-left my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#2E9CCA]/15 text-[#2E9CCA] flex items-center justify-center font-bold">
                  <Timer className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-[#12213A] dark:text-white">
                    Extend Parking Time
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Slot {activeBooking.slotNumber} · {activeBooking.vehiclePlate}
                  </p>
                </div>
              </div>
            </div>

            {/* Mode Switcher: Minutes vs Hours */}
            <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-[#12213A] border border-slate-200 dark:border-slate-700 mb-4">
              <button
                type="button"
                onClick={() => {
                  setUnitMode('mins');
                  setInputValue('30');
                }}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  unitMode === 'mins'
                    ? 'bg-[#2E9CCA] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Minutes (mins)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnitMode('hours');
                  setInputValue('1');
                }}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  unitMode === 'hours'
                    ? 'bg-[#2E9CCA] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Hours (hrs)
              </button>
            </div>

            {/* Custom Time Input with Stepper */}
            <div className="space-y-2 mb-4">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Type Duration ({unitMode === 'mins' ? 'e.g. 15, 30, 45, 90 mins' : 'e.g. 1, 1.5, 2, 3 hrs'}):
              </label>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepChange(-1)}
                  className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2D48] dark:hover:bg-[#25395c] text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-lg active:scale-95 transition-all"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <div className="relative flex-1">
                  <input
                    type="number"
                    min={unitMode === 'mins' ? '5' : '0.25'}
                    max={unitMode === 'mins' ? '1440' : '24'}
                    step={unitMode === 'mins' ? '5' : '0.5'}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-full py-2.5 px-3 text-center rounded-2xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-700 font-bold text-base text-[#12213A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2E9CCA]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {unitMode === 'mins' ? 'mins' : 'hrs'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleStepChange(1)}
                  className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2D48] dark:hover:bg-[#25395c] text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-lg active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="mb-4">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Quick Presets
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {unitMode === 'mins'
                  ? [15, 30, 45, 60, 90, 120].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setInputValue(String(m))}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border ${
                          parseInt(inputValue) === m
                            ? 'bg-[#2E9CCA] text-white border-[#2E9CCA] shadow-sm'
                            : 'bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA]/50'
                        }`}
                      >
                        +{m}m
                      </button>
                    ))
                  : [0.5, 1, 1.5, 2, 3, 4].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setInputValue(String(h))}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border ${
                          parseFloat(inputValue) === h
                            ? 'bg-[#2E9CCA] text-white border-[#2E9CCA] shadow-sm'
                            : 'bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA]/50'
                        }`}
                      >
                        +{h}h
                      </button>
                    ))}
              </div>
            </div>

            {/* Live Calculation Preview Box */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#EBF7FC] to-[#F1F8FB] dark:from-[#1E2D48] dark:to-[#162238] border border-[#2E9CCA]/30 mb-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#2E9CCA]" />
                  <span>New End Time:</span>
                </span>
                <span className="font-bold text-[#12213A] dark:text-white">
                  {projectedEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>Extended Duration:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  +{totalMinutes} mins ({additionalHours.toFixed(2)} hrs)
                </span>
              </div>

              <div className="h-px bg-slate-200 dark:bg-slate-700 my-1" />

              <div className="flex items-center justify-between font-bold text-sm text-[#12213A] dark:text-white">
                <span className="flex items-center gap-1 text-[#1D4E8F] dark:text-[#2E9CCA]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Total Amount (incl. 18% GST):</span>
                </span>
                <span className="font-mono text-base text-[#2FAE7B]">
                  ₹{totalCost}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mb-5 space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Select Payment Mode:
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('wallet')}
                  className={`p-2 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    selectedPaymentMethod === 'wallet'
                      ? 'border-[#2E9CCA] bg-[#2E9CCA]/10 text-[#1D4E8F] dark:text-[#2E9CCA] ring-1 ring-[#2E9CCA]'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>Wallet</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">₹{user.walletBalance}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('upi')}
                  className={`p-2 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    selectedPaymentMethod === 'upi'
                      ? 'border-[#2E9CCA] bg-[#2E9CCA]/10 text-[#1D4E8F] dark:text-[#2E9CCA] ring-1 ring-[#2E9CCA]'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>UPI</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">Instant App</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('card')}
                  className={`p-2 rounded-2xl border text-left text-xs transition-all flex flex-col justify-between ${
                    selectedPaymentMethod === 'card'
                      ? 'border-[#2E9CCA] bg-[#2E9CCA]/10 text-[#1D4E8F] dark:text-[#2E9CCA] ring-1 ring-[#2E9CCA]'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#12213A] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1">Debit / Credit</span>
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowExtendModal(false);
                  setActiveParkingModal(null);
                }}
                className="flex-1 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleConfirmExtend();
                  setActiveParkingModal(null);
                }}
                className="flex-[1.5] py-3 rounded-2xl bg-[#2E9CCA] hover:bg-[#2587b0] text-white text-xs font-bold shadow-lg shadow-[#2E9CCA]/30 flex items-center justify-center gap-2 active:scale-98 transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>Pay ₹{totalCost} & Extend</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Tax Invoice & QR Pass Modal */}
      <BookingReceiptModal
        booking={activeBooking}
        isOpen={showReceiptModal}
        onClose={() => {
          setShowReceiptModal(false);
          setActiveParkingModal(null);
        }}
      />
    </div>
  );
};
