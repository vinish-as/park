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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-fade-in print:p-0 print:bg-white">
        <div className="relative w-full max-w-md bg-white dark:bg-[#0E1726] rounded-3xl shadow-2xl border border-slate-200 dark:border-cyan-500/30 overflow-hidden my-auto max-h-[94vh] flex flex-col text-slate-800 dark:text-white">
          {/* Modal Top Bar */}
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#0C1527] via-[#14233D] to-[#0C1527] text-white flex items-center justify-between border-b border-white/10 print:hidden">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00E5FF] to-[#0099FF] text-black font-extrabold flex items-center justify-center text-xs shadow-md">
                VP
              </div>
              <div>
                <h3 className="font-display font-bold text-sm leading-tight text-white flex items-center gap-1.5">
                  <span>{t.receipt}</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 font-mono">
                    GST-INVOICE
                  </span>
                </h3>
                <p className="text-[10px] text-slate-400 font-mono">#{invoiceNumber}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Receipt Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 print:overflow-visible print:p-6" id="printable-receipt">
            {/* Header Stamp */}
            <div className="text-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-[#00E5FF] border border-cyan-200 dark:border-cyan-500/30 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.validPass}</span>
              </div>
              <h4 className="font-display font-black text-base text-slate-900 dark:text-white">
                VisionPark Technologies Pvt. Ltd.
              </h4>
              <p className="text-[10px] text-slate-500 font-mono">
                GSTIN: 29AAACV4481P1Z9 · SAC: 997212 (Smart Parking Services)
              </p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <span
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                    booking.status === 'active'
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300'
                      : booking.status === 'confirmed'
                      ? 'bg-blue-50 text-blue-600 border-blue-300 dark:bg-blue-950/40 dark:border-blue-700 dark:text-blue-300'
                      : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  ● {booking.status.toUpperCase()}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {new Date(booking.createdAt || booking.startTime).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Scannable QR Code Pass Box with Direct Inspector Button */}
            <div className="p-4 rounded-3xl bg-gradient-to-b from-slate-50 to-slate-100/70 dark:from-[#131F33] dark:to-[#0A1120] border border-slate-200 dark:border-cyan-500/30 text-center shadow-inner">
              <div className="inline-block mx-auto cursor-pointer" onClick={() => setShowQRScanner(true)}>
                <QRCodeDisplay
                  value={booking.qrCodeData}
                  size={165}
                  showScanline={booking.status === 'active' || booking.status === 'confirmed'}
                  label={`GATE PASS · ${booking.slotNumber}`}
                  sublabel="Click or tap to verify & inspect booking"
                />
              </div>

              {/* Instant Scan / Verify QR Pass Trigger */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowQRScanner(true)}
                  className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#00E5FF]/20 to-blue-500/20 hover:from-[#00E5FF]/30 hover:to-blue-500/30 border border-cyan-500/40 text-[#00E5FF] font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <ScanLine className="w-4 h-4 text-[#00E5FF]" />
                  <span>{t.scanToVerify}</span>
                </button>
              </div>
            </div>

            {/* Perforated Ticket Notches & Divider */}
            <div className="relative my-2">
              <div className="absolute -left-7 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200 dark:bg-[#070D18]" />
              <div className="border-t-2 border-dashed border-slate-200 dark:border-slate-700 mx-2" />
              <div className="absolute -right-7 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200 dark:bg-[#070D18]" />
            </div>

            {/* Reserved Slot & Driver Details */}
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-cyan-50/60 dark:bg-[#122038] border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    {t.slotDetails}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono font-black text-xl text-blue-700 dark:text-[#00E5FF]">
                      {booking.slotNumber}
                    </span>
                    {isFirstFourSlot && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[9px] font-bold">
                        ★ Priority Bay
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 block font-medium">
                    {booking.floorName}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                    Authorized Vehicle
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0E1726] border border-slate-300 dark:border-slate-600 font-mono font-bold text-xs text-slate-900 dark:text-white shadow-sm mt-0.5">
                    <Car className="w-3.5 h-3.5 text-cyan-500" />
                    <span>{booking.vehiclePlate}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{booking.vehicleNickname}</span>
                </div>
              </div>

              {/* Aadhaar Verified Driver Card */}
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="text-[10px] text-emerald-800 dark:text-emerald-300 font-semibold block">
                      {t.verifiedIdentity}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      {user.aadhaarVerifiedName || user.name}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded">
                  {user.aadhaarNumber ? `Aadhaar: ${user.aadhaarNumber.slice(-9)}` : 'UIDAI Verified ✓'}
                </span>
              </div>

              {/* Booking Schedule & Location */}
              <div className="space-y-1.5 px-1">
                <div className="flex items-start justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>Location</span>
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-white text-right max-w-[200px]">
                    {booking.locationName}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>{t.duration}</span>
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {booking.durationHours} Hour(s) ({new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Payment Ref</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-white uppercase">
                    {booking.paymentMethod} · {transactionId}
                  </span>
                </div>
              </div>

              {/* Tax Invoice Breakdown */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131F33] border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Base Parking Charge</span>
                  <span className="font-mono">₹{booking.baseAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>CGST (9%)</span>
                  <span className="font-mono">₹{cgst}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>SGST (9%)</span>
                  <span className="font-mono">₹{sgst}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-white">
                  <span>{t.totalPaid}</span>
                  <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
                    ₹{booking.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notifications */}
            {copied && (
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Pass details copied to clipboard!</span>
              </div>
            )}

            {downloadSuccess && (
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center justify-center gap-1.5">
                <Download className="w-4 h-4" />
                <span>Official receipt downloaded!</span>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-slate-50 dark:bg-[#09101C] border-t border-slate-200 dark:border-slate-800 space-y-2 print:hidden">
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={handlePrint}
                className="py-2.5 px-2 rounded-xl bg-white dark:bg-[#14233D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all"
              >
                <Printer className="w-3.5 h-3.5 text-cyan-500" />
                <span>{t.printReceipt}</span>
              </button>

              <button
                onClick={handleDownloadReceipt}
                className="py-2.5 px-2 rounded-xl bg-white dark:bg-[#14233D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all"
              >
                <Download className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t.downloadReceipt}</span>
              </button>

              <button
                onClick={handleCopyPassDetails}
                className="py-2.5 px-2 rounded-xl bg-white dark:bg-[#14233D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-blue-500" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md transition-all text-center"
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
