import { buildApiUrl, getAuthHeaders } from './apiClient';

/**
 * SmartPark Local MongoDB Service
 * Connects Slots 1, 2, 3, 4 and bookings/collections to the local MongoDB Express gateway (port 5001).
 * - Local dev: via Vite proxy (/api -> http://127.0.0.1:5001)
 * - Production (Vercel): via same-origin Vercel rewrite (/api -> Cloudflare Tunnel) or VITE_API_BASE_URL.
 */

export interface MongoSlotData {
  slotNumber: number;
  slotId: string;
  number: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance' | 'unknown';
  isOccupied: boolean;
  currentPlate?: string | null;
  occupiedSince?: string;
  updatedAt?: string;
}

export interface MongoStatusResponse {
  connected: boolean;
  uriConfigured?: boolean;
  hasPlaceholders?: boolean;
  dbName?: string;
  collection?: string;
  collections?: string[];
  collectionCounts?: Record<string, number>;
  clusterHost?: string;
  error?: string | null;
  slotsManaged: number[];
  untouchedSlots?: number[];
  timestamp: string;
}

export interface MongoCollectionsSummary {
  success: boolean;
  connected: boolean;
  dbName: string;
  host: string;
  collections: Record<string, number>;
  timestamp: string;
}

export interface MongoSlotsResponse {
  success: boolean;
  connected: boolean;
  source: 'mongodb' | 'python_camera_gateway' | 'local_fallback';
  dbName?: string;
  collection?: string;
  message?: string;
  slots: MongoSlotData[];
  rawDocsCount?: number;
  timestamp: string;
}

// In-memory fallback response metadata (never treated as authoritative live data)
const emptyFallbackSlots: MongoSlotData[] = [
  { slotNumber: 1, slotId: 'sit-s1', number: 'Slot 01', status: 'unknown', isOccupied: false, currentPlate: null },
  { slotNumber: 2, slotId: 'sit-s2', number: 'Slot 02', status: 'unknown', isOccupied: false, currentPlate: null },
  { slotNumber: 3, slotId: 'sit-s3', number: 'Slot 03', status: 'unknown', isOccupied: false, currentPlate: null },
  { slotNumber: 4, slotId: 'sit-s4', number: 'Slot 04', status: 'unknown', isOccupied: false, currentPlate: null },
];

// Helper to safely parse JSON response without throwing 'Unexpected end of JSON input'
async function parseSafeJson<T>(res: Response, defaultVal: T): Promise<T> {
  try {
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return defaultVal;
    }
    const text = await res.text();
    if (!text || !text.trim()) {
      return defaultVal;
    }
    return JSON.parse(text) as T;
  } catch {
    return defaultVal;
  }
}

// Fetch live slots 1, 2, 3, 4 from backend MongoDB gateway
export async function fetchMongoSlots(): Promise<MongoSlotsResponse> {
  const fallbackResponse: MongoSlotsResponse = {
    success: false,
    connected: false,
    source: 'local_fallback',
    message: 'MongoDB backend gateway unreachable.',
    slots: emptyFallbackSlots,
    timestamp: new Date().toISOString(),
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(buildApiUrl('/api/mongodb/slots'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return fallbackResponse;
    }

    return await parseSafeJson<MongoSlotsResponse>(res, fallbackResponse);
  } catch {
    return fallbackResponse;
  }
}

// Update slot status in MongoDB database (Admin authenticated)
export async function updateMongoSlot(
  slotNumber: number,
  status: 'available' | 'occupied' | 'reserved' | 'empty',
  currentPlate?: string
): Promise<{ success: boolean; updatedSlot?: any; error?: string }> {
  if (slotNumber < 1 || slotNumber > 4) {
    return { success: false, error: 'Only slots 1-4 are managed via MongoDB.' };
  }

  const normalizedStatus = status === 'empty' ? 'available' : status;

  try {
    const res = await fetch(buildApiUrl('/api/mongodb/slots/update'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
      body: JSON.stringify({
        slotNumber,
        slot: slotNumber,
        slotId: `sit-s${slotNumber}`,
        status: normalizedStatus,
        isOccupied: normalizedStatus === 'occupied',
        currentPlate: normalizedStatus === 'occupied' ? (currentPlate?.trim() || null) : null,
      }),
    });

    if (!res.ok) {
      const errData = await parseSafeJson<{ error?: string }>(res, {});
      return { success: false, error: errData.error || `Server error (${res.status})` };
    }
    return await parseSafeJson(res, { success: false, error: 'Invalid response' });
  } catch (err: any) {
    return { success: false, error: err?.message || 'Backend server unreachable' };
  }
}

// Configure MongoDB URI or credentials dynamically (Admin + local loopback only)
export async function configureMongo(params: { uri?: string; username?: string; password?: string }): Promise<any> {
  const fallback = { success: false, error: 'Backend server unreachable or remote DB reconfiguration disabled.' };
  try {
    const res = await fetch(buildApiUrl('/api/mongodb/configure'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
      body: JSON.stringify(params),
    });
    const parsed = await parseSafeJson<any>(res, fallback);
    if (!res.ok) {
      return { success: false, error: parsed?.error || `Request rejected (${res.status})` };
    }
    return parsed;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// Check MongoDB connection status
export async function getMongoStatus(): Promise<MongoStatusResponse | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(buildApiUrl('/api/mongodb/status'), {
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    return await parseSafeJson<MongoStatusResponse | null>(res, null);
  } catch {
    return null;
  }
}

// Reconnect to MongoDB server (Admin authenticated)
export async function reconnectMongo(): Promise<any> {
  const fallback = { success: false, connected: false, error: 'Backend server unreachable or unauthorized.' };
  try {
    const res = await fetch(buildApiUrl('/api/mongodb/reconnect'), {
      method: 'POST',
      headers: {
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
    });
    const parsed = await parseSafeJson<any>(res, fallback);
    if (!res.ok) {
      return { success: false, connected: false, error: parsed?.error || `Error (${res.status})` };
    }
    return parsed;
  } catch {
    return fallback;
  }
}

// Fetch all collections and counts in smart_parking (Admin authenticated)
export async function fetchMongoCollections(): Promise<MongoCollectionsSummary | null> {
  try {
    const res = await fetch(buildApiUrl('/api/mongodb/collections'), {
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await parseSafeJson<MongoCollectionsSummary | null>(res, null);
  } catch {
    return null;
  }
}

// Fetch documents in a specific collection (Admin authenticated)
export async function fetchMongoCollectionDocs(collectionName: string): Promise<{ success: boolean; collection: string; count: number; documents: any[] } | null> {
  try {
    const res = await fetch(buildApiUrl(`/api/mongodb/collection/${encodeURIComponent(collectionName)}`), {
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(true),
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await parseSafeJson(res, null);
  } catch {
    return null;
  }
}
