import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Clock,
  MapPin,
  Car,
  ShieldCheck,
  Zap,
  Sparkles,
  QrCode,
  Copy,
  Check,
  X,
  ExternalLink,
  ScanLine,
} from 'lucide-react';
import { Booking } from '../../types';
import { QRCodeDisplay } from './QRCodeDisplay';
import { useParking } from '../../context/ParkingContext';
import { QRScannerModal } from './QRScannerModal';

interface BookingReceiptModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingReceiptModal: React.FC<BookingReceiptModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  const { user, t } = useParking();
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  if (!isOpen || !booking) return null;

  const invoiceNumber = `INV-${booking.id}`;
  const transactionId = `TXN-${booking.id.replace(/[^0-9]/g, '') || '9482'}${booking.vehiclePlate.slice(-4).replace(/\s/g, '')}`;
  const cgst = (booking.taxAmount / 2).toFixed(2);
  const sgst = (booking.taxAmount / 2).toFixed(2);

  const isFirstFourSlot =
    booking.slotNumber.includes('01') ||
    booking.slotNumber.includes('02') ||
    booking.slotNumber.includes('03') ||
    booking.slotNumber.includes('04') ||
    booking.slotNumber.startsWith('A-01') ||
    booking.slotNumber.startsWith('A-02') ||
    booking.slotNumber.startsWith('A-03') ||
    booking.slotNumber.startsWith('A-04');

  const handlePrint = () => {
    window.print();
  };

  const handleCopyPassDetails = () => {
    const text = `VisionPark Receipt #${booking.id}\nFacility: ${booking.locationName}\nSlot: ${booking.slotNumber} (${booking.floorName})\nVehicle: ${booking.vehiclePlate}\nDuration: ${booking.durationHours} hrs\nAmount Paid: ₹${booking.totalAmount}\nPass QR Code: ${booking.qrCodeData}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadReceipt = () => {
    setDownloadSuccess(true);
    const invoiceContent = `
================================================================
          VISIONPARK TECHNOLOGIES PRIVATE LIMITED
       GSTIN: 29AAACV4481P1Z9 | SAC Code: 997212
               SMART MOBILITY & PARKING
================================================================
TAX INVOICE & OFFICIAL DIGITAL CONTACTLESS PASS
Invoice No  : ${invoiceNumber}
Date & Time : ${new Date(booking.createdAt || booking.startTime).toLocaleString()}
Booking Ref : #${booking.id}
Status      : ${booking.status.toUpperCase()}
Aadhaar ID  : ${user.aadhaarNumber || '7841-XXXX-4410'} (UIDAI VERIFIED ✓)
Cardholder  : ${user.aadhaarVerifiedName || user.name}
----------------------------------------------------------------
FACILITY & PARKING BAY DETAILS:
Location    : ${booking.locationName}
Address     : ${booking.locationAddress}
Slot Number : ${booking.slotNumber} ${isFirstFourSlot ? '[VIP PRIORITY BAY]' : ''}
Level/Floor : ${booking.floorName}
Vehicle No  : ${booking.vehiclePlate} (${booking.vehicleType.toUpperCase()})
Vehicle Tag : ${booking.vehicleNickname}
----------------------------------------------------------------
SCHEDULE:
Entry / Start Time : ${new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
Exit / Valid Until : ${new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
Duration Reserved  : ${booking.durationHours} Hour(s)
----------------------------------------------------------------
FINANCIAL BREAKDOWN (INR):
Base Parking Charges   : ₹${booking.baseAmount.toFixed(2)}
CGST (9.0%)            : ₹${cgst}
SGST (9.0%)            : ₹${sgst}
----------------------------------------------------------------
TOTAL AMOUNT PAID      : ₹${booking.totalAmount.toFixed(2)}
Payment Mode           : ${booking.paymentMethod.toUpperCase()}
Transaction Reference  : ${transactionId}
QR Code Entry String   : ${booking.qrCodeData}
================================================================
ANPR FASTag & QR Automated Gate Verification Active.
Thank you for parking smart with VisionPark!
================================================================
    `.trim();

    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VisionPark_Receipt_${booking.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-fade-in print:p-0 print:bg-white">
        <div className="relative w-full max-w-md bg-white dark:bg-[#1E293B] rounded-[16px] shadow-xl border border-[#DDE5EC] dark:border-[#334155] overflow-hidden my-auto max-h-[94vh] flex flex-col text-[#0B1F3A] dark:text-[#F1F5F9]">
          {/* Modal Top Bar */}
          <div className="px-5 py-3.5 bg-[#0B1F3A] text-white flex items-center justify-between border-b border-white/10 print:hidden">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[8px] bg-[#0E9F8E] text-white font-bold flex items-center justify-center text-xs">
                P
              </div>
              <div>
                <h3 className="font-semibold text-sm leading-tight text-white flex items-center gap-1.5">
                  <span>{t.receipt}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white font-mono">
                    GST-INVOICE
                  </span>
                </h3>
                <p className="text-[10px] text-white/70 font-mono">#{invoiceNumber}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Receipt Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 print:overflow-visible print:p-6" id="printable-receipt">
            {/* Header Stamp */}
            <div className="text-center pb-3 border-b border-[#DDE5EC] dark:border-[#334155]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0E9F8E]/10 text-[#0E9F8E] border border-[#0E9F8E]/30 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.validPass}</span>
              </div>
              <h4 className="font-semibold text-base text-[#0B1F3A] dark:text-[#F1F5F9]">
                VisionPark Technologies Pvt. Ltd.
              </h4>
              <p className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] font-mono">
                GSTIN: 29AAACV4481P1Z9 · SAC: 997212 (Smart Parking Services)
              </p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <span
                  className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                    booking.status === 'active'
                      ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] border-[#0E9F8E]/30'
                      : booking.status === 'confirmed'
                      ? 'bg-[#0E9F8E]/10 text-[#0E9F8E] border-[#0E9F8E]/30'
                      : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  ● {booking.status.toUpperCase()}
                </span>
                <span className="text-[11px] font-mono text-[#5B6B7C] dark:text-[#94A3B8]">
                  {new Date(booking.createdAt || booking.startTime).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Scannable QR Code Pass Box */}
            <div className="p-4 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-center">
              <div className="inline-block mx-auto cursor-pointer" onClick={() => setShowQRScanner(true)}>
                <QRCodeDisplay
                  value={booking.qrCodeData}
                  size={165}
                  showScanline={booking.status === 'active' || booking.status === 'confirmed'}
                  label={`GATE PASS · ${booking.slotNumber}`}
                  sublabel="Tap to verify & inspect booking"
                />
              </div>

              {/* Instant Scan / Verify QR Pass Trigger */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowQRScanner(true)}
                  className="w-full min-h-[44px] py-2.5 px-3 rounded-[12px] bg-[#0E9F8E]/10 hover:bg-[#0E9F8E]/20 border border-[#0E9F8E]/30 text-[#0E9F8E] font-medium text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <ScanLine className="w-4 h-4 text-[#0E9F8E]" />
                  <span>{t.scanToVerify}</span>
                </button>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="border-t border-dashed border-[#DDE5EC] dark:border-[#334155] my-2" />

            {/* Reserved Slot & Driver Details */}
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] uppercase tracking-wider block font-medium">
                    {t.slotDetails}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono font-bold text-xl text-[#0E9F8E]">
                      {booking.slotNumber}
                    </span>
                    {isFirstFourSlot && (
                      <span className="px-1.5 py-0.5 rounded-[6px] bg-[#F5A524]/20 text-[#F5A524] border border-[#F5A524]/30 text-[10px] font-semibold">
                        ★ Priority Bay
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#5B6B7C] dark:text-[#94A3B8] block font-medium">
                    {booking.floorName}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] uppercase tracking-wider block font-medium">
                    Authorized Vehicle
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] font-mono font-semibold text-xs text-[#0B1F3A] dark:text-[#F1F5F9] mt-0.5">
                    <Car className="w-3.5 h-3.5 text-[#0E9F8E]" />
                    <span>{booking.vehiclePlate}</span>
                  </div>
                  <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] block mt-0.5">{booking.vehicleNickname}</span>
                </div>
              </div>

              {/* Aadhaar Verified Driver Card */}
              <div className="p-2.5 rounded-[12px] bg-[#0E9F8E]/10 border border-[#0E9F8E]/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0E9F8E]" />
                  <div>
                    <span className="text-[11px] text-[#0E9F8E] font-medium block">
                      {t.verifiedIdentity}
                    </span>
                    <span className="font-semibold text-[#0B1F3A] dark:text-[#F1F5F9] text-xs">
                      {user.aadhaarVerifiedName || user.name}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#0E9F8E] bg-[#0E9F8E]/20 px-2 py-0.5 rounded-[6px]">
                  {user.aadhaarNumber ? `Aadhaar: ${user.aadhaarNumber.slice(-9)}` : 'UIDAI Verified ✓'}
                </span>
              </div>

              {/* Booking Schedule & Location */}
              <div className="space-y-2 px-1">
                <div className="flex items-start justify-between py-1 border-b border-[#DDE5EC] dark:border-[#334155]">
                  <span className="text-[#5B6B7C] dark:text-[#94A3B8] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0E9F8E]" />
                    <span>Location</span>
                  </span>
                  <span className="font-medium text-[#0B1F3A] dark:text-[#F1F5F9] text-right max-w-[200px]">
                    {booking.locationName}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-[#DDE5EC] dark:border-[#334155]">
                  <span className="text-[#5B6B7C] dark:text-[#94A3B8] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#0E9F8E]" />
                    <span>{t.duration}</span>
                  </span>
                  <span className="font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                    {booking.durationHours} Hour(s) ({new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-[#DDE5EC] dark:border-[#334155]">
                  <span className="text-[#5B6B7C] dark:text-[#94A3B8]">Payment Ref</span>
                  <span className="font-mono font-medium text-[#0B1F3A] dark:text-[#F1F5F9] uppercase">
                    {booking.paymentMethod} · {transactionId}
                  </span>
                </div>
              </div>

              {/* Tax Invoice Breakdown */}
              <div className="p-3 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] space-y-1.5">
                <div className="flex justify-between text-[#5B6B7C] dark:text-[#94A3B8]">
                  <span>Base Parking Charge</span>
                  <span className="font-mono text-[#0B1F3A] dark:text-[#F1F5F9]">₹{booking.baseAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#5B6B7C] dark:text-[#94A3B8] text-[11px]">
                  <span>CGST (9%)</span>
                  <span className="font-mono text-[#0B1F3A] dark:text-[#F1F5F9]">₹{cgst}</span>
                </div>
                <div className="flex justify-between text-[#5B6B7C] dark:text-[#94A3B8] text-[11px]">
                  <span>SGST (9%)</span>
                  <span className="font-mono text-[#0B1F3A] dark:text-[#F1F5F9]">₹{sgst}</span>
                </div>
                <div className="pt-2 border-t border-[#DDE5EC] dark:border-[#334155] flex justify-between items-center text-sm font-semibold text-[#0B1F3A] dark:text-[#F1F5F9]">
                  <span>{t.totalPaid}</span>
                  <span className="font-mono font-bold text-base text-[#0E9F8E]">
                    ₹{booking.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notifications */}
            {copied && (
              <div className="p-2.5 rounded-[12px] bg-[#0E9F8E]/10 text-[#0E9F8E] text-xs font-medium flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Pass details copied to clipboard!</span>
              </div>
            )}

            {downloadSuccess && (
              <div className="p-2.5 rounded-[12px] bg-[#0E9F8E]/10 text-[#0E9F8E] text-xs font-medium flex items-center justify-center gap-1.5">
                <Download className="w-4 h-4" />
                <span>Official receipt downloaded!</span>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-white dark:bg-[#1E293B] border-t border-[#DDE5EC] dark:border-[#334155] space-y-2 print:hidden">
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={handlePrint}
                className="min-h-[44px] py-2.5 px-2 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <Printer className="w-3.5 h-3.5 text-[#0E9F8E]" />
                <span>{t.printReceipt}</span>
              </button>

              <button
                onClick={handleDownloadReceipt}
                className="min-h-[44px] py-2.5 px-2 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-[#0E9F8E]" />
                <span>{t.downloadReceipt}</span>
              </button>

              <button
                onClick={handleCopyPassDetails}
                className="min-h-[44px] py-2.5 px-2 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-[#0B1F3A] dark:text-[#F1F5F9] font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#0E9F8E]" /> : <Copy className="w-3.5 h-3.5 text-[#0E9F8E]" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-full min-h-[44px] py-3 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-sm transition-all text-center shadow-none"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      {/* QR Scanner Sub-Modal */}
      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        initialBooking={booking}
      />
    </>
  );
};
