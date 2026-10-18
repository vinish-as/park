/**
 * SmartPark MongoDB Atlas Service
 * Connects Slots 1, 2, 3, 4 to the remote MongoDB database cluster.
 */

export interface MongoSlotData {
  slotNumber: number;
  slotId: string;
  number: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  isOccupied: boolean;
  currentPlate?: string | null;
  occupiedSince?: string;
  updatedAt?: string;
}

export interface MongoStatusResponse {
  connected: boolean;
  uriConfigured: boolean;
  hasPlaceholders: boolean;
  dbName: string;
  collection?: string;
  collections?: string[];
  collectionCounts?: Record<string, number>;
  clusterHost: string;
  error?: string | null;
  slotsManaged: number[];
  untouchedSlots: number[];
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
  source: 'mongodb' | 'local_fallback';
  dbName?: string;
  collection?: string;
  message?: string;
  slots: MongoSlotData[];
  rawDocsCount?: number;
  timestamp: string;
}

// In-memory fallback / buffer for slots 1-4 (defaults to completely empty / available)
let localSlotsBuffer: MongoSlotData[] = [
  { slotNumber: 1, slotId: 'sit-s1', number: 'Slot 01', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 2, slotId: 'sit-s2', number: 'Slot 02', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 3, slotId: 'sit-s3', number: 'Slot 03', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 4, slotId: 'sit-s4', number: 'Slot 04', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
];

// Helper to safely parse JSON response without throwing 'Unexpected end of JSON input'
async function parseSafeJson<T>(res: Response, defaultVal: T): Promise<T> {
  try {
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
    success: true,
    connected: false,
    source: 'local_fallback',
    message: 'Backend server syncing buffer. Ensure "npm run server" is running.',
    slots: localSlotsBuffer,
    timestamp: new Date().toISOString(),
  };

  try {
    const res = await fetch('/api/mongodb/slots', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
      return fallbackResponse;
    }

    const data = await parseSafeJson<MongoSlotsResponse>(res, fallbackResponse);
    if (data.slots && data.slots.length > 0) {
      localSlotsBuffer = data.slots;
    }
    return data;
  } catch (err: any) {
    return fallbackResponse;
  }
}

// Update slot status in MongoDB database (Slots 1, 2, 3, or 4 only)
export async function updateMongoSlot(
  slotNumber: number,
  status: 'available' | 'occupied' | 'reserved' | 'empty',
  currentPlate?: string
): Promise<{ success: boolean; updatedSlot?: any; error?: string }> {
  if (slotNumber < 1 || slotNumber > 4) {
    return { success: false, error: 'Only slots 1-4 are managed via MongoDB.' };
  }

  const normalizedStatus = status === 'empty' ? 'available' : status;

  // Optimistically update local buffer
  localSlotsBuffer = localSlotsBuffer.map((s) => {
    if (s.slotNumber !== slotNumber) return s;
    return {
      ...s,
      status: normalizedStatus,
      isOccupied: normalizedStatus === 'occupied',
      currentPlate: normalizedStatus === 'occupied' ? (currentPlate || (slotNumber === 2 ? 'KA 19 AB 2024' : 'KA 19 MG 4412')) : null,
      updatedAt: new Date().toISOString(),
    };
  });

  const fallbackResult = {
    success: true,
    updatedSlot: localSlotsBuffer.find((s) => s.slotNumber === slotNumber),
  };

  try {
    const res = await fetch('/api/mongodb/slots/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slotNumber,
        slot: slotNumber,
        slotId: `sit-s${slotNumber}`,
        status: normalizedStatus,
        isOccupied: normalizedStatus === 'occupied',
        currentPlate: normalizedStatus === 'occupied' ? (currentPlate || 'KA 19 AB 2024') : null,
      }),
    });

    if (!res.ok) return fallbackResult;
    return await parseSafeJson(res, fallbackResult);
  } catch (err: any) {
    return fallbackResult;
  }
}

// Configure MongoDB URI or credentials dynamically
export async function configureMongo(params: { uri?: string; username?: string; password?: string }): Promise<any> {
  const fallback = { success: false, error: 'Could not connect to backend server. Make sure "npm run server" is active.' };
  try {
    const res = await fetch('/api/mongodb/configure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return fallback;
    return await parseSafeJson(res, fallback);
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// Check MongoDB connection status
export async function getMongoStatus(): Promise<MongoStatusResponse | null> {
  try {
    const res = await fetch('/api/mongodb/status');
    if (!res.ok) return null;
    return await parseSafeJson<MongoStatusResponse | null>(res, null);
  } catch {
    return null;
  }
}

// Reconnect to MongoDB cluster
export async function reconnectMongo(): Promise<any> {
  const fallback = { success: false, connected: false, error: 'Server unreachable. Run "npm run server".' };
  try {
    const res = await fetch('/api/mongodb/reconnect', {
      method: 'POST',
    });
    if (!res.ok) return fallback;
    return await parseSafeJson(res, fallback);
  } catch (err: any) {
    return fallback;
  }
}

// Fetch all collections and counts in smart_parking
export async function fetchMongoCollections(): Promise<MongoCollectionsSummary | null> {
  try {
    const res = await fetch('/api/mongodb/collections');
    if (!res.ok) return null;
    return await parseSafeJson<MongoCollectionsSummary | null>(res, null);
  } catch {
    return null;
  }
}

// Fetch documents in a specific collection
export async function fetchMongoCollectionDocs(collectionName: string): Promise<{ success: boolean; collection: string; count: number; documents: any[] } | null> {
  try {
    const res = await fetch(`/api/mongodb/collection/${encodeURIComponent(collectionName)}`);
    if (!res.ok) return null;
    return await parseSafeJson(res, null);
  } catch {
    return null;
  }
}
