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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in font-sans">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#1E293B] rounded-t-[20px] sm:rounded-[20px] shadow-sm border border-[#DDE5EC] dark:border-[#334155] max-h-[94vh] flex flex-col overflow-hidden text-[#0B1F3A] dark:text-[#F1F5F9]">
        {/* Modal Header */}
        <div className="p-4 bg-[#F5F8FA] dark:bg-[#0F172A] border-b border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between">
          <div>
            <h3 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">Reserve Parking Slot</h3>
            <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">{location.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Step 1: Visual Slot Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#0E9F8E] text-white text-[10px] font-medium flex items-center justify-center">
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
                className="text-[12px] font-medium px-2 py-1 rounded-[8px] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] border border-[#DDE5EC] dark:border-[#334155] focus:outline-none"
              >
                {location.floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name.split('(')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 p-3 bg-[#F5F8FA] dark:bg-[#0F172A] rounded-[16px] border border-[#DDE5EC] dark:border-[#334155]">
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
                    className={`relative p-2 rounded-[12px] border text-center transition-colors ${
                      isSelected
                        ? 'border-[#0E9F8E] dark:border-[#14B8A6] bg-[#0E9F8E]/15 text-[#0E9F8E] dark:text-[#14B8A6] font-medium ring-1 ring-[#0E9F8E]'
                        : isAvail
                        ? 'border-[#DDE5EC] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E]'
                        : 'border-[#DDE5EC] dark:border-[#334155] bg-[#F5F8FA] dark:bg-[#0F172A] text-[#5B6B7C] dark:text-[#94A3B8] opacity-40 cursor-not-allowed'
                    }`}
                  >
                    {isFirst4 && isAvail && (
                      <span className="absolute -top-1.5 -left-1 px-1 py-0.2 rounded-full bg-[#F5A524] text-white text-[8px] font-medium">
                        VIP
                      </span>
                    )}
                    <div className="font-mono text-[12px] font-medium">{slot.number}</div>
                    <div className="text-[10px] text-[#5B6B7C] dark:text-[#94A3B8] uppercase mt-0.5">
                      {slot.isEV ? '⚡ EV' : slot.type}
                    </div>
                  </button>
                );
              })}
            </div>
            {activeSlot && (
              <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                <span>Selected: <strong className="text-[#0B1F3A] dark:text-[#F1F5F9]">{activeSlot.number}</strong></span>
                <span>Rate: ₹{activeSlot.pricePerHour}/hr</span>
              </div>
            )}
          </div>

          {/* Step 2: Duration Selector */}
          <div className="p-3.5 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#0E9F8E] text-white text-[10px] flex items-center justify-center font-medium">
                  2
                </span>
                <span>Parking Duration</span>
              </label>

              {/* Mode Switcher */}
              <div className="flex items-center p-0.5 rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155]">
                <button
                  type="button"
                  onClick={() => {
                    setDurationUnit('mins');
                    setDurationInput('60');
                  }}
                  className={`px-2.5 py-1 rounded-[8px] text-[11px] font-medium transition-colors ${
                    durationUnit === 'mins'
                      ? 'bg-[#0E9F8E] text-white'
                      : 'text-[#5B6B7C] dark:text-[#94A3B8]'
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
                  className={`px-2.5 py-1 rounded-[8px] text-[11px] font-medium transition-colors ${
                    durationUnit === 'hours'
                      ? 'bg-[#0E9F8E] text-white'
                      : 'text-[#5B6B7C] dark:text-[#94A3B8]'
                  }`}
                >
                  Hours
                </button>
              </div>
            </div>

            {/* Stepper */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStepChange(-1)}
                className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center justify-center font-medium hover:border-[#0E9F8E] transition-colors"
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
                  className="w-full py-2 px-3 text-center rounded-[12px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] font-medium text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#0E9F8E]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                  {durationUnit === 'mins' ? 'mins' : 'hrs'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleStepChange(1)}
                className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center justify-center font-medium hover:border-[#0E9F8E] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-6 gap-1.5">
              {durationUnit === 'mins'
                ? [15, 30, 45, 60, 90, 120].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDurationInput(String(m))}
                      className={`min-h-[36px] py-1 px-1 rounded-[10px] text-[12px] font-medium border text-center transition-colors ${
                        parseInt(durationInput) === m
                          ? 'bg-[#0E9F8E] text-white border-[#0E9F8E]'
                          : 'bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8] border-[#DDE5EC] dark:border-[#334155]'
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
                      className={`min-h-[36px] py-1 px-1 rounded-[10px] text-[12px] font-medium border text-center transition-colors ${
                        parseFloat(durationInput) === h
                          ? 'bg-[#0E9F8E] text-white border-[#0E9F8E]'
                          : 'bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8] border-[#DDE5EC] dark:border-[#334155]'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
            </div>

            <div className="flex items-center justify-between text-[12px] pt-1 border-t border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8]">
              <span>Duration: <strong className="text-[#0B1F3A] dark:text-[#F1F5F9]">{totalMinutes} mins</strong></span>
              <span>Valid till: <strong className="text-[#0E9F8E] dark:text-[#14B8A6]">{projectedEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>
            </div>
          </div>

          {/* Step 3: Vehicle Selector */}
          <div>
            <label className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center gap-1.5 mb-2">
              <span className="w-5 h-5 rounded-full bg-[#0E9F8E] text-white text-[10px] flex items-center justify-center font-medium">
                3
              </span>
              <span>Vehicle for ANPR Entry</span>
            </label>

            <div className="p-3.5 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono font-medium text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9]">
                    {currentVehicle.plateNumber}
                  </div>
                  <div className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                    {currentVehicle.nickname}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#0E9F8E] dark:text-[#14B8A6] bg-[#0E9F8E]/10 px-2 py-0.5 rounded-[6px]">
                ANPR Linked
              </span>
            </div>
          </div>

          {/* Step 4: SMS Alert Mobile */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-[#0E9F8E] text-white text-[10px] flex items-center justify-center font-medium">
                  4
                </span>
                <span>SMS Alert Mobile Number</span>
              </span>
              <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8]">Confirmation SMS</span>
            </label>

            <div className="relative">
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+919876543210"
                className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[14px] font-mono font-medium text-[#0B1F3A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#0E9F8E]"
              />
            </div>
          </div>

          {/* Step 5: Payment Option */}
          <div>
            <label className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center gap-1.5 mb-2">
              <span className="w-5 h-5 rounded-full bg-[#0E9F8E] text-white text-[10px] flex items-center justify-center font-medium">
                5
              </span>
              <span>Payment Option</span>
            </label>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`min-h-[44px] p-2.5 rounded-[12px] border text-center transition-colors flex flex-col items-center justify-center ${
                  paymentMethod === 'upi'
                    ? 'border-[#0E9F8E] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] font-medium'
                    : 'border-[#DDE5EC] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8]'
                }`}
              >
                <Smartphone className="w-4 h-4 mb-0.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
                <span className="text-[12px]">UPI</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`min-h-[44px] p-2.5 rounded-[12px] border text-center transition-colors flex flex-col items-center justify-center ${
                  paymentMethod === 'card'
                    ? 'border-[#0E9F8E] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] font-medium'
                    : 'border-[#DDE5EC] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8]'
                }`}
              >
                <CreditCard className="w-4 h-4 mb-0.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
                <span className="text-[12px]">Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('wallet')}
                className={`min-h-[44px] p-2.5 rounded-[12px] border text-center transition-colors flex flex-col items-center justify-center ${
                  paymentMethod === 'wallet'
                    ? 'border-[#0E9F8E] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] font-medium'
                    : 'border-[#DDE5EC] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8]'
                }`}
              >
                <Wallet className="w-4 h-4 mb-0.5 text-[#0E9F8E] dark:text-[#14B8A6]" />
                <span className="text-[12px]">Wallet</span>
                <span className="text-[10px]">₹{user.walletBalance}</span>
              </button>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="p-3.5 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[13px] space-y-1.5">
            <div className="flex justify-between text-[#5B6B7C] dark:text-[#94A3B8]">
              <span>Base Parking ({totalMinutes} mins)</span>
              <span>₹{baseTotal}</span>
            </div>
            <div className="flex justify-between text-[#5B6B7C] dark:text-[#94A3B8]">
              <span>GST (18%)</span>
              <span>₹{taxGst}</span>
            </div>
            <div className="pt-2 border-t border-[#DDE5EC] dark:border-[#334155] flex justify-between font-medium text-[15px] text-[#0B1F3A] dark:text-[#F1F5F9]">
              <span>Total Payable</span>
              <span className="text-[#0E9F8E] dark:text-[#14B8A6]">₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Sticky Confirm Button */}
        <div className="p-4 bg-white dark:bg-[#1E293B] border-t border-[#DDE5EC] dark:border-[#334155]">
          <button
            onClick={handleConfirm}
            disabled={isProcessing || !activeSlot}
            className="w-full min-h-[44px] py-2.5 px-6 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-[14px] shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <span>Confirming Booking...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Pay ₹{grandTotal} & Confirm ({activeSlot?.number})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
