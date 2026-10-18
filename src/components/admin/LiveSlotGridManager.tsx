import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { SlotStatus, ParkingSlot } from '../../types';
import { Zap, Car, Bike, Wrench, ShieldAlert, CheckCircle2, Search } from 'lucide-react';

export const LiveSlotGridManager: React.FC = () => {
  const { activeLocation, toggleSlotStatus } = useParking();
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0);
  const [inspectedSlot, setInspectedSlot] = useState<ParkingSlot | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'occupied' | 'reserved'>('all');

  const currentFloor = activeLocation.floors[selectedFloorIdx] || activeLocation.floors[0];

  const filteredSlots = currentFloor.slots.filter((s) => {
    if (statusFilter === 'all') return true;
    return s.status === statusFilter;
  });

  return (
    <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-base text-[#12213A] dark:text-white">
            Floor Slot Management & Real-Time Matrix
          </h3>
          <p className="text-xs text-slate-500">
            Click any spot to inspect details or toggle maintenance status.
          </p>
        </div>

        {/* Floor Selection Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#1E2D48] rounded-xl">
          {activeLocation.floors.map((floor, idx) => (
            <button
              key={floor.id}
              onClick={() => {
                setSelectedFloorIdx(idx);
                setInspectedSlot(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                idx === selectedFloorIdx
                  ? 'bg-white dark:bg-[#12213A] text-[#12213A] dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {floor.name.split('(')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'available', 'occupied', 'reserved'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${
              statusFilter === filter
                ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Slot Matrix Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 p-3.5 bg-slate-50 dark:bg-[#0E1726] rounded-2xl border border-slate-200 dark:border-slate-800">
        {filteredSlots.map((slot) => {
          const isAvail = slot.status === 'available';
          const isOcc = slot.status === 'occupied';
          const isRes = slot.status === 'reserved';
          const isMaint = slot.status === 'maintenance';
          const isInspected = inspectedSlot?.id === slot.id;

          return (
            <div
              key={slot.id}
              onClick={() => setInspectedSlot(slot)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer select-none text-center flex flex-col justify-between h-24 ${
                isInspected ? 'ring-2 ring-[#2E9CCA] scale-102' : ''
              } ${
                isAvail
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-300 hover:border-emerald-500'
                  : isRes
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 text-amber-900 dark:text-amber-300 hover:border-amber-500'
                  : isOcc
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-900 dark:text-rose-300 hover:border-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs">{slot.number}</span>
                {slot.isEV ? (
                  <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : slot.type === 'bike' ? (
                  <Bike className="w-3.5 h-3.5 opacity-60" />
                ) : (
                  <Car className="w-3.5 h-3.5 opacity-60" />
                )}
              </div>

              <div className="my-auto">
                <span className="text-[10px] uppercase font-bold tracking-tight block">
                  {isAvail ? 'AVAILABLE' : isRes ? 'RESERVED' : isOcc ? 'OCCUPIED' : 'MAINTENANCE'}
                </span>
                {slot.currentPlate && (
                  <span className="font-mono text-[9px] font-bold block truncate max-w-full text-slate-600 dark:text-slate-300">
                    {slot.currentPlate}
                  </span>
                )}
              </div>

              <div className="text-[9px] opacity-75 font-mono">₹{slot.pricePerHour}/hr</div>
            </div>
          );
        })}
      </div>

      {/* Inspected Slot Quick Action Tray */}
      {inspectedSlot && (
        <div className="p-4 rounded-2xl bg-[#EBF7FC] dark:bg-[#1A2942] border border-[#2E9CCA]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#12213A] text-[#2E9CCA] font-mono font-bold text-sm flex items-center justify-center">
              {inspectedSlot.number}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm text-[#12213A] dark:text-white">
                  Slot {inspectedSlot.number} · {currentFloor.name}
                </h4>
                <span className="text-xs uppercase font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-800 border">
                  {inspectedSlot.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {inspectedSlot.currentPlate ? `Occupied by: ${inspectedSlot.currentPlate}` : 'No vehicle currently occupying slot'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                toggleSlotStatus(
                  activeLocation.id,
                  currentFloor.id,
                  inspectedSlot.id,
                  inspectedSlot.status === 'maintenance' ? 'available' : 'maintenance'
                );
                setInspectedSlot(null);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{inspectedSlot.status === 'maintenance' ? 'Set Available' : 'Mark Maintenance'}</span>
            </button>

            {inspectedSlot.status !== 'available' && (
              <button
                onClick={() => {
                  toggleSlotStatus(activeLocation.id, currentFloor.id, inspectedSlot.id, 'available');
                  setInspectedSlot(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#2FAE7B] text-white text-xs font-semibold hover:bg-[#279469] flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Force Clear Slot</span>
              </button>
            )}

            <button
              onClick={() => setInspectedSlot(null)}
              className="px-2 py-1.5 rounded-xl text-slate-400 hover:text-slate-600 text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
