import type { Language } from '../utils/translations';

export type StandardVehicleType = 'car' | 'suv' | 'bike' | 'truck' | 'scooter' | 'van';
export type VehicleType = StandardVehicleType | string;

export interface VehicleTypeConfig {
  id: string;
  name: string;
  icon?: string;
  isCustom?: boolean;
}

export type SlotStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface ParkingSlot {
  id: string;
  number: string; // e.g. 'A-01'
  floorId: string;
  type: VehicleType;
  isEV: boolean;
  status: SlotStatus;
  pricePerHour: number;
  currentPlate?: string;
  occupiedSince?: string;
  bookedByBookingId?: string;
}

export interface Floor {
  id: string;
  name: string; // 'Ground Level', 'Level B1', 'Level B2'
  totalSlots: number;
  slots: ParkingSlot[];
}

export interface ParkingLocation {
  id: string;
  name: string;
  tagline: string;
  address: string;
  city: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  distanceKm: number;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  photoUrl: string;
  photos: string[];
  amenities: {
    hasEV: boolean;
    hasCovered: boolean;
    hasCCTV: boolean;
    hasValet: boolean;
    hasCarWash: boolean;
    hasAccessible: boolean;
  };
  floors: Floor[];
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  nickname: string;
  type: VehicleType;
  isEV: boolean;
  isDefault: boolean;
}

export interface Booking {
  id: string; // e.g. 'VP-9482'
  locationId: string;
  locationName: string;
  locationAddress: string;
  slotNumber: string;
  floorName: string;
  vehiclePlate: string;
  vehicleNickname: string;
  vehicleType: VehicleType;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationHours: number;
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: 'upi' | 'card' | 'wallet';
  status: 'confirmed' | 'active' | 'completed' | 'cancelled';
  qrCodeData: string;
  entryTime?: string;
  exitTime?: string;
  extendedCount: number;
  overstayMinutes?: number;
  overstayFineAmount?: number;
  overstayFinePaid?: boolean;
  overstayPaidAt?: string;
  rating?: number;
  review?: string;
  createdAt: string;
}

export interface GateLog {
  id: string;
  timestamp: string;
  type: 'entry' | 'exit';
  plateNumber: string;
  status: 'granted' | 'denied';
  reason?: string;
  bookingId?: string;
  locationId: string;
  slotNumber?: string;
  confidence: number;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  phoneNumber?: string;
  email: string;
  walletBalance: number;
  language: Language;
  darkMode: boolean;
  biometricEnabled: boolean;
  vehicles: Vehicle[];
  isAuthenticated?: boolean;
  memberSince?: string;
  aadhaarNumber?: string;
  isAadhaarVerified?: boolean;
  aadhaarVerifiedName?: string;
  authProvider?: 'phone' | 'email' | 'google' | 'microsoft' | 'aadhaar' | 'demo';
  avatarUrl?: string;
}

export interface SignUpData {
  name: string;
  email: string;
  phone: string;
  phoneNumber?: string;
  plateNumber: string;
  vehicleNickname?: string;
  vehicleType: VehicleType;
  isEV: boolean;
  initialWalletBalance?: number;
  aadhaarNumber?: string;
  isAadhaarVerified?: boolean;
}

export interface FacilityPricingConfig {
  baseHourlyRate: number;
  surgeMultiplier: number;
  evSurchargePerHour: number;
  weekendMultiplier: number;
  gracePeriodMinutes: number;
  autoGateOpen: boolean;
  overstayFinePerMinute?: number;
  baseOverstayFine?: number;
}

export type AdminRole = 'super_admin' | 'facility_manager' | 'security_officer' | 'operator';
export type AdminApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  department: string;
  employeeId: string;
  phone: string;
  password?: string;
  status: AdminApprovalStatus;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  notes?: string;
  reasonForAccess?: string;
  avatarUrl?: string;
}

export interface AdminSignUpData {
  name: string;
  email: string;
  password?: string;
  role: AdminRole;
  department: string;
  employeeId: string;
  phone: string;
  reasonForAccess: string;
}
