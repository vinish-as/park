import { buildApiUrl, getAuthHeaders, isInsecureUrlForHttps } from './apiClient';

/**
 * SmartPark Python AI Camera & Flask Gateway Service
 * Connects to the live YOLOv8 + ByteTrack + EasyOCR detection server:
 * - Local dev: via Vite proxy (/camera-api -> http://127.0.0.1:5000)
 * - Production guest polling: same-origin /api/camera/status gateway.
 * - Operator camera configuration can still use /camera-api or an HTTPS override.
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

interface CameraFetchOptions {
  forceBackendGateway?: boolean;
  includeAdminAuth?: boolean;
}

const STORAGE_KEY_CAMERA_URL = 'smartpark_camera_url';
export const DEFAULT_PROXY_ENDPOINT = '/camera-api';
export const DEFAULT_LAN_URL = 'http://10.75.109.66:5000';
export const DEFAULT_LOCAL_URL = 'http://127.0.0.1:5000';

/**
 * Get configured default camera endpoint based on environment
 */
export function getDefaultCameraEndpoint(): string {
  const envUrl = (import.meta.env.VITE_CAMERA_API_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && !isInsecureUrlForHttps(envUrl)) {
    return envUrl;
  }
  return DEFAULT_PROXY_ENDPOINT;
}

/**
 * Get current configured camera endpoint, clearing stale insecure URLs on HTTPS
 */
export function getCameraUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_CAMERA_URL);
    if (saved && saved.trim()) {
      const cleaned = saved.trim().replace(/\/+$/, '');
      if (isInsecureUrlForHttps(cleaned)) {
        // Remove stale http://localhost or LAN URL when running on Vercel HTTPS
        localStorage.removeItem(STORAGE_KEY_CAMERA_URL);
      } else {
        return cleaned;
      }
    }
  }
  return getDefaultCameraEndpoint();
}

/**
 * Persist custom camera URL (e.g. LAN IP, tunnel URL, or proxy)
 */
export function setCameraUrl(url: string): void {
  if (typeof window !== 'undefined') {
    const trimmed = (url || '').trim().replace(/\/+$/, '');
    const defaultEndpoint = getDefaultCameraEndpoint();
    if (!trimmed || trimmed === defaultEndpoint || isInsecureUrlForHttps(trimmed)) {
      localStorage.removeItem(STORAGE_KEY_CAMERA_URL);
    } else {
      localStorage.setItem(STORAGE_KEY_CAMERA_URL, trimmed);
    }
  }
}

function isValidCameraPayload(json: any): json is CameraStatusPayload {
  return Boolean(json && typeof json === 'object' && (Array.isArray(json.slots) || json.car));
}

/**
 * Fetch real-time slot telemetry from the Flask AI camera server
 */
export async function fetchCameraStatus(
  overrideUrl?: string,
  options: CameraFetchOptions = {}
): Promise<{
  success: boolean;
  data?: CameraStatusPayload;
  latencyMs: number;
  error?: string;
}> {
  const targetBase = (overrideUrl || getCameraUrl()).replace(/\/+$/, '');
  const useBackendGateway =
    options.forceBackendGateway || (!overrideUrl && targetBase === DEFAULT_PROXY_ENDPOINT);
  const url = options.forceBackendGateway
    ? '/api/camera/status'
    : useBackendGateway
    ? buildApiUrl('/api/camera/status')
    : `${targetBase}/api/status`;
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(useBackendGateway && options.includeAdminAuth !== false ? getAuthHeaders(true) : {}),
      },
      cache: 'no-store',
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

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        success: false,
        latencyMs,
        error: 'Camera endpoint returned non-JSON response (check tunnel/proxy)',
      };
    }

    const response = await res.json();
    const json = useBackendGateway ? response?.data : response;
    if (
      (useBackendGateway && !response?.success) ||
      !isValidCameraPayload(json)
    ) {
      return {
        success: false,
        latencyMs,
        error: response?.error || 'Invalid response format from camera server',
      };
    }

    return {
      success: true,
      data: json,
      latencyMs,
    };
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;

    // Only attempt Vite dev proxy fallback in local development when using a custom URL
    if (
      !options.forceBackendGateway &&
      import.meta.env.DEV &&
      !overrideUrl &&
      targetBase !== DEFAULT_PROXY_ENDPOINT
    ) {
      try {
        const fallbackRes = await fetch(`${DEFAULT_PROXY_ENDPOINT}/api/status`, {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (fallbackRes.ok && (fallbackRes.headers.get('content-type') || '').includes('application/json')) {
          const fallbackJson = await fallbackRes.json();
          if (isValidCameraPayload(fallbackJson)) {
            return {
              success: true,
              data: fallbackJson,
              latencyMs: Date.now() - startTime,
            };
          }
        }
      } catch {
        // silent fallback error
      }
    }

    return {
      success: false,
      latencyMs,
      error:
        err?.name === 'AbortError'
          ? 'Camera connection timed out'
          : err?.message || 'Failed to reach camera server',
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
  if (isInsecureUrlForHttps(urlToTest)) {
    return {
      success: false,
      latencyMs: 0,
      message: 'Blocked: HTTPS app cannot connect to insecure http:// URLs. Use Cloud Tunnel (/camera-api) or an https:// tunnel URL.',
    };
  }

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
    message: result.error || 'Connection failed. Please verify the camera server and Cloudflare tunnel are running.',
  };
}
