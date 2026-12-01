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
    <div className="bg-[#1E293B] rounded-[16px] p-5 border border-[#334155] space-y-5 text-[#F1F5F9]">
      <div>
        <h3 className="font-semibold text-base text-[#F1F5F9]">
          Gate Security QR Pass & License Plate Validator
        </h3>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Scan driver QR passes or enter license plate numbers at security gate kiosks.
        </p>
      </div>

      {/* Live Gate Barrier Status Banner */}
      <div
        className={`p-3.5 rounded-[12px] border transition-all flex items-center justify-between ${
          isGateOpen
            ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]'
            : 'bg-[#0F172A] border-[#334155] text-[#94A3B8]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isGateOpen ? 'bg-[#22C55E] animate-pulse' : 'bg-[#EF4444]'
            }`}
          />
          <span className="font-mono font-medium text-xs text-[#F1F5F9]">{gateStatusText}</span>
        </div>
        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase ${
            isGateOpen
              ? 'bg-[#22C55E] text-[#0F172A]'
              : 'bg-[#334155] text-[#94A3B8]'
          }`}
        >
          {isGateOpen ? 'BARRIER OPEN' : 'BARRIER CLOSED'}
        </span>
      </div>

      <div className="space-y-3">
        {/* Scanner Form Input */}
        <div className="p-4 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-3">
          <label className="block text-xs font-medium text-[#F1F5F9]">
            Manual Barcode / QR / Plate Entry
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <QrCode className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
              <input
                type="text"
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                placeholder="Scan QR or enter plate (e.g. MH 02 CZ 4481)"
                className="w-full pl-9 pr-3 py-2.5 rounded-[12px] border border-[#334155] bg-[#1E293B] text-xs font-mono text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#F5A524]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleValidate();
                }}
              />
            </div>
            <button
              onClick={() => handleValidate()}
              className="min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#F5A524] text-[#1A1203] font-medium text-xs hover:bg-[#D97706] transition-colors"
            >
              Validate
            </button>
          </div>

          {/* Validation Result Box */}
          {scanResult && (
            <div
              className={`p-3.5 rounded-[12px] border text-xs animate-fade-in ${
                scanResult.success
                  ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]'
                  : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold mb-1">
                {scanResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                ) : (
                  <AlertOctagon className="w-4 h-4 text-[#EF4444]" />
                )}
                <span>{scanResult.success ? 'ACCESS GRANTED' : 'ACCESS DENIED'}</span>
              </div>
              <p className="text-[11px] opacity-90">{scanResult.message}</p>
            </div>
          )}
        </div>

        {/* Quick Test Valid Passes Tray */}
        <div className="p-4 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2">
          <label className="block text-xs font-medium text-[#F1F5F9] mb-1">
            Active Driver Passes (Quick Test)
          </label>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {activeBookings.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-3 text-center">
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
                  className="w-full p-2.5 rounded-[12px] bg-[#1E293B] border border-[#334155] hover:border-[#F5A524] text-left text-xs flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Car className="w-3.5 h-3.5 text-[#F5A524]" />
                    <span className="font-mono font-medium text-[#F1F5F9]">{b.vehiclePlate}</span>
                    <span className="text-[#94A3B8]">· Slot {b.slotNumber}</span>
                  </div>
                  <span className="text-[11px] text-[#F5A524] font-medium group-hover:underline flex items-center gap-0.5">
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
