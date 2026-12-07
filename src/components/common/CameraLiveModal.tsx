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
  getDefaultCameraEndpoint,
} from '../../utils/cameraService';

interface CameraLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CameraLiveModal: React.FC<CameraLiveModalProps> = ({ isOpen, onClose }) => {
  const { cameraState, isGuest, updateCameraUrl, refreshCameraFeed, testCameraUrl } = useParking();

  const [inputUrl, setInputUrl] = useState(cameraState.url);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const defaultEndpoint = getDefaultCameraEndpoint();
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1E293B] w-full max-w-[400px] rounded-[20px] shadow-2xl border border-[#334155] overflow-hidden flex flex-col max-h-[88vh] text-[#F1F5F9]">
        {/* Modal Header */}
        <div className="p-3.5 border-b border-[#334155] flex items-center justify-between bg-[#0F172A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                cameraState.connected
                  ? 'bg-[#22C55E]/15 text-[#22C55E] ring-1 ring-[#22C55E]/30'
                  : 'bg-[#EF4444]/15 text-[#EF4444] ring-1 ring-[#EF4444]/30'
              }`}
            >
              <Camera className="w-4 h-4 animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-semibold text-[13.5px] text-[#F1F5F9] truncate">
                  AI Camera Telemetry
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9.5px] font-bold ${
                    cameraState.connected
                      ? 'bg-[#22C55E]/15 text-[#22C55E]'
                      : 'bg-[#EF4444]/15 text-[#EF4444]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cameraState.connected ? 'bg-[#22C55E] animate-ping' : 'bg-[#EF4444]'
                    }`}
                  />
                  {cameraState.connected ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
              <p className="text-[10.5px] text-[#94A3B8] truncate">
                Flask WSGI stream (:5000)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#334155] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-3.5 space-y-3.5 overflow-y-auto no-scrollbar">
          {/* Real-time Telemetry Cards (2x2 Grid) */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-[12px] bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center gap-1.5 text-[#94A3B8] text-[10.5px] mb-0.5">
                <Car className="w-3.5 h-3.5 text-[#22C55E]" />
                <span>Car Slots</span>
              </div>
              <div className="text-base font-bold text-[#F1F5F9]">
                {cameraState.connected && cameraState.carTotal > 0
                  ? `${Math.max(0, cameraState.carTotal - cameraState.carOccupied)} available`
                  : 'Unavailable'}
                {cameraState.connected && cameraState.carTotal > 0 && (
                  <span className="text-[10px] font-normal text-[#94A3B8]">
                    {' '}· {cameraState.carOccupied}/{cameraState.carTotal} occupied
                  </span>
                )}
              </div>
            </div>

            <div className="p-2.5 rounded-[12px] bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center gap-1.5 text-[#94A3B8] text-[10.5px] mb-0.5">
                <Bike className="w-3.5 h-3.5 text-cyan-400" />
                <span>Bike Slots</span>
              </div>
              <div className="text-base font-bold text-[#F1F5F9]">
                {cameraState.connected && cameraState.bikeTotal > 0
                  ? `${Math.max(0, cameraState.bikeTotal - cameraState.bikeOccupied)} available`
                  : 'Unavailable'}
                {cameraState.connected && cameraState.bikeTotal > 0 && (
                  <span className="text-[10px] font-normal text-[#94A3B8]">
                    {' '}· {cameraState.bikeOccupied}/{cameraState.bikeTotal} occupied
                  </span>
                )}
              </div>
            </div>

            <div className="p-2.5 rounded-[12px] bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center gap-1.5 text-[#94A3B8] text-[10.5px] mb-0.5">
                <Zap className="w-3.5 h-3.5 text-[#F5A524]" />
                <span>Latency</span>
              </div>
              <div className="text-base font-bold text-[#22C55E]">
                {cameraState.latencyMs ?? 'N/A'} {cameraState.latencyMs !== undefined && (
                  <span className="text-[10px] font-normal text-[#94A3B8]">ms</span>
                )}
              </div>
            </div>

            <div className="p-2.5 rounded-[12px] bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center gap-1.5 text-[#94A3B8] text-[10.5px] mb-0.5">
                <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
                <span>Polled</span>
              </div>
              <div className="text-[11px] font-mono font-bold text-[#F1F5F9] truncate">
                {cameraState.lastUpdated || 'Connecting...'}
              </div>
            </div>
          </div>

          {/* Camera endpoint controls are only available outside Guest Mode. */}
          {!isGuest && (
          <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2">
            <label className="block text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
              Camera Server Link / Endpoint
            </label>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleApplyUrl(defaultEndpoint)}
                className={`px-2.5 py-1 rounded-[8px] text-[10px] font-semibold transition-all border ${
                  cameraState.url === defaultEndpoint
                    ? 'bg-[#F5A524] text-[#1A1203] border-[#F5A524]'
                    : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-[#F1F5F9]'
                }`}
              >
                {defaultEndpoint === DEFAULT_PROXY_ENDPOINT
                  ? `Proxy / Tunnel (${DEFAULT_PROXY_ENDPOINT})`
                  : 'Cloudflare Tunnel'}
              </button>

              {!isHttps && (
                <>
                  <button
                    type="button"
                    onClick={() => handleApplyUrl(DEFAULT_LOCAL_URL)}
                    className={`px-2.5 py-1 rounded-[8px] text-[10px] font-semibold transition-all border ${
                      cameraState.url === DEFAULT_LOCAL_URL
                        ? 'bg-[#F5A524] text-[#1A1203] border-[#F5A524]'
                        : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-[#F1F5F9]'
                    }`}
                  >
                    Localhost ({DEFAULT_LOCAL_URL})
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyUrl(DEFAULT_LAN_URL)}
                    className={`px-2.5 py-1 rounded-[8px] text-[10px] font-semibold transition-all border ${
                      cameraState.url === DEFAULT_LAN_URL
                        ? 'bg-[#F5A524] text-[#1A1203] border-[#F5A524]'
                        : 'bg-[#1E293B] text-[#94A3B8] border-[#334155] hover:text-[#F1F5F9]'
                    }`}
                  >
                    LAN IP ({DEFAULT_LAN_URL})
                  </button>
                </>
              )}
            </div>

            {/* Custom URL Form */}
            <form onSubmit={handleManualTest} className="flex gap-1.5 pt-1">
              <div className="relative flex-1">
                <Server className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="http://127.0.0.1:5000"
                  className="w-full pl-8 pr-2 py-1.5 rounded-[8px] text-[11px] font-mono bg-[#1E293B] border border-[#334155] text-[#F1F5F9] focus:outline-none focus:border-[#F5A524]"
                />
              </div>
              <button
                type="submit"
                disabled={testing}
                className="px-3 py-1.5 rounded-[8px] bg-[#F5A524] hover:bg-[#D97706] text-[#1A1203] font-semibold text-[11px] transition-colors flex items-center gap-1 disabled:opacity-60 shrink-0"
              >
                {testing ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Test...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3 h-3" />
                    <span>Link</span>
                  </>
                )}
              </button>
            </form>

            {/* Test Feedback */}
            {testResult && (
              <div
                className={`p-2 rounded-[8px] text-[11px] flex items-center gap-1.5 ${
                  testResult.success
                    ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                    : 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                )}
                <span className="truncate">{testResult.message}</span>
              </div>
            )}
          </div>
          )}

          {/* Live Slots Matrix (10 Slots in 2 Rows of 5) */}
          <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-xs text-[#F1F5F9]">
                Live Camera Bay Matrix (10 Slots)
              </h4>
              <span className="text-[10px] text-[#94A3B8] font-mono">
                1.5s refresh
              </span>
            </div>

            {!cameraState.connected || cameraState.slots.filter((slot) => slot.kind === 'car').length === 0 ? (
              <div className="p-3 rounded-[10px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[11px] text-center">
                Camera feed unavailable. Verify Flask server (port 5000) &amp; Cloudflare tunnel are active.
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {cameraState.slots
                  .filter((s) => s.kind === 'car')
                  .slice(0, 10)
                  .map((slot) => {
                    const isOcc = slot.status === 'OCCUPIED';
                    return (
                      <div
                        key={`cam-slot-${slot.id}`}
                        className={`p-1.5 rounded-[8px] border flex flex-col justify-between h-15 text-center transition-all ${
                          isOcc
                            ? 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]'
                            : 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[8px] font-mono font-bold">
                          <span>S-{slot.id < 10 ? `0${slot.id}` : slot.id}</span>
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isOcc ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
                            }`}
                          />
                        </div>
                        <div className="font-bold text-[9px] my-0.5">
                          {isOcc ? 'FULL' : 'FREE'}
                        </div>
                        <div className="text-[7.5px] font-mono truncate text-[#94A3B8]">
                          {isGuest ? (isOcc ? 'OCCUPIED' : 'AVAILABLE') : slot.plate || (isOcc ? 'Detect' : 'Empty')}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-[#334155] bg-[#0F172A] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] truncate">
            {isGuest ? (
              <span>Live camera data via secure backend gateway</span>
            ) : (
              <>
                <span>Flask:</span>
                <a
                  href="http://127.0.0.1:5000"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F5A524] hover:underline flex items-center gap-0.5 font-mono"
                >
                  127.0.0.1:5000 <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-[10px] bg-[#F5A524] text-[#1A1203] text-xs font-bold hover:bg-[#D97706] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
