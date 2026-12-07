import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ParkingLocation,
  Booking,
  Vehicle,
  GateLog,
  UserProfile,
  FacilityPricingConfig,
  SlotStatus,
  SignUpData,
  AdminUser,
  AdminRole,
  AdminSignUpData,
  AdminApprovalStatus,
} from '../types';
import {
  INITIAL_LOCATIONS,
  INITIAL_BOOKINGS,
  INITIAL_GATE_LOGS,
  INITIAL_USER,
  INITIAL_PRICING_CONFIG,
  INITIAL_ADMIN_USERS,
} from '../data/mockData';
import {
  playGateSuccessSound,
  playGateDeniedSound,
  playSMSAlertSound,
  playFiveMinuteWarningSound,
  playFinePaidSound,
} from '../utils/audio';
import { Language, TRANSLATIONS, Translations } from '../utils/translations';
import { scheduleBookingAlert, cancelScheduledAlert, sendTwilioSMS } from '../utils/smsService';
import {
  fetchMongoSlots,
  updateMongoSlot,
  getMongoStatus,
  MongoSlotData,
  MongoStatusResponse,
} from '../utils/mongoService';
import {
  CameraSlotItem,
  CameraTelemetryState,
  fetchCameraStatus,
  getCameraUrl,
  setCameraUrl as persistCameraUrl,
  testCameraConnection,
} from '../utils/cameraService';
import {
  clearDriverSession,
  clearAdminSession,
  verifyBackendSession,
  BackendAdminProfile,
} from '../utils/apiClient';

export type ActiveParkingModalType = 'fine' | 'receipt' | 'extend' | null;

interface ParkingContextType {
  locations: ParkingLocation[];
  bookings: Booking[];
  activeBooking: Booking | null;
  vehicles: Vehicle[];
  gateLogs: GateLog[];
  user: UserProfile;
  isAuthenticated: boolean;
  isGuest: boolean;
  startGuestSession: () => void;
  endGuestSession: () => void;
  pricingConfig: FacilityPricingConfig;
  activeLocation: ParkingLocation;
  selectedLocationId: string;
  selectedVehicle: Vehicle | null;
  language: Language;
  t: Translations;
  isGateOpen: boolean;
  gateStatusText: string;
  adminUsers: AdminUser[];
  currentAdmin: AdminUser | null;
  isAdminAuthenticated: boolean;
  driverTab: 'explore' | 'active' | 'wallet' | 'history' | 'profile';
  setDriverTab: (tab: 'explore' | 'active' | 'wallet' | 'history' | 'profile') => void;
  activeParkingModal: ActiveParkingModalType;
  setActiveParkingModal: (modal: ActiveParkingModalType) => void;
  setSelectedLocationId: (id: string) => void;
  setSelectedVehicleId: (id: string) => void;
  loginUser: (phone: string) => Promise<boolean>;
  loginDemoUser: (name: string, email: string) => void;
  signupUser: (data: SignUpData) => Promise<UserProfile | null>;
  logoutUser: () => void;
  loginAdmin: (admin: BackendAdminProfile) => Promise<boolean>;
  signupAdmin: (data: AdminSignUpData) => { success: boolean; admin: AdminUser; message: string };
  logoutAdmin: () => void;
  approveAdminRequest: (adminId: string, reviewedBy?: string) => void;
  rejectAdminRequest: (adminId: string, reviewedBy?: string) => void;
  revokeAdminAccess: (adminId: string) => void;
  createBooking: (
    locationId: string,
    floorId: string,
    slotId: string,
    durationHours: number,
    paymentMethod: 'upi' | 'card' | 'wallet'
  ) => Booking | null;
  extendBooking: (bookingId: string, additionalMinutes: number, paymentMethod?: 'upi' | 'card' | 'wallet') => boolean;
  completeBooking: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  rateBooking: (bookingId: string, rating: number, review: string) => void;
  calculateOverstayFine: (booking: Booking, atTime?: number) => { overstayMinutes: number; fineAmount: number; isOverstayed: boolean };
  payOverstayFine: (bookingId: string, paymentMethod?: 'upi' | 'card' | 'wallet') => boolean;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  removeVehicle: (id: string) => void;
  topUpWallet: (amount: number) => void;
  toggleSlotStatus: (locationId: string, floorId: string, slotId: string, newStatus: SlotStatus) => void;
  updatePricingConfig: (config: Partial<FacilityPricingConfig>) => void;
  processGateScan: (query: string, type: 'entry' | 'exit') => { success: boolean; message: string; booking?: Booking };
  triggerGateOverride: (type: 'entry' | 'exit') => void;
  setLanguage: (lang: Language) => void;
  toggleDarkMode: () => void;
  vehicleTypes: string[];
  addVehicleType: (type: string) => boolean;
  removeVehicleType: (type: string) => boolean;
  updateUserPhone: (newPhone: string) => void;
  resetVehicleTypes: () => void;
  resetToDefaults: () => void;
  // MongoDB Atlas Integration for Slots 1-4
  mongoStatus: MongoStatusResponse | null;
  isMongoConnected: boolean;
  syncMongoSlot: (slotNumber: number, status: 'available' | 'occupied' | 'reserved', currentPlate?: string) => Promise<boolean>;
  // Live Python AI Camera Integration (http://127.0.0.1:5000 / http://10.75.109.66:5000)
  cameraState: CameraTelemetryState;
  liveMongoSlots: MongoSlotData[];
  updateCameraUrl: (url: string) => void;
  refreshCameraFeed: () => Promise<void>;
  testCameraUrl: (url: string) => Promise<{ success: boolean; message: string }>;
}


const DEFAULT_VEHICLE_TYPES = ['car', 'suv', 'bike', 'truck', 'scooter', 'van'];

function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

function withoutAdminPassword(admin: AdminUser): AdminUser {
  const { password: _password, ...safeAdmin } = admin;
  return safeAdmin;
}

function withoutAdminPasswords(admins: AdminUser[]): AdminUser[] {
  return admins.map(withoutAdminPassword);
}

function isAdminRole(role: string | undefined): role is AdminRole {
  return role === 'super_admin' ||
    role === 'facility_manager' ||
    role === 'security_officer' ||
    role === 'operator';
}

