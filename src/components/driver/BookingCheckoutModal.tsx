import React, { useState } from 'react';
import {
  X,
  Clock,
  Car,
  Zap,
  CreditCard,
  Wallet,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Plus,
  Minus,
  Timer,
  Phone,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { ParkingLocation, Booking } from '../../types';
import { useParking } from '../../context/ParkingContext';
import { sendBookingConfirmationSMS } from '../../utils/smsService';
import { playSMSAlertSound } from '../../utils/audio';

interface BookingCheckoutModalProps {
  location: ParkingLocation | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export const BookingCheckoutModal: React.FC<BookingCheckoutModalProps> = ({
  location,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user, selectedVehicle, pricingConfig, createBooking, t } = useParking();

  // Selected floor & slot
  const [selectedFloorId, setSelectedFloorId] = useState<string>(
    location?.floors[0]?.id || ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  
  // Custom Time Input State (mins vs hours)
  const [durationUnit, setDurationUnit] = useState<'mins' | 'hours'>('hours');
  const [durationInput, setDurationInput] = useState<string>('2');

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'wallet'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [smsStatusMessage, setSmsStatusMessage] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string>(user?.phoneNumber || user?.phone || '+91');

  if (!isOpen || !location) return null;

  const currentFloor =
    location.floors.find((f) => f.id === selectedFloorId) || location.floors[0];

  // Auto-select first available slot if not selected
  const availableSlots = currentFloor?.slots.filter((s) => s.status === 'available') || [];
  const activeSlot = currentFloor?.slots.find((s) => s.id === selectedSlotId) || availableSlots[0];

  const currentVehicle = selectedVehicle || user.vehicles[0];

  // Calculate parsed duration in minutes and fractional hours
  const rawNum = parseFloat(durationInput) || 0;
  const totalMinutes = durationUnit === 'mins' 
    ? Math.max(5, Math.round(rawNum)) 
    : Math.max(5, Math.round(rawNum * 60));
  const effectiveDurationHours = Number((totalMinutes / 60).toFixed(2));

  // Calculate pricing
  const hourlyBase = (activeSlot?.pricePerHour || location.hourlyRate) * pricingConfig.surgeMultiplier;
  const baseTotal = Math.round(hourlyBase * effectiveDurationHours);
  const taxGst = Math.round(baseTotal * 0.18);
  const grandTotal = baseTotal + taxGst;

  // Projected end time calculation
  const now = new Date();
  const projectedEndTime = new Date(now.getTime() + totalMinutes * 60 * 1000);

  const handleStepChange = (delta: number) => {
    if (durationUnit === 'mins') {
      const cur = parseInt(durationInput) || 0;
      const next = Math.max(5, cur + delta * 15);
      setDurationInput(String(next));
    } else {
      const cur = parseFloat(durationInput) || 0;
      const next = Math.max(0.5, Math.round((cur + delta * 0.5) * 10) / 10);
      setDurationInput(String(next));
    }
  };

  const handleConfirm = async () => {
    if (!activeSlot) {
      alert('Please select an available parking slot.');
      return;
    }
    if (totalMinutes <= 0) {
      alert('Please enter a valid parking duration.');
      return;
    }

    const phoneToUse = (phoneInput || user.phoneNumber || user.phone || '').trim();
    if (!phoneToUse || phoneToUse === '+91' || phoneToUse.length < 8) {
      alert('Please enter a valid mobile phone number to receive your Twilio SMS confirmation and 10-minute expiry alert.');
      return;
    }

    setIsProcessing(true);
    setSmsStatusMessage('Confirming parking & dispatching Twilio SMS...');

    try {
      const newBooking = createBooking(
        location.id,
        currentFloor.id,
        activeSlot.id,
        effectiveDurationHours,
        paymentMethod
      );

      if (newBooking) {
        // Automatically send booking confirmation SMS via Express backend POST /api/bookings
        const smsResult = await sendBookingConfirmationSMS({
          bookingDetails: {
            id: newBooking.id,
            serviceName: `Slot ${activeSlot.number} (${location.name})`,
            date: `${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            slotNumber: activeSlot.number,
            locationName: location.name,
            endTime: projectedEndTime.toISOString(),
          },
          userPhone: phoneToUse,
          userName: user.name || 'Driver',
        });

        if (smsResult.success) {
          setSmsStatusMessage('Booking Confirmed! SMS sent to your registered phone number.');
        } else {
          console.warn('[SMS Dispatch Note]:', smsResult.error);
        }

        setTimeout(() => {
          setIsProcessing(false);
          onSuccess(newBooking);
        }, 500);
      } else {
        setIsProcessing(false);
      }
    } catch (err: any) {
      setIsProcessing(false);
      alert(`Booking process error: ${err?.message || 'Failed to complete booking'}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#142036] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[94vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 bg-[#12213A] text-white flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base">Reserve Your Smart Slot</h3>
            <p className="text-xs text-slate-300">{location.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Step 1: Visual Slot Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  1
                </span>
                <span>{t.selectSlot}</span>
              </label>

              {/* Floor Switcher */}
              <select
                value={selectedFloorId}
                onChange={(e) => {
                  setSelectedFloorId(e.target.value);
                  setSelectedSlotId('');
                }}
                className="text-xs font-semibold px-2 py-1 rounded-xl bg-slate-100 dark:bg-[#1A2840] text-slate-800 dark:text-white border-0 focus:ring-1 focus:ring-[#00E5FF]"
              >
                {location.floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name.split('(')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* First 4 Priority Slots Banner */}
            <div className="mb-2 p-2 rounded-xl bg-gradient-to-r from-cyan-500/15 via-blue-500/10 to-transparent border border-cyan-500/30 flex items-center justify-between text-[11px]">
              <span className="text-cyan-700 dark:text-[#00E5FF] font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.firstFourSlots}</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">ANPR Fast-Track</span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 p-3 bg-slate-50 dark:bg-[#101A2C] rounded-2xl border border-slate-200 dark:border-slate-800">
              {currentFloor?.slots.map((slot, sIdx) => {
                const isAvail = slot.status === 'available';
                const isSelected = activeSlot?.id === slot.id;
                const isFirst4 = sIdx < 4;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!isAvail}
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`relative p-2 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'border-[#00E5FF] bg-cyan-500/20 ring-2 ring-[#00E5FF] text-cyan-800 dark:text-[#00E5FF] font-bold shadow-md'
                        : isAvail
                        ? isFirst4
                          ? 'border-cyan-300 dark:border-cyan-500/40 bg-white dark:bg-[#14233D] text-slate-800 dark:text-white hover:border-[#00E5FF]'
                          : 'border-emerald-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-emerald-800 dark:text-emerald-300 hover:border-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 text-slate-400 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    {isFirst4 && isAvail && (
                      <span className="absolute -top-1.5 -left-1 px-1 py-0.2 rounded-full bg-amber-500 text-black text-[8px] font-extrabold shadow">
                        VIP
                      </span>
                    )}
                    <div className="font-mono text-xs font-bold">{slot.number}</div>
                    <div className="text-[9px] uppercase tracking-tight mt-0.5">
                      {slot.isEV ? '⚡ EV' : slot.type}
                    </div>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#00E5FF] text-black flex items-center justify-center text-[9px] font-bold">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {activeSlot && (
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Selected: <strong className="text-slate-900 dark:text-white">{activeSlot.number}</strong> ({currentFloor.name})</span>
                <span>Base: ₹{activeSlot.pricePerHour}/hr</span>
              </div>
            )}
          </div>

          {/* Step 2: Flexible Duration Selector (Type Minutes or Hours) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#101A2C] border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#12213A] dark:bg-[#2E9CCA] text-white text-[10px] flex items-center justify-center font-bold">
                  2
                </span>
                <span>Parking Duration</span>
              </label>

              {/* Mode Switcher: Minutes vs Hours */}
              <div className="flex items-center p-0.5 rounded-xl bg-slate-200 dark:bg-[#142036] border border-slate-300 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setDurationUnit('mins');
                    setDurationInput('60');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    durationUnit === 'mins'
                      ? 'bg-[#2E9CCA] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  Minutes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDurationUnit('hours');
                    setDurationInput('2');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    durationUnit === 'hours'
                      ? 'bg-[#2E9CCA] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  Hours
                </button>
              </div>
            </div>

            {/* Duration Input Field with Stepper Buttons */}
            <div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepChange(-1)}
                  className="w-10 h-10 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#1E2D48] dark:hover:bg-[#25395c] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-base active:scale-95 transition-all shadow-sm"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <div className="relative flex-1">
                  <input
                    type="number"
                    min={durationUnit === 'mins' ? '5' : '0.25'}
                    max={durationUnit === 'mins' ? '1440' : '24'}
                    step={durationUnit === 'mins' ? '5' : '0.5'}
                    value={durationInput}
                    onChange={(e) => setDurationInput(e.target.value)}
                    className="w-full py-2 px-3 text-center rounded-xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-700 font-bold text-sm text-[#12213A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2E9CCA]"
                    placeholder={durationUnit === 'mins' ? 'Enter minutes' : 'Enter hours'}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {durationUnit === 'mins' ? 'mins' : 'hrs'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleStepChange(1)}
                  className="w-10 h-10 rounded-xl bg-white hover:bg-slate-100 dark:bg-[#1E2D48] dark:hover:bg-[#25395c] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-base active:scale-95 transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-6 gap-1.5">
              {durationUnit === 'mins'
                ? [15, 30, 45, 60, 90, 120].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDurationInput(String(m))}
                      className={`py-1.5 px-1 rounded-xl text-xs font-bold transition-all border text-center ${
                        parseInt(durationInput) === m
                          ? 'bg-[#2E9CCA] text-white border-[#2E9CCA] shadow-sm'
                          : 'bg-white dark:bg-[#142036] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA]/50'
                      }`}
                    >
                      {m}m
                    </button>
                  ))
                : [1, 2, 3, 4, 6, 8].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDurationInput(String(h))}
                      className={`py-1.5 px-1 rounded-xl text-xs font-bold transition-all border text-center ${
                        parseFloat(durationInput) === h
                          ? 'bg-[#2E9CCA] text-white border-[#2E9CCA] shadow-sm'
                          : 'bg-white dark:bg-[#142036] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA]/50'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
            </div>

            {/* Schedule Info Line */}
            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-[#2E9CCA]" />
                <span>Total Time: <strong className="text-slate-900 dark:text-white">{totalMinutes} mins</strong> ({effectiveDurationHours} hrs)</span>
              </span>
              <span>Valid till: <strong className="text-[#2FAE7B] font-mono">{projectedEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>
            </div>
          </div>

          {/* Step 3: Vehicle Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2">
              <span className="w-5 h-5 rounded-full bg-[#12213A] dark:bg-[#2E9CCA] text-white text-[10px] flex items-center justify-center font-bold">
                3
              </span>
              <span>Vehicle for Automatic ANPR Entry</span>
            </label>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1D4E8F]/15 text-[#1D4E8F] dark:text-[#2E9CCA] flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono font-bold text-sm text-[#12213A] dark:text-white">
                    {currentVehicle.plateNumber}
                  </div>
                  <div className="text-xs text-slate-500">
                    {currentVehicle.nickname} · {currentVehicle.type.toUpperCase()}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#2FAE7B] bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                ANPR Linked
              </span>
            </div>
          </div>

          {/* Step 4: SMS Alert Notification Phone Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#12213A] dark:bg-[#2E9CCA] text-white text-[10px] flex items-center justify-center font-bold">
                  4
                </span>
                <span>Twilio SMS Alert Mobile Number</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400">Confirmation & 10m Alert</span>
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4 text-[#2E9CCA]" />
              </div>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+919876543210"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-[#12213A] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#2E9CCA]"
              />
            </div>
            {(!phoneInput || phoneInput === '+91' || phoneInput.length < 8) && (
              <p className="text-[11px] text-amber-500 dark:text-amber-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                <span>Please enter your phone number to receive the booking SMS confirmation.</span>
              </p>
            )}
          </div>

          {/* Step 5: Payment Method */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2">
              <span className="w-5 h-5 rounded-full bg-[#12213A] dark:bg-[#2E9CCA] text-white text-[10px] flex items-center justify-center font-bold">
                5
              </span>
              <span>Payment Option</span>
            </label>

            <div className="grid grid-cols-3 gap-2">
              {/* UPI Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                  paymentMethod === 'upi'
                    ? 'border-[#2E9CCA] bg-[#EBF7FC] dark:bg-[#1E2D48] ring-2 ring-[#2E9CCA] text-[#1D4E8F] dark:text-[#2E9CCA]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Smartphone className="w-4 h-4 mb-0.5 text-[#2E9CCA]" />
                <span className="text-xs font-bold">UPI / GPay</span>
                <span className="text-[10px] text-slate-500">Instant</span>
              </button>

              {/* Card Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                  paymentMethod === 'card'
                    ? 'border-[#2E9CCA] bg-[#EBF7FC] dark:bg-[#1E2D48] ring-2 ring-[#2E9CCA] text-[#1D4E8F] dark:text-[#2E9CCA]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-slate-700 dark:text-slate-300'
                }`}
              >
                <CreditCard className="w-4 h-4 mb-0.5 text-[#2E9CCA]" />
                <span className="text-xs font-bold">Card</span>
                <span className="text-[10px] text-slate-500">Credit/Debit</span>
              </button>

              {/* Wallet Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('wallet')}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                  paymentMethod === 'wallet'
                    ? 'border-[#2E9CCA] bg-[#EBF7FC] dark:bg-[#1E2D48] ring-2 ring-[#2E9CCA] text-[#1D4E8F] dark:text-[#2E9CCA]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Wallet className="w-4 h-4 mb-0.5 text-[#2FAE7B]" />
                <span className="text-xs font-bold">VP Wallet</span>
                <span className="text-[10px] font-bold text-[#2FAE7B]">₹{user.walletBalance}</span>
              </button>
            </div>
          </div>

          {/* Pricing Breakdown Card */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#1A2942] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Base Parking ({totalMinutes} mins · {effectiveDurationHours} hrs × ₹{hourlyBase}/hr)</span>
              <span>₹{baseTotal}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>GST (18% Digital Parking Tax)</span>
              <span>₹{taxGst}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-sm text-[#12213A] dark:text-white">
              <span>Total Payable</span>
              <span className="font-mono text-base text-[#1D4E8F] dark:text-[#2E9CCA]">₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Sticky Confirm Button */}
        <div className="p-4 bg-white dark:bg-[#142036] border-t border-slate-200 dark:border-slate-800 space-y-2">
          {smsStatusMessage && (
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-500 flex-shrink-0" />
              <span>{smsStatusMessage}</span>
            </div>
          )}

          <button
            onClick={handleConfirm}
            disabled={isProcessing || !activeSlot}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#2FAE7B] hover:bg-[#279469] active:scale-98 text-white font-semibold text-sm shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Confirming Booking & Dispatching SMS...</span>
              </span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Pay ₹{grandTotal} & Confirm ({totalMinutes} mins · Slot {activeSlot?.number})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
