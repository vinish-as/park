import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import twilio from 'twilio';
import crypto from 'crypto';
import { MongoClient, Db } from 'mongodb';

// Load environment variables from .env
dotenv.config();

// Prevent server crash on external Twilio or Mongo API network errors
process.on('uncaughtException', () => {
  console.error('[Server UncaughtException Handler]: An unexpected server error occurred.');
});

process.on('unhandledRejection', () => {
  console.error('[Server UnhandledRejection Handler]: An unexpected asynchronous server error occurred.');
});

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5001;

// Allowed CORS origins (Vercel production + local Vite dev)
const defaultAllowedOrigins = [
  'https://park-flame-zeta.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];
const envAllowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
const allowedOrigins = new Set([...defaultAllowedOrigins, ...envAllowedOrigins]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server proxy requests without Origin header
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not permitted by CORS policy`));
      }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '64kb' }));

// Security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// ==========================================
// Signed Session Auth & Authorization Layer
// ==========================================
interface AuthSession {
  sub: string;
  role: string;
  isAdmin: boolean;
  phone?: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: AuthSession;
}

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const configuredSessionSecret = process.env.API_SESSION_SECRET;
if (
  process.env.NODE_ENV === 'production' &&
  (!configuredSessionSecret || configuredSessionSecret.length < 32)
) {
  throw new Error('Production requires an API_SESSION_SECRET of at least 32 characters.');
}
const SESSION_SECRET = configuredSessionSecret || EPHEMERAL_FALLBACK_SECRET;
if (!configuredSessionSecret) {
  console.warn('[Security Notice]: API_SESSION_SECRET not set in .env; using ephemeral session key (tokens reset on restart).');
}

function hashValue(val: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(val).digest('hex');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(hashValue(a));
  const bufB = Buffer.from(hashValue(b));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(payload: Omit<AuthSession, 'exp'>, ttlSeconds: number): string {
  const fullPayload: AuthSession = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): AuthSession | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AuthSession;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractAuth(req: Request): AuthSession | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifySessionToken(authHeader.slice(7).trim());
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const session = extractAuth(req);
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in first.',
    });
  }
  req.auth = session;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const session = req.auth || extractAuth(req);
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Administrator authentication required.',
    });
  }
  if (!session.isAdmin) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Administrator role required for this operation.',
    });
  }
  req.auth = session;
  next();
}

function isLoopbackRequest(req: Request): boolean {
  if (req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for']) {
    return false;
  }
  const ip = req.socket.remoteAddress || '';
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

// Simple sliding-window rate limiter
function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp =
      String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.ip || 'unknown')
        .split(',')[0]
        .trim();
    const now = Date.now();
    const timestamps = (buckets.get(clientIp) || []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please wait and try again later.',
      });
    }
    timestamps.push(now);
    buckets.set(clientIp, timestamps);
    next();
  };
}

const authRateLimiter = createRateLimiter(20, 15 * 60 * 1000);
const smsRateLimiter = createRateLimiter(20, 10 * 60 * 1000);

// Server-side approved administrator registry (loaded strictly from .env; no default weak passwords)
interface ServerAdminAccount {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  password: string;
  phone?: string;
  role: string;
  status: 'approved' | 'pending' | 'rejected';
}

function getServerAdminAccounts(): ServerAdminAccount[] {
  if (process.env.ADMIN_CREDENTIALS_JSON) {
    try {
      const parsed = JSON.parse(process.env.ADMIN_CREDENTIALS_JSON);
      if (Array.isArray(parsed)) {
        return parsed.filter((a: any) => a && typeof a.password === 'string' && a.password.length >= 8);
      }
    } catch {
      console.warn('[Security Notice]: Invalid ADMIN_CREDENTIALS_JSON format.');
    }
  }

  const accounts: ServerAdminAccount[] = [];
  if (process.env.ADMIN_ROOT_PASSWORD && process.env.ADMIN_ROOT_PASSWORD.length >= 8) {
    accounts.push({
      id: 'adm-root-1',
      name: 'Prof. K. R. Shetty',
      email: 'admin@sitmangaluru.edu.in',
      employeeId: 'SIT-DIR-001',
      password: process.env.ADMIN_ROOT_PASSWORD,
      phone: process.env.ADMIN_ROOT_PHONE,
      role: 'super_admin',
      status: 'approved',
    });
  }
  if (process.env.ADMIN_MANAGER_PASSWORD && process.env.ADMIN_MANAGER_PASSWORD.length >= 8) {
    accounts.push({
      id: 'adm-mgr-2',
      name: 'Anand Rao',
      email: 'anand.rao@sitmangaluru.edu.in',
      employeeId: 'SIT-ENG-204',
      password: process.env.ADMIN_MANAGER_PASSWORD,
      phone: process.env.ADMIN_MANAGER_PHONE,
      role: 'facility_manager',
      status: 'approved',
    });
  }
  return accounts;
}

// Server-side Admin Lockout & 2FA Challenge Store
const adminLockouts = new Map<string, { attempts: number; lockedUntil: number }>();
const pendingAdmin2FA = new Map<
  string,
  { adminId: string; email: string; otpHash: string; expiresAt: number; attempts: number }
>();

// Server-side Driver OTP Store
const pendingDriverOtps = new Map<string, { otpHash: string; expiresAt: number; attempts: number }>();
const otpRequestWindows = new Map<string, number[]>();

function isOtpRequestLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const recent = (otpRequestWindows.get(key) || []).filter((timestamp) => now - timestamp < windowMs);
  if (recent.length >= 5) {
    otpRequestWindows.set(key, recent);
    return true;
  }
  recent.push(now);
  otpRequestWindows.set(key, recent);
  return false;
}

function checkAdminLockout(key: string): number {
  const rec = adminLockouts.get(key);
  if (!rec) return 0;
  const remaining = Math.ceil((rec.lockedUntil - Date.now()) / 1000);
  if (remaining <= 0) {
    if (rec.lockedUntil > 0) adminLockouts.delete(key);
    return 0;
  }
  return remaining;
}

function recordAdminFailure(key: string): { locked: boolean; attemptsRemaining: number } {
  const prev = adminLockouts.get(key) || { attempts: 0, lockedUntil: 0 };
  const nextAttempts = prev.attempts + 1;
  if (nextAttempts >= 5) {
    adminLockouts.set(key, { attempts: nextAttempts, lockedUntil: Date.now() + 15 * 60 * 1000 });
    return { locked: true, attemptsRemaining: 0 };
  }
  adminLockouts.set(key, { attempts: nextAttempts, lockedUntil: 0 });
  return { locked: false, attemptsRemaining: 5 - nextAttempts };
}

// GET /api/auth/session - Verify active Bearer token session
app.get('/api/auth/session', (req: Request, res: Response) => {
  const session = extractAuth(req);
  if (!session) {
    return res.status(401).json({ success: false, authenticated: false });
  }
  return res.json({
    success: true,
    authenticated: true,
    sub: session.sub,
    role: session.role,
    isAdmin: session.isAdmin,
    phone: session.phone || null,
  });
});

// POST /api/auth/admin-challenge - Step 1: Verify password server-side & issue 2FA OTP challenge
app.post('/api/auth/admin-challenge', authRateLimiter, async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email/ID and password are required.' });
  }

  const clean = email.trim().toLowerCase();
  const accounts = getServerAdminAccounts();
  if (accounts.length === 0) {
    return res.status(503).json({
      success: false,
      error: 'Administrator credentials are not configured on the server (.env).',
    });
  }

  const account = accounts.find(
    (a) => a.email.toLowerCase() === clean || a.employeeId.toLowerCase() === clean
  );
  const lockoutKey = account?.id || clean;
  const lockoutSecs = checkAdminLockout(lockoutKey);
  if (lockoutSecs > 0) {
    return res.status(429).json({
      success: false,
      error: `Account locked for ${Math.ceil(lockoutSecs / 60)}m due to consecutive failed attempts.`,
    });
  }

  if (!account || !timingSafeStringEqual(account.password, password)) {
    const failure = recordAdminFailure(lockoutKey);
    return res.status(failure.locked ? 429 : 401).json({
      success: false,
      error: failure.locked
        ? 'Account locked for 15 minutes due to 5 consecutive failed attempts.'
        : `Invalid administrator credentials. ${failure.attemptsRemaining} attempt(s) remaining.`,
    });
  }

  if (account.status !== 'approved') {
    return res.status(403).json({
      success: false,
      error: 'Administrator account is pending authorization or declined.',
    });
  }

  const smsEnabled = Boolean(
    twilioClient &&
    fromPhoneNumber &&
    account.phone &&
    process.env.ADMIN_2FA_SMS === 'true'
  );
  if (!smsEnabled && process.env.NODE_ENV === 'production') {
    return res.status(503).json({
      success: false,
      error: 'Administrator SMS verification is not configured.',
    });
  }
  if (isOtpRequestLimited(`admin:${account.id}`)) {
    return res.status(429).json({
      success: false,
      error: 'Too many verification code requests. Please wait before trying again.',
    });
  }

  const otpCode = crypto.randomInt(100000, 1000000).toString();
  const challengeId = crypto.randomBytes(16).toString('hex');
  pendingAdmin2FA.set(challengeId, {
    adminId: account.id,
    email: clean,
    otpHash: hashValue(otpCode),
    expiresAt: Date.now() + 5 * 60 * 1000,
    attempts: 0,
  });

  let delivery: 'sms' | 'server_log' = 'server_log';
  if (smsEnabled) {
    try {
      await sendSmsInternal(account.phone, `VisionPark Operator 2FA verification code: ${otpCode}. Valid for 5 minutes.`);
      delivery = 'sms';
    } catch {
      pendingAdmin2FA.delete(challengeId);
      if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({
          success: false,
          error: 'Administrator SMS verification is temporarily unavailable.',
        });
      }
    }
  }
  if (delivery === 'server_log' && process.env.NODE_ENV !== 'production') {
    console.log(`[Admin 2FA Security Code] ${otpCode} (expires in 5m)`);
  }

  return res.json({
    success: true,
    challengeId,
    delivery,
    message:
      delivery === 'sms'
        ? '2FA verification code sent to registered administrator phone.'
        : '2FA verification code generated on local operator console terminal.',
  });
});

// POST /api/auth/admin-verify-2fa - Step 2: Verify 6-digit 2FA OTP & issue signed Admin token
app.post('/api/auth/admin-verify-2fa', authRateLimiter, (req: Request, res: Response) => {
  const { challengeId, email, code } = req.body as {
    challengeId?: string;
    email?: string;
    code?: string;
  };
  if (!challengeId || !email || !code) {
    return res.status(400).json({ success: false, error: 'Challenge ID, email, and 6-digit 2FA code are required.' });
  }

  const clean = email.trim().toLowerCase();
  const challenge = pendingAdmin2FA.get(challengeId);
  const lockoutKey = challenge?.adminId || clean;
  const lockoutSecs = checkAdminLockout(lockoutKey);
  if (lockoutSecs > 0) {
    return res.status(429).json({
      success: false,
      error: `Account locked for ${Math.ceil(lockoutSecs / 60)}m due to consecutive failed attempts.`,
    });
  }

  if (!challenge || challenge.email !== clean || challenge.expiresAt < Date.now()) {
    pendingAdmin2FA.delete(challengeId);
    return res.status(401).json({ success: false, error: '2FA challenge expired or invalid. Please sign in again.' });
  }

  if (!timingSafeStringEqual(challenge.otpHash, hashValue(code.trim()))) {
    challenge.attempts += 1;
    if (challenge.attempts >= 5) {
      pendingAdmin2FA.delete(challengeId);
    }
    const failure = recordAdminFailure(lockoutKey);
    return res.status(failure.locked ? 429 : 401).json({
      success: false,
      error: failure.locked
        ? 'Account locked for 15 minutes due to 5 consecutive failed attempts.'
        : 'Invalid 2FA verification code.',
    });
  }

  pendingAdmin2FA.delete(challengeId);
  adminLockouts.delete(lockoutKey);

  const account = getServerAdminAccounts().find((a) => a.id === challenge.adminId);
  if (!account || account.status !== 'approved') {
    return res.status(403).json({ success: false, error: 'Administrator account is not authorized.' });
  }

  const token = signSessionToken(
    { sub: account.id, role: account.role, isAdmin: true, phone: account.phone },
    4 * 60 * 60
  );
  return res.json({
    success: true,
    token,
    admin: {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      employeeId: account.employeeId,
      status: account.status,
    },
  });
});

// POST /api/auth/driver-request-otp - Request backend-generated 6-digit OTP for mobile number
app.post('/api/auth/driver-request-otp', authRateLimiter, async (req: Request, res: Response) => {
  const { phone } = req.body as { phone?: string };
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length !== 10) {
    return res.status(400).json({ success: false, error: 'Enter a valid 10-digit mobile number.' });
  }

  const formattedPhone = formatToE164(phone!);
  const smsEnabled = Boolean(
    twilioClient &&
    fromPhoneNumber &&
    process.env.DRIVER_OTP_SMS === 'true'
  );
  if (!smsEnabled && process.env.NODE_ENV === 'production') {
    return res.status(503).json({
      success: false,
      error: 'Driver SMS verification is not configured.',
    });
  }
  if (isOtpRequestLimited(`driver:${formattedPhone}`)) {
    return res.status(429).json({
      success: false,
      error: 'Too many verification code requests. Please wait before trying again.',
    });
  }

  const otpCode = crypto.randomInt(100000, 1000000).toString();
  pendingDriverOtps.set(formattedPhone, {
    otpHash: hashValue(otpCode),
    expiresAt: Date.now() + 5 * 60 * 1000,
    attempts: 0,
  });

  let delivery: 'sms' | 'server_log' = 'server_log';
  if (smsEnabled) {
    try {
      await sendSmsInternal(formattedPhone, `Your VisionPark login OTP is ${otpCode}. Valid for 5 minutes.`);
      delivery = 'sms';
    } catch {
      pendingDriverOtps.delete(formattedPhone);
      if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({
          success: false,
          error: 'Driver SMS verification is temporarily unavailable.',
        });
      }
    }
  }
  if (delivery === 'server_log' && process.env.NODE_ENV !== 'production') {
    console.log(`[Driver OTP] ${otpCode} (expires in 5m)`);
  }

  return res.json({
    success: true,
    delivery,
    phone: formattedPhone,
    message:
      delivery === 'sms'
        ? '6-digit verification OTP sent via SMS.'
        : '6-digit verification OTP generated on backend server log.',
  });
});

// POST /api/auth/driver-verify-otp - Verify backend OTP & issue signed Driver Bearer token
app.post('/api/auth/driver-verify-otp', authRateLimiter, (req: Request, res: Response) => {
  const { phone, otp } = req.body as { phone?: string; otp?: string };
  if (!phone || !otp) {
    return res.status(400).json({ success: false, error: 'Phone number and 6-digit OTP are required.' });
  }

  const formattedPhone = formatToE164(phone);
  const record = pendingDriverOtps.get(formattedPhone);
  if (!record || record.expiresAt < Date.now()) {
    pendingDriverOtps.delete(formattedPhone);
    return res.status(401).json({ success: false, error: 'OTP expired or not requested. Please resend OTP.' });
  }

  if (!timingSafeStringEqual(record.otpHash, hashValue(otp.trim()))) {
    record.attempts += 1;
    if (record.attempts >= 5) {
      pendingDriverOtps.delete(formattedPhone);
      return res.status(429).json({ success: false, error: 'Too many invalid OTP attempts. Request a new OTP.' });
    }
    return res.status(401).json({ success: false, error: 'Invalid verification code.' });
  }

  pendingDriverOtps.delete(formattedPhone);

  const token = signSessionToken(
    { sub: `driver:${formattedPhone}`, phone: formattedPhone, role: 'driver', isAdmin: false },
    12 * 60 * 60
  );
  return res.json({
    success: true,
    token,
    phone: formattedPhone,
    role: 'driver',
  });
});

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

interface LocalMongoSlot {
  slotNumber: number;
  slotId: string;
  number: string;
  status: 'available' | 'occupied' | 'reserved';
  isOccupied: boolean;
  currentPlate: string | null;
  occupiedSince?: string;
  updatedAt: string;
}

// Local in-memory store for slots 1-4 (defaults to completely empty / available)
let localMongoSlots: LocalMongoSlot[] = [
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
    console.log('[MongoDB]: Connecting to the configured MongoDB server...');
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
  } catch {
    isMongoConnected = false;
    mongoLastError = 'MongoDB connection failed. Check the server configuration and logs.';
    console.error('⚠️ [MongoDB Connection Error]: Connection to the configured database failed.');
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
    } catch {
      console.error('[MongoDB]: Failed to disconnect cleanly.');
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
  } catch {
    console.error('Failed to initialize the Twilio client.');
  }
}

// Map of active scheduled timers & booking ownership metadata
const scheduledAlerts = new Map<string, NodeJS.Timeout>();
const bookingOwners = new Map<string, { ownerId: string; ownerPhone: string }>();

// Helper to format phone number to E.164 with international country code
function formatToE164(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '').trim();
  if (cleaned.startsWith('+')) return cleaned;
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
  return `+${cleaned.replace(/^0+/, '')}`;
}

// Health and Status Check
app.get('/api/status', async (req: Request, res: Response) => {
  const auth = extractAuth(req);
  const isAdmin = Boolean(auth?.isAdmin);
  let collectionCounts: Record<string, number> = {};

  if (isAdmin && isMongoConnected && mongoDb) {
    try {
      const collections = ['entries', 'slot_status', 'booking', 'vehicles'];
      for (const c of collections) {
        collectionCounts[c] = await mongoDb.collection(c).countDocuments();
      }
    } catch {
      // ignore
    }
  }

  if (!isAdmin) {
    return res.json({
      status: 'online',
      server: 'SmartPark Gateway',
      twilioConfigured: !!(twilioClient && fromPhoneNumber),
      mongoConfigured: isMongoConnected,
      timestamp: new Date().toISOString(),
    });
  }

  return res.json({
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
app.get('/api/mongodb/status', async (req: Request, res: Response) => {
  const auth = extractAuth(req);
  const isAdmin = Boolean(auth?.isAdmin);
  const hasPlaceholders = MONGODB_URI.includes('<db_username>') || MONGODB_URI.includes('<db_password>');

  if (!isAdmin) {
    return res.json({
      connected: isMongoConnected,
      slotsManaged: [1, 2, 3, 4],
      untouchedSlots: [5, 6],
      timestamp: new Date().toISOString(),
    });
  }

  let collectionCounts: Record<string, number> = {};
  if (isMongoConnected && mongoDb) {
    try {
      const collections = ['entries', 'slot_status', 'booking', 'vehicles'];
      for (const c of collections) {
        collectionCounts[c] = await mongoDb.collection(c).countDocuments();
      }
    } catch {
      // ignore
    }
  }

  return res.json({
    connected: isMongoConnected,
    uriConfigured: !hasPlaceholders,
    hasPlaceholders,
    dbName: MONGODB_DB_NAME,
    collection: activeCollectionName,
    collections: ['entries', 'slot_status', 'booking', 'vehicles'],
    collectionCounts,
    clusterHost: 'localhost:27017 (MongoDB Compass)',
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

// 2. GET /api/mongodb/slots - Fetch live status for Slots 1, 2, 3, 4 (strips PII/plates for public callers)
app.get('/api/mongodb/slots', async (req: Request, res: Response) => {
  const isAdmin = Boolean(extractAuth(req)?.isAdmin);
  const sanitizeSlots = (slots: LocalMongoSlot[]) =>
    isAdmin
      ? slots
      : slots.map(({ slotNumber, slotId, number, status, isOccupied, updatedAt }) => ({
          slotNumber,
          slotId,
          number,
          status,
          isOccupied,
          updatedAt,
        }));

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
        } catch {
          // ignore error and check next collection
        }
      }

      // If MongoDB has no documents, check if Python Camera detection server (port 5000) is active
      if (docs.length === 0) {
        try {
          const cameraUrl = process.env.CAMERA_URL || 'http://127.0.0.1:5000/api/status';
          const camResp = await fetch(cameraUrl, { signal: AbortSignal.timeout(1200) });
          if (camResp.ok) {
            const camData: any = await camResp.json();
            if (camData?.slots && Array.isArray(camData.slots)) {
              const liveCamSlots: LocalMongoSlot[] = [1, 2, 3, 4].map((num) => {
                const cs = camData.slots.find((s: any) => s.kind === 'car' && s.id === num);
                const isOcc = cs?.status === 'OCCUPIED';
                return {
                  slotNumber: num,
                  slotId: `sit-s${num}`,
                  number: `Slot 0${num}`,
                  status: isOcc ? 'occupied' : 'available',
                  isOccupied: isOcc,
                  currentPlate: isOcc ? (cs.plate || null) : null,
                  updatedAt: new Date().toISOString(),
                };
              });
              return res.json({
                success: true,
                connected: true,
                source: 'python_camera_gateway',
                slots: sanitizeSlots(liveCamSlots),
                ...(isAdmin ? { dbName: MONGODB_DB_NAME, collection: 'live_camera_yolo', rawDocsCount: camData.slots.length } : {}),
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

      const slots1to4: LocalMongoSlot[] = [1, 2, 3, 4].map((num) => {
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
              currentPlate: parsed.isOccupied ? (consolidatedDoc[`plate${num}`] || null) : null,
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
            currentPlate: parsed.isOccupied ? (doc.currentPlate || (doc.plate && doc.plate !== 'UNKNOWN' ? doc.plate : null)) : (parsed.isReserved ? (doc.currentPlate || doc.plate || 'Reserved') : null),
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
        slots: sanitizeSlots(slots1to4),
        ...(isAdmin ? { dbName: MONGODB_DB_NAME, collection: usedColl, rawDocsCount: docs.length } : {}),
        timestamp: new Date().toISOString(),
      });
    } else {
      // Return local fallback slots 1-4 with status message
      return res.json({
        success: true,
        connected: false,
        source: 'local_fallback',
        message: 'MongoDB database not currently connected.',
        slots: sanitizeSlots(localMongoSlots),
        timestamp: new Date().toISOString(),
      });
    }
  } catch {
    return res.status(500).json({
      success: false,
      error: 'MongoDB slot query failed.',
      slots: sanitizeSlots(localMongoSlots),
    });
  }
});

// 2b. GET /api/camera/status - Live Python AI Camera gateway bridge (Port 5000, strips license plates for non-admins)
app.get('/api/camera/status', async (req: Request, res: Response) => {
  const isAdmin = Boolean(extractAuth(req)?.isAdmin);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const cameraUrl = process.env.CAMERA_URL || 'http://127.0.0.1:5000/api/status';
    const resp = await fetch(cameraUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) {
      return res.status(resp.status).json({ success: false, error: `Camera returned HTTP ${resp.status}` });
    }
    const rawData: any = await resp.json();
    const data = isAdmin
      ? rawData
      : {
          car: {
            occupied: typeof rawData?.car?.occupied === 'number' ? rawData.car.occupied : 0,
            total: typeof rawData?.car?.total === 'number' ? rawData.car.total : 0,
          },
          bike: {
            occupied: typeof rawData?.bike?.occupied === 'number' ? rawData.bike.occupied : 0,
            total: typeof rawData?.bike?.total === 'number' ? rawData.bike.total : 0,
          },
          slots: Array.isArray(rawData?.slots)
            ? rawData.slots.map((s: any) => ({
                id: s.id,
                kind: s.kind,
                status: s.status,
                plate: null,
              }))
            : [],
        };
    return res.json({ success: true, connected: true, data });
  } catch {
    return res.status(503).json({ success: false, connected: false, error: 'Camera server offline.' });
  }
});

// 3. POST /api/mongodb/slots/update and /api/mongodb/entries/update - Update status of Slot 1, 2, 3, or 4 in MongoDB (Admin only)
app.post(['/api/mongodb/slots/update', '/api/mongodb/entries/update'], requireAuth, requireAdmin, async (req: Request, res: Response) => {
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
  const plateToSet = determinedOccupied ? (currentPlate?.trim() || null) : null;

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
  } catch {
    console.error('[MongoDB Update Error]: Slot status update failed.');
    return res.status(500).json({ success: false, error: 'MongoDB slot update failed.' });
  }
});

// 4. GET /api/mongodb/collections - List collections and counts in smart_parking (Admin only)
app.get('/api/mongodb/collections', requireAuth, requireAdmin, async (_req: Request, res: Response) => {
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
  } catch {
    return res.status(500).json({ success: false, error: 'MongoDB collection query failed.' });
  }
});

// 5. GET /api/mongodb/collection/:name - Get documents from a specific collection in smart_parking (Admin only)
app.get('/api/mongodb/collection/:name', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const rawParam = req.params.name;
  const collName = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  const allowed = ['entries', 'slot_status', 'booking', 'vehicles', 'slots'];
  if (!collName || !allowed.includes(collName)) {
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
  } catch {
    return res.status(500).json({ success: false, error: 'MongoDB document query failed.' });
  }
});

// 6. POST /api/mongodb/configure - Disabled publicly; local loopback + Admin + explicit opt-in only
app.post('/api/mongodb/configure', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  if (process.env.ALLOW_LOCAL_DB_RECONFIG !== 'true' || !isLoopbackRequest(req)) {
    return res.status(403).json({
      success: false,
      error: 'Database reconfiguration is disabled over remote/public connections.',
    });
  }

  const { uri, username, password } = req.body as { uri?: string; username?: string; password?: string };

  if (uri && uri.trim()) {
    const trimmedUri = uri.trim();
    if (!trimmedUri.startsWith('mongodb://127.0.0.1') && !trimmedUri.startsWith('mongodb://localhost')) {
      return res.status(400).json({
        success: false,
        error: 'Only local MongoDB URIs (127.0.0.1 or localhost) are permitted.',
      });
    }
    MONGODB_URI = trimmedUri;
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
  } catch {
    return res.status(500).json({ success: false, error: 'MongoDB configuration failed.' });
  }
});

// 7. POST /api/mongodb/reconnect - Trigger reconnection attempt to MongoDB (Admin only)
app.post('/api/mongodb/reconnect', requireAuth, requireAdmin, async (_req: Request, res: Response) => {
  try {
    await connectToMongoDB();
    return res.json({
      success: isMongoConnected,
      connected: isMongoConnected,
      dbName: MONGODB_DB_NAME,
      error: mongoLastError,
    });
  } catch {
    return res.status(500).json({ success: false, error: 'MongoDB reconnect failed.' });
  }
});


// Helper function to send SMS or WhatsApp message via Twilio
async function sendSmsInternal(to: string, message: string, channel: 'sms' | 'whatsapp' = 'sms') {
  if (!twilioClient || !fromPhoneNumber) {
    throw new Error('Twilio credentials not configured in server environment (.env).');
  }
  const formattedTo = formatToE164(to);

  if (channel === 'whatsapp') {
    const result = await twilioClient.messages.create({
      body: message,
      from: 'whatsapp:+14155238886', // Official Twilio Sandbox WhatsApp number
      to: `whatsapp:${formattedTo}`,
    });
    console.log(`[Twilio WhatsApp] Message sent with SID ${result.sid}`);
    return { sid: result.sid, to: formattedTo, channel: 'whatsapp', status: result.status };
  } else {
    const result = await twilioClient.messages.create({
      body: message,
      from: fromPhoneNumber,
      to: formattedTo,
    });
    console.log(`[Twilio SMS] Message sent with SID ${result.sid}`);
    return { sid: result.sid, to: formattedTo, channel: 'sms', status: result.status };
  }
}

// POST endpoint to send an immediate SMS or WhatsApp Messenger message (Admin only + rate limited)
app.post('/api/send-sms', requireAuth, requireAdmin, smsRateLimiter, async (req: Request, res: Response) => {
  const { to, message, channel = 'sms' } = req.body as { to?: string; message?: string; channel?: 'sms' | 'whatsapp' };

  if (!to || !message) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameters: "to" (phone number) and "message" are both required.',
    });
  }
  if (message.trim().length > 320) {
    return res.status(400).json({
      success: false,
      error: 'Message exceeds maximum length of 320 characters.',
    });
  }
  if (channel !== 'sms' && channel !== 'whatsapp') {
    return res.status(400).json({ success: false, error: 'Unsupported messaging channel.' });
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
  } catch {
    console.error('[Twilio SMS Error]: Message dispatch failed.');
    const errorMessage = 'Failed to send message via Twilio.';
    return res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

// Helper to enforce booking and phone ownership for non-admin drivers
async function checkBookingAndPhoneOwnership(
  bookingId: string | undefined,
  targetPhone: string | undefined,
  auth: AuthSession,
  allowNewBooking = false
): Promise<{ allowed: boolean; error?: string }> {
  if (auth.isAdmin) {
    return { allowed: true };
  }

  if (targetPhone) {
    if (!auth.phone || formatToE164(targetPhone) !== formatToE164(auth.phone)) {
      return {
        allowed: false,
        error: 'Forbidden: Drivers can only trigger bookings or SMS alerts for their own verified mobile number.',
      };
    }
  }

  if (bookingId) {
    const cachedOwner = bookingOwners.get(bookingId);
    if (cachedOwner) {
      if (cachedOwner.ownerId !== auth.sub) {
        return {
          allowed: false,
          error: 'Forbidden: You do not own this booking.',
        };
      }
    } else if (isMongoConnected && mongoDb) {
      try {
        const existing = await mongoDb.collection('booking').findOne({ id: bookingId });
        if (existing) {
          if (existing.ownerId !== auth.sub) {
            return {
              allowed: false,
              error: 'Forbidden: Booking ownership could not be verified.',
            };
          }
        } else if (!allowNewBooking) {
          return {
            allowed: false,
            error: 'Forbidden: Booking does not exist or ownership could not be verified.',
          };
        }
      } catch {
        return {
          allowed: false,
          error: 'Booking ownership could not be verified.',
        };
      }
    } else if (!allowNewBooking) {
      return {
        allowed: false,
        error: 'Booking ownership could not be verified.',
      };
    }
  }

  return { allowed: true };
}

// POST endpoint: /api/bookings and /api/send-booking-sms (Authenticated Driver/Admin + ownership check + rate limited)
app.post(['/api/bookings', '/api/send-booking-sms'], requireAuth, smsRateLimiter, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  const { bookingDetails, userPhone, userName, channel = 'sms' } = req.body as {
    bookingDetails?: {
      id?: string;
      serviceName?: string;
      date?: string;
      slotNumber?: string;
      locationName?: string;
      endTime?: string;
      vehiclePlate?: string;
      durationHours?: number;
      totalAmount?: number;
    };
    userPhone?: string;
    userName?: string;
    channel?: 'sms' | 'whatsapp';
  };

  if (!userPhone || !userPhone.trim()) {
    return res.status(400).json({
      success: false,
      error: 'User phone number is required. Please ensure a valid phone number is set in your profile.',
    });
  }

  if (!bookingDetails) {
    return res.status(400).json({
      success: false,
      error: 'Booking details payload is required.',
    });
  }
  if (channel !== 'sms' && channel !== 'whatsapp') {
    return res.status(400).json({ success: false, error: 'Unsupported messaging channel.' });
  }

  const refId = bookingDetails.id || `BK-${Date.now().toString().slice(-6)}`;
  const ownership = await checkBookingAndPhoneOwnership(refId, userPhone, auth, true);
  if (!ownership.allowed) {
    return res.status(403).json({ success: false, error: ownership.error });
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

  const confirmationMessage = `Hi ${name}, your booking for ${service} on ${dateStr} is confirmed! Reference ID: ${refId}.`;

  try {
    const formattedPhone = formatToE164(userPhone);
    bookingOwners.set(refId, { ownerId: auth.sub, ownerPhone: formattedPhone });

    const result = await sendSmsInternal(formattedPhone, confirmationMessage, channel);

    // Schedule 5-minute expiry alert if endTime is provided
    if (bookingDetails.endTime) {
      const endMs = new Date(bookingDetails.endTime).getTime();
      const nowMs = Date.now();
      const triggerMs = endMs - 5 * 60 * 1000;
      const delayMs = Math.max(1000, triggerMs - nowMs);
      const endFormatted = new Date(endMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (scheduledAlerts.has(refId)) {
        clearTimeout(scheduledAlerts.get(refId)!);
      }

      const alertTimer = setTimeout(async () => {
        try {
          const expiryAlert = `⚠️ SmartPark Alert: Hi ${name}, your booking for ${service} will expire in 5 minutes (at ${endFormatted})! Reference ID: ${refId}.`;
          console.log(`[Twilio Scheduler] Dispatched 5-min expiry alert for Booking ${refId}.`);
          await sendSmsInternal(formattedPhone, expiryAlert, channel);
        } catch {
          console.error('[Scheduled Expiry Alert Error]: SMS dispatch failed.');
        } finally {
          scheduledAlerts.delete(refId);
        }
      }, delayMs);

      scheduledAlerts.set(refId, alertTimer);
    }

    // Save or update booking document in MongoDB database 'smart_parking' (strictly whitelisted fields)
    if (isMongoConnected && mongoDb) {
      try {
        const bookingCol = mongoDb.collection('booking');
        await bookingCol.updateOne(
          { id: refId },
          {
            $set: {
              id: refId,
              bookingId: refId,
              ownerId: auth.sub,
              ownerPhone: formattedPhone,
              serviceName: service,
              date: dateStr,
              userName: name,
              userPhone: formattedPhone,
              slotNumber: bookingDetails.slotNumber || null,
              locationName: bookingDetails.locationName || null,
              vehiclePlate: bookingDetails.vehiclePlate || null,
              durationHours: bookingDetails.durationHours ?? null,
              totalAmount: bookingDetails.totalAmount ?? null,
              endTime: bookingDetails.endTime || null,
              status: 'confirmed',
              updatedAt: new Date(),
            },
            $setOnInsert: {
              createdAt: new Date(),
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
  } catch {
    console.error('[Twilio Booking SMS Error]: Booking message dispatch failed.');
    const errorMessage = 'Twilio failed to dispatch confirmation SMS.';
    return res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

// POST endpoint to schedule an automatic 5-minute expiry SMS for a parking booking (Authenticated + ownership check + rate limited)
app.post('/api/schedule-booking-alert', requireAuth, smsRateLimiter, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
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
  if (channel !== 'sms' && channel !== 'whatsapp') {
    return res.status(400).json({ success: false, error: 'Unsupported messaging channel.' });
  }

  const ownership = await checkBookingAndPhoneOwnership(bookingId, to, auth);
  if (!ownership.allowed) {
    return res.status(403).json({ success: false, error: ownership.error });
  }

  const endMs = typeof endTime === 'number' ? endTime : new Date(endTime).getTime();
  if (Number.isNaN(endMs)) {
    return res.status(400).json({ success: false, error: 'Invalid endTime value.' });
  }

  const formattedTo = formatToE164(to);
  bookingOwners.set(bookingId, { ownerId: auth.sub, ownerPhone: formattedTo });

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
      const confirmRes = await sendSmsInternal(formattedTo, confirmMsg, channel);
      confirmationSid = confirmRes.sid;
    } catch {
      console.warn('[Twilio Confirm Warning]: Booking confirmation SMS failed.');
    }
  }

  // 2. Schedule the 5-minute alert SMS timer
  const endFormatted = new Date(endMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const alertTimer = setTimeout(async () => {
    try {
      const expiryAlertMsg = `⚠️ SmartPark Alert: Your parking session at Srinivas Institute (Slot ${slotNumber}) will expire in 5 minutes (at ${endFormatted})! Please extend via app or proceed to exit.`;
      console.log(`[Twilio Scheduler] Firing 5-min expiry SMS for Booking ${bookingId}.`);
      await sendSmsInternal(formattedTo, expiryAlertMsg, channel);
    } catch {
      console.error('[Twilio Scheduler Alert Error]: SMS dispatch failed.');
    } finally {
      scheduledAlerts.delete(bookingId);
    }
  }, delayMs);

  scheduledAlerts.set(bookingId, alertTimer);

  if (isMongoConnected && mongoDb) {
    try {
      await mongoDb.collection('booking').updateOne(
        { id: bookingId },
        {
          $set: {
            id: bookingId,
            bookingId,
            ownerId: auth.sub,
            ownerPhone: formattedTo,
            slotNumber,
            locationName: locationName || 'Valachil Campus',
            endTime: new Date(endMs).toISOString(),
            status: 'active',
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
    } catch {
      // ignore non-fatal DB persistence warning
    }
  }

  console.log(`[Twilio Scheduler] Scheduled 5-min alert for booking ${bookingId} in ${(delayMs / 1000).toFixed(0)}s`);

  return res.status(200).json({
    success: true,
    scheduledInSeconds: Math.round(delayMs / 1000),
    confirmationSid,
    targetPhone: formattedTo,
    channel,
  });
});

// Cancel a booking by ID (Authenticated + strict ownership enforcement)
app.post('/api/bookings/:id/cancel', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const rawId = req.params.id;
  const bookingId = Array.isArray(rawId) ? rawId[0] : rawId;
  const auth = req.auth!;

  if (!bookingId) {
    return res.status(400).json({ success: false, error: 'Booking ID is required.' });
  }

  const ownership = await checkBookingAndPhoneOwnership(bookingId, undefined, auth);
  if (!ownership.allowed) {
    return res.status(403).json({ success: false, error: ownership.error });
  }

  if (scheduledAlerts.has(bookingId)) {
    clearTimeout(scheduledAlerts.get(bookingId)!);
    scheduledAlerts.delete(bookingId);
  }

  if (isMongoConnected && mongoDb) {
    try {
      await mongoDb.collection('booking').updateOne(
        { id: bookingId },
        { $set: { status: 'cancelled', updatedAt: new Date() } }
      );
    } catch {
      // ignore
    }
  }

  return res.json({ success: true, message: `Booking ${bookingId} cancelled.` });
});

// Cancel a scheduled alert (e.g. when user leaves or cancels) (Authenticated + strict ownership check)
app.post('/api/cancel-scheduled-alert', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { bookingId } = req.body as { bookingId?: string };
  const auth = req.auth!;

  if (!bookingId) {
    return res.status(400).json({ success: false, error: 'bookingId is required.' });
  }

  const ownership = await checkBookingAndPhoneOwnership(bookingId, undefined, auth);
  if (!ownership.allowed) {
    return res.status(403).json({ success: false, error: ownership.error });
  }

  if (scheduledAlerts.has(bookingId)) {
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
