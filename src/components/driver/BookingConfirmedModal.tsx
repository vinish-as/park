import React, { useState } from 'react';
import {
  CheckCircle2,
  Navigation,
  Calendar,
  Wallet,
  MapPin,
  ArrowRight,
  FileText,
  X,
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
    alert(`Added booking #${booking.id} to Calendar with reminder!`);
  };

  const handleAddToWallet = () => {
    alert(`Pass #${booking.id} added to Digital Wallet!`);
  };

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    booking.locationName + ' ' + booking.locationAddress
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
      <div className="relative w-full max-w-md bg-white dark:bg-[#1E293B] rounded-[20px] shadow-sm border border-[#DDE5EC] dark:border-[#334155] max-h-[92vh] flex flex-col overflow-hidden text-[#0B1F3A] dark:text-[#F1F5F9]">
        {/* Confirmed Banner Header */}
        <div className="p-5 bg-[#F5F8FA] dark:bg-[#0F172A] border-b border-[#DDE5EC] dark:border-[#334155] text-center relative">
          <div className="w-12 h-12 rounded-[14px] bg-[#0E9F8E]/15 text-[#0E9F8E] dark:text-[#14B8A6] mx-auto flex items-center justify-center mb-2">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
            {t.bookingConfirmed}
          </h3>
          <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] mt-0.5">
            Ref: #{booking.id}
          </p>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] flex items-center justify-center text-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Large High-Contrast White QR Pass */}
          <div className="flex justify-center">
            <QRCodeDisplay
              value={booking.qrCodeData}
              size={220}
              showScanline={false}
              label={`ENTRY PASS · ${booking.slotNumber}`}
              sublabel={`Plate: ${booking.vehiclePlate}`}
            />
          </div>

          {/* Key Reservation Details Card */}
          <div className="p-4 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] space-y-2 text-[13px]">
            <div className="flex justify-between items-center pb-2 border-b border-[#DDE5EC] dark:border-[#334155]">
              <span className="text-[#5B6B7C] dark:text-[#94A3B8]">Reserved Slot</span>
              <span className="font-mono font-medium text-[16px] text-[#0E9F8E] dark:text-[#14B8A6]">
                {booking.slotNumber}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#5B6B7C] dark:text-[#94A3B8]">Facility</span>
              <span className="font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate max-w-[200px]">
                {booking.locationName}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#5B6B7C] dark:text-[#94A3B8]">Authorized Plate</span>
              <span className="font-mono font-medium text-[#0B1F3A] dark:text-[#F1F5F9] bg-white dark:bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-[#DDE5EC] dark:border-[#334155]">
                {booking.vehiclePlate}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#5B6B7C] dark:text-[#94A3B8]">Duration</span>
              <span className="font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                {booking.durationHours} Hours (Expires{' '}
                {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
              </span>
            </div>
          </div>

          {/* Action Buttons: Navigation & External Maps */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onStartRouteNavigation}
              className="min-h-[44px] py-2 px-3 rounded-[12px] bg-[#0E9F8E]/10 border border-[#0E9F8E]/30 text-[#0E9F8E] dark:text-[#14B8A6] font-medium text-[13px] flex items-center justify-center gap-1.5 hover:bg-[#0E9F8E]/20 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>In-App Guidance</span>
            </button>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] py-2 px-3 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-[13px] flex items-center justify-center gap-1.5 hover:border-[#0E9F8E] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#E5484D]" />
              <span>Google Maps</span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleAddToCalendar}
              className="flex-1 min-h-[40px] py-1.5 px-2 rounded-[10px] border border-[#DDE5EC] dark:border-[#334155] text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8] flex items-center justify-center gap-1 hover:text-[#0B1F3A]"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Add to Calendar</span>
            </button>

            <button
              onClick={handleAddToWallet}
              className="flex-1 min-h-[40px] py-1.5 px-2 rounded-[10px] border border-[#DDE5EC] dark:border-[#334155] text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8] flex items-center justify-center gap-1 hover:text-[#0B1F3A]"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Save to Wallet</span>
            </button>

            <button
              onClick={() => setShowReceiptModal(true)}
              className="flex-1 min-h-[40px] py-1.5 px-2 rounded-[10px] border border-[#DDE5EC] dark:border-[#334155] text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8] flex items-center justify-center gap-1 hover:text-[#0B1F3A]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Receipt</span>
            </button>
          </div>
        </div>

        {/* Primary CTA: Single main button */}
        <div className="p-4 bg-[#F5F8FA] dark:bg-[#0F172A] border-t border-[#DDE5EC] dark:border-[#334155]">
          <button
            onClick={onNavigateToActive}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-[14px] shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>View Active Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Booking Receipt Modal */}
      <BookingReceiptModal
        booking={booking}
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
      />
    </div>
  );
};
