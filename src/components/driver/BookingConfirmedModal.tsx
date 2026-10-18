import React, { useState } from 'react';
import {
  CheckCircle2,
  Navigation,
  Calendar,
  Wallet,
  Share2,
  Car,
  Clock,
  MapPin,
  ArrowRight,
  Sparkles,
  FileText,
} from 'lucide-react';
import { Booking } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { BookingReceiptModal } from '../common/BookingReceiptModal';
import { useParking } from '../../context/ParkingContext';

interface BookingConfirmedModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToActive: () => void;
  onStartRouteNavigation: () => void;
}

export const BookingConfirmedModal: React.FC<BookingConfirmedModalProps> = ({
  booking,
  isOpen,
  onClose,
  onNavigateToActive,
  onStartRouteNavigation,
}) => {
  const { t } = useParking();
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  if (!isOpen || !booking) return null;

  const handleAddToCalendar = () => {
    alert(`Added booking #${booking.id} to Calendar with 15-minute advance reminder!`);
  };

  const handleAddToWallet = () => {
    alert(`Pass #${booking.id} added to Digital Wallet!`);
  };

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    booking.locationName + ' ' + booking.locationAddress
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#142036] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Confirmed Banner Header */}
        <div className="p-5 bg-gradient-to-br from-[#12213A] to-[#1D4E8F] text-white text-center relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-[#2FAE7B]/20 text-[#2FAE7B] border border-[#2FAE7B]/30 mx-auto flex items-center justify-center mb-2 shadow-inner">
            <CheckCircle2 className="w-7 h-7 animate-pulse" />
          </div>
          <h3 className="font-display font-bold text-lg">{t.bookingConfirmed}</h3>
          <p className="text-xs text-white/80 mt-0.5">Booking Ref: #{booking.id}</p>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Dominating High-Contrast Contactless QR Pass */}
          <div className="text-center">
            <div className="inline-block mx-auto">
              <QRCodeDisplay
                value={booking.qrCodeData}
                size={180}
                showScanline={true}
                label={`GATE ENTRY PASS · ${booking.slotNumber}`}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#2E9CCA]" />
              <span>Or drive up — ANPR camera will read plate automatically</span>
            </p>
          </div>

          {/* Real-time SMS Confirmation Alert Notice */}
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2.5 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <div className="text-[11px] leading-tight">
              <span className="font-bold">SMS Dispatched:</span> Confirmation text sent to your registered phone number! You'll also receive a reminder 10 mins before expiry.
            </div>
          </div>

          {/* Key Reservation Details Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
              <span className="text-slate-500">Reserved Slot</span>
              <span className="font-mono font-bold text-base text-[#1D4E8F] dark:text-[#2E9CCA]">
                {booking.slotNumber} ({booking.floorName})
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Facility</span>
              <span className="font-semibold text-[#12213A] dark:text-white truncate max-w-[200px]">
                {booking.locationName}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Authorized Plate</span>
              <span className="font-mono font-bold text-[#12213A] dark:text-white bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                {booking.vehiclePlate}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Duration</span>
              <span className="font-semibold text-[#12213A] dark:text-white">
                {booking.durationHours} Hours (Expires{' '}
                {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
              </span>
            </div>
          </div>

          {/* Auxiliary Action Chips: Navigation & Wallet */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onStartRouteNavigation}
              className="py-2.5 px-3 rounded-xl bg-[#EBF7FC] dark:bg-[#1E2D48] text-[#1D4E8F] dark:text-[#2E9CCA] font-semibold text-xs border border-[#2E9CCA]/30 flex items-center justify-center gap-1.5 hover:bg-[#d8eef8] transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>In-App Navigation</span>
            </button>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 hover:bg-slate-200 transition-colors"
            >
              <MapPin className="w-4 h-4 text-rose-500" />
              <span>Google Maps</span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleAddToCalendar}
              className="flex-1 py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1 hover:bg-slate-50"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Add to Calendar</span>
            </button>

            <button
              onClick={handleAddToWallet}
              className="flex-1 py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1 hover:bg-slate-50"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Apple / Google Pass</span>
            </button>
          </div>

          {/* View Official Tax Receipt & QR Pass button */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setShowReceiptModal(true)}
              className="py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-[#1E2D48] hover:bg-slate-100 dark:hover:bg-[#253757] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <FileText className="w-4 h-4 text-[#00E5FF]" />
              <span>{t.viewReceipt}</span>
            </button>

            <button
              onClick={() => setShowReceiptModal(true)}
              className="py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-[#00E5FF] border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#00E5FF]" />
              <span>{t.scanToVerify}</span>
            </button>
          </div>
        </div>

        {/* Primary Sticky Action CTA */}
        <div className="p-4 bg-white dark:bg-[#142036] border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              onClose();
              onNavigateToActive();
            }}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#12213A] dark:bg-[#2E9CCA] text-white font-semibold text-sm shadow-md hover:bg-[#1D4E8F] active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <span>Go to Active Parking Timer</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Official Tax Invoice & QR Pass Modal */}
      <BookingReceiptModal
        booking={booking}
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
      />
    </div>
  );
};
