import React, { useState, useEffect } from 'react';
import { useParking } from '../../context/ParkingContext';
import {
  Camera,
  Car,
  ShieldCheck,
  Zap,
  Activity,
  Sliders,
  Radio,
} from 'lucide-react';
import { CameraLiveModal } from '../common/CameraLiveModal';

export const AISimulatorView: React.FC = () => {
  const {
    activeLocation,
    gateLogs,
    isGateOpen,
    processGateScan,
    triggerGateOverride,
    toggleSlotStatus,
    cameraState,
  } = useParking();

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [simulatedPlate] = useState('MH 02 CZ 4481');
  const [detectionConfidence, setDetectionConfidence] = useState(98.6);
  const [fps, setFps] = useState(30);

  // Subtle real-time FPS jitter for realistic CCTV telemetry
  useEffect(() => {
    const timer = setInterval(() => {
      setFps(Math.floor(29 + Math.random() * 3));
      setDetectionConfidence(+(98.2 + Math.random() * 1.2).toFixed(1));
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const currentFloor = activeLocation.floors[0] || activeLocation.floors[0];

  // Handler to simulate an arriving vehicle at the ANPR gate
  const handleSimulateArrival = () => {
    processGateScan(simulatedPlate, 'entry');
  };

  // Handler to simulate car pulling into an empty spot (AI detects occupancy)
  const handleSimulateSlotArrival = () => {
    const availableSlot = currentFloor.slots.find((s) => s.status === 'available');
    if (availableSlot) {
      toggleSlotStatus(activeLocation.id, currentFloor.id, availableSlot.id, 'occupied');
    }
  };

  const handleSimulateSlotDeparture = () => {
    const occupiedSlot = currentFloor.slots.find((s) => s.status === 'occupied');
    if (occupiedSlot) {
      toggleSlotStatus(activeLocation.id, currentFloor.id, occupiedSlot.id, 'available');
    }
  };

  return (
    <div className="space-y-4 animate-fade-in text-[#F1F5F9]">
      {/* Live Python Camera Connection Banner */}
      <div className="p-3.5 rounded-[16px] bg-[#1E293B] border border-[#334155] flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                cameraState.connected
                  ? 'bg-[#22C55E]/15 text-[#22C55E]'
                  : 'bg-[#EF4444]/15 text-[#EF4444]'
              }`}
            >
              <Camera className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[13px] text-[#F1F5F9]">
                  Live Python Camera AI
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-[5px] text-[9.5px] font-bold ${
                    cameraState.connected
                      ? 'bg-[#22C55E]/15 text-[#22C55E]'
                      : 'bg-[#EF4444]/15 text-[#EF4444]'
                  }`}
                >
                  {cameraState.connected ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] font-mono truncate max-w-[200px]">
                {cameraState.url}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCameraModal(true)}
            className="px-2.5 py-1.5 rounded-[10px] bg-[#F5A524] text-[#1A1203] text-[11px] font-semibold flex items-center gap-1 hover:bg-[#D97706] transition-colors"
          >
            <Sliders className="w-3 h-3" />
            <span>Config</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono bg-[#0F172A] p-2 rounded-[10px] border border-[#334155]">
          <div>
            <span className="text-[#94A3B8] block">Cars</span>
            <span className="text-[#F1F5F9] font-bold">{cameraState.carOccupied}/{cameraState.carTotal}</span>
          </div>
          <div>
            <span className="text-[#94A3B8] block">Bikes</span>
            <span className="text-[#F1F5F9] font-bold">{cameraState.bikeOccupied}/{cameraState.bikeTotal}</span>
          </div>
          <div>
            <span className="text-[#94A3B8] block">Latency</span>
            <span className="text-[#22C55E] font-bold">{cameraState.latencyMs ?? 14}ms</span>
          </div>
        </div>
      </div>

      {/* Top Telemetry Strip (2x2 Grid for Mobile) */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-[12px] bg-[#1E293B] border border-[#334155] flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center shrink-0">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[#94A3B8] uppercase font-mono truncate">AI Model</div>
            <div className="font-mono font-bold text-[11px] text-[#22C55E] truncate">YOLOv8 v2.4</div>
          </div>
        </div>

        <div className="p-2.5 rounded-[12px] bg-[#1E293B] border border-[#334155] flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center shrink-0">
            <Camera className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[#94A3B8] uppercase font-mono truncate">Telemetry</div>
            <div className="font-mono font-bold text-[11px] text-[#F5A524] truncate">{fps} FPS · 14ms</div>
          </div>
        </div>

        <div className="p-2.5 rounded-[12px] bg-[#1E293B] border border-[#334155] flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[#94A3B8] uppercase font-mono truncate">ANPR OCR</div>
            <div className="font-mono font-bold text-[11px] text-purple-400 truncate">{detectionConfidence}%</div>
          </div>
        </div>

        <div className="p-2.5 rounded-[12px] bg-[#1E293B] border border-[#334155] flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-amber-500/15 text-[#F5A524] flex items-center justify-center shrink-0">
            <Zap className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[9.5px] text-[#94A3B8] uppercase font-mono truncate">Barrier</div>
            <div className={`font-mono font-bold text-[11px] truncate ${isGateOpen ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
              {isGateOpen ? 'OPEN' : 'LOCKED'}
            </div>
          </div>
        </div>
      </div>

      {/* Feed 1: Overhead CCTV Slot Occupancy Detection */}
      <div className="bg-[#1E293B] rounded-[16px] p-3.5 border border-[#334155] space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#334155]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
            <span className="font-mono font-semibold text-[11.5px] text-[#F1F5F9]">
              CAM 01 · OVERHEAD BAY MATRIX
            </span>
          </div>
          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[#0F172A] text-[#22C55E] border border-[#334155]">
            LIVE 1080p
          </span>
        </div>

        {/* 10 Live Slots Video HUD Grid (2 Rows of 5) */}
        <div className="grid grid-cols-5 gap-1.5 p-2 bg-[#0F172A] rounded-[12px] border border-[#334155]">
          {currentFloor.slots.slice(0, 10).map((slot) => {
            const isAvail = slot.status === 'available';
            const isOcc = slot.status === 'occupied';
            const isRes = slot.status === 'reserved';

            return (
              <div
                key={slot.id}
                className={`rounded-[8px] border p-1 text-center flex flex-col justify-between h-16 ${
                  isAvail
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                    : isRes
                    ? 'border-[#F5A524]/40 bg-[#F5A524]/10 text-[#F5A524]'
                    : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
                }`}
              >
                <span className="font-mono text-[8px] font-bold block truncate">
                  {slot.number.replace('Slot ', 'S-')}
                </span>

                <div className="my-auto">
                  {isAvail ? (
                    <span className="text-[7.5px] font-mono block opacity-70">FREE</span>
                  ) : (
                    <Car className="w-3 h-3 mx-auto" />
                  )}
                </div>

                <span className="text-[7px] font-mono uppercase font-bold block">
                  {isAvail ? 'EMPTY' : isRes ? 'RSVD' : 'FULL'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick Simulation Trigger Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleSimulateSlotArrival}
            className="py-2 px-2 rounded-[10px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-[11px] font-medium text-[#F1F5F9] transition-colors"
          >
            + Park Simulated Car
          </button>
          <button
            onClick={handleSimulateSlotDeparture}
            className="py-2 px-2 rounded-[10px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-[11px] font-medium text-[#F1F5F9] transition-colors"
          >
            - Free Occupied Slot
          </button>
        </div>
      </div>

      {/* Feed 2: ANPR Boom Barrier Gate Camera Feed */}
      <div className="bg-[#1E293B] rounded-[16px] p-3.5 border border-[#334155] space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#334155]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
            <span className="font-mono font-semibold text-[11.5px] text-[#F1F5F9]">
              CAM 02 · ANPR BARRIER GATE
            </span>
          </div>
          <span
            className={`text-[9.5px] font-mono px-2 py-0.5 rounded font-bold ${
              isGateOpen ? 'bg-[#22C55E] text-[#0F172A]' : 'bg-[#EF4444] text-white'
            }`}
          >
            {isGateOpen ? 'BARRIER OPEN' : 'LOCKED'}
          </span>
        </div>

        {/* ANPR Canvas View with Boom Barrier Graphic */}
        <div className="relative w-full rounded-[12px] bg-[#0F172A] border border-[#334155] p-3 space-y-3">
          {/* Visual Boom Barrier Animation */}
          <div className="relative w-full h-18 flex items-center justify-between px-3">
            {/* Gate Control Post */}
            <div className="flex flex-col items-center">
              <div className="w-6 h-16 rounded-[6px] bg-[#F5A524] border-2 border-[#0F172A] flex flex-col items-center justify-around py-1">
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    isGateOpen ? 'bg-[#22C55E]' : 'bg-[#EF4444]'
                  }`}
                />
                <div className="w-2.5 h-2.5 rounded-full bg-black/30" />
              </div>
              <div className="w-8 h-2 bg-[#334155] rounded-t mt-0.5" />
            </div>

            {/* Tilting Boom Barrier Arm */}
            <div className="flex-1 relative h-4 flex items-center ml-2">
              <div
                className={`h-3 w-full rounded-r-md border border-[#0F172A] transition-transform duration-700 origin-left ${
                  isGateOpen ? '-rotate-45 -translate-y-4' : 'rotate-0'
                }`}
                style={{
                  background:
                    'repeating-linear-gradient(45deg, #EF4444, #EF4444 10px, #FFFFFF 10px, #FFFFFF 20px)',
                }}
              />
            </div>
          </div>

          {/* Simulated Approaching Car & ANPR OCR Crosshairs */}
          <div className="p-2.5 rounded-[10px] bg-[#1E293B] border border-[#334155] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-[6px] bg-white text-black flex items-center justify-center">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[9px] text-[#94A3B8] font-mono">TARGET OCR PLATE</div>
                <div className="font-mono font-bold text-xs text-[#F5A524]">
                  {simulatedPlate}
                </div>
              </div>
            </div>

            <span className="text-[9.5px] font-mono text-[#22C55E] px-2 py-0.5 rounded bg-[#22C55E]/15 border border-[#22C55E]/30 font-bold">
              99.4% MATCH
            </span>
          </div>
        </div>

        {/* Gate Action Controls */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleSimulateArrival}
            className="py-2.5 px-2 rounded-[10px] bg-[#F5A524] hover:bg-[#D97706] text-xs font-semibold text-[#1A1203] transition-all"
          >
            Trigger ANPR Gate
          </button>
          <button
            onClick={() => triggerGateOverride('entry')}
            className="py-2.5 px-2 rounded-[10px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-xs font-medium text-[#F1F5F9] transition-colors"
          >
            Manual Barrier Lift
          </button>
        </div>
      </div>

      {/* Live Gate Event Stream Log */}
      <div className="bg-[#1E293B] rounded-[16px] p-3.5 border border-[#334155] space-y-2.5">
        <h4 className="font-semibold text-[13px] text-[#F1F5F9]">
          Live ANPR Gate Log Stream
        </h4>
        <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
          {gateLogs.slice(0, 8).map((log) => (
            <div
              key={log.id}
              className="p-2 rounded-[10px] bg-[#0F172A] border border-[#334155] flex items-center justify-between text-[11px]"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#94A3B8] text-[10px]">{log.timestamp}</span>
                <span className="font-mono font-bold text-[#F1F5F9]">
                  {log.plateNumber}
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded font-mono text-[9px] uppercase font-bold ${
                    log.type === 'entry' ? 'text-[#0E9F8E]' : 'text-purple-400'
                  }`}
                >
                  {log.type}
                </span>
              </div>

              <span
                className={`font-bold text-[9px] px-1.5 py-0.2 rounded ${
                  log.status === 'granted'
                    ? 'bg-[#22C55E]/15 text-[#22C55E]'
                    : 'bg-[#EF4444]/15 text-[#EF4444]'
                }`}
              >
                {log.status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Camera Live Modal */}
      <CameraLiveModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
      />
    </div>
  );
};
