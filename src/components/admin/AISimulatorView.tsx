import React, { useState, useEffect } from 'react';
import { useParking } from '../../context/ParkingContext';
import {
  Camera,
  Car,
  ShieldCheck,
  Zap,
  Activity,
  Maximize2,
  RefreshCw,
  Volume2,
  Lock,
  Unlock,
  Sliders,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { CameraLiveModal } from '../common/CameraLiveModal';

export const AISimulatorView: React.FC = () => {
  const {
    activeLocation,
    gateLogs,
    isGateOpen,
    gateStatusText,
    processGateScan,
    triggerGateOverride,
    toggleSlotStatus,
    cameraState,
  } = useParking();

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [simulatedPlate, setSimulatedPlate] = useState('MH 02 CZ 4481');
  const [activeCam, setActiveCam] = useState<'overhead' | 'anpr_entry'>('overhead');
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
    <div className="space-y-5 animate-fade-in">
      {/* Live Python Camera Connection Banner */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              cameraState.connected
                ? 'bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 ring-2 ring-rose-500/30'
            }`}
          >
            <Camera className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-sm text-white">
                Live Python Camera Detection Feed
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1.5 ${
                  cameraState.connected
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    cameraState.connected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'
                  }`}
                />
                {cameraState.connected ? 'LIVE YOLOv8 ACTIVE' : 'OFFLINE'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Source: <span className="text-[#2E9CCA] font-semibold">{cameraState.url}</span> · Cars:{' '}
              <span className="text-white font-bold">{cameraState.carOccupied}/{cameraState.carTotal}</span> · Bikes:{' '}
              <span className="text-white font-bold">{cameraState.bikeOccupied}/{cameraState.bikeTotal}</span> · Latency:{' '}
              <span className="text-emerald-400 font-bold">{cameraState.latencyMs ?? 14}ms</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setShowCameraModal(true)}
            className="px-4 py-2 rounded-xl bg-[#2E9CCA] hover:bg-[#268bb6] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Configure Link</span>
          </button>
        </div>
      </div>
      {/* Top Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-[#2FAE7B] flex items-center justify-center">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Vision AI Engine</div>
            <div className="font-mono font-bold text-xs text-[#2FAE7B]">YOLOv8-ParkNet v2.4</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-[#2E9CCA] flex items-center justify-center">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Camera Telemetry</div>
            <div className="font-mono font-bold text-xs text-[#2E9CCA]">{fps} FPS · 14ms Latency</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">ANPR OCR Model</div>
            <div className="font-mono font-bold text-xs text-purple-400">{detectionConfidence}% Conf</div>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Boom Barrier</div>
            <div className={`font-mono font-bold text-xs ${isGateOpen ? 'text-[#2FAE7B]' : 'text-[#D9534F]'}`}>
              {isGateOpen ? 'OPEN (LIFTED)' : 'CLOSED (LOCKED)'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Dual Camera Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Feed 1: Overhead CCTV Slot Occupancy Detection */}
        <div className="bg-slate-950 rounded-3xl p-4 border border-slate-800 shadow-xl flex flex-col justify-between text-white">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-mono font-bold text-xs tracking-wider text-slate-200">
                CAM 01 · OVERHEAD LEVEL B1 MATRIX
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-emerald-400">
              LIVE 1080p 30FPS
            </span>
          </div>

          {/* Video / Bounding Box Simulation Canvas */}
          <div className="relative w-full min-h-64 rounded-2xl bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center p-3">
            {/* Grid Parking Bays (10 live slots: 5x2) */}
            <div className="w-full h-full grid grid-cols-5 grid-rows-2 gap-2">
              {currentFloor.slots.slice(0, 10).map((slot) => {
                const isAvail = slot.status === 'available';
                const isOcc = slot.status === 'occupied';
                const isRes = slot.status === 'reserved';

                return (
                  <div
                    key={slot.id}
                    className={`relative rounded-xl border-2 p-1.5 flex flex-col justify-between transition-all ${
                      isAvail
                        ? 'border-[#2FAE7B] bg-[#2FAE7B]/10 text-[#2FAE7B]'
                        : isRes
                        ? 'border-[#E8A33D] bg-[#E8A33D]/10 text-[#E8A33D]'
                        : 'border-[#D9534F] bg-[#D9534F]/10 text-[#D9534F]'
                    }`}
                  >
                    {/* Bounding Box YOLO Label */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[8.5px] font-bold px-1 rounded bg-black/70">
                        {slot.number}
                      </span>
                      <span className="text-[7.5px] font-mono opacity-80">
                        {isAvail ? 'VACANT' : 'CAR'}
                      </span>
                    </div>

                    {/* Center Vehicle or Empty space representation */}
                    <div className="text-center my-auto">
                      {isAvail ? (
                        <div className="text-[9px] font-mono font-semibold tracking-wider opacity-60">
                          EMPTY
                        </div>
                      ) : (
                        <div>
                          <Car className="w-4 h-4 mx-auto opacity-90 mb-0.5" />
                          <span className="font-mono text-[7.5px] font-bold block bg-black/60 px-1 py-0.2 rounded truncate">
                            {slot.currentPlate || 'KA 19 MG 4412'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Corner AI crosshairs */}
                    <div className="text-[7.5px] font-mono text-right opacity-60">
                      {isAvail ? 'FREE' : isRes ? 'RESERVED' : 'OCCUPIED'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Video HUD timestamp */}
            <div className="absolute bottom-2 left-3 text-[9px] font-mono text-white/50">
              {new Date().toISOString()} · AI MODEL CONF: 98.6%
            </div>
          </div>

          {/* Quick Simulation Trigger Buttons */}
          <div className="flex gap-2 mt-3 pt-3 border-t border-slate-800">
            <button
              onClick={handleSimulateSlotArrival}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>+ Park Simulated Car</span>
            </button>
            <button
              onClick={handleSimulateSlotDeparture}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>- Free Occupied Slot</span>
            </button>
          </div>
        </div>

        {/* Feed 2: ANPR Boom Barrier Gate Camera Feed */}
        <div className="bg-slate-950 rounded-3xl p-4 border border-slate-800 shadow-xl flex flex-col justify-between text-white">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-mono font-bold text-xs tracking-wider text-slate-200">
                CAM 02 · ANPR ENTRY GATE BARRIER
              </span>
            </div>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                isGateOpen ? 'bg-emerald-500 text-white animate-pulse' : 'bg-rose-500 text-white'
              }`}
            >
              {isGateOpen ? 'BARRIER OPEN' : 'BARRIER LOCKED'}
            </span>
          </div>

          {/* ANPR Canvas View with Boom Barrier Graphic */}
          <div className="relative w-full h-64 rounded-2xl bg-gradient-to-b from-slate-900 to-black overflow-hidden border border-slate-800 flex flex-col justify-between p-4">
            {/* Visual Boom Barrier Animation */}
            <div className="relative w-full h-32 flex items-center justify-between px-6">
              {/* Gate Control Post */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-24 rounded-lg bg-amber-500 border-2 border-slate-900 relative flex flex-col items-center justify-around py-2">
                  <div
                    className={`w-3.5 h-3.5 rounded-full border border-black ${
                      isGateOpen ? 'bg-emerald-400 shadow-[0_0_10px_#2FAE7B]' : 'bg-rose-600 shadow-[0_0_10px_#D9534F]'
                    }`}
                  />
                  <div className="w-3.5 h-3.5 rounded-full border border-black bg-amber-400 opacity-30" />
                  <div className="w-3.5 h-3.5 rounded-full border border-black bg-emerald-400 opacity-30" />
                </div>
                <div className="w-12 h-3 bg-slate-700 rounded-t mt-0.5" />
              </div>

              {/* Tilting Boom Barrier Arm */}
              <div className="flex-1 relative h-6 flex items-center">
                <div
                  className={`h-4 w-full rounded-r-lg border-2 border-slate-900 transition-transform duration-700 origin-left ${
                    isGateOpen ? '-rotate-60 -translate-y-6' : 'rotate-0'
                  }`}
                  style={{
                    background:
                      'repeating-linear-gradient(45deg, #D9534F, #D9534F 15px, #FFFFFF 15px, #FFFFFF 30px)',
                  }}
                />
              </div>
            </div>

            {/* Simulated Approaching Car & ANPR OCR Crosshairs */}
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-mono">TARGET PLATE OCR</div>
                  <div className="font-mono font-bold text-sm text-amber-300">
                    {simulatedPlate}
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-mono text-emerald-400 px-2 py-1 rounded bg-emerald-950 border border-emerald-800 font-bold">
                99.4% OCR MATCH
              </span>
            </div>
          </div>

          {/* Gate Action Controls */}
          <div className="flex gap-2 mt-3 pt-3 border-t border-slate-800">
            <button
              onClick={handleSimulateArrival}
              className="flex-1 py-2.5 rounded-xl bg-[#2FAE7B] hover:bg-[#279469] text-xs font-semibold text-white transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-98"
            >
              <span>Simulate Vehicle Arrival (ANPR Trigger)</span>
            </button>
            <button
              onClick={() => triggerGateOverride('entry')}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
              title="Manual Guard Override"
            >
              Manual Lift
            </button>
          </div>
        </div>
      </div>

      {/* Live Gate Event Stream Log */}
      <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h4 className="font-display font-bold text-sm text-[#12213A] dark:text-white mb-3">
          Live ANPR & QR Gate Activity Stream
        </h4>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {gateLogs.map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-slate-400 text-[11px]">{log.timestamp}</span>
                <span
                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${
                    log.type === 'entry'
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300'
                  }`}
                >
                  {log.type}
                </span>
                <span className="font-mono font-bold text-[#12213A] dark:text-white">
                  {log.plateNumber}
                </span>
                <span className="text-slate-500 text-[11px] hidden sm:inline">{log.reason}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-400">{log.confidence}%</span>
                <span
                  className={`font-bold text-[10px] px-2 py-0.5 rounded-full ${
                    log.status === 'granted'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  }`}
                >
                  {log.status.toUpperCase()}
                </span>
              </div>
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
