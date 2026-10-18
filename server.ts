import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import twilio from 'twilio';
import { MongoClient, Db } from 'mongodb';

// Load environment variables from .env
dotenv.config();

// Prevent server crash on external Twilio or Mongo API network errors
process.on('uncaughtException', (err) => {
  console.error('[Server UncaughtException Handler]:', err.message);
});

process.on('unhandledRejection', (reason: any) => {
  console.error('[Server UnhandledRejection Handler]:', reason?.message || reason);
});

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5001;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// ==========================================
// MongoDB Connection Manager (Local MongoDB / Compass)
// Database: smart_parking
// Collections: [1] entries, [2] slot_status, [3] booking, [4] vehicles
// ==========================================
let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_parking';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'smart_parking';

let client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
});
let mongoDb: Db | null = null;
let isMongoConnected = false;
let mongoLastError: string | null = null;
let activeCollectionName = 'entries';

// Local in-memory store for slots 1-4 (defaults to completely empty / available)
let localMongoSlots = [
  { slotNumber: 1, slotId: 'sit-s1', number: 'Slot 01', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 2, slotId: 'sit-s2', number: 'Slot 02', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 3, slotId: 'sit-s3', number: 'Slot 03', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
  { slotNumber: 4, slotId: 'sit-s4', number: 'Slot 04', status: 'available', isOccupied: false, currentPlate: null, updatedAt: new Date().toISOString() },
];

export async function connectToMongoDB(): Promise<MongoClient | null> {
  const hasPlaceholders = MONGODB_URI.includes('<db_username>') || MONGODB_URI.includes('<db_password>');
  if (hasPlaceholders) {
    mongoLastError = 'MongoDB URI contains <db_username> / <db_password> placeholders in .env.';
    console.warn(`[MongoDB Warning]: ${mongoLastError}`);
    return null;
  }

  try {
    console.log(`[MongoDB]: Connecting to local MongoDB server at ${MONGODB_URI}...`);
    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    await client.connect();
    mongoDb = client.db(MONGODB_DB_NAME);
    isMongoConnected = true;
    mongoLastError = null;
    console.log(`🍃 [MongoDB Connected]: Database "${MONGODB_DB_NAME}" active on local server.`);

    // Ensure all 4 collections exist in Compass without inserting mock data (kept empty)
    const collections = ['entries', 'slot_status', 'booking', 'vehicles'];
    const existingCols = (await mongoDb.listCollections().toArray()).map((c) => c.name);
    for (const name of collections) {
      if (!existingCols.includes(name)) {
        await mongoDb.createCollection(name);
      }
    }

    console.log(`🍃 [MongoDB Ready]: Collections [entries, slot_status, booking, vehicles] active in "${MONGODB_DB_NAME}".`);
    return client;
  } catch (err: any) {
    isMongoConnected = false;
    mongoLastError = err?.message || 'Failed to connect to local MongoDB database';
    console.error('⚠️ [MongoDB Connection Error]:', mongoLastError);
    return null;
  }
}

// Call this only when your application terminates
export async function disconnectFromMongoDB(): Promise<void> {
  if (client) {
    try {
      await client.close();
      isMongoConnected = false;
      console.log('🍃 [MongoDB]: Disconnected from MongoDB server.');
    } catch (err) {
      console.dir(err);
    }
  }
}

process.on('SIGINT', async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});

// Initialize connection asynchronously
connectToMongoDB();

// Initialize Twilio client
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

let twilioClient: twilio.Twilio | null = null;
if (accountSid && authToken) {
  try {
    twilioClient = twilio(accountSid, authToken);
  } catch (initErr) {
    console.error('Failed to initialize Twilio client:', initErr);
  }
}

// Map of active scheduled timers for bookings
const scheduledAlerts = new Map<string, NodeJS.Timeout>();

// Helper to format phone number to E.164 with international country code
function formatToE164(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '').trim();
  if (cleaned.startsWith('+')) return cleaned;
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
  return `+${cleaned.replace(/^0+/, '')}`;
}

