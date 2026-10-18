/**
 * SmartPark Python AI Camera & Flask Gateway Service
 * Connects directly to the live YOLOv8 + ByteTrack + EasyOCR detection server
 * running at http://127.0.0.1:5000 or http://10.75.109.66:5000
 */

export interface CameraSlotItem {
  id: number;
  kind: 'car' | 'bike';
  status: 'OCCUPIED' | 'EMPTY';
  plate: string | null;
}

export interface CameraAggregateCounts {
  occupied: number;
  total: number;
}

export interface CameraStatusPayload {
  bike: CameraAggregateCounts;
  car: CameraAggregateCounts;
  slots: CameraSlotItem[];
}

export interface CameraTelemetryState {
  connected: boolean;
  url: string;
  carOccupied: number;
  carTotal: number;
  bikeOccupied: number;
  bikeTotal: number;
  slots: CameraSlotItem[];
  lastUpdated: string | null;
  error?: string | null;
  latencyMs?: number;
}

const STORAGE_KEY_CAMERA_URL = 'smartpark_camera_url';
export const DEFAULT_PROXY_ENDPOINT = '/camera-api';
export const DEFAULT_LAN_URL = 'http://10.75.109.66:5000';
export const DEFAULT_LOCAL_URL = 'http://127.0.0.1:5000';

/**
 * Get current configured camera endpoint
 */
export function getCameraUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_CAMERA_URL);
    if (saved && saved.trim()) return saved.trim();
  }
  return DEFAULT_PROXY_ENDPOINT;
}

/**
 * Persist custom camera URL (e.g. LAN IP or proxy)
 */
export function setCameraUrl(url: string): void {
  if (typeof window !== 'undefined') {
    const trimmed = (url || '').trim();
    if (!trimmed || trimmed === DEFAULT_PROXY_ENDPOINT) {
      localStorage.removeItem(STORAGE_KEY_CAMERA_URL);
    } else {
      localStorage.setItem(STORAGE_KEY_CAMERA_URL, trimmed);
    }
  }
}

/**
 * Fetch real-time slot telemetry from the Flask AI camera server
 */
export async function fetchCameraStatus(overrideUrl?: string): Promise<{
  success: boolean;
  data?: CameraStatusPayload;
  latencyMs: number;
  error?: string;
}> {
  const targetBase = (overrideUrl || getCameraUrl()).replace(/\/+$/, '');
  const url = `${targetBase}/api/status`;
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      return {
        success: false,
        latencyMs,
        error: `Camera server returned HTTP ${res.status}: ${res.statusText}`,
      };
    }

    const json = (await res.json()) as CameraStatusPayload;
    if (!json || (!json.slots && !json.car)) {
      return {
        success: false,
        latencyMs,
        error: 'Invalid response format from camera server',
      };
    }

    return {
      success: true,
      data: json,
      latencyMs,
    };
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;

    // If using direct URL and failed, fallback attempt via Vite proxy
    if (!overrideUrl && targetBase !== DEFAULT_PROXY_ENDPOINT) {
      try {
        const fallbackRes = await fetch(`${DEFAULT_PROXY_ENDPOINT}/api/status`, {
          headers: { Accept: 'application/json' },
        });
        if (fallbackRes.ok) {
          const fallbackJson = (await fallbackRes.json()) as CameraStatusPayload;
          return {
            success: true,
            data: fallbackJson,
            latencyMs: Date.now() - startTime,
          };
        }
      } catch {
        // silent fallback error
      }
    }

    return {
      success: false,
      latencyMs,
      error: err?.name === 'AbortError' ? 'Camera connection timed out' : (err?.message || 'Failed to reach camera server'),
    };
  }
}

/**
 * Test connectivity to a camera endpoint
 */
export async function testCameraConnection(urlToTest: string): Promise<{
  success: boolean;
  message: string;
  payload?: CameraStatusPayload;
  latencyMs: number;
}> {
  const result = await fetchCameraStatus(urlToTest);
  if (result.success && result.data) {
    const carInfo = result.data.car;
    const bikeInfo = result.data.bike;
    return {
      success: true,
      latencyMs: result.latencyMs,
      payload: result.data,
      message: `Connected successfully! Detected ${carInfo?.occupied ?? 0}/${carInfo?.total ?? 10} cars & ${bikeInfo?.occupied ?? 0}/${bikeInfo?.total ?? 10} bikes. Latency: ${result.latencyMs}ms`,
    };
  }

  return {
    success: false,
    latencyMs: result.latencyMs,
    message: result.error || 'Connection failed. Please ensure the python server (test.py) is running.',
  };
}
