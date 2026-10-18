import React, { useState, useEffect } from 'react';
import {
  X,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Car,
  Sparkles,
  Camera,
  Upload,
  RefreshCw,
  Check,
  Copy,
  FileCheck2,
} from 'lucide-react';
import { Booking } from '../../types';
import { useParking } from '../../context/ParkingContext';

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
  const { bookings, activeBooking, user, t } = useParking();

  const [scanMode, setScanMode] = useState<'camera' | 'upload' | 'select'>('camera');
  const [scannedResult, setScannedResult] = useState<Booking | null>(initialBooking || activeBooking || null);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [manualCode, setManualCode] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (initialBooking) {
      setScannedResult(initialBooking);
      setIsScanning(false);
    } else if (isOpen && !scannedResult) {
      setIsScanning(true);
      // Simulate automatic scanner finding a valid pass after 1.4s
      const timer = setTimeout(() => {
        const candidate = activeBooking || bookings[0] || null;
        if (candidate) {
          setScannedResult(candidate);
          setIsScanning(false);
        }
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialBooking]);

  if (!isOpen) return null;

  const handleSelectBookingToScan = (b: Booking) => {
    setIsScanning(true);
    setTimeout(() => {
      setScannedResult(b);
      setIsScanning(false);
    }, 600);
  };

  const handleManualScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;

    setIsScanning(true);
    setTimeout(() => {
      const found = bookings.find(
        (b) =>
          b.id.toUpperCase().includes(manualCode.trim().toUpperCase()) ||
          b.vehiclePlate.toUpperCase().includes(manualCode.trim().toUpperCase()) ||
          b.qrCodeData.toUpperCase().includes(manualCode.trim().toUpperCase())
      );

      if (found) {
        setScannedResult(found);
      } else {
        // Build mock booking from QR code string
        const fallbackBooking: Booking = {
          id: manualCode.toUpperCase().startsWith('VP-') ? manualCode.toUpperCase() : `VP-${Math.floor(1000 + Math.random() * 9000)}`,
          locationId: 'loc-sit',
          locationName: 'Srinivas Institute of Technology, Mangaluru',
          locationAddress: 'Valachil Campus, Mangaluru, Karnataka 574143',
          slotNumber: 'Slot 01 (VIP Bay)',
          floorName: 'Main Campus Ground Bay',
          vehiclePlate: user.vehicles[0]?.plateNumber || 'KA 19 AB 2024',
          vehicleNickname: 'Verified Vehicle',
          vehicleType: 'car',
          startTime: new Date().toISOString(),
          endTime: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
          durationHours: 3,
          baseAmount: 60,
          taxAmount: 10.8,
          totalAmount: 70.8,
          paymentMethod: 'upi',
          status: 'active',
          qrCodeData: manualCode,
          extendedCount: 0,
          createdAt: new Date().toISOString(),
        };
        setScannedResult(fallbackBooking);
      }
      setIsScanning(false);
    }, 500);
  };

  const handleCopyDetails = () => {
    if (!scannedResult) return;
    const info = `VisionPark Pass #${scannedResult.id}\nFacility: ${scannedResult.locationName}\nSlot: ${scannedResult.slotNumber}\nVehicle: ${scannedResult.vehiclePlate}\nValid: ${new Date(scannedResult.startTime).toLocaleTimeString()} to ${new Date(scannedResult.endTime).toLocaleTimeString()}\nAmount: ₹${scannedResult.totalAmount}\nStatus: ${scannedResult.status.toUpperCase()}`;
    navigator.clipboard.writeText(info).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#0E1726] border border-cyan-500/30 rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.8),0_0_40px_rgba(0,229,255,0.15)] text-white overflow-hidden flex flex-col my-auto max-h-[94vh]">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0C1527] via-[#14233D] to-[#0C1527] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 flex items-center justify-center shadow-sm">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                <span>{t.qrScanTitle}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-bold">
                  AI OCR LIVE
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">{t.qrScanSubtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="px-5 pt-3 pb-2 grid grid-cols-3 gap-2 bg-[#09101C] border-b border-white/5 text-xs">
          <button
            type="button"
            onClick={() => {
              setScanMode('camera');
              setIsScanning(true);
              setTimeout(() => {
                setScannedResult(activeBooking || bookings[0] || null);
                setIsScanning(false);
              }, 1200);
            }}
            className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              scanMode === 'camera'
                ? 'bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Camera</span>
          </button>

          <button
            type="button"
            onClick={() => setScanMode('select')}
            className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              scanMode === 'select'
                ? 'bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Select Pass</span>
          </button>

          <button
            type="button"
            onClick={() => setScanMode('upload')}
            className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              scanMode === 'upload'
                ? 'bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-white/5'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Code / Image</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Camera Viewfinder Screen Simulation */}
          {scanMode === 'camera' && (
            <div className="relative rounded-2xl overflow-hidden bg-black border border-cyan-500/30 aspect-video flex flex-col items-center justify-center shadow-inner">
              {/* Camera background grid & HUD */}
              <div className="absolute inset-0 bg-cyber-grid opacity-20" />
              
              {/* Glowing Corner HUD Brackets */}
              <div className="absolute w-44 h-44 rounded-2xl border-2 border-dashed border-[#00E5FF]/60 flex items-center justify-center">
                <div className="w-36 h-36 border border-emerald-400/40 rounded-xl relative flex items-center justify-center">
                  {/* Laser Scanline */}
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent shadow-[0_0_12px_#00E5FF] animate-scanline" />
                  <QrCode className="w-16 h-16 text-white/20 animate-pulse" />
                </div>
              </div>

              {/* HUD Status Text */}
              <div className="absolute bottom-3 inset-x-0 text-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-cyan-500/40 text-[11px] font-mono text-[#00E5FF] shadow-lg">
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Detecting SmartPass 2D Barcode...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Pass Verified & Decoded</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          )}

          {/* Upload / Manual Input Mode */}
          {scanMode === 'upload' && (
            <form onSubmit={handleManualScan} className="space-y-3">
              <div className="p-4 rounded-2xl bg-white/5 border border-dashed border-cyan-500/30 text-center">
                <Upload className="w-8 h-8 text-[#00E5FF] mx-auto mb-1.5 opacity-80" />
                <p className="text-xs font-semibold text-slate-200">
                  Drop Parking Pass QR Screenshot or Enter Code
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Supports VisionPark FastPass, FASTag QR & Gate Access Keys
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. VP-9482 or KA 19 AB 2024"
                  className="flex-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs hover:opacity-90 transition-opacity"
                >
                  Decode
                </button>
              </div>
            </form>
          )}

          {/* Select Booking Pass Mode */}
          {scanMode === 'select' && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Select from System Reservations:
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {bookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBookingToScan(b)}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      scannedResult?.id === b.id
                        ? 'bg-cyan-500/15 border-cyan-500/60 ring-1 ring-cyan-500'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#00E5FF]">#{b.id}</span>
                        <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {b.slotNumber}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5 truncate max-w-[220px]">
                        {b.locationName}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {b.vehiclePlate} · {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-400 block">
                        ₹{b.totalAmount}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {b.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scanned Result Details Card */}
          {scannedResult && !isScanning && (
            <div className="rounded-3xl bg-gradient-to-b from-[#14233D] to-[#0F1B30] border border-cyan-500/30 p-4 space-y-3.5 shadow-xl animate-fade-in">
              {/* Header Badge */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white">
                      {t.qrScanDetails}
                    </h4>
                    <p className="text-[10px] font-mono text-[#00E5FF]">
                      PASS #{scannedResult.id} · {t.validPass}
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold uppercase">
                  ● {scannedResult.status}
                </span>
              </div>

              {/* Slot & Location Highlight */}
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                    {t.slotDetails}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono font-black text-xl text-[#00E5FF]">
                      {scannedResult.slotNumber}
                    </span>
                    {(scannedResult.slotNumber.includes('01') ||
                      scannedResult.slotNumber.includes('02') ||
                      scannedResult.slotNumber.includes('03') ||
                      scannedResult.slotNumber.includes('04')) && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                        ★ VIP Bay
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-300 block">{scannedResult.floorName}</span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                    Authorized Vehicle
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 border border-white/20 font-mono font-bold text-xs text-white mt-0.5 shadow-sm">
                    <Car className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{scannedResult.vehiclePlate}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {scannedResult.vehicleNickname}
                  </span>
                </div>
              </div>

              {/* Verified Legal Identity Badge */}
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] text-emerald-300/80 block">
                      {t.verifiedIdentity}
                    </span>
                    <span className="font-bold text-white text-xs">
                      {user.aadhaarVerifiedName || user.name}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                  {user.aadhaarNumber ? `Aadhaar: ${user.aadhaarNumber.slice(-9)}` : 'UIDAI Verified ✓'}
                </span>
              </div>

              {/* Times & Location Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>{t.entryTime}</span>
                  </div>
                  <div className="font-bold text-white text-xs">
                    {new Date(scannedResult.startTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(scannedResult.startTime).toLocaleDateString()}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>{t.exitTime}</span>
                  </div>
                  <div className="font-bold text-white text-xs">
                    {new Date(scannedResult.endTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Duration: {scannedResult.durationHours} hrs
                  </div>
                </div>
              </div>

              {/* Location Address */}
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2 text-xs">
                <MapPin className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="font-bold text-white block truncate">
                    {scannedResult.locationName}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {scannedResult.locationAddress}
                  </span>
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1 text-xs">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Base Fare ({scannedResult.durationHours} hrs)</span>
                  <span className="font-mono">₹{scannedResult.baseAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>GST (18% Digital Parking Tax)</span>
                  <span className="font-mono">₹{scannedResult.taxAmount.toFixed(2)}</span>
                </div>
                <div className="pt-1.5 border-t border-white/10 flex justify-between items-center text-xs font-bold text-white">
                  <span>{t.totalPaid} ({scannedResult.paymentMethod.toUpperCase()})</span>
                  <span className="font-mono text-base text-emerald-400 font-black">
                    ₹{scannedResult.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Cryptographic Digital Signature & Gate Clearance Badge */}
              <div className="p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-center">
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#00E5FF] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.digitalVerification}</span>
                </div>
                <p className="text-[9px] font-mono text-slate-400 mt-0.5">
                  RAW HASH: {scannedResult.qrCodeData}
                </p>
              </div>
            </div>
          )}

          {copied && (
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold text-center border border-emerald-500/30">
              Pass information copied to clipboard!
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-[#09101C] border-t border-white/10 flex gap-2">
          <button
            onClick={handleCopyDetails}
            className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Details'}</span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md transition-all text-center"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
