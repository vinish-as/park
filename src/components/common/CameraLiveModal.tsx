import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import {
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Server,
  Zap,
  Car,
  Bike,
  Wifi,
  ExternalLink,
} from 'lucide-react';
import {
  DEFAULT_PROXY_ENDPOINT,
  DEFAULT_LAN_URL,
  DEFAULT_LOCAL_URL,
} from '../../utils/cameraService';

interface CameraLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CameraLiveModal: React.FC<CameraLiveModalProps> = ({ isOpen, onClose }) => {
  const { cameraState, updateCameraUrl, refreshCameraFeed, testCameraUrl } = useParking();

  const [inputUrl, setInputUrl] = useState(cameraState.url);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleApplyUrl = async (targetUrl: string) => {
    setInputUrl(targetUrl);
    setTesting(true);
    setTestResult(null);
    const res = await testCameraUrl(targetUrl);
    setTesting(false);
    setTestResult(res);
    if (res.success) {
      updateCameraUrl(targetUrl);
      await refreshCameraFeed();
    }
  };

  const handleManualTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    setTesting(true);
    setTestResult(null);
    const res = await testCameraUrl(inputUrl.trim());
    setTesting(false);
    setTestResult(res);
    if (res.success) {
      updateCameraUrl(inputUrl.trim());
      await refreshCameraFeed();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#121E31] w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#16253D]">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                cameraState.connected
                  ? 'bg-emerald-500/10 text-emerald-500 ring-2 ring-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-500 ring-2 ring-rose-500/20'
              }`}
            >
              <Camera className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Python AI Camera Telemetry
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    cameraState.connected
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cameraState.connected ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'
                    }`}
                  />
                  {cameraState.connected ? 'LIVE STREAM CONNECTED' : 'OFFLINE'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Direct live slot feed from Flask WSGI server (port 5000)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Real-time Telemetry Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#16253D] border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Car className="w-4 h-4 text-emerald-500" />
                <span>Car Slots</span>
              </div>
              <div className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {cameraState.carOccupied} <span className="text-xs font-normal text-slate-400">/ {cameraState.carTotal} occupied</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#16253D] border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Bike className="w-4 h-4 text-cyan-500" />
                <span>Bike Slots</span>
              </div>
              <div className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {cameraState.bikeOccupied} <span className="text-xs font-normal text-slate-400">/ {cameraState.bikeTotal} occupied</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#16253D] border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Sync Latency</span>
              </div>
              <div className="text-xl font-display font-bold text-slate-900 dark:text-white">
                {cameraState.latencyMs ?? 14} <span className="text-xs font-normal text-slate-400">ms</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#16253D] border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <RefreshCw className="w-4 h-4 text-purple-500" />
                <span>Last Polled</span>
              </div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white truncate">
                {cameraState.lastUpdated || 'Connecting...'}
              </div>
            </div>
          </div>

          {/* Connection URL Switcher */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Camera Server Link / Endpoint
            </label>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleApplyUrl(DEFAULT_PROXY_ENDPOINT)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  cameraState.url === DEFAULT_PROXY_ENDPOINT
                    ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white border-transparent'
                    : 'bg-white dark:bg-[#16253D] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                Vite Proxy ({DEFAULT_PROXY_ENDPOINT})
              </button>

              <button
                type="button"
                onClick={() => handleApplyUrl(DEFAULT_LOCAL_URL)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  cameraState.url === DEFAULT_LOCAL_URL
                    ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white border-transparent'
                    : 'bg-white dark:bg-[#16253D] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                Localhost ({DEFAULT_LOCAL_URL})
              </button>

              <button
                type="button"
                onClick={() => handleApplyUrl(DEFAULT_LAN_URL)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  cameraState.url === DEFAULT_LAN_URL
                    ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white border-transparent'
                    : 'bg-white dark:bg-[#16253D] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                LAN IP ({DEFAULT_LAN_URL})
              </button>
            </div>

            {/* Custom URL Form */}
            <form onSubmit={handleManualTest} className="flex gap-2">
              <div className="relative flex-1">
                <Server className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="http://127.0.0.1:5000 or http://10.75.109.66:5000"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#16253D] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2E9CCA]"
                />
              </div>
              <button
                type="submit"
                disabled={testing}
                className="px-4 py-2.5 rounded-xl bg-[#2E9CCA] hover:bg-[#268bb6] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-60"
              >
                {testing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Connect Link</span>
                  </>
                )}
              </button>
            </form>

            {/* Test Feedback */}
            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  testResult.success
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Live Slots Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                Live Car Slots Matrix (Camera AI)
              </h4>
              <span className="text-xs text-slate-400">
                Auto-syncs every 1.5 seconds
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(cameraState.slots.length > 0
                ? cameraState.slots.filter((s) => s.kind === 'car')
                : Array.from({ length: 10 }, (_, i) => ({
                    id: i + 1,
                    kind: 'car' as const,
                    status: 'EMPTY' as const,
                    plate: null,
                  }))
              ).map((slot) => {
                const isOcc = slot.status === 'OCCUPIED';
                return (
                  <div
                    key={`cam-slot-${slot.id}`}
                    className={`p-2.5 rounded-xl border flex flex-col justify-between h-20 text-center transition-all ${
                      isOcc
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-300'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                      <span>Slot {slot.id < 10 ? `0${slot.id}` : slot.id}</span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOcc ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                    <div className="font-bold text-xs">
                      {isOcc ? 'OCCUPIED' : 'EMPTY'}
                    </div>
                    <div className="text-[10px] font-mono truncate text-slate-500 dark:text-slate-400">
                      {slot.plate || (isOcc ? 'Vehicle Detected' : 'Available')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#16253D] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Flask Server:</span>
            <a
              href="http://127.0.0.1:5000"
              target="_blank"
              rel="noreferrer"
              className="text-[#2E9CCA] hover:underline flex items-center gap-1 font-mono"
            >
              http://127.0.0.1:5000 <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