const STORAGE_KEYS = {
  LOCATIONS: 'visionpark_locations_v4',
  BOOKINGS: 'visionpark_bookings_v2',
  VEHICLES: 'visionpark_vehicles_v2',
  VEHICLE_TYPES: 'visionpark_vehicle_types_v3',
  GATE_LOGS: 'visionpark_gatelogs_v2',
  USER: 'visionpark_user_v2',
  CONFIG: 'visionpark_config_v2',
  ADMIN_USERS: 'visionpark_admin_users_v1',
  CURRENT_ADMIN: 'visionpark_current_admin_v1',
};

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export const ParkingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Safe LocalStorage loader
  const [locations, setLocations] = useState<ParkingLocation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOCATIONS);
    if (!saved) return INITIAL_LOCATIONS;
    try {
      const parsed: ParkingLocation[] = JSON.parse(saved);
      const sitLoc = parsed.find((l) => l.id === 'loc-sit');
      if (!sitLoc || !sitLoc.floors[0]?.slots || sitLoc.floors[0].slots.length < 10) {
        return INITIAL_LOCATIONS;
      }
      // Ensure slots 1-4 for SIT Campus always default to empty/available unless live entries data updates them
      sitLoc.floors[0].slots = sitLoc.floors[0].slots.map((slot) => {
        const match = slot.id.match(/^sit-s([1-4])$/);
        if (match) {
          return {
            ...slot,
            status: 'available',
            currentPlate: undefined,
            occupiedSince: undefined,
            bookedByBookingId: undefined,
          };
        }
        return slot;
      });
      return parsed;
    } catch {
      return INITIAL_LOCATIONS;
    }
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (!saved) return INITIAL_BOOKINGS;
    try {
      const parsed: Booking[] = JSON.parse(saved);
      return parsed.map((b) => {
        if (b.id === 'VP-9482' && b.status === 'active') {
          const end = new Date(b.endTime).getTime();
          if (Date.now() - end > 3 * 60 * 60 * 1000) {
            const nowTime = Date.now();
            return {
              ...b,
              startTime: new Date(nowTime - 35 * 60 * 1000).toISOString(),
              endTime: new Date(nowTime + 85 * 60 * 1000).toISOString(),
              entryTime: new Date(nowTime - 35 * 60 * 1000).toISOString(),
            };
          }
        }
        return b;
      });
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  const [gateLogs, setGateLogs] = useState<GateLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GATE_LOGS);
    return saved ? JSON.parse(saved) : INITIAL_GATE_LOGS;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (!saved) return { ...INITIAL_USER, isAuthenticated: false };
    try {
      return { ...JSON.parse(saved), isAuthenticated: false };
    } catch {
      return { ...INITIAL_USER, isAuthenticated: false };
    }
  });

  const [pricingConfig, setPricingConfig] = useState<FacilityPricingConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
    return saved ? JSON.parse(saved) : INITIAL_PRICING_CONFIG;
  });

  const [vehicleTypes, setVehicleTypes] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VEHICLE_TYPES);
    if (!saved) return DEFAULT_VEHICLE_TYPES;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_VEHICLE_TYPES;
    } catch {
      return DEFAULT_VEHICLE_TYPES;
    }
  });

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_USERS);
    if (!saved) return withoutAdminPasswords(INITIAL_ADMIN_USERS);
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0
        ? withoutAdminPasswords(parsed)
        : withoutAdminPasswords(INITIAL_ADMIN_USERS);
    } catch {
      return withoutAdminPasswords(INITIAL_ADMIN_USERS);
    }
  });

  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const guestSessionRef = useRef(false);
  const demoSessionRef = useRef(false);
  const syncSenderIdRef = useRef<string | null>(null);
  const initialUserRef = useRef(user);
  const initialAdminUsersRef = useRef(adminUsers);

  const isAdminAuthenticated = Boolean(currentAdmin && currentAdmin.status === 'approved');

  const [selectedLocationId, setSelectedLocationId] = useState<string>('loc-sit');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    user.vehicles.find((v) => v.isDefault)?.id || user.vehicles[0]?.id || ''
  );

  const [isGateOpen, setIsGateOpen] = useState(false);
  const [gateStatusText, setGateStatusText] = useState('Gate Closed — Ready for Next Vehicle');

  // MongoDB Atlas Live Synchronization State for Slots 1, 2, 3, 4
  const [mongoStatus, setMongoStatus] = useState<MongoStatusResponse | null>(null);
  const [isMongoConnected, setIsMongoConnected] = useState<boolean>(false);
  const [liveMongoSlots, setLiveMongoSlots] = useState<MongoSlotData[]>([]);

  // Live Python Camera AI Telemetry State (http://127.0.0.1:5000 / http://10.75.109.66:5000)
  const [cameraState, setCameraState] = useState<CameraTelemetryState>({
    connected: false,
    url: getCameraUrl(),
    carOccupied: 0,
    carTotal: 0,
    bikeOccupied: 0,
    bikeTotal: 0,
    slots: [],
    lastUpdated: null,
  });

  // Polling concurrency & live authority refs
  const cameraConnectedRef = useRef<boolean>(false);
  const mongoPollInFlightRef = useRef<boolean>(false);
  const cameraPollInFlightRef = useRef<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    void verifyBackendSession().then((session) => {
      if (!isMounted || guestSessionRef.current || demoSessionRef.current) return;
      if (!session.authenticated || session.isAdmin || session.role !== 'driver' || !session.phone) {
        clearDriverSession();
        setUser((previous) => ({ ...previous, isAuthenticated: false }));
        return;
      }

      const verifiedDigits = phoneDigits(session.phone);
      const localProfile =
        phoneDigits(initialUserRef.current.phone) === verifiedDigits
          ? initialUserRef.current
          : null;
      const restoredUser: UserProfile = {
        ...(localProfile || {
          ...INITIAL_USER,
          id: session.sub || `driver:${verifiedDigits}`,
          name: 'Driver',
          phone: session.phone,
          email: `${verifiedDigits}@visionpark.in`,
          walletBalance: 0,
          vehicles: [],
          aadhaarNumber: undefined,
          isAadhaarVerified: false,
          aadhaarVerifiedName: undefined,
        }),
        phone: session.phone,
        biometricEnabled: false,
        authProvider: 'phone',
        isAuthenticated: true,
      };
      setUser(restoredUser);
      setSelectedVehicleId(
        restoredUser.vehicles.find((vehicle) => vehicle.isDefault)?.id ||
          restoredUser.vehicles[0]?.id ||
          ''
      );
    });

    void verifyBackendSession(true).then((session) => {
      if (!isMounted || guestSessionRef.current) return;
      if (
        !session.authenticated ||
        !session.isAdmin ||
        !session.sub ||
        !isAdminRole(session.role)
      ) {
        clearAdminSession();
        localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN);
        setCurrentAdmin(null);
        return;
      }

      let savedAdmin: AdminUser | null = null;
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_ADMIN);
        if (saved) {
          const parsed = JSON.parse(saved) as AdminUser;
          if (parsed.id === session.sub && parsed.role === session.role) {
            savedAdmin = withoutAdminPassword(parsed);
          }
        }
      } catch {
        savedAdmin = null;
      }

      const knownAdmin = initialAdminUsersRef.current.find(
        (admin) => admin.id === session.sub && admin.role === session.role
      );
      const restoredAdmin: AdminUser = savedAdmin || knownAdmin || {
        id: session.sub,
        name: 'Administrator',
        email: '',
        role: session.role,
        department: '',
        employeeId: '',
        phone: session.phone || '',
        status: 'approved',
        requestedAt: '',
      };
      const authenticatedAdmin = withoutAdminPassword({
        ...restoredAdmin,
        status: 'approved',
        phone: session.phone || restoredAdmin.phone,
      });
      setCurrentAdmin(authenticatedAdmin);
      localStorage.setItem(STORAGE_KEYS.CURRENT_ADMIN, JSON.stringify(authenticatedAdmin));
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Background Live Sync for Slots 1, 2, 3, 4 from local MongoDB gateway
  useEffect(() => {
    let isMounted = true;

    const syncWithMongoCluster = async () => {
      if (mongoPollInFlightRef.current) return;
      mongoPollInFlightRef.current = true;

      try {
        const res = await fetchMongoSlots();
        if (!isMounted) return;

        const isLiveMongo = Boolean(res.connected && res.source !== 'local_fallback');
        setIsMongoConnected(isLiveMongo);

        // Synthetic local_fallback data must never overwrite live camera occupancy or slot states
        if (!res.success || !isLiveMongo || !res.slots || res.slots.length === 0) {
          setLiveMongoSlots([]);
          return;
        }

        setLiveMongoSlots(res.slots);
        setLocations((prevLocations) => {
          return prevLocations.map((loc) => {
            if (loc.id !== 'loc-sit') return loc;

            return {
              ...loc,
              floors: loc.floors.map((floor, fIdx) => {
                if (fIdx !== 0) return floor;

                const updatedSlots = floor.slots.map((slot) => {
                  const match = slot.id.match(/^sit-s([1-4])$/);
                  if (!match) {
                    return slot;
                  }

                  const slotNum = parseInt(match[1], 10);
                  const dbSlot = res.slots.find((s) => s.slotNumber === slotNum);
                  if (!dbSlot) return slot;

                  const isCameraLive = cameraConnectedRef.current;
                  const isDbOccupied = dbSlot.isOccupied === true || dbSlot.status === 'occupied';
                  const isDbReserved = dbSlot.status === 'reserved';

                  let newStatus: SlotStatus;
                  if (isCameraLive) {
                    // Camera telemetry is authoritative for physical occupancy;
                    // MongoDB manages reservations when the slot is not physically occupied.
                    if (slot.status === 'occupied') {
                      newStatus = 'occupied';
                    } else if (isDbReserved) {
                      newStatus = 'reserved';
                    } else if (slot.status === 'reserved' && !isDbReserved) {
                      newStatus = 'available';
                    } else {
                      return slot;
                    }
                  } else {
                    newStatus = dbSlot.status === 'unknown'
                      ? 'maintenance'
                      : isDbOccupied
                      ? 'occupied'
                      : isDbReserved
                      ? 'reserved'
                      : 'available';
                  }

                  const nextPlate =
                    newStatus === 'occupied'
                      ? (slot.currentPlate || dbSlot.currentPlate || 'Occupied')
                      : newStatus === 'reserved'
                      ? (dbSlot.currentPlate || 'Reserved')
                      : undefined;

                  if (slot.status === newStatus && slot.currentPlate === nextPlate) {
                    return slot;
                  }

                  return {
                    ...slot,
                    status: newStatus,
                    currentPlate: nextPlate,
                    occupiedSince:
                      newStatus === 'occupied'
                        ? (slot.occupiedSince || dbSlot.occupiedSince || 'Just now')
                        : undefined,
                    bookedByBookingId:
                      newStatus === 'reserved'
                        ? (dbSlot.currentPlate ? `BK-${slotNum}` : slot.bookedByBookingId || `BK-${slotNum}`)
                        : undefined,
                  };
                });

                return { ...floor, slots: updatedSlots };
              }),
            };
          });
        });
      } catch {
        if (isMounted) setIsMongoConnected(false);
      } finally {
        mongoPollInFlightRef.current = false;
      }
    };

    // Initial immediate fetch
    syncWithMongoCluster();
    getMongoStatus().then((s) => {
      if (isMounted) {
        setMongoStatus(s);
        setIsMongoConnected(Boolean(s?.connected));
      }
    });

    // Real-time polling for camera AI telemetry (http://127.0.0.1:5000 / Cloudflare Tunnel)
    const syncCameraAI = async () => {
      if (cameraPollInFlightRef.current) return;
      cameraPollInFlightRef.current = true;

      try {
        const camRes = await fetchCameraStatus(undefined, {
          forceBackendGateway: isGuest,
          includeAdminAuth: isAdminAuthenticated && !isGuest,
        });
        if (!isMounted) return;

        if (camRes.success && camRes.data) {
          cameraConnectedRef.current = true;
          const { car, bike, slots } = camRes.data;
          setCameraState({
            connected: true,
            url: getCameraUrl(),
            carOccupied: car?.occupied ?? 0,
            carTotal: car?.total ?? 0,
            bikeOccupied: bike?.occupied ?? 0,
            bikeTotal: bike?.total ?? 0,
            slots: slots || [],
            lastUpdated: new Date().toLocaleTimeString(),
            latencyMs: camRes.latencyMs,
            error: null,
          });

          // Dynamically map live camera detection state to SIT Campus slots
          setLocations((prevLocations) => {
            return prevLocations.map((loc) => {
              if (loc.id !== 'loc-sit') return loc;

              return {
                ...loc,
                floors: loc.floors.map((floor, fIdx) => {
                  if (fIdx === 0) {
                    // Car Ground Bay: Slots 1 to 10
                    const updatedSlots = floor.slots.map((slot) => {
                      const match = slot.id.match(/^sit-s([0-9]+)$/);
                      if (!match) return slot;
                      const slotNum = parseInt(match[1], 10);
                      const camSlot = slots?.find((s) => s.kind === 'car' && s.id === slotNum);
                      if (!camSlot) return slot;

                      const isOccupied = camSlot.status === 'OCCUPIED';
                      // Camera is authoritative for physical occupancy; preserve active 'reserved' state when bay is physically empty
                      const newStatus: SlotStatus = isOccupied
                        ? 'occupied'
                        : slot.status === 'reserved'
                        ? 'reserved'
                        : 'available';
                      const newPlate = isOccupied
                        ? (camSlot.plate || undefined)
                        : newStatus === 'reserved'
                        ? slot.currentPlate
                        : undefined;

                      if (slot.status === newStatus && slot.currentPlate === newPlate) {
                        return slot;
                      }

                      return {
                        ...slot,
                        status: newStatus,
                        currentPlate: newPlate,
                        occupiedSince: isOccupied
                          ? (slot.occupiedSince || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
                          : undefined,
                      };
                    });
                    return { ...floor, slots: updatedSlots };
                  } else if (fIdx === 1) {
                    // Bike Bay: Slots 1 to 10
                    const updatedSlots = floor.slots.map((slot) => {
                      const match = slot.id.match(/^sit-b([0-9]+)$/);
                      if (!match) return slot;
                      const slotNum = parseInt(match[1], 10);
                      const camSlot = slots?.find((s) => s.kind === 'bike' && s.id === slotNum);
                      if (!camSlot) return slot;

                      const isOccupied = camSlot.status === 'OCCUPIED';
                      const newStatus: SlotStatus = isOccupied
                        ? 'occupied'
                        : slot.status === 'reserved'
                        ? 'reserved'
                        : 'available';
                      const newPlate = isOccupied
                        ? (camSlot.plate || 'Bike Detected')
                        : newStatus === 'reserved'
                        ? slot.currentPlate
                        : undefined;

                      if (slot.status === newStatus && slot.currentPlate === newPlate) {
                        return slot;
                      }

                      return {
                        ...slot,
                        status: newStatus,
                        currentPlate: newPlate,
                        occupiedSince: isOccupied
                          ? (slot.occupiedSince || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
                          : undefined,
                      };
                    });
                    return { ...floor, slots: updatedSlots };
                  }
                  return floor;
                }),
              };
            });
          });
        } else {
          cameraConnectedRef.current = false;
          setCameraState((prev) => ({
            ...prev,
            connected: false,
            error: camRes.error || 'Camera server unreachable',
          }));
        }
      } catch {
        cameraConnectedRef.current = false;
        if (isMounted) {
          setCameraState((prev) => ({ ...prev, connected: false }));
        }
      } finally {
        cameraPollInFlightRef.current = false;
      }
    };

    // Run immediate camera fetch
    syncCameraAI();

    // Real-time polling every 1.5 seconds for instant slot telemetry
    const interval = setInterval(syncWithMongoCluster, 1500);
    const cameraInterval = setInterval(syncCameraAI, 1500);
    const statusInterval = setInterval(() => {
      getMongoStatus().then((s) => {
        if (isMounted) {
          setMongoStatus(s);
          setIsMongoConnected(Boolean(s?.connected));
        }
      });
    }, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
      clearInterval(cameraInterval);
      clearInterval(statusInterval);
    };
  }, [isAdminAuthenticated, isGuest]);

  // Broadcast channel for instantaneous multi-tab sync
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    syncSenderIdRef.current = `${Date.now()}-${Math.random()}`;
    try {
      channel = new BroadcastChannel('visionpark_sync_channel');
      channel.onmessage = (event) => {
        if (
          event.data?.type === 'SYNC_STATE' &&
          event.data.sourceId !== syncSenderIdRef.current
        ) {
          if (event.data.locations) setLocations(event.data.locations);
          if (event.data.bookings) setBookings(event.data.bookings);
          if (event.data.gateLogs) setGateLogs(event.data.gateLogs);
          if (event.data.user) {
            setUser({ ...event.data.user, isAuthenticated: false });
          }
          if (event.data.pricingConfig) setPricingConfig(event.data.pricingConfig);
          if (event.data.vehicleTypes) setVehicleTypes(event.data.vehicleTypes);
          if (event.data.adminUsers) {
            setAdminUsers(withoutAdminPasswords(event.data.adminUsers));
          }
        }
      };
    } catch {
      // BroadcastChannel not available
    }

    return () => {
      channel?.close();
    };
  }, []);

  // Broadcast helper
  const broadcastSync = useCallback((patch: Record<string, unknown>) => {
    try {
      const channel = new BroadcastChannel('visionpark_sync_channel');
      channel.postMessage({
        type: 'SYNC_STATE',
        ...patch,
        sourceId: syncSenderIdRef.current,
      });
      channel.close();
    } catch {
      // Ignore
    }
  }, []);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GATE_LOGS, JSON.stringify(gateLogs));
  }, [gateLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.ADMIN_USERS,
      JSON.stringify(withoutAdminPasswords(adminUsers))
    );
  }, [adminUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(pricingConfig));
  }, [pricingConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VEHICLE_TYPES, JSON.stringify(vehicleTypes));
  }, [vehicleTypes]);

  // Handle dark mode class on HTML body
  useEffect(() => {
    if (user.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user.darkMode]);

  const activeLocation = locations.find((l) => l.id === selectedLocationId) || locations[0];
  const selectedVehicle = user.vehicles.find((v) => v.id === selectedVehicleId) || user.vehicles[0] || null;
  const hasDriverSession = () => Boolean(user.isAuthenticated && !isGuest);
  const hasAdminSession = () => Boolean(isAdminAuthenticated && !isGuest);

  // Active bookings are private and only exist in the driver view after verification.
  const activeBooking = hasDriverSession()
    ? bookings.find((b) => b.status === 'active' || b.status === 'confirmed') || null
    : null;

  // Driver tab state
  const [driverTab, setDriverTabState] = useState<'explore' | 'active' | 'wallet' | 'history' | 'profile'>('explore');
  const setDriverTab = (tab: 'explore' | 'active' | 'wallet' | 'history' | 'profile') => {
    if (isGuest && tab !== 'explore') return;
    setDriverTabState(tab);
  };
  const [activeParkingModal, setActiveParkingModal] = useState<ActiveParkingModalType>(null);

  // Translations
  const t = TRANSLATIONS[user.language] || TRANSLATIONS.en;

  // Overstay fine calculation helper
  const calculateOverstayFine = useCallback(
    (booking: Booking, atTime: number = Date.now()): { overstayMinutes: number; fineAmount: number; isOverstayed: boolean } => {
      const endEpoch = new Date(booking.endTime).getTime();
      if (atTime <= endEpoch) {
        return { overstayMinutes: 0, fineAmount: 0, isOverstayed: false };
      }
      const overstayMinutes = Math.max(1, Math.ceil((atTime - endEpoch) / 60000));
      const baseFine = pricingConfig.baseOverstayFine ?? 50;
      const ratePerMin = pricingConfig.overstayFinePerMinute ?? 2;
      const fineAmount = baseFine + (overstayMinutes * ratePerMin);
      return { overstayMinutes, fineAmount, isOverstayed: true };
    },
    [pricingConfig]
  );

  // Pay Overstay Fine (Release vehicle)
  const payOverstayFine = useCallback(
    (bookingId: string, paymentMethod: 'upi' | 'card' | 'wallet' = 'upi'): boolean => {
      if (!user.isAuthenticated || isGuest) return false;
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) return false;

      const { overstayMinutes, fineAmount } = calculateOverstayFine(booking);

      if (paymentMethod === 'wallet') {
        if (user.walletBalance < fineAmount) {
          alert('Insufficient wallet balance to pay overstay fine. Please recharge or choose UPI.');
          return false;
        }
        setUser((prev) => ({
          ...prev,
          walletBalance: Math.max(0, prev.walletBalance - fineAmount),
        }));
      }

      const updatedBookings = bookings.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          overstayMinutes,
          overstayFineAmount: fineAmount,
          overstayFinePaid: true,
          overstayPaidAt: new Date().toISOString(),
        };
      });

      setBookings(updatedBookings);
      playFinePaidSound();

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00F59B', '#00E5FF', '#2FAE7B', '#FFD700'],
        });
      } catch {}

      broadcastSync({ bookings: updatedBookings });
      return true;
    },
    [bookings, calculateOverstayFine, user.walletBalance, broadcastSync, isGuest, user.isAuthenticated]
  );

  // Global continuous background timer monitor for 5-minute alert, overstay audio & Web Notifications
  useEffect(() => {
    if (!user.isAuthenticated || isGuest) return;
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    const timer = setInterval(() => {
      if (!activeBooking) return;
      const now = Date.now();
      const endEpoch = new Date(activeBooking.endTime).getTime();
      const diffSecs = Math.floor((endEpoch - now) / 1000);

      // 5-minute alert trigger (between 0 and 300 seconds left)
      if (diffSecs > 0 && diffSecs <= 300) {
        const storageKey = `bg_twilio_5m_sent_${activeBooking.id}`;
        if (!sessionStorage.getItem(storageKey)) {
          sessionStorage.setItem(storageKey, 'sent');
          
          // Play urgent 5-minute alert sound in background
          playFiveMinuteWarningSound();

          // Send Twilio SMS alert
          const phone = user.phone;
          if (!phone) return;
          const endFormatted = new Date(endEpoch).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const msg = `⚠️ SmartPark Alert: Your parking session at Srinivas Institute (Slot ${activeBooking.slotNumber}) will expire in 5 minutes (at ${endFormatted})! Please extend your booking or proceed to exit bay.`;
          
          sendTwilioSMS({ to: phone, message: msg }).then((res) => {
            if (res.success) {
              playSMSAlertSound();
            }
          }).catch(() => {});

          // Browser Web Notification
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification('⚠️ SmartPark 5-Minute Warning!', {
                body: `Parking for Slot ${activeBooking.slotNumber} expires in 5 minutes! Tap to extend or proceed to exit.`,
              });
            } catch {}
          }
        }
      }

      // Overstay notification trigger
      if (diffSecs < 0) {
        const overstayKey = `bg_overstay_alert_${activeBooking.id}`;
        if (!sessionStorage.getItem(overstayKey)) {
          sessionStorage.setItem(overstayKey, 'alerted');
          playGateDeniedSound();

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification('🚨 SmartPark Overstay Alert', {
                body: `Your parking session for Slot ${activeBooking.slotNumber} has expired! An overtime penalty fine is being calculated.`,
              });
            } catch {}
          }
        }
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [activeBooking, user.phone, user.isAuthenticated, isGuest]);

  // Create Booking
  const createBooking = (
    locationId: string,
    floorId: string,
    slotId: string,
    durationHours: number,
    paymentMethod: 'upi' | 'card' | 'wallet'
  ): Booking | null => {
    if (!hasDriverSession()) return null;
    const loc = locations.find((l) => l.id === locationId);
    if (!loc) return null;

    let targetSlot = null;
    let targetFloor = null;

    for (const floor of loc.floors) {
      if (floor.id === floorId) {
        targetFloor = floor;
        targetSlot = floor.slots.find((s) => s.id === slotId);
        break;
      }
    }

    if (!targetSlot || !targetFloor) return null;

    const bookingId = `VP-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const endTime = new Date(now.getTime() + durationHours * 60 * 60 * 1000);

    const hourlyCost = targetSlot.pricePerHour * pricingConfig.surgeMultiplier;
    const baseAmount = Math.round(hourlyCost * durationHours);
    const taxAmount = Math.round(baseAmount * 0.18);
    const totalAmount = baseAmount + taxAmount;

    // Deduct wallet if used
    if (paymentMethod === 'wallet') {
      if (user.walletBalance < totalAmount) {
        alert('Insufficient wallet balance. Please recharge or choose UPI / Card.');
        return null;
      }
      setUser((prev) => ({ ...prev, walletBalance: prev.walletBalance - totalAmount }));
    }

    const currentVehicle = selectedVehicle || user.vehicles[0];

    const newBooking: Booking = {
      id: bookingId,
      locationId: loc.id,
      locationName: loc.name,
      locationAddress: loc.address,
      slotNumber: targetSlot.number,
      floorName: targetFloor.name,
      vehiclePlate: currentVehicle.plateNumber,
      vehicleNickname: currentVehicle.nickname,
      vehicleType: currentVehicle.type,
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      durationHours,
      baseAmount,
      taxAmount,
      totalAmount,
      paymentMethod,
      status: 'active',
      qrCodeData: `${bookingId}|${currentVehicle.plateNumber}|${loc.id}|${targetSlot.number}|ACTIVE`,
      entryTime: now.toISOString(),
      extendedCount: 0,
      createdAt: now.toISOString(),
    };

    // Update slot status to reserved/occupied
    const updatedLocations = locations.map((l) => {
      if (l.id !== locationId) return l;
      return {
        ...l,
        floors: l.floors.map((f) => {
          if (f.id !== floorId) return f;
          return {
            ...f,
            slots: f.slots.map((s) => {
              if (s.id !== slotId) return s;
              return {
                ...s,
                status: 'reserved' as SlotStatus,
                bookedByBookingId: bookingId,
                currentPlate: currentVehicle.plateNumber,
              };
            }),
          };
        }),
      };
    });

    // Create gate log
    const newGateLog: GateLog = {
      id: `gate-${Date.now()}`,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'entry',
      plateNumber: currentVehicle.plateNumber,
      status: 'granted',
      reason: `Mobile Booking Confirmed (#${bookingId})`,
      bookingId: bookingId,
      locationId: loc.id,
      slotNumber: targetSlot.number,
      confidence: 99.8,
    };

    const updatedBookings = [newBooking, ...bookings];
    const updatedGateLogs = [newGateLog, ...gateLogs];

    setLocations(updatedLocations);
    setBookings(updatedBookings);
    setGateLogs(updatedGateLogs);

    broadcastSync({
      locations: updatedLocations,
      bookings: updatedBookings,
      gateLogs: updatedGateLogs,
    });

    // Schedule real Twilio 5-minute SMS alert and send confirmation SMS to driver's phone
    if (user.isAuthenticated) {
      scheduleBookingAlert({
        bookingId: newBooking.id,
        to: user.phone,
        slotNumber: targetSlot.number,
        locationName: loc.name,
        endTime: endTime.toISOString(),
        sendConfirmation: true,
      }).catch((e) => console.warn('Could not schedule Twilio booking SMS alert:', e));
    }

    // Confetti celebration!
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#2E9CCA', '#2FAE7B', '#1D4E8F', '#12213A'],
      });
    } catch {
      // Ignore
    }

    return newBooking;
  };

  // Extend Booking (accepts additionalMinutes and optional paymentMethod)
  const extendBooking = (
    bookingId: string,
    additionalMinutes: number,
    paymentMethod: 'upi' | 'card' | 'wallet' = 'upi'
  ): boolean => {
    if (!hasDriverSession()) return false;
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return false;

    const currentEnd = new Date(booking.endTime);
    const now = new Date();
    
    // If already expired/in overtime, extend from current moment; otherwise push forward from current scheduled endTime
    const baseEpoch = currentEnd.getTime() < now.getTime() ? now.getTime() : currentEnd.getTime();
    const newEnd = new Date(baseEpoch + additionalMinutes * 60 * 1000);
    
    const additionalHours = additionalMinutes / 60;
    const ratePerHour = pricingConfig.baseHourlyRate || 40;
    const addedBaseCost = Math.round(ratePerHour * additionalHours);
    const addedTaxCost = Math.round(addedBaseCost * 0.18);
    const addedCost = addedBaseCost + addedTaxCost;

    if (paymentMethod === 'wallet') {
      if (user.walletBalance < addedCost) {
        alert('Insufficient wallet balance to extend. Please top up or choose UPI.');
        return false;
      }
      setUser((prev) => ({
        ...prev,
        walletBalance: Math.max(0, prev.walletBalance - addedCost),
      }));
    }

    const updatedBookings = bookings.map((b) => {
      if (b.id !== bookingId) return b;
      return {
        ...b,
        status: 'active' as const,
        endTime: newEnd.toISOString(),
        durationHours: Number((b.durationHours + additionalHours).toFixed(2)),
        baseAmount: b.baseAmount + addedBaseCost,
        taxAmount: b.taxAmount + addedTaxCost,
        totalAmount: b.totalAmount + addedCost,
        extendedCount: (b.extendedCount || 0) + 1,
        overstayFinePaid: undefined,
      };
    });

    setBookings(updatedBookings);
    broadcastSync({ bookings: updatedBookings });

    // Reschedule Twilio 5-minute SMS for the new extended end time
    if (user.isAuthenticated) {
      scheduleBookingAlert({
        bookingId: booking.id,
        to: user.phone,
        slotNumber: booking.slotNumber,
        locationName: booking.locationName,
        endTime: newEnd.toISOString(),
        sendConfirmation: true,
      }).catch((e) => console.warn('Could not reschedule Twilio extension SMS:', e));
    }

    try {
      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.65 },
        colors: ['#2E9CCA', '#2FAE7B', '#1D4E8F', '#F59E0B'],
      });
    } catch {
      // Ignore
    }

    return true;
  };

  // Complete Booking (Exit)
  const completeBooking = (bookingId: string) => {
    if (!hasDriverSession()) return;
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const now = new Date();
    const endEpoch = new Date(booking.endTime).getTime();

    // If overstayed and fine not paid, prevent exit
    if (now.getTime() > endEpoch && !booking.overstayFinePaid) {
      const { overstayMinutes, fineAmount } = calculateOverstayFine(booking, now.getTime());
      playGateDeniedSound();
      setIsGateOpen(false);
      setGateStatusText(`Gate DENIED — Unpaid Overstay Penalty ₹${fineAmount} (${overstayMinutes}m overdue)`);
      alert(`⚠️ Cannot Exit: Vehicle overstayed by ${overstayMinutes} minutes. Please pay the overstay fine of ₹${fineAmount} before exiting.`);
      return;
    }

    // Free the slot
    const updatedLocations = locations.map((l) => {
      if (l.id !== booking.locationId) return l;
      return {
        ...l,
        floors: l.floors.map((f) => ({
          ...f,
          slots: f.slots.map((s) => {
            if (s.number === booking.slotNumber) {
              return {
                ...s,
                status: 'available' as SlotStatus,
                bookedByBookingId: undefined,
                currentPlate: undefined,
              };
            }
            return s;
          }),
        })),
      };
    });

    const updatedBookings = bookings.map((b) => {
      if (b.id !== bookingId) return b;
      return {
        ...b,
        status: 'completed' as const,
        exitTime: now.toISOString(),
      };
    });

    const exitLog: GateLog = {
      id: `gate-exit-${Date.now()}`,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'exit',
      plateNumber: booking.vehiclePlate,
      status: 'granted',
      reason: `Exit Validated — Thank you for using VisionPark!`,
      bookingId: booking.id,
      locationId: booking.locationId,
      confidence: 99.6,
    };

    const updatedGateLogs = [exitLog, ...gateLogs];

    setLocations(updatedLocations);
    setBookings(updatedBookings);
    setGateLogs(updatedGateLogs);

    playGateSuccessSound();
    setIsGateOpen(true);
    setGateStatusText(`Gate OPEN — Contactless Exit Granted for ${booking.vehiclePlate}`);

    setTimeout(() => {
      setIsGateOpen(false);
      setGateStatusText('Gate Closed — Ready for Next Vehicle');
    }, 4500);

    cancelScheduledAlert(bookingId);

    broadcastSync({
      locations: updatedLocations,
      bookings: updatedBookings,
      gateLogs: updatedGateLogs,
    });
  };

  // Cancel Booking
  const cancelBooking = (bookingId: string) => {
    if (!hasDriverSession()) return;
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    cancelScheduledAlert(bookingId);

    const updatedLocations = locations.map((l) => {
      if (l.id !== booking.locationId) return l;
      return {
        ...l,
        floors: l.floors.map((f) => ({
          ...f,
          slots: f.slots.map((s) => {
            if (s.number === booking.slotNumber) {
              return {
                ...s,
                status: 'available' as SlotStatus,
                bookedByBookingId: undefined,
                currentPlate: undefined,
              };
            }
            return s;
          }),
        })),
      };
    });

    const updatedBookings = bookings.map((b) => {
      if (b.id !== bookingId) return b;
      return {
        ...b,
        status: 'cancelled' as const,
      };
    });

    setLocations(updatedLocations);
    setBookings(updatedBookings);
    broadcastSync({ locations: updatedLocations, bookings: updatedBookings });
  };

  // Rate Booking
  const rateBooking = (bookingId: string, rating: number, review: string) => {
    if (!hasDriverSession()) return;
    const updatedBookings = bookings.map((b) => {
      if (b.id !== bookingId) return b;
      return { ...b, rating, review };
    });
    setBookings(updatedBookings);
    broadcastSync({ bookings: updatedBookings });
  };

  // Add Vehicle
  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    if (!hasDriverSession()) return;
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `veh-${Date.now()}`,
    };

    const updatedVehicles = [...user.vehicles, newVehicle];
    const updatedUser = { ...user, vehicles: updatedVehicles };
    setUser(updatedUser);
    setSelectedVehicleId(newVehicle.id);
    broadcastSync({ user: updatedUser });
  };

  // Remove Vehicle
  const removeVehicle = (id: string) => {
    if (!hasDriverSession()) return;
    if (user.vehicles.length <= 1) {
      alert('You must have at least one vehicle registered.');
      return;
    }
    const updatedVehicles = user.vehicles.filter((v) => v.id !== id);
    const updatedUser = { ...user, vehicles: updatedVehicles };
    setUser(updatedUser);
    if (selectedVehicleId === id) {
      setSelectedVehicleId(updatedVehicles[0].id);
    }
    broadcastSync({ user: updatedUser });
  };

  // Top up wallet
  const topUpWallet = (amount: number) => {
    if (!hasDriverSession() || !Number.isFinite(amount) || amount <= 0) return;
    const updatedUser = { ...user, walletBalance: user.walletBalance + amount };
    setUser(updatedUser);
    broadcastSync({ user: updatedUser });
  };

  // Add Dynamic Vehicle Type
  const addVehicleType = (newType: string): boolean => {
    if (!hasDriverSession()) return false;
    const cleaned = newType.toLowerCase().trim().replace(/\s+/g, '_');
    if (!cleaned) return false;
    if (vehicleTypes.includes(cleaned)) return false;

    const updated = [...vehicleTypes, cleaned];
    setVehicleTypes(updated);
    broadcastSync({ vehicleTypes: updated });
    return true;
  };

  // Remove Dynamic Vehicle Type
  const removeVehicleType = (typeToRemove: string): boolean => {
    if (!hasDriverSession()) return false;
    const cleaned = typeToRemove.toLowerCase().trim();
    if (vehicleTypes.length <= 1) {
      alert('At least one vehicle type must remain configured.');
      return false;
    }
    const updated = vehicleTypes.filter((t) => t !== cleaned);
    setVehicleTypes(updated);
    broadcastSync({ vehicleTypes: updated });
    return true;
  };

  // Reset Vehicle Types to Default
  const resetVehicleTypes = () => {
    if (!hasDriverSession()) return;
    setVehicleTypes(DEFAULT_VEHICLE_TYPES);
    localStorage.removeItem(STORAGE_KEYS.VEHICLE_TYPES);
    broadcastSync({ vehicleTypes: DEFAULT_VEHICLE_TYPES });
  };

  // Toggle slot status from admin / tester
  const toggleSlotStatus = (locationId: string, floorId: string, slotId: string, newStatus: SlotStatus) => {
    if (!isAdminAuthenticated || isGuest) return;
    // If updating Slot 1, 2, 3, or 4 of SIT Campus, also sync to MongoDB database!
    if (locationId === 'loc-sit') {
      const match = slotId.match(/^sit-s([1-4])$/);
      if (match) {
        const slotNum = parseInt(match[1], 10);
        const mongoStatusType = newStatus === 'maintenance' ? 'available' : (newStatus as 'available' | 'occupied' | 'reserved');
        updateMongoSlot(slotNum, mongoStatusType).catch((e) => console.warn('Could not sync to MongoDB:', e));
      }
    }

    const updatedLocations = locations.map((l) => {
      if (l.id !== locationId) return l;
      return {
        ...l,
        floors: l.floors.map((f) => {
          if (f.id !== floorId) return f;
          return {
            ...f,
            slots: f.slots.map((s) => {
              if (s.id !== slotId) return s;
              return {
                ...s,
                status: newStatus,
                bookedByBookingId: newStatus === 'available' ? undefined : (s.bookedByBookingId || 'VP-9482'),
                currentPlate:
                  newStatus === 'available'
                    ? undefined
                    : s.currentPlate,
                occupiedSince:
                  newStatus === 'occupied'
                    ? (s.occupiedSince || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
                    : undefined,
              };
            }),
          };
        }),
      };
    });

    setLocations(updatedLocations);
    broadcastSync({ locations: updatedLocations });
  };

  // Direct MongoDB Slot Synchronizer (Slots 1-4)
  const syncMongoSlot = async (
    slotNumber: number,
    status: 'available' | 'occupied' | 'reserved',
    currentPlate?: string
  ): Promise<boolean> => {
    if (!hasAdminSession()) return false;
    if (slotNumber < 1 || slotNumber > 4) return false;
    try {
      const res = await updateMongoSlot(slotNumber, status, currentPlate);
      if (res.success) {
        setLocations((prev) =>
          prev.map((l) => {
            if (l.id !== 'loc-sit') return l;
            return {
              ...l,
              floors: l.floors.map((f, idx) => {
                if (idx !== 0) return f;
                return {
                  ...f,
                  slots: f.slots.map((s) => {
                    if (s.id !== `sit-s${slotNumber}`) return s;
                    return {
                      ...s,
                      status,
                      currentPlate: status === 'occupied' ? (currentPlate || undefined) : undefined,
                    };
                  }),
                };
              }),
            };
          })
        );
      }
      return res.success;
    } catch {
      return false;
    }
  };

  // Pricing config
  const updatePricingConfig = (configUpdates: Partial<FacilityPricingConfig>) => {
    if (!isAdminAuthenticated || isGuest) return;
    const updated = { ...pricingConfig, ...configUpdates };
    setPricingConfig(updated);
    broadcastSync({ pricingConfig: updated });
  };

  // Process Gate Scan (ANPR Plate or QR Code)
  const processGateScan = (query: string, type: 'entry' | 'exit') => {
    if (!hasDriverSession() && !hasAdminSession()) {
      return { success: false, message: 'Sign in to use gate scanning.' };
    }
    const cleanQuery = query.trim().toUpperCase().replace(/[\s-]/g, '');
    const now = new Date();

    // Check if matches active/confirmed booking
    const matchedBooking = bookings.find((b) => {
      const cleanPlate = b.vehiclePlate.toUpperCase().replace(/[\s-]/g, '');
      const cleanId = b.id.toUpperCase();
      return (
        (cleanPlate === cleanQuery || cleanId === cleanQuery || b.qrCodeData.includes(cleanQuery)) &&
        (b.status === 'active' || b.status === 'confirmed')
      );
    });

    if (matchedBooking) {
      // If EXIT scan, verify overstay status and fine payment
      if (type === 'exit') {
        const nowMs = Date.now();
        const endMs = new Date(matchedBooking.endTime).getTime();
        if (nowMs > endMs && !matchedBooking.overstayFinePaid) {
          const { overstayMinutes, fineAmount } = calculateOverstayFine(matchedBooking, nowMs);
          playGateDeniedSound();
          setIsGateOpen(false);
          setGateStatusText(`Gate DENIED — Unpaid Overstay Fine ₹${fineAmount} for ${matchedBooking.vehiclePlate}`);

          const log: GateLog = {
            id: `gate-denied-${Date.now()}`,
            timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'exit',
            plateNumber: matchedBooking.vehiclePlate,
            status: 'denied',
            reason: `Overstay fine unpaid (₹${fineAmount} due for ${overstayMinutes}m overstay)`,
            bookingId: matchedBooking.id,
            locationId: matchedBooking.locationId,
            slotNumber: matchedBooking.slotNumber,
            confidence: 99.4,
          };

          const updatedGateLogs = [log, ...gateLogs];
          setGateLogs(updatedGateLogs);
          broadcastSync({ gateLogs: updatedGateLogs });

          return {
            success: false,
            message: `Exit Denied: Vehicle ${matchedBooking.vehiclePlate} has overstayed by ${overstayMinutes} minutes. Overstay fine of ₹${fineAmount} must be paid in Driver App before exit barrier will open.`,
            booking: matchedBooking,
          };
        }
      }

      playGateSuccessSound();
      setIsGateOpen(true);
      setGateStatusText(`Gate OPEN — ${type.toUpperCase()} Granted for ${matchedBooking.vehiclePlate} (${matchedBooking.slotNumber})`);

      const log: GateLog = {
        id: `gate-${Date.now()}`,
        timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type,
        plateNumber: matchedBooking.vehiclePlate,
        status: 'granted',
        reason: `Matched Reservation #${matchedBooking.id} (${matchedBooking.slotNumber})`,
        bookingId: matchedBooking.id,
        locationId: matchedBooking.locationId,
        slotNumber: matchedBooking.slotNumber,
        confidence: 99.4,
      };

      const updatedGateLogs = [log, ...gateLogs];
      setGateLogs(updatedGateLogs);

      setTimeout(() => {
        setIsGateOpen(false);
        setGateStatusText('Gate Closed — Ready for Next Vehicle');
      }, 4500);

      broadcastSync({ gateLogs: updatedGateLogs });

      return {
        success: true,
        message: `Access Granted! Slot: ${matchedBooking.slotNumber} (${matchedBooking.floorName})`,
        booking: matchedBooking,
      };
    } else {
      playGateDeniedSound();
      setGateStatusText(`Gate DENIED — No Active Reservation Found for "${query}"`);

      const log: GateLog = {
        id: `gate-denied-${Date.now()}`,
        timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type,
        plateNumber: query,
        status: 'denied',
        reason: 'No Active Reservation or Unpaid Overstay',
        locationId: activeLocation.id,
        confidence: 96.5,
      };

      const updatedGateLogs = [log, ...gateLogs];
      setGateLogs(updatedGateLogs);
      broadcastSync({ gateLogs: updatedGateLogs });

      return {
        success: false,
        message: `Access Denied: No active booking found for "${query}".`,
      };
    }
  };

  // Trigger Gate Override
  const triggerGateOverride = (type: 'entry' | 'exit') => {
    if (!hasAdminSession()) return;
    playGateSuccessSound();
    setIsGateOpen(true);
    setGateStatusText(`Gate MANUAL OVERRIDE — ${type.toUpperCase()} Gate Opened by Operator`);

    const now = new Date();
    const log: GateLog = {
      id: `gate-override-${Date.now()}`,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type,
      plateNumber: 'MANUAL-OVERRIDE',
      status: 'granted',
      reason: 'Guard/Operator Manual Override Switch',
      locationId: activeLocation.id,
      confidence: 100,
    };

    const updatedGateLogs = [log, ...gateLogs];
    setGateLogs(updatedGateLogs);

    setTimeout(() => {
      setIsGateOpen(false);
      setGateStatusText('Gate Closed — Ready for Next Vehicle');
    }, 4500);

    broadcastSync({ gateLogs: updatedGateLogs });
  };

  // Set Language
  const setLanguage = (lang: Language) => {
    const updatedUser = { ...user, language: lang };
    setUser(updatedUser);
    broadcastSync({ user: updatedUser });
  };

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    const updatedUser = { ...user, darkMode: !user.darkMode };
    setUser(updatedUser);
    broadcastSync({ user: updatedUser });
  };

  // Complete driver sign-in only when the backend confirms the verified phone session.
  const loginUser = async (phone: string): Promise<boolean> => {
    demoSessionRef.current = false;
    const session = await verifyBackendSession();
    if (
      !session.authenticated ||
      session.isAdmin ||
      session.role !== 'driver' ||
      !session.phone ||
      phoneDigits(session.phone) !== phoneDigits(phone)
    ) {
      clearDriverSession();
      setUser((previous) => ({ ...previous, isAuthenticated: false }));
      return false;
    }

    const verifiedDigits = phoneDigits(session.phone);
    guestSessionRef.current = false;
    setIsGuest(false);
    const localProfile =
      phoneDigits(user.phone) === verifiedDigits
        ? user
        : null;
    const loggedInUser: UserProfile = {
      ...(localProfile || {
        ...INITIAL_USER,
        id: session.sub || `driver:${verifiedDigits}`,
        name: 'Driver',
        phone: session.phone,
        email: `${verifiedDigits}@visionpark.in`,
        walletBalance: 0,
        vehicles: [],
        aadhaarNumber: undefined,
        isAadhaarVerified: false,
        aadhaarVerifiedName: undefined,
      }),
      phone: session.phone,
      biometricEnabled: false,
      authProvider: 'phone',
      isAuthenticated: true,
    };
    setUser(loggedInUser);
    setSelectedVehicleId(
      loggedInUser.vehicles.find((vehicle) => vehicle.isDefault)?.id ||
        loggedInUser.vehicles[0]?.id ||
        ''
    );
    broadcastSync({ user: loggedInUser });
    return true;
  };

  const loginDemoUser = (name: string, email: string) => {
    demoSessionRef.current = true;
    guestSessionRef.current = false;
    setIsGuest(false);
    const demoUser: UserProfile = {
      ...INITIAL_USER,
      id: `google:${email}`,
      name,
      phone: '',
      email,
      walletBalance: 500,
      vehicles: [
        {
          id: `google-vehicle:${email}`,
          plateNumber: 'KA 19 AB 2024',
          nickname: 'Silver hatchback',
          type: 'car',
          isEV: false,
          isDefault: true,
        },
      ],
      memberSince: 'Oct 2025',
      aadhaarNumber: undefined,
      isAadhaarVerified: false,
      aadhaarVerifiedName: undefined,
      authProvider: 'google',
      isAuthenticated: true,
    };
    setUser(demoUser);
    setSelectedVehicleId(demoUser.vehicles[0].id);
    broadcastSync({ user: demoUser });
  };

  // Sign up only after the backend has verified the submitted phone number.
  const signupUser = async (data: SignUpData): Promise<UserProfile | null> => {
    demoSessionRef.current = false;
    const session = await verifyBackendSession();
    if (
      !session.authenticated ||
      session.isAdmin ||
      session.role !== 'driver' ||
      !session.phone ||
      phoneDigits(session.phone) !== phoneDigits(data.phone)
    ) {
      clearDriverSession();
      return null;
    }

    const newVehicle: Vehicle = {
      id: `veh-${Date.now()}`,
      plateNumber: data.plateNumber.toUpperCase().trim(),
      nickname: data.vehicleNickname?.trim() || (data.plateNumber ? `${data.vehicleType.toUpperCase()} ${data.plateNumber.slice(-4)}` : 'My Vehicle'),
      type: data.vehicleType,
      isEV: data.isEV,
      isDefault: true,
    };

    guestSessionRef.current = false;
    setIsGuest(false);
    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim(),
      phone: session.phone,
      walletBalance: data.initialWalletBalance ?? 350,
      language: user.language || 'en',
      darkMode: user.darkMode ?? false,
      biometricEnabled: false,
      isAuthenticated: true,
      memberSince: 'Just joined',
      vehicles: [newVehicle],
    };

    setUser(newUser);
    setSelectedVehicleId(newVehicle.id);
    broadcastSync({ user: newUser });
    return newUser;
  };

  // Update user phone number
  const updateUserPhone = (newPhone: string) => {
    if (!hasDriverSession()) return;
    const cleaned = newPhone.trim();
    const updatedUser: UserProfile = {
      ...user,
      phone: cleaned,
      phoneNumber: cleaned,
    };
    setUser(updatedUser);
    broadcastSync({ user: updatedUser });
  };

  // Logout user
  const logoutUser = () => {
    demoSessionRef.current = false;
    guestSessionRef.current = false;
    setIsGuest(false);
    clearDriverSession();
    const loggedOutUser: UserProfile = { ...user, isAuthenticated: false };
    setUser(loggedOutUser);
    broadcastSync({ user: loggedOutUser });
  };

  const startGuestSession = () => {
    demoSessionRef.current = false;
    guestSessionRef.current = true;
    clearDriverSession();
    clearAdminSession();
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN);
    setIsGuest(true);
    setUser((previous) => ({ ...previous, isAuthenticated: false }));
    setCurrentAdmin(null);
    setDriverTabState('explore');
    setActiveParkingModal(null);
  };

  const endGuestSession = () => {
    guestSessionRef.current = false;
    setIsGuest(false);
    setDriverTabState('explore');
  };

  // Complete administrator sign-in only after the backend verifies the 2FA-issued token.
  const loginAdmin = useCallback(
    async (admin: BackendAdminProfile): Promise<boolean> => {
      const session = await verifyBackendSession(true);
      if (
        !session.authenticated ||
        !session.isAdmin ||
        session.sub !== admin.id ||
        session.role !== admin.role
      ) {
        clearAdminSession();
        return false;
      }

      const existing = adminUsers.find((candidate) => candidate.id === admin.id);
      guestSessionRef.current = false;
      setIsGuest(false);
      const authenticatedAdmin = withoutAdminPassword({
        ...(existing || {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          department: '',
          employeeId: admin.employeeId,
          phone: session.phone || '',
          status: 'approved',
          requestedAt: '',
        }),
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        employeeId: admin.employeeId,
        phone: session.phone || existing?.phone || '',
        status: 'approved',
      });

      setCurrentAdmin(authenticatedAdmin);
      setLanguage('en');
      localStorage.setItem(STORAGE_KEYS.CURRENT_ADMIN, JSON.stringify(authenticatedAdmin));
      broadcastSync({ currentAdmin: authenticatedAdmin });
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#00E5FF', '#00F59B', '#1D4E8F'],
        });
      } catch {
        // Confetti is non-essential to authentication.
      }
      return true;
    },
    [adminUsers, broadcastSync, setLanguage]
  );

  // Admin Registration Request (Saved with 'pending' status requiring database approval)
  const signupAdmin = useCallback(
    (data: AdminSignUpData): { success: boolean; admin: AdminUser; message: string } => {
      const newAdmin: AdminUser = {
        id: `adm-${Date.now()}`,
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: data.role,
        department: data.department.trim(),
        employeeId: data.employeeId.trim().toUpperCase(),
        phone: data.phone.trim(),
        reasonForAccess: data.reasonForAccess.trim(),
        status: 'pending', // Requires permission in database!
        requestedAt: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        notes: 'Submitted via Admin Portal. Locked pending Master Admin authorization.',
      };

      setAdminUsers((prev) => {
        const filtered = prev.filter((a) => a.email.toLowerCase() !== newAdmin.email.toLowerCase());
        const updated = withoutAdminPasswords([newAdmin, ...filtered]);
        localStorage.setItem(STORAGE_KEYS.ADMIN_USERS, JSON.stringify(updated));
        broadcastSync({ adminUsers: updated });
        return updated;
      });

      return {
        success: true,
        admin: newAdmin,
        message: 'Administrator registration submitted! Your request has been queued in the database and requires Master Admin approval before login.',
      };
    },
    [broadcastSync]
  );

  // Admin Logout
  const logoutAdmin = useCallback(() => {
    guestSessionRef.current = false;
    setIsGuest(false);
    clearAdminSession();
    setCurrentAdmin(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN);
    broadcastSync({ currentAdmin: null });
  }, [broadcastSync]);

  // Master Admin: Approve Admin Request
  const approveAdminRequest = useCallback(
    (adminId: string, reviewedBy: string = currentAdmin?.name || 'Prof. K. R. Shetty') => {
      if (!isAdminAuthenticated || isGuest) return;
      setAdminUsers((prev) => {
        const updated = prev.map((a) => {
          if (a.id === adminId) {
            return {
              ...a,
              status: 'approved' as AdminApprovalStatus,
              reviewedAt: new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }),
              reviewedBy,
              notes: `Authorized in security database by ${reviewedBy}`,
            };
          }
          return a;
        });

        localStorage.setItem(STORAGE_KEYS.ADMIN_USERS, JSON.stringify(updated));
        broadcastSync({ adminUsers: updated });

        if (currentAdmin && currentAdmin.id === adminId) {
          const approvedCurrent = updated.find((u) => u.id === adminId) || null;
          setCurrentAdmin(approvedCurrent);
          if (approvedCurrent) {
            localStorage.setItem(STORAGE_KEYS.CURRENT_ADMIN, JSON.stringify(approvedCurrent));
          }
        }

        return updated;
      });

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.5 },
          colors: ['#00F59B', '#00E5FF', '#2FAE7B'],
        });
      } catch {}
    },
    [currentAdmin, broadcastSync, isGuest, isAdminAuthenticated]
  );

  // Master Admin: Reject Admin Request
  const rejectAdminRequest = useCallback(
    (adminId: string, reviewedBy: string = currentAdmin?.name || 'Prof. K. R. Shetty') => {
      if (!isAdminAuthenticated || isGuest) return;
      setAdminUsers((prev) => {
        const updated = prev.map((a) => {
          if (a.id === adminId) {
            return {
              ...a,
              status: 'rejected' as AdminApprovalStatus,
              reviewedAt: new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }),
              reviewedBy,
              notes: `Declined by ${reviewedBy}`,
            };
          }
          return a;
        });

        localStorage.setItem(STORAGE_KEYS.ADMIN_USERS, JSON.stringify(updated));
        broadcastSync({ adminUsers: updated });

        if (currentAdmin && currentAdmin.id === adminId) {
          setCurrentAdmin(null);
          localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN);
        }

        return updated;
      });
    },
    [currentAdmin, broadcastSync, isGuest, isAdminAuthenticated]
  );

  // Master Admin: Revoke Access
  const revokeAdminAccess = useCallback(
    (adminId: string) => {
      rejectAdminRequest(adminId, currentAdmin?.name || 'Prof. K. R. Shetty');
    },
    [rejectAdminRequest, currentAdmin]
  );

  // Reset to defaults
  const resetToDefaults = () => {
    if (!hasDriverSession() && !hasAdminSession()) return;
    guestSessionRef.current = false;
    setIsGuest(false);
    clearDriverSession();
    clearAdminSession();
    localStorage.clear();
    setLocations(INITIAL_LOCATIONS);
    setBookings(INITIAL_BOOKINGS);
    setGateLogs(INITIAL_GATE_LOGS);
    setUser(INITIAL_USER);
    setPricingConfig(INITIAL_PRICING_CONFIG);
    setVehicleTypes(DEFAULT_VEHICLE_TYPES);
    setAdminUsers(INITIAL_ADMIN_USERS);
    setCurrentAdmin(null);
  };

  const exposedLocations = isGuest
    ? locations.map((location) => ({
        ...location,
        floors: location.floors.map((floor) => ({
          ...floor,
          slots: floor.slots.map((slot) => {
            const match = slot.id.match(/^sit-([sb])(\d+)$/);
            const cameraSlot: CameraSlotItem | undefined =
              location.id === 'loc-sit' && cameraState.connected && match
                ? cameraState.slots.find(
                    (item) =>
                      item.kind === (match[1] === 'b' ? 'bike' : 'car') &&
                      item.id === Number(match[2])
                  )
                : undefined;
            const mongoSlot =
              match?.[1] === 's'
                ? liveMongoSlots.find((item) => item.slotNumber === Number(match[2]))
                : undefined;
            const status: SlotStatus =
              cameraSlot?.status === 'OCCUPIED'
                ? 'occupied'
                : cameraSlot?.status === 'EMPTY'
                ? mongoSlot?.status === 'reserved'
                  ? 'reserved'
                  : 'available'
                : mongoSlot?.status === 'reserved'
                ? 'reserved'
                : 'maintenance';

            return {
              ...slot,
              status,
              currentPlate: undefined,
              bookedByBookingId: undefined,
              occupiedSince: undefined,
            };
          }),
        })),
      }))
    : locations;
  const exposedUser: UserProfile = isGuest
    ? {
        ...user,
        id: '',
        name: '',
        phone: '',
        phoneNumber: undefined,
        email: '',
        walletBalance: 0,
        vehicles: [],
        isAuthenticated: false,
        memberSince: undefined,
        aadhaarNumber: undefined,
        isAadhaarVerified: false,
        aadhaarVerifiedName: undefined,
        authProvider: undefined,
        avatarUrl: undefined,
      }
    : user;
  const exposedCameraState = isGuest
    ? {
        ...cameraState,
        url: '/api/camera/status',
        error: cameraState.connected ? null : 'Live camera unavailable.',
        slots: cameraState.slots.map((slot) => ({ ...slot, plate: null })),
      }
    : cameraState;
  const exposedMongoStatus =
    isGuest && mongoStatus
      ? {
          connected: mongoStatus.connected,
          slotsManaged: mongoStatus.slotsManaged,
          timestamp: mongoStatus.timestamp,
        }
      : mongoStatus;
  const exposedMongoSlots = isGuest
    ? liveMongoSlots.map(({ currentPlate: _currentPlate, ...slot }) => slot)
    : liveMongoSlots;

  return (
    <ParkingContext.Provider
      value={{
        locations: exposedLocations,
        bookings: isGuest ? [] : bookings,
        activeBooking,
        vehicles: isGuest ? [] : user.vehicles,
        gateLogs: isGuest ? [] : gateLogs,
        user: exposedUser,
        isAuthenticated: !isGuest && Boolean(user.isAuthenticated),
        isGuest,
        startGuestSession,
        endGuestSession,
        pricingConfig,
        activeLocation:
          exposedLocations.find((location) => location.id === selectedLocationId) ||
          exposedLocations[0],
        selectedLocationId,
        selectedVehicle: isGuest ? null : selectedVehicle,
        language: exposedUser.language,
        t,
        isGateOpen: isGuest ? false : isGateOpen,
        gateStatusText: isGuest ? 'Gate status unavailable in Guest Mode.' : gateStatusText,
        adminUsers: isGuest ? [] : adminUsers,
        currentAdmin: isGuest ? null : currentAdmin,
        isAdminAuthenticated: !isGuest && isAdminAuthenticated,
        driverTab,
        setDriverTab,
        activeParkingModal,
        setActiveParkingModal,
        setSelectedLocationId,
        setSelectedVehicleId,
        loginUser,
        loginDemoUser,
        signupUser,
        logoutUser,
        loginAdmin,
        signupAdmin,
        logoutAdmin,
        approveAdminRequest,
        rejectAdminRequest,
        revokeAdminAccess,
        createBooking,
        extendBooking,
        completeBooking,
        cancelBooking,
        rateBooking,
        calculateOverstayFine,
        payOverstayFine,
        addVehicle,
        removeVehicle,
        topUpWallet,
        toggleSlotStatus,
        updatePricingConfig,
        processGateScan,
        triggerGateOverride,
        setLanguage,
        toggleDarkMode,
        vehicleTypes,
        addVehicleType,
        removeVehicleType,
        updateUserPhone,
        resetVehicleTypes,
        resetToDefaults,
        // MongoDB Atlas
        mongoStatus: exposedMongoStatus,
        isMongoConnected,
        liveMongoSlots: exposedMongoSlots,
        syncMongoSlot,
        // Live Python AI Camera
        cameraState: exposedCameraState,
        updateCameraUrl: (url: string) => {
          if (isGuest) return;
          persistCameraUrl(url);
          setCameraState((prev) => ({ ...prev, url: getCameraUrl() }));
        },
        refreshCameraFeed: async () => {
          const res = await fetchCameraStatus(undefined, {
            forceBackendGateway: isGuest,
            includeAdminAuth: isAdminAuthenticated && !isGuest,
          });
          if (res.success && res.data) {
            setCameraState({
              connected: true,
              url: getCameraUrl(),
              carOccupied: res.data.car?.occupied ?? 0,
              carTotal: res.data.car?.total ?? 0,
              bikeOccupied: res.data.bike?.occupied ?? 0,
              bikeTotal: res.data.bike?.total ?? 0,
              slots: res.data.slots || [],
              lastUpdated: new Date().toLocaleTimeString(),
              latencyMs: res.latencyMs,
              error: null,
            });
          }
        },
        testCameraUrl: async (url: string) => {
          if (isGuest) {
            return { success: false, message: 'Camera configuration is unavailable in Guest Mode.' };
          }
          const res = await testCameraConnection(url);
          return { success: res.success, message: res.message };
        },
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};

export const useParking = () => {
  const context = useContext(ParkingContext);
  if (!context) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
};
