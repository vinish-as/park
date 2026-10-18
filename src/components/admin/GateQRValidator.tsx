import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { QrCode, ShieldCheck, AlertOctagon, CheckCircle2, Search, ArrowRight, Car } from 'lucide-react';

export const GateQRValidator: React.FC = () => {
  const { bookings, processGateScan, isGateOpen, gateStatusText } = useParking();
  const [scanQuery, setScanQuery] = useState('');
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    bookingId?: string;
  } | null>(null);

  const activeBookings = bookings.filter((b) => b.status === 'active' || b.status === 'confirmed');

  const handleValidate = (queryToTest?: string) => {
    const code = queryToTest || scanQuery;
    if (!code.trim()) return;

    const result = processGateScan(code, 'entry');
    setScanResult({
      success: result.success,
      message: result.message,
      bookingId: result.booking?.id,
    });
  };

  return (
    <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div>
        <h3 className="font-display font-bold text-base text-[#12213A] dark:text-white">
          Gate Security QR Pass & License Plate Validator
        </h3>
        <p className="text-xs text-slate-500">
          Scan mobile driver QR passes or enter license plate numbers at security gate kiosks.
        </p>
      </div>

      {/* Live Gate Barrier Status Banner */}
      <div
        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
          isGateOpen
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200'
            : 'bg-slate-50 dark:bg-[#0E1726] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-3 h-3 rounded-full ${
              isGateOpen ? 'bg-[#2FAE7B] animate-ping' : 'bg-[#D9534F]'
            }`}
          />
          <span className="font-mono font-bold text-xs">{gateStatusText}</span>
        </div>
        <span
          className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
            isGateOpen
              ? 'bg-[#2FAE7B] text-white'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          {isGateOpen ? 'BARRIER UP (OPEN)' : 'BARRIER DOWN (CLOSED)'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Scanner Form Input */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-bold text-[#12213A] dark:text-white">
            Manual Barcode / QR / Plate Entry
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <QrCode className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                placeholder="Scan QR text or enter plate (e.g. MH 02 CZ 4481)"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#162235] text-xs font-mono text-[#12213A] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#2E9CCA]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleValidate();
                }}
              />
            </div>
            <button
              onClick={() => handleValidate()}
              className="px-4 py-2.5 rounded-xl bg-[#12213A] dark:bg-[#2E9CCA] text-white font-semibold text-xs hover:bg-[#1D4E8F] transition-all shadow-sm"
            >
              Validate
            </button>
          </div>

          {/* Validation Result Box */}
          {scanResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs animate-fade-in ${
                scanResult.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-900 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                {scanResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2FAE7B]" />
                ) : (
                  <AlertOctagon className="w-4 h-4 text-[#D9534F]" />
                )}
                <span>{scanResult.success ? 'ACCESS GRANTED' : 'ACCESS DENIED'}</span>
              </div>
              <p className="text-[11px] opacity-90">{scanResult.message}</p>
            </div>
          )}
        </div>

        {/* Quick Test Valid Passes Tray */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-2">
          <label className="block text-xs font-bold text-[#12213A] dark:text-white mb-1">
            Quick 1-Click Scanner Test (Active Driver Passes)
          </label>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {activeBookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                No active bookings. Book a slot in the Driver App to test here!
              </p>
            ) : (
              activeBookings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setScanQuery(b.vehiclePlate);
                    handleValidate(b.vehiclePlate);
                  }}
                  className="w-full p-2 rounded-xl bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-700 hover:border-[#2E9CCA] text-left text-xs flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Car className="w-3.5 h-3.5 text-[#2E9CCA]" />
                    <span className="font-mono font-bold">{b.vehiclePlate}</span>
                    <span className="text-slate-400">· Slot {b.slotNumber}</span>
                  </div>
                  <span className="text-[10px] text-[#1D4E8F] dark:text-[#2E9CCA] font-bold group-hover:underline flex items-center gap-0.5">
                    Test Scan <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
