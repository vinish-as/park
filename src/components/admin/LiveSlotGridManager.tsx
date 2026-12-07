import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { SlotStatus, ParkingSlot } from '../../types';
import { Zap, Car, Bike, Wrench, CheckCircle2, RefreshCw, X, Layers } from 'lucide-react';

export const LiveSlotGridManager: React.FC = () => {
  const { activeLocation, toggleSlotStatus, cameraState, isMongoConnected } = useParking();
  const isLiveTelemetry = cameraState.connected || isMongoConnected;
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0);
  const [inspectedSlot, setInspectedSlot] = useState<ParkingSlot | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'occupied' | 'reserved'>('all');

  const currentFloor = activeLocation.floors[selectedFloorIdx] || activeLocation.floors[0];

  const filteredSlots = currentFloor.slots.filter((s) => {
    if (statusFilter === 'all') return true;
    return s.status === statusFilter;
  });

  const availableCount = currentFloor.slots.filter((s) => s.status === 'available').length;
  const reservedCount = currentFloor.slots.filter((s) => s.status === 'reserved').length;
  const occupiedCount = currentFloor.slots.filter((s) => s.status === 'occupied').length;

  const cycleStatus = (currentStatus: SlotStatus): SlotStatus => {
    if (currentStatus === 'available') return 'reserved';
    if (currentStatus === 'reserved') return 'occupied';
    if (currentStatus === 'occupied') return 'maintenance';
    return 'available';
  };

  return (
    <div className="bg-[#1E293B] rounded-[18px] p-4 border border-[#334155] shadow-sm space-y-3.5 select-none">
      {/* Header & Controls */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[15px] text-[#F1F5F9] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#F5A524]" />
              <span>Live Slot Bay Matrix</span>
            </h3>
            <p className="text-[11.5px] text-[#94A3B8]">
              {activeLocation.name} · Tap any slot to inspect or toggle
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {!isLiveTelemetry && (
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-[6px] bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
                Offline
              </span>
            )}
            <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-[6px] bg-[#0F172A] border border-[#334155] text-[#F5A524]">
              {filteredSlots.length} slots
            </span>
          </div>
        </div>

        {!isLiveTelemetry && activeLocation.id === 'loc-sit' && (
          <div className="px-3 py-2 rounded-[10px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[11px]">
            Live camera &amp; MongoDB telemetry unavailable. Displaying local cached slot state.
          </div>
        )}

        {/* Floor Selection Tabs */}
        {activeLocation.floors.length > 1 && (
          <div className="flex items-center gap-1.5 p-1 bg-[#0F172A] rounded-[12px] border border-[#334155] overflow-x-auto no-scrollbar">
            {activeLocation.floors.map((floor, idx) => (
              <button
                key={floor.id}
                type="button"
                onClick={() => {
                  setSelectedFloorIdx(idx);
                  setInspectedSlot(null);
                }}
                className={`flex-1 min-w-[100px] px-2.5 py-1.5 rounded-[9px] text-[11.5px] font-medium transition-colors text-center truncate ${
                  idx === selectedFloorIdx
                    ? 'bg-[#F5A524] text-[#1A1203] font-semibold shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {floor.name.split('(')[0].trim()}
              </button>
            ))}
          </div>
        )}

        {/* Live Slot Stats Summary Bar */}
        <div className="flex items-center justify-between text-[11px] font-medium bg-[#0F172A] px-3 py-1.5 rounded-[10px] border border-[#334155]">
          <span className="text-[#22C55E] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            {availableCount} Available
          </span>
          <span className="text-[#F5A524] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#F5A524]" />
            {reservedCount} Reserved
          </span>
          <span className="text-[#EF4444] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            {occupiedCount} Occupied
          </span>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(['all', 'available', 'reserved', 'occupied'] as const).map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatusFilter(filter)}
            className={`px-2.5 py-1 rounded-[8px] text-[11px] font-semibold uppercase tracking-wider transition-colors flex-shrink-0 ${
              statusFilter === filter
                ? 'bg-[#F5A524] text-[#1A1203]'
                : 'bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Mobile-Arranged Slot Matrix Grid (2 Columns, spacious & clear) */}
      <div className="grid grid-cols-2 gap-2.5 p-2.5 bg-[#0F172A] rounded-[16px] border border-[#334155]">
        {filteredSlots.map((slot) => {
          const isAvail = slot.status === 'available';
          const isOcc = slot.status === 'occupied';
          const isRes = slot.status === 'reserved';
          const isMaint = slot.status === 'maintenance';
          const isInspected = inspectedSlot?.id === slot.id;

          const statusColor = isAvail
            ? '#22C55E'
            : isRes
            ? '#F5A524'
            : isOcc
            ? '#EF4444'
            : '#94A3B8';

          return (
            <div
              key={slot.id}
              onClick={() => setInspectedSlot(slot)}
              className={`p-3 rounded-[12px] border transition-all cursor-pointer flex flex-col justify-between min-h-[96px] ${
                isInspected ? 'ring-2 ring-[#F5A524] scale-[1.02]' : ''
              } ${
                isAvail
                  ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E] hover:border-[#22C55E]'
                  : isRes
                  ? 'bg-[#F5A524]/10 border-[#F5A524]/40 text-[#F5A524] hover:border-[#F5A524]'
                  : isOcc
                  ? 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444] hover:border-[#EF4444]'
                  : 'bg-[#334155]/20 border-[#334155] text-[#94A3B8]'
              }`}
            >
              {/* Top Row: Slot ID & Vehicle Type */}
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[13px] text-[#F1F5F9]">
                  {slot.number}
                </span>
                <div className="flex items-center gap-1">
                  {slot.isEV && <Zap className="w-3.5 h-3.5 text-[#22C55E]" />}
                  {slot.type === 'bike' ? (
                    <Bike className="w-3.5 h-3.5 text-[#94A3B8]" />
                  ) : (
                    <Car className="w-3.5 h-3.5 text-[#94A3B8]" />
                  )}
                </div>
              </div>

              {/* Middle Row: Status Pill */}
              <div className="my-1.5">
                <span
                  style={{ color: statusColor }}
                  className="text-[10px] font-bold uppercase tracking-wider block"
                >
                  {isAvail ? 'AVAILABLE' : isRes ? 'RESERVED' : isOcc ? 'OCCUPIED' : 'MAINTENANCE'}
                </span>
                {slot.currentPlate && (
                  <span className="font-mono text-[9px] font-bold block truncate max-w-full text-[#F1F5F9] mt-0.5">
                    {slot.currentPlate}
                  </span>
                )}
              </div>

              {/* Bottom Row: Price & Quick Action */}
              <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8]">
                <span>₹{slot.pricePerHour}/hr</span>
                <span className="text-[9px] text-[#F5A524] underline">Inspect</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inspected Slot Quick Action Tray */}
      {inspectedSlot && (
        <div className="p-3.5 rounded-[16px] bg-[#0F172A] border border-[#F5A524]/60 space-y-3 animate-fade-in shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[10px] bg-[#F5A524] text-[#1A1203] font-mono font-bold text-xs flex items-center justify-center">
                {inspectedSlot.number}
              </div>
              <div>
                <h4 className="font-semibold text-[13px] text-[#F1F5F9]">
                  Slot {inspectedSlot.number} Controls
                </h4>
                <p className="text-[11px] text-[#94A3B8]">
                  Status: <span className="uppercase font-mono font-semibold text-[#F5A524]">{inspectedSlot.status}</span>
                  {inspectedSlot.currentPlate && ` · Plate: ${inspectedSlot.currentPlate}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInspectedSlot(null)}
              className="p-1 rounded-[8px] hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F1F5F9]"
              title="Close inspection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#334155]">
            <button
              type="button"
              onClick={() => {
                const nextStatus = cycleStatus(inspectedSlot.status);
                toggleSlotStatus(
                  activeLocation.id,
                  currentFloor.id,
                  inspectedSlot.id,
                  nextStatus
                );
                setInspectedSlot({ ...inspectedSlot, status: nextStatus });
              }}
              className="px-2.5 py-2 rounded-[10px] bg-[#1E293B] border border-[#334155] text-[11.5px] font-medium text-[#F1F5F9] hover:border-[#F5A524] flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#F5A524]" />
              <span>Cycle Status</span>
            </button>

            {inspectedSlot.status !== 'available' ? (
              <button
                type="button"
                onClick={() => {
                  toggleSlotStatus(activeLocation.id, currentFloor.id, inspectedSlot.id, 'available');
                  setInspectedSlot({ ...inspectedSlot, status: 'available', currentPlate: undefined });
                }}
                className="px-2.5 py-2 rounded-[10px] bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] text-[11.5px] font-medium hover:bg-[#22C55E]/25 flex items-center justify-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Force Free</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  toggleSlotStatus(activeLocation.id, currentFloor.id, inspectedSlot.id, 'maintenance');
                  setInspectedSlot({ ...inspectedSlot, status: 'maintenance' });
                }}
                className="px-2.5 py-2 rounded-[10px] bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-[11.5px] font-medium hover:bg-[#EF4444]/25 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Maintenance</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
