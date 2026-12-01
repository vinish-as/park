import React, { useState, useEffect } from 'react';
import {
  X,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Car,
  Copy,
  Check,
} from 'lucide-react';
import { Booking } from '../../types';
import { useParking } from '../../context/ParkingContext';
import { QRCodeDisplay } from './QRCodeDisplay';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBooking?: Booking | null;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  initialBooking,
}) => {
  const { bookings, activeBooking, user } = useParking();

  const [scannedResult, setScannedResult] = useState<Booking | null>(initialBooking || activeBooking || null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (initialBooking) {
      setScannedResult(initialBooking);
    } else if (isOpen && !scannedResult) {
      const candidate = activeBooking || bookings[0] || null;
      if (candidate) {
        setScannedResult(candidate);
      }
    }
  }, [isOpen, initialBooking, activeBooking, bookings]);

  if (!isOpen) return null;

  const currentPass = scannedResult || activeBooking || bookings[0];

  const handleCopy = () => {
    if (!currentPass) return;
    const info = `VisionPark Gate Pass #${currentPass.id} · Slot: ${currentPass.slotNumber} · Plate: ${currentPass.vehiclePlate}`;
    navigator.clipboard.writeText(info).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in font-sans">
      {/* High-Contrast Large White Background Modal */}
      <div className="relative w-full max-w-[400px] bg-white text-[#0B1F3A] rounded-[20px] shadow-sm border border-[#DDE5EC] overflow-hidden my-auto p-6 sm:p-7 space-y-4">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F5F8FA] hover:bg-[#DDE5EC] text-[#5B6B7C] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title: High Contrast, clean, nothing competing for attention */}
        <div className="text-center pt-2">
          <h3 className="text-[20px] sm:text-[22px] font-medium text-[#0B1F3A] tracking-tight">
            Gate Entry & Exit Pass
          </h3>
          <p className="text-[14px] text-[#5B6B7C] mt-1">
            Hold this QR code up to the barrier scanner
          </p>
        </div>

        {/* Large, high contrast QR code display with pure white background */}
        {currentPass ? (
          <div className="flex flex-col items-center justify-center py-2">
            <QRCodeDisplay
              value={`VISIONPARK|${currentPass.id}|${currentPass.vehiclePlate}|${currentPass.slotNumber}`}
              size={240}
              showScanline={false}
              label={`PASS #${currentPass.id}`}
              sublabel={`Slot: ${currentPass.slotNumber}`}
            />

            {/* Crucial Vehicle Plate info */}
            <div className="w-full mt-4 p-3.5 rounded-[12px] bg-[#F5F8FA] border border-[#DDE5EC] flex items-center justify-between text-[14px]">
              <div>
                <span className="text-[12px] text-[#5B6B7C] block">Authorized Vehicle</span>
                <span className="font-mono font-medium text-[#0B1F3A] text-[16px]">
                  {currentPass.vehiclePlate}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[12px] text-[#5B6B7C] block">Valid Until</span>
                <span className="font-mono font-medium text-[#0B1F3A] text-[14px]">
                  {new Date(currentPass.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-[#5B6B7C] text-[14px]">
            No active pass available.
          </div>
        )}

        {/* Single Primary Action Button */}
        <div className="pt-2 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[44px] py-2 px-3 rounded-[12px] border border-[#DDE5EC] text-[14px] font-medium text-[#0B1F3A] hover:bg-[#F5F8FA] transition-colors flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-[#0E9F8E]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] py-2 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[14px] font-medium shadow-sm transition-colors text-center"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