// Health and Status Check
app.get('/api/status', async (_req: Request, res: Response) => {
  let collectionCounts: Record<string, number> = {};
  if (isMongoConnected && mongoDb) {
    try {
      const collections = ['entries', 'slot_status', 'booking', 'vehicles'];
      for (const c of collections) {
        collectionCounts[c] = await mongoDb.collection(c).countDocuments();
      }
    } catch (e) {
      // ignore
    }
  }

  res.json({
    status: 'online',
    server: 'SmartPark Twilio & MongoDB Gateway',
    twilioConfigured: !!(twilioClient && fromPhoneNumber),
    mongoConfigured: isMongoConnected,
    mongoCluster: 'localhost:27017 (MongoDB Compass)',
    mongoDatabase: MONGODB_DB_NAME,
    mongoCollection: activeCollectionName,
    mongoCollections: ['entries', 'slot_status', 'booking', 'vehicles'],
    mongoCollectionCounts: collectionCounts,
    twilioPhoneNumber: fromPhoneNumber ? `${fromPhoneNumber.slice(0, 4)}***${fromPhoneNumber.slice(-4)}` : null,
    scheduledAlertsCount: scheduledAlerts.size,
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// MongoDB API Endpoints for Slots 1, 2, 3, 4
// ==========================================

// 1. GET /api/mongodb/status - Status of MongoDB Compass / Server connection
app.get('/api/mongodb/status', async (_req: Request, res: Response) => {
  const hasPlaceholders = MONGODB_URI.includes('<db_username>') || MONGODB_URI.includes('<db_password>');
  let collectionCounts: Record<string, number> = {};
  if (isMongoConnected && mongoDb) {
    try {
      const collections = ['entries', 'slot_status', 'booking', 'vehicles'];
      for (const c of collections) {
        collectionCounts[c] = await mongoDb.collection(c).countDocuments();
      }
    } catch (e) {
      // ignore
    }
  }

  res.json({
    connected: isMongoConnected,
    uriConfigured: !hasPlaceholders,
    hasPlaceholders,
    dbName: MONGODB_DB_NAME,
    collection: activeCollectionName,
    collections: ['entries', 'slot_status', 'booking', 'vehicles'],
    collectionCounts,
    clusterHost: 'localhost:27017 (MongoDB Compass)',
    uri: MONGODB_URI.replace(/\/\/.*@/, '//***@'),
    error: mongoLastError,
    slotsManaged: [1, 2, 3, 4],
    untouchedSlots: [5, 6],
    timestamp: new Date().toISOString(),
  });
});

// Helper function to interpret raw status values from various IoT/database formats
function parseSlotStatusValue(val: any): { isOccupied: boolean; isReserved: boolean; status: 'available' | 'occupied' | 'reserved' } {
  if (val === null || val === undefined) {
    return { isOccupied: false, isReserved: false, status: 'available' };
  }

  const str = String(val).toLowerCase().trim();

  // Occupied / Full / Busy
  if (val === true || val === 1 || str === '1' || str === 'occupied' || str === 'full' || str === 'busy' || str === 'closed') {
    return { isOccupied: true, isReserved: false, status: 'occupied' };
  }

  // Reserved / Booked
  if (str === 'reserved' || str === 'rsvd' || str === 'booked' || str === 'booking' || str === 'hold') {
    return { isOccupied: false, isReserved: true, status: 'reserved' };
  }

  // Empty / Available / Vacant / Free / 0 / False
  return { isOccupied: false, isReserved: false, status: 'available' };
}

// 2. GET /api/mongodb/slots - Fetch live status for Slots 1, 2, 3, 4 from 'entries' (or fallback collections)
app.get('/api/mongodb/slots', async (_req: Request, res: Response) => {
  try {
    if (isMongoConnected && mongoDb) {
      // Prioritize 'entries' collection as specified, then fallback to 'slots', 'parking_slots', etc.
      const candidateCollections = ['entries', 'slots', 'parking_slots', 'parkingslots', 'parking', 'sensordata', 'slot_status', 'data'];
      let docs: any[] = [];
      let usedColl = 'entries';

      for (const collName of candidateCollections) {
        try {
          const testColl = mongoDb.collection(collName);
          const found = await testColl.find({}).sort({ updatedAt: -1, timestamp: -1, createdAt: -1, _id: -1 }).toArray();
          if (found && found.length > 0) {
            docs = found;
            usedColl = collName;
            activeCollectionName = collName;
            break;
          }
        } catch (e) {
          // ignore error and check next collection
        }
      }

      // If MongoDB has no documents, check if Python Camera detection server (port 5000) is active
      if (docs.length === 0) {
        try {
          const camResp = await fetch('http://127.0.0.1:5000/api/status', { signal: AbortSignal.timeout(1200) });
          if (camResp.ok) {
            const camData: any = await camResp.json();
            if (camData?.slots && Array.isArray(camData.slots)) {
              const liveCamSlots = [1, 2, 3, 4].map((num) => {
                const cs = camData.slots.find((s: any) => s.kind === 'car' && s.id === num);
                const isOcc = cs?.status === 'OCCUPIED';
                return {
                  slotNumber: num,
                  slotId: `sit-s${num}`,
                  number: `Slot 0${num}`,
                  status: isOcc ? 'occupied' : 'available',
                  isOccupied: isOcc,
                  currentPlate: isOcc ? (cs.plate || 'AI Vehicle Detected') : null,
                  updatedAt: new Date().toISOString(),
                };
              });
              return res.json({
                success: true,
                connected: true,
                source: 'python_camera_gateway',
                dbName: MONGODB_DB_NAME,
                collection: 'live_camera_yolo',
                slots: liveCamSlots,
                rawDocsCount: camData.slots.length,
                timestamp: new Date().toISOString(),
              });
            }
          }
        } catch {
          // continue to regular processing
        }
      }

      // Check for single document IoT status payload (e.g. { slot1: "empty", slot2: "reserved", ... } or { 1: "empty", 2: "reserved", ... })
      const consolidatedDoc = docs.find((d: any) =>
        d.slot1 !== undefined || d.slot2 !== undefined ||
        d.s1 !== undefined || d.s2 !== undefined ||
        d.Slot1 !== undefined || d.Slot2 !== undefined ||
        d['1'] !== undefined || d['2'] !== undefined
      );

      // Check if there is an embedded entries array (e.g. { entries: [ ... ] })
      const docWithEntriesArray = docs.find((d: any) => Array.isArray(d.entries) || Array.isArray(d.slots));
      const flattenedDocs = docWithEntriesArray ? (docWithEntriesArray.entries || docWithEntriesArray.slots) : docs;

      const slots1to4 = [1, 2, 3, 4].map((num) => {
        // Option A: Check single consolidated document fields (slot1, slot2, s1, etc.)
        if (consolidatedDoc) {
          const rawVal =
            consolidatedDoc[`slot${num}`] ??
            consolidatedDoc[`Slot${num}`] ??
            consolidatedDoc[`s${num}`] ??
            consolidatedDoc[`S${num}`] ??
            consolidatedDoc[`slot_${num}`] ??
            consolidatedDoc[String(num)];

          if (rawVal !== undefined) {
            const parsed = parseSlotStatusValue(rawVal);
            return {
              slotNumber: num,
              slotId: `sit-s${num}`,
              number: `Slot 0${num}`,
              status: parsed.status,
              isOccupied: parsed.isOccupied,
              currentPlate: parsed.isOccupied ? (consolidatedDoc[`plate${num}`] || `KA 19 ${num === 2 ? 'AB 2024' : 'MG 4412'}`) : null,
              occupiedSince: parsed.isOccupied ? (consolidatedDoc[`occupiedSince${num}`] || '08:30 AM') : undefined,
              updatedAt: consolidatedDoc.updatedAt ? new Date(consolidatedDoc.updatedAt).toISOString() : new Date().toISOString(),
            };
          }
        }

        // Option B: Check individual entries/documents for this slot (most recent first)
        const doc = flattenedDocs.find((d: any) =>
          d.slot === num ||
          d.slot === String(num) ||
          d.slotNumber === num ||
          d.slotNumber === String(num) ||
          d.slot_number === num ||
          d.slot_number === String(num) ||
          d.slotId === `sit-s${num}` ||
          d.slotId === String(num) ||
          d.slotId === `slot${num}` ||
          d.number === `Slot 0${num}` ||
          d.number === `Slot ${num}` ||
          d.number === num ||
          d.number === String(num) ||
          d.id === num ||
          d.id === `sit-s${num}` ||
          d.id === `slot${num}`
        );

        if (doc) {
          let rawState =
            doc.status ??
            doc.state ??
            doc.isOccupied ??
            doc.occupied ??
            doc.isReserved ??
            doc.reserved ??
            doc.entryStatus ??
            doc.value;

          if (rawState === undefined) {
            if (doc.event === 'EXIT') {
              rawState = 'available';
            } else if (doc.event === 'ENTRY' || doc.plate || doc.vehicle_type) {
              rawState = 'occupied';
            }
          }

          const parsed = parseSlotStatusValue(rawState);

          return {
            slotNumber: num,
            slotId: `sit-s${num}`,
            number: `Slot 0${num}`,
            status: parsed.status,
            isOccupied: parsed.isOccupied,
            currentPlate: parsed.isOccupied ? (doc.currentPlate || (doc.plate && doc.plate !== 'UNKNOWN' ? doc.plate : (num === 2 ? 'KA 19 AB 2024' : 'KA 19 MG 4412'))) : (parsed.isReserved ? (doc.currentPlate || doc.plate || 'Reserved') : null),
            occupiedSince: parsed.isOccupied ? (doc.occupiedSince || (doc.time ? new Date(doc.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now')) : undefined,
            updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : (doc.time ? new Date(doc.time).toISOString() : new Date().toISOString()),
          };
        }

        // Default when no document exists in entries for this slot: SHOW EMPTY
        return {
          slotNumber: num,
          slotId: `sit-s${num}`,
          number: `Slot 0${num}`,
          status: 'available',
          isOccupied: false,
          currentPlate: null,
          updatedAt: new Date().toISOString(),
        };
      });

      // Keep local in-memory synced as well
      localMongoSlots = slots1to4.map((s) => ({ ...s }));

      return res.json({
        success: true,
        connected: true,
        source: 'mongodb',
        dbName: MONGODB_DB_NAME,
        collection: usedColl,
        slots: slots1to4,
        rawDocsCount: docs.length,
        timestamp: new Date().toISOString(),
      });
    } else {
      // Return local fallback slots 1-4 with status message
      return res.json({
        success: true,
        connected: false,
        source: 'local_fallback',
        message: mongoLastError || 'MongoDB not yet connected. Using synchronized buffer for slots 1-4.',
        slots: localMongoSlots,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message,
      slots: localMongoSlots,
    });
  }
});

// 2b. GET /api/camera/status - Live Python AI Camera gateway bridge (Port 5000)
app.get('/api/camera/status', async (_req: Request, res: Response) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const cameraUrl = process.env.CAMERA_URL || 'http://127.0.0.1:5000/api/status';
    const resp = await fetch(cameraUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) {
      return res.status(resp.status).json({ success: false, error: `Camera returned HTTP ${resp.status}` });
    }
    const data = await resp.json();
    return res.json({ success: true, connected: true, data });
  } catch (err: any) {
    return res.status(503).json({ success: false, connected: false, error: err?.message || 'Camera server offline' });
  }
});

// 3. POST /api/mongodb/slots/update and /api/mongodb/entries/update - Update status of Slot 1, 2, 3, or 4 in MongoDB
app.post(['/api/mongodb/slots/update', '/api/mongodb/entries/update'], async (req: Request, res: Response) => {
  const { slotNumber, slot, slotId, status, isOccupied, currentPlate } = req.body as {
    slotNumber?: number | string;
    slot?: number | string;
    slotId?: string;
    status?: 'available' | 'occupied' | 'reserved' | 'empty';
    isOccupied?: boolean;
    currentPlate?: string;
  };

  const rawNum = slotNumber ?? slot;
  const num = rawNum
    ? parseInt(String(rawNum), 10)
    : slotId
    ? parseInt(slotId.replace(/\D/g, ''), 10)
    : null;

  if (!num || num < 1 || num > 4) {
    return res.status(400).json({
      success: false,
      error: 'Invalid slot number. Only slots 1, 2, 3, and 4 are managed via MongoDB.',
    });
  }

  const normalizedStatus = status === 'empty' ? 'available' : status;
  const determinedOccupied = isOccupied !== undefined ? Boolean(isOccupied) : normalizedStatus === 'occupied';
  const determinedStatus = normalizedStatus || (determinedOccupied ? 'occupied' : 'available');
  const plateToSet = determinedOccupied ? (currentPlate || (num === 2 ? 'KA 19 AB 2024' : 'KA 19 MG 4412')) : null;

  try {
    if (isMongoConnected && mongoDb) {
      // 1. Update 'entries' collection
      const entriesColl = mongoDb.collection('entries');
      await entriesColl.updateOne(
        {
          $or: [
            { slot: num },
            { slotNumber: num },
            { slotId: `sit-s${num}` },
            { number: `Slot 0${num}` },
            { number: `Slot ${num}` },
            { id: num },
          ],
        },
        {
          $set: {
            slot: num,
            slotNumber: num,
            slotId: `sit-s${num}`,
            number: `Slot 0${num}`,
            status: determinedStatus,
            isOccupied: determinedOccupied,
            currentPlate: plateToSet,
            occupiedSince: determinedOccupied ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );

      // 2. Update 'slot_status' collection
      const slotStatusColl = mongoDb.collection('slot_status');
      await slotStatusColl.updateOne(
        {
          $or: [
            { slotNumber: num },
            { slotId: `sit-s${num}` },
            { number: `Slot 0${num}` },
            { number: `Slot ${num}` },
          ],
        },
        {
          $set: {
            slotNumber: num,
            slotId: `sit-s${num}`,
            number: `Slot 0${num}`,
            status: determinedStatus,
            isOccupied: determinedOccupied,
            isReserved: determinedStatus === 'reserved',
            currentPlate: plateToSet,
            occupiedSince: determinedOccupied ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
            lastPing: new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );

      console.log(`🍃 [MongoDB Update]: Slot 0${num} updated to ${determinedStatus.toUpperCase()} in database "${MONGODB_DB_NAME}" (entries & slot_status).`);
    }

    // Update local cache
    localMongoSlots = localMongoSlots.map((s) => {
      if (s.slotNumber !== num) return s;
      return {
        ...s,
        status: determinedStatus,
        isOccupied: determinedOccupied,
        currentPlate: plateToSet,
        updatedAt: new Date().toISOString(),
      };
    });

    return res.json({
      success: true,
      updatedSlot: {
        slotNumber: num,
        slotId: `sit-s${num}`,
        status: determinedStatus,
        isOccupied: determinedOccupied,
        currentPlate: plateToSet,
      },
      source: isMongoConnected ? 'mongodb' : 'local_fallback',
    });
  } catch (err: any) {
    console.error('[MongoDB Update Error]:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 4. GET /api/mongodb/collections - List collections and counts in smart_parking
app.get('/api/mongodb/collections', async (_req: Request, res: Response) => {
  if (!isMongoConnected || !mongoDb) {
    return res.status(503).json({
      success: false,
      connected: false,
      message: 'MongoDB database is not currently connected.',
    });
  }

  try {
    const collNames = ['entries', 'slot_status', 'booking', 'vehicles'];
    const results: Record<string, number> = {};
    for (const name of collNames) {
      results[name] = await mongoDb.collection(name).countDocuments();
    }

    return res.json({
      success: true,
      connected: true,
      dbName: MONGODB_DB_NAME,
      host: 'localhost:27017 (MongoDB Compass)',
      collections: results,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 5. GET /api/mongodb/collection/:name - Get documents from a specific collection in smart_parking
app.get('/api/mongodb/collection/:name', async (req: Request, res: Response) => {
  const collName = req.params.name;
  const allowed = ['entries', 'slot_status', 'booking', 'vehicles', 'slots'];
  if (!allowed.includes(collName)) {
    return res.status(400).json({
      success: false,
      error: `Invalid collection name. Allowed: ${allowed.join(', ')}`,
    });
  }

  if (!isMongoConnected || !mongoDb) {
    return res.status(503).json({
      success: false,
      connected: false,
      message: 'MongoDB database is not currently connected.',
    });
  }

  try {
    const docs = await mongoDb.collection(collName).find({}).sort({ updatedAt: -1, createdAt: -1, _id: -1 }).limit(100).toArray();
    return res.json({
      success: true,
      collection: collName,
      count: docs.length,
      documents: docs,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 6. POST /api/mongodb/configure - Dynamically set MongoDB credentials / URI and reconnect
app.post('/api/mongodb/configure', async (req: Request, res: Response) => {
  const { uri, username, password } = req.body as { uri?: string; username?: string; password?: string };

  if (uri && uri.trim()) {
    MONGODB_URI = uri.trim();
  } else if (username && password) {
    MONGODB_URI = `mongodb://${encodeURIComponent(username.trim())}:${encodeURIComponent(password.trim())}@127.0.0.1:27017/${MONGODB_DB_NAME}`;
  } else {
    MONGODB_URI = 'mongodb://127.0.0.1:27017/smart_parking';
  }

  try {
    if (client) {
      await disconnectFromMongoDB();
    }
    await connectToMongoDB();
    return res.json({
      success: isMongoConnected,
      connected: isMongoConnected,
      uriConfigured: !MONGODB_URI.includes('<db_username>'),
      dbName: MONGODB_DB_NAME,
      host: 'localhost:27017',
      error: mongoLastError,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 7. POST /api/mongodb/reconnect - Trigger reconnection attempt to MongoDB
app.post('/api/mongodb/reconnect', async (_req: Request, res: Response) => {
  try {
    await connectToMongoDB();
    return res.json({
      success: isMongoConnected,
      connected: isMongoConnected,
      dbName: MONGODB_DB_NAME,
      error: mongoLastError,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});


// Helper function to send SMS or WhatsApp message via Twilio
async function sendSmsInternal(to: string, message: string, channel: 'sms' | 'whatsapp' = 'sms') {
  if (!twilioClient || !fromPhoneNumber) {
    throw new Error('Twilio credentials not configured in server environment (.env).');
  }
  const formattedTo = formatToE164(to);

  if (channel === 'whatsapp') {
    console.log(`[Twilio WhatsApp Messenger] Sending to whatsapp:${formattedTo}: "${message.slice(0, 60)}..."`);
    const result = await twilioClient.messages.create({
      body: message,
      from: 'whatsapp:+14155238886', // Official Twilio Sandbox WhatsApp number
      to: `whatsapp:${formattedTo}`,
    });
    console.log(`[Twilio WhatsApp] Sent. SID: ${result.sid}`);
    return { sid: result.sid, to: formattedTo, channel: 'whatsapp', status: result.status };
  } else {
    console.log(`[Twilio Cellular SMS] Sending to ${formattedTo}: "${message.slice(0, 60)}..."`);
    const result = await twilioClient.messages.create({
      body: message,
      from: fromPhoneNumber,
      to: formattedTo,
    });
    console.log(`[Twilio SMS] Sent to Messenger Inbox. SID: ${result.sid}`);
    return { sid: result.sid, to: formattedTo, channel: 'sms', status: result.status };
  }
}

// POST endpoint to send an immediate SMS or WhatsApp Messenger message
app.post('/api/send-sms', async (req: Request, res: Response) => {
  const { to, message, channel = 'sms' } = req.body as { to?: string; message?: string; channel?: 'sms' | 'whatsapp' };

  if (!to || !message) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameters: "to" (phone number) and "message" are both required.',
    });
  }

  try {
    const result = await sendSmsInternal(to, message, channel);
    return res.status(200).json({
      success: true,
      sid: result.sid,
      status: result.status,
      to: result.to,
      channel: result.channel,
    });
  } catch (error: any) {
    console.error('[Twilio SMS Error]:', error);
    const errorMessage = error?.message || 'Failed to send message via Twilio';
    return res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

// POST endpoint: /api/bookings and /api/send-booking-sms
// Automatically dispatches SMS confirmation message upon completing a booking
app.post(['/api/bookings', '/api/send-booking-sms'], async (req: Request, res: Response) => {
  const { bookingDetails, userPhone, userName, channel = 'sms' } = req.body as {
    bookingDetails?: {
      id?: string;
      serviceName?: string;
      date?: string;
      slotNumber?: string;
      locationName?: string;
      endTime?: string;
      [key: string]: any;
    };
    userPhone?: string;
    userName?: string;
    channel?: 'sms' | 'whatsapp';
  };

  // 1. Validate user phone number
  if (!userPhone || !userPhone.trim()) {
    return res.status(400).json({
      success: false,
      error: 'User phone number is required. Please ensure a valid phone number is set in your profile.',
    });
  }

  // 2. Validate booking details
  if (!bookingDetails) {
    return res.status(400).json({
      success: false,
      error: 'Booking details payload is required.',
    });
  }

  const name = userName?.trim() || 'Driver';
  const service =
    bookingDetails.serviceName ||
    (bookingDetails.slotNumber
      ? `Slot ${bookingDetails.slotNumber} (${bookingDetails.locationName || 'SmartPark'})`
      : 'Parking Reservation');
  const dateStr =
    bookingDetails.date ||
    (bookingDetails.endTime
      ? `${new Date(bookingDetails.endTime).toLocaleDateString()} ${new Date(bookingDetails.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : new Date().toLocaleDateString());
  const refId = bookingDetails.id || `BK-${Date.now().toString().slice(-6)}`;

  // Exact required format:
  // "Hi [userName], your booking for [bookingDetails.serviceName] on [bookingDetails.date] is confirmed! Reference ID: [bookingDetails.id]."
  const confirmationMessage = `Hi ${name}, your booking for ${service} on ${dateStr} is confirmed! Reference ID: ${refId}.`;

  try {
    const formattedPhone = formatToE164(userPhone);
    const result = await sendSmsInternal(formattedPhone, confirmationMessage, channel);

    // Schedule 5-minute expiry alert if endTime is provided
    if (bookingDetails.endTime && bookingDetails.id) {
      const endMs = new Date(bookingDetails.endTime).getTime();
      const nowMs = Date.now();
      const triggerMs = endMs - 5 * 60 * 1000;
      const delayMs = Math.max(1000, triggerMs - nowMs);
      const endFormatted = new Date(endMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (scheduledAlerts.has(bookingDetails.id)) {
        clearTimeout(scheduledAlerts.get(bookingDetails.id)!);
      }

      const alertTimer = setTimeout(async () => {
        try {
          const expiryAlert = `⚠️ SmartPark Alert: Hi ${name}, your booking for ${service} will expire in 5 minutes (at ${endFormatted})! Reference ID: ${refId}.`;
          console.log(`[Twilio Scheduler] Dispatched 5-min expiry alert for Booking ${refId} to ${formattedPhone}`);
          await sendSmsInternal(formattedPhone, expiryAlert, channel);
        } catch (err: any) {
          console.error('[Scheduled Expiry Alert Error]:', err.message);
        } finally {
          scheduledAlerts.delete(bookingDetails.id!);
        }
      }, delayMs);

      scheduledAlerts.set(bookingDetails.id, alertTimer);
    }

    // Save or update booking document in MongoDB database 'smart_parking'
    if (isMongoConnected && mongoDb) {
      try {
        const bookingCol = mongoDb.collection('booking');
        await bookingCol.updateOne(
          { id: refId },
          {
            $set: {
              id: refId,
              bookingId: refId,
              serviceName: service,
              date: dateStr,
              userName: name,
              userPhone: formattedPhone,
              slotNumber: bookingDetails.slotNumber || null,
              locationName: bookingDetails.locationName || null,
              endTime: bookingDetails.endTime || null,
              status: 'confirmed',
              updatedAt: new Date(),
              createdAt: new Date(),
              ...bookingDetails,
            },
          },
          { upsert: true }
        );
        console.log(`🍃 [MongoDB Booking]: Booking ${refId} recorded in database "${MONGODB_DB_NAME}".`);
      } catch (dbErr: any) {
        console.warn('[MongoDB Booking Warning]:', dbErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      sid: result.sid,
      message: 'Booking Confirmed! SMS text message dispatched directly to your mobile messenger inbox.',
      to: formattedPhone,
      channel: result.channel,
      confirmationMessage,
    });
  } catch (error: any) {
    console.error('[Twilio Booking SMS Error]:', error);
    const errorMessage = error?.message || 'Twilio failed to dispatch confirmation SMS.';
    return res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

// POST endpoint to schedule an automatic 5-minute expiry SMS for a parking booking
app.post('/api/schedule-booking-alert', async (req: Request, res: Response) => {
  const {
    bookingId,
    to,
    slotNumber,
    locationName,
    endTime, // ISO string or timestamp
    sendConfirmation = true,
    channel = 'sms',
  } = req.body as {
    bookingId: string;
    to: string;
    slotNumber: string;
    locationName?: string;
    endTime: string | number;
    sendConfirmation?: boolean;
    channel?: 'sms' | 'whatsapp';
  };

  if (!bookingId || !to || !endTime || !slotNumber) {
    return res.status(400).json({
      success: false,
      error: 'Missing parameters: bookingId, to, slotNumber, and endTime are required.',
    });
  }

  const endMs = typeof endTime === 'number' ? endTime : new Date(endTime).getTime();
  const nowMs = Date.now();
  const triggerMs = endMs - 5 * 60 * 1000; // 5 minutes before end
  const delayMs = Math.max(1000, triggerMs - nowMs);

  // Clear existing timer if any
  if (scheduledAlerts.has(bookingId)) {
    clearTimeout(scheduledAlerts.get(bookingId)!);
    scheduledAlerts.delete(bookingId);
  }

  let confirmationSid: string | undefined;

  // 1. Send immediate booking confirmation SMS to user's phone
  if (sendConfirmation) {
    try {
      const endFormatted = new Date(endMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const confirmMsg = `🚗 Srinivas Institute SmartPark: Slot ${slotNumber} booked successfully at ${locationName || 'Valachil Campus'} until ${endFormatted}. You will receive an SMS alert 5 minutes before your session ends.`;
      const confirmRes = await sendSmsInternal(to, confirmMsg, channel);
      confirmationSid = confirmRes.sid;
    } catch (err: any) {
      console.warn('[Twilio Confirm Warning]:', err.message);
    }
  }

  // 2. Schedule the 5-minute alert SMS timer
  const endFormatted = new Date(endMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const alertTimer = setTimeout(async () => {
    try {
      const expiryAlertMsg = `⚠️ SmartPark Alert: Your parking session at Srinivas Institute (Slot ${slotNumber}) will expire in 5 minutes (at ${endFormatted})! Please extend via app or proceed to exit.`;
      console.log(`[Twilio Scheduler] Firing 5-min expiry SMS for Booking ${bookingId} to ${to}`);
      await sendSmsInternal(to, expiryAlertMsg, channel);
    } catch (err: any) {
      console.error('[Twilio Scheduler Alert Error]:', err.message);
    } finally {
      scheduledAlerts.delete(bookingId);
    }
  }, delayMs);

  scheduledAlerts.set(bookingId, alertTimer);

  console.log(`[Twilio Scheduler] Scheduled 5-min alert for booking ${bookingId} in ${(delayMs / 1000).toFixed(0)}s`);

  return res.status(200).json({
    success: true,
    scheduledInSeconds: Math.round(delayMs / 1000),
    confirmationSid,
    targetPhone: formatToE164(to),
    channel,
  });
});

// Cancel a scheduled alert (e.g. when user leaves or cancels)
app.post('/api/cancel-scheduled-alert', (req: Request, res: Response) => {
  const { bookingId } = req.body as { bookingId?: string };
  if (bookingId && scheduledAlerts.has(bookingId)) {
    clearTimeout(scheduledAlerts.get(bookingId)!);
    scheduledAlerts.delete(bookingId);
    console.log(`[Twilio Scheduler] Cancelled timer for booking ${bookingId}`);
    return res.json({ success: true, message: `Cancelled alert for ${bookingId}` });
  }
  return res.json({ success: false, message: 'No active timer found for booking' });
});

app.listen(PORT, () => {
  console.log(`🚀 SmartPark Twilio SMS Gateway running on http://localhost:${PORT}`);
  console.log(`📱 Twilio Sender Number: ${fromPhoneNumber || 'Not configured'}`);
});
