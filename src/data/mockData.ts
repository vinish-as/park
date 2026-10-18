import { ParkingLocation, Vehicle, Booking, GateLog, UserProfile, FacilityPricingConfig, AdminUser } from '../types';

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'veh-1',
    plateNumber: 'MH 02 CZ 4481',
    nickname: 'Silver Creta',
    type: 'suv',
    isEV: false,
    isDefault: true,
  },
  {
    id: 'veh-2',
    plateNumber: 'KA 01 MJ 7724',
    nickname: 'Nexon EV Blue',
    type: 'car',
    isEV: true,
    isDefault: false,
  },
  {
    id: 'veh-3',
    plateNumber: 'DL 3S CK 9012',
    nickname: 'Royal Enfield 350',
    type: 'bike',
    isEV: false,
    isDefault: false,
  },
];

export const INITIAL_USER: UserProfile = {
  id: 'usr-901',
  name: 'Vikram Malhotra',
  phone: '+91 98201 44521',
  email: 'vikram.m@gmail.com',
  walletBalance: 450,
  language: 'kn',
  darkMode: false,
  biometricEnabled: true,
  isAuthenticated: true,
  memberSince: 'Jan 2025',
  aadhaarNumber: '7841 9023 4410',
  isAadhaarVerified: true,
  aadhaarVerifiedName: 'Vikram Ravindra Malhotra',
  authProvider: 'aadhaar',
  vehicles: INITIAL_VEHICLES,
};

export const DEMO_USERS: UserProfile[] = [
  INITIAL_USER,
  {
    id: 'usr-902',
    name: 'Dr. Priya Sharma',
    phone: '+91 98450 11928',
    email: 'priya.sharma@healthhub.org',
    walletBalance: 820,
    language: 'kn',
    darkMode: true,
    biometricEnabled: true,
    isAuthenticated: true,
    memberSince: 'Mar 2025',
    aadhaarNumber: '9912 3456 7890',
    isAadhaarVerified: true,
    aadhaarVerifiedName: 'Dr. Priya Anand Sharma',
    authProvider: 'google',
    vehicles: [
      {
        id: 'veh-priya-1',
        plateNumber: 'KA 05 EM 1900',
        nickname: 'Nexon EV White',
        type: 'car',
        isEV: true,
        isDefault: true,
      },
      {
        id: 'veh-priya-2',
        plateNumber: 'KA 03 NA 5512',
        nickname: 'Honda City',
        type: 'car',
        isEV: false,
        isDefault: false,
      },
    ],
  },
  {
    id: 'usr-903',
    name: 'Ramesh B. Gowda',
    phone: '+91 94481 22910',
    email: 'ramesh.gowda@mangaluru.in',
    walletBalance: 650,
    language: 'kn',
    darkMode: false,
    biometricEnabled: true,
    isAuthenticated: true,
    memberSince: 'Feb 2025',
    aadhaarNumber: '5521 8840 1920',
    isAadhaarVerified: true,
    aadhaarVerifiedName: 'Ramesh Basavaraj Gowda',
    authProvider: 'aadhaar',
    vehicles: [
      {
        id: 'veh-ramesh-1',
        plateNumber: 'KA 19 AB 2024',
        nickname: 'Toyota Innova Hycross',
        type: 'suv',
        isEV: false,
        isDefault: true,
      },
    ],
  },
  {
    id: 'usr-904',
    name: 'Rahul Verma',
    phone: '+91 91234 56789',
    email: 'rahul.verma@techcorp.io',
    walletBalance: 250,
    language: 'en',
    darkMode: false,
    biometricEnabled: true,
    isAuthenticated: true,
    memberSince: 'Jun 2025',
    aadhaarNumber: '3340 7712 9054',
    isAadhaarVerified: true,
    aadhaarVerifiedName: 'Rahul Suresh Verma',
    authProvider: 'microsoft',
    vehicles: [
      {
        id: 'veh-rahul-1',
        plateNumber: 'DL 3S CK 9012',
        nickname: 'Royal Enfield 350',
        type: 'bike',
        isEV: false,
        isDefault: true,
      },
      {
        id: 'veh-rahul-2',
        plateNumber: 'DL 1C BB 4910',
        nickname: 'Mahindra Thar',
        type: 'suv',
        isEV: false,
        isDefault: false,
      },
    ],
  },
];

export const INITIAL_PRICING_CONFIG: FacilityPricingConfig = {
  baseHourlyRate: 40,
  surgeMultiplier: 1.0,
  evSurchargePerHour: 25,
  weekendMultiplier: 1.25,
  gracePeriodMinutes: 15,
  autoGateOpen: true,
};

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'adm-root-1',
    name: 'Prof. K. R. Shetty',
    email: 'admin@sitmangaluru.edu.in',
    password: 'admin123',
    role: 'super_admin',
    department: 'Campus Operations & Security Directorate',
    employeeId: 'SIT-DIR-001',
    phone: '+91 94481 00100',
    status: 'approved',
    requestedAt: 'Jan 15, 2025 · 09:00 AM',
    reviewedAt: 'Jan 15, 2025 · 09:05 AM',
    reviewedBy: 'System Root',
    notes: 'Master Administrator with global facility authorization privileges.',
  },
  {
    id: 'adm-mgr-2',
    name: 'Anand Rao',
    email: 'anand.rao@sitmangaluru.edu.in',
    password: 'anand123',
    role: 'facility_manager',
    department: 'Valachil Campus IoT Infrastructure',
    employeeId: 'SIT-ENG-204',
    phone: '+91 98450 77112',
    status: 'approved',
    requestedAt: 'Feb 10, 2025 · 11:30 AM',
    reviewedAt: 'Feb 10, 2025 · 02:15 PM',
    reviewedBy: 'Prof. K. R. Shetty',
    notes: 'Approved IoT operations & surge pricing manager.',
  },
  {
    id: 'adm-req-3',
    name: 'Girish Shenoy',
    email: 'girish.shenoy@sitmangaluru.edu.in',
    password: 'girish123',
    role: 'operator',
    department: 'Gate 1 ANPR Control Squad',
    employeeId: 'SIT-SEC-552',
    phone: '+91 91234 88776',
    status: 'pending',
    requestedAt: 'Today · 08:45 AM',
    reasonForAccess: 'Need access to monitor gate barrier cameras during morning student/faculty rush hours.',
    notes: 'Awaiting Master Admin database approval before gate operations login is permitted.',
  },
  {
    id: 'adm-req-4',
    name: 'Meenakshi Sundaram',
    email: 'meenakshi.s@sitmangaluru.edu.in',
    password: 'meena123',
    role: 'security_officer',
    department: 'Valachil Campus Surveillance Wing',
    employeeId: 'SIT-SEC-419',
    phone: '+91 98860 33219',
    status: 'pending',
    requestedAt: 'Yesterday · 04:20 PM',
    reasonForAccess: 'Required for CCTV crosshair review and ANPR incident audit logs.',
    notes: 'Pending database authorization from Director of Facilities.',
  },
];

export const SIT_MANGALURU_LOCATION: ParkingLocation = {
  id: 'loc-sit',
  name: 'Srinivas Institute of Technology, Mangaluru',
  tagline: 'Campus Smart Parking & Live Slot Bay · Valachil',
  address: 'Srinivas Campus, Valachil, Merlapadavu, Mangaluru, Karnataka 574143',
  city: 'Mangaluru',
  coordinates: { lat: 12.8698, lng: 74.9254 },
  distanceKm: 0.1,
  hourlyRate: 20,
  rating: 4.9,
  reviewCount: 420,
  photoUrl: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
  photos: [
    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
  ],
  amenities: {
    hasEV: true,
    hasCovered: true,
    hasCCTV: true,
    hasValet: false,
    hasCarWash: false,
    hasAccessible: true,
  },
  floors: [
    {
      id: 'fl-sit-main',
      name: 'Main Campus Bay (Camera AI 10 Cars)',
      totalSlots: 10,
      slots: [
        { id: 'sit-s1', number: 'Slot 01', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
        { id: 'sit-s2', number: 'Slot 02', floorId: 'fl-sit-main', type: 'car', isEV: true, status: 'available', pricePerHour: 30 },
        { id: 'sit-s3', number: 'Slot 03', floorId: 'fl-sit-main', type: 'suv', isEV: false, status: 'available', pricePerHour: 25 },
        { id: 'sit-s4', number: 'Slot 04', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
        { id: 'sit-s5', number: 'Slot 05', floorId: 'fl-sit-main', type: 'car', isEV: true, status: 'available', pricePerHour: 30 },
        { id: 'sit-s6', number: 'Slot 06', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
        { id: 'sit-s7', number: 'Slot 07', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
        { id: 'sit-s8', number: 'Slot 08', floorId: 'fl-sit-main', type: 'car', isEV: true, status: 'available', pricePerHour: 30 },
        { id: 'sit-s9', number: 'Slot 09', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
        { id: 'sit-s10', number: 'Slot 10', floorId: 'fl-sit-main', type: 'car', isEV: false, status: 'available', pricePerHour: 20 },
      ],
    },
    {
      id: 'fl-sit-bikes',
      name: 'Two-Wheeler Bay (Camera AI 10 Bikes)',
      totalSlots: 10,
      slots: [
        { id: 'sit-b1', number: 'Bike 01', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b2', number: 'Bike 02', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b3', number: 'Bike 03', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b4', number: 'Bike 04', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b5', number: 'Bike 05', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b6', number: 'Bike 06', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b7', number: 'Bike 07', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b8', number: 'Bike 08', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b9', number: 'Bike 09', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
        { id: 'sit-b10', number: 'Bike 10', floorId: 'fl-sit-bikes', type: 'bike', isEV: false, status: 'available', pricePerHour: 10 },
      ],
    },
  ],
};

export const INITIAL_LOCATIONS: ParkingLocation[] = [
  SIT_MANGALURU_LOCATION,
  {
    id: 'loc-1',
    name: 'Nexus Orion Mall Tech Hub',
    tagline: 'Multi-Level Smart Covered Parking',
    address: 'Brigade Gateway, Malleshwaram West, Bengaluru',
    city: 'Bengaluru',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    distanceKm: 0.8,
    hourlyRate: 40,
    rating: 4.8,
    reviewCount: 1420,
    photoUrl: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
    ],
    amenities: {
      hasEV: true,
      hasCovered: true,
      hasCCTV: true,
      hasValet: true,
      hasCarWash: true,
      hasAccessible: true,
    },
    floors: [
      {
        id: 'fl-1-b1',
        name: 'Basement Level B1 (Cars & EV)',
        totalSlots: 16,
        slots: [
          { id: 's-101', number: 'A-01', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'occupied', pricePerHour: 40, currentPlate: 'KA 03 NA 5512' },
          { id: 's-102', number: 'A-02', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-103', number: 'A-03', floorId: 'fl-1-b1', type: 'car', isEV: true, status: 'available', pricePerHour: 65 },
          { id: 's-104', number: 'A-04', floorId: 'fl-1-b1', type: 'car', isEV: true, status: 'occupied', pricePerHour: 65, currentPlate: 'KA 05 EM 1900' },
          { id: 's-105', number: 'A-05', floorId: 'fl-1-b1', type: 'suv', isEV: false, status: 'available', pricePerHour: 50 },
          { id: 's-106', number: 'A-06', floorId: 'fl-1-b1', type: 'suv', isEV: false, status: 'available', pricePerHour: 50 },
          { id: 's-107', number: 'A-07', floorId: 'fl-1-b1', type: 'suv', isEV: false, status: 'reserved', pricePerHour: 50, bookedByBookingId: 'VP-9482', currentPlate: 'MH 02 CZ 4481' },
          { id: 's-108', number: 'A-08', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'occupied', pricePerHour: 40, currentPlate: 'KA 04 MC 3211' },
          { id: 's-109', number: 'B-01', floorId: 'fl-1-b1', type: 'bike', isEV: false, status: 'available', pricePerHour: 20 },
          { id: 's-110', number: 'B-02', floorId: 'fl-1-b1', type: 'bike', isEV: false, status: 'available', pricePerHour: 20 },
          { id: 's-111', number: 'B-03', floorId: 'fl-1-b1', type: 'bike', isEV: true, status: 'available', pricePerHour: 30 },
          { id: 's-112', number: 'B-04', floorId: 'fl-1-b1', type: 'bike', isEV: false, status: 'occupied', pricePerHour: 20, currentPlate: 'KA 01 JK 8812' },
          { id: 's-113', number: 'C-01', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'maintenance', pricePerHour: 40 },
          { id: 's-114', number: 'C-02', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-115', number: 'C-03', floorId: 'fl-1-b1', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-116', number: 'C-04', floorId: 'fl-1-b1', type: 'suv', isEV: false, status: 'occupied', pricePerHour: 50, currentPlate: 'DL 1C BB 4910' },
        ],
      },
      {
        id: 'fl-1-b2',
        name: 'Basement Level B2 (Spillover & Valet)',
        totalSlots: 12,
        slots: [
          { id: 's-117', number: 'D-01', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-118', number: 'D-02', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-119', number: 'D-03', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-120', number: 'D-04', floorId: 'fl-1-b2', type: 'car', isEV: true, status: 'available', pricePerHour: 65 },
          { id: 's-121', number: 'D-05', floorId: 'fl-1-b2', type: 'suv', isEV: false, status: 'occupied', pricePerHour: 50, currentPlate: 'HR 26 DQ 7731' },
          { id: 's-122', number: 'D-06', floorId: 'fl-1-b2', type: 'suv', isEV: false, status: 'available', pricePerHour: 50 },
          { id: 's-123', number: 'E-01', floorId: 'fl-1-b2', type: 'bike', isEV: false, status: 'available', pricePerHour: 20 },
          { id: 's-124', number: 'E-02', floorId: 'fl-1-b2', type: 'bike', isEV: false, status: 'available', pricePerHour: 20 },
          { id: 's-125', number: 'E-03', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-126', number: 'E-04', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-127', number: 'E-05', floorId: 'fl-1-b2', type: 'car', isEV: false, status: 'occupied', pricePerHour: 40, currentPlate: 'KA 51 Z 1999' },
          { id: 's-128', number: 'E-06', floorId: 'fl-1-b2', type: 'suv', isEV: false, status: 'available', pricePerHour: 50 },
        ],
      },
    ],
  },
  {
    id: 'loc-2',
    name: 'Aerocity Airport Terminal 3 Express',
    tagline: 'High-Speed Automated ANPR Airport Parking',
    address: 'Terminal 3 Access Road, IGI Airport Zone, New Delhi',
    city: 'New Delhi',
    coordinates: { lat: 28.5562, lng: 77.1000 },
    distanceKm: 2.4,
    hourlyRate: 60,
    rating: 4.9,
    reviewCount: 3105,
    photoUrl: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
    ],
    amenities: {
      hasEV: true,
      hasCovered: true,
      hasCCTV: true,
      hasValet: true,
      hasCarWash: false,
      hasAccessible: true,
    },
    floors: [
      {
        id: 'fl-2-g',
        name: 'Ground Level (Express Drop & Park)',
        totalSlots: 10,
        slots: [
          { id: 's-201', number: 'P-01', floorId: 'fl-2-g', type: 'car', isEV: true, status: 'available', pricePerHour: 85 },
          { id: 's-202', number: 'P-02', floorId: 'fl-2-g', type: 'car', isEV: true, status: 'occupied', pricePerHour: 85, currentPlate: 'DL 01 AB 1234' },
          { id: 's-203', number: 'P-03', floorId: 'fl-2-g', type: 'suv', isEV: false, status: 'available', pricePerHour: 75 },
          { id: 's-204', number: 'P-04', floorId: 'fl-2-g', type: 'suv', isEV: false, status: 'available', pricePerHour: 75 },
          { id: 's-205', number: 'P-05', floorId: 'fl-2-g', type: 'car', isEV: false, status: 'occupied', pricePerHour: 60, currentPlate: 'UP 16 Z 8801' },
          { id: 's-206', number: 'P-06', floorId: 'fl-2-g', type: 'car', isEV: false, status: 'available', pricePerHour: 60 },
          { id: 's-207', number: 'P-07', floorId: 'fl-2-g', type: 'bike', isEV: false, status: 'available', pricePerHour: 30 },
          { id: 's-208', number: 'P-08', floorId: 'fl-2-g', type: 'bike', isEV: false, status: 'available', pricePerHour: 30 },
          { id: 's-209', number: 'P-09', floorId: 'fl-2-g', type: 'car', isEV: false, status: 'available', pricePerHour: 60 },
          { id: 's-210', number: 'P-10', floorId: 'fl-2-g', type: 'suv', isEV: false, status: 'occupied', pricePerHour: 75, currentPlate: 'DL 8C AK 9988' },
        ],
      },
    ],
  },
  {
    id: 'loc-3',
    name: 'Cyber Gateway IT Park Phase 1',
    tagline: 'Tech Corridor Dedicated EV & Fleet Bays',
    address: 'HITEC City Main Rd, Madhapur, Hyderabad',
    city: 'Hyderabad',
    coordinates: { lat: 17.4474, lng: 78.3762 },
    distanceKm: 3.1,
    hourlyRate: 35,
    rating: 4.7,
    reviewCount: 980,
    photoUrl: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
    ],
    amenities: {
      hasEV: true,
      hasCovered: true,
      hasCCTV: true,
      hasValet: false,
      hasCarWash: true,
      hasAccessible: true,
    },
    floors: [
      {
        id: 'fl-3-1',
        name: 'Podium Parking P1',
        totalSlots: 8,
        slots: [
          { id: 's-301', number: 'T-01', floorId: 'fl-3-1', type: 'car', isEV: true, status: 'available', pricePerHour: 55 },
          { id: 's-302', number: 'T-02', floorId: 'fl-3-1', type: 'car', isEV: false, status: 'available', pricePerHour: 35 },
          { id: 's-303', number: 'T-03', floorId: 'fl-3-1', type: 'suv', isEV: false, status: 'available', pricePerHour: 45 },
          { id: 's-304', number: 'T-04', floorId: 'fl-3-1', type: 'bike', isEV: false, status: 'occupied', pricePerHour: 15, currentPlate: 'TS 09 F 4410' },
          { id: 's-305', number: 'T-05', floorId: 'fl-3-1', type: 'bike', isEV: true, status: 'available', pricePerHour: 25 },
          { id: 's-306', number: 'T-06', floorId: 'fl-3-1', type: 'car', isEV: false, status: 'available', pricePerHour: 35 },
          { id: 's-307', number: 'T-07', floorId: 'fl-3-1', type: 'car', isEV: false, status: 'occupied', pricePerHour: 35, currentPlate: 'TS 07 EK 7123' },
          { id: 's-308', number: 'T-08', floorId: 'fl-3-1', type: 'suv', isEV: false, status: 'available', pricePerHour: 45 },
        ],
      },
    ],
  },
  {
    id: 'loc-4',
    name: 'Apollo Health City Multi-Level',
    tagline: 'Priority Accessible & 24/7 Rapid Parking',
    address: 'Road No. 72, Film Nagar, Jubilee Hills, Hyderabad',
    city: 'Hyderabad',
    coordinates: { lat: 17.4184, lng: 78.4116 },
    distanceKm: 4.6,
    hourlyRate: 30,
    rating: 4.6,
    reviewCount: 654,
    photoUrl: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
    photos: [
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
    ],
    amenities: {
      hasEV: false,
      hasCovered: true,
      hasCCTV: true,
      hasValet: true,
      hasCarWash: false,
      hasAccessible: true,
    },
    floors: [
      {
        id: 'fl-4-1',
        name: 'Medical Tower Level 1',
        totalSlots: 6,
        slots: [
          { id: 's-401', number: 'M-01', floorId: 'fl-4-1', type: 'car', isEV: false, status: 'available', pricePerHour: 30 },
          { id: 's-402', number: 'M-02', floorId: 'fl-4-1', type: 'car', isEV: false, status: 'available', pricePerHour: 30 },
          { id: 's-403', number: 'M-03', floorId: 'fl-4-1', type: 'suv', isEV: false, status: 'available', pricePerHour: 40 },
          { id: 's-404', number: 'M-04', floorId: 'fl-4-1', type: 'suv', isEV: false, status: 'occupied', pricePerHour: 40, currentPlate: 'TS 08 HG 1122' },
          { id: 's-405', number: 'M-05', floorId: 'fl-4-1', type: 'bike', isEV: false, status: 'available', pricePerHour: 15 },
          { id: 's-406', number: 'M-06', floorId: 'fl-4-1', type: 'bike', isEV: false, status: 'available', pricePerHour: 15 },
        ],
      },
    ],
  },
];

const now = new Date();
const oneHourAgo = new Date(now.getTime() - 45 * 60 * 1000);
const oneHourLater = new Date(now.getTime() + 75 * 60 * 1000);

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'VP-9482',
    locationId: 'loc-1',
    locationName: 'Nexus Orion Mall Tech Hub',
    locationAddress: 'Brigade Gateway, Malleshwaram West, Bengaluru',
    slotNumber: 'A-07',
    floorName: 'Basement Level B1',
    vehiclePlate: 'MH 02 CZ 4481',
    vehicleNickname: 'Silver Creta',
    vehicleType: 'suv',
    startTime: oneHourAgo.toISOString(),
    endTime: oneHourLater.toISOString(),
    durationHours: 2,
    baseAmount: 100,
    taxAmount: 18,
    totalAmount: 118,
    paymentMethod: 'upi',
    status: 'active',
    qrCodeData: 'VP-9482|MH02CZ4481|LOC1|A07|ACTIVE',
    entryTime: oneHourAgo.toISOString(),
    extendedCount: 0,
    createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'VP-8820',
    locationId: 'loc-2',
    locationName: 'Aerocity Airport Terminal 3 Express',
    locationAddress: 'Terminal 3 Access Road, IGI Airport Zone, New Delhi',
    slotNumber: 'P-03',
    floorName: 'Ground Level',
    vehiclePlate: 'KA 01 MJ 7724',
    vehicleNickname: 'Nexon EV Blue',
    vehicleType: 'car',
    startTime: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString(),
    durationHours: 3,
    baseAmount: 180,
    taxAmount: 32.4,
    totalAmount: 212.4,
    paymentMethod: 'card',
    status: 'completed',
    qrCodeData: 'VP-8820|KA01MJ7724|LOC2|P03|COMPLETED',
    entryTime: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
    exitTime: new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString(),
    extendedCount: 0,
    rating: 5,
    review: 'Seamless ANPR gate entry, charger worked flawlessly!',
    createdAt: new Date(now.getTime() - 28 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'VP-7619',
    locationId: 'loc-3',
    locationName: 'Cyber Gateway IT Park Phase 1',
    locationAddress: 'HITEC City Main Rd, Madhapur, Hyderabad',
    slotNumber: 'T-05',
    floorName: 'Podium Parking P1',
    vehiclePlate: 'DL 3S CK 9012',
    vehicleNickname: 'Royal Enfield 350',
    vehicleType: 'bike',
    startTime: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(now.getTime() - 68 * 60 * 60 * 1000).toISOString(),
    durationHours: 4,
    baseAmount: 60,
    taxAmount: 10.8,
    totalAmount: 70.8,
    paymentMethod: 'wallet',
    status: 'completed',
    qrCodeData: 'VP-7619|DL3SCK9012|LOC3|T05|COMPLETED',
    entryTime: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(),
    exitTime: new Date(now.getTime() - 68 * 60 * 60 * 1000).toISOString(),
    extendedCount: 1,
    rating: 4,
    review: 'Easy to extend from the mobile app while in meeting.',
    createdAt: new Date(now.getTime() - 74 * 60 * 60 * 1000).toISOString(),
  },
];

export const INITIAL_GATE_LOGS: GateLog[] = [
  {
    id: 'gate-1',
    timestamp: new Date(now.getTime() - 45 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'entry',
    plateNumber: 'MH 02 CZ 4481',
    status: 'granted',
    reason: 'Valid App Reservation #VP-9482',
    bookingId: 'VP-9482',
    locationId: 'loc-1',
    slotNumber: 'A-07',
    confidence: 99.4,
  },
  {
    id: 'gate-2',
    timestamp: new Date(now.getTime() - 70 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'entry',
    plateNumber: 'KA 03 NA 5512',
    status: 'granted',
    reason: 'Walk-in Ticket Dispensed (Slot A-01)',
    locationId: 'loc-1',
    slotNumber: 'A-01',
    confidence: 98.2,
  },
  {
    id: 'gate-3',
    timestamp: new Date(now.getTime() - 110 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'exit',
    plateNumber: 'HR 26 BB 1022',
    status: 'granted',
    reason: 'UPI Contactless Fastag Exit (₹80)',
    locationId: 'loc-1',
    confidence: 99.1,
  },
  {
    id: 'gate-4',
    timestamp: new Date(now.getTime() - 145 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'entry',
    plateNumber: 'KA 05 EM 1900',
    status: 'granted',
    reason: 'EV Fast Charging Bay Reserved',
    locationId: 'loc-1',
    slotNumber: 'A-04',
    confidence: 97.9,
  },
];

// Mock UIDAI Central Identity Data Repository for simulated Aadhaar e-KYC
export interface AadhaarKYCResult {
  isValid: boolean;
  name: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  dobYear: number;
  state: string;
  maskedAadhaar: string;
  isVerified: boolean;
}

const AADHAAR_REGISTRY: Record<string, { name: string; gender: 'MALE' | 'FEMALE'; state: string; dobYear: number }> = {
  '552188401920': { name: 'Ramesh Basavaraj Gowda', gender: 'MALE', state: 'Karnataka', dobYear: 1988 },
  '784190234410': { name: 'Vikram Ravindra Malhotra', gender: 'MALE', state: 'Maharashtra', dobYear: 1992 },
  '991234567890': { name: 'Dr. Priya Anand Sharma', gender: 'FEMALE', state: 'Karnataka', dobYear: 1990 },
  '334077129054': { name: 'Rahul Suresh Verma', gender: 'MALE', state: 'Delhi NCR', dobYear: 1995 },
  '448120256677': { name: 'Ananya S. Hegde', gender: 'FEMALE', state: 'Karnataka (Mangaluru)', dobYear: 1996 },
  '123456789012': { name: 'Arjun Venkatesh Rao', gender: 'MALE', state: 'Karnataka (Bengaluru)', dobYear: 1993 },
  '987654321098': { name: 'Kavitha Manjunath Shetty', gender: 'FEMALE', state: 'Karnataka (Udupi)', dobYear: 1991 },
};

const SAMPLE_FIRST_NAMES = [
  'Arun', 'Deepak', 'Sanjay', 'Manish', 'Kiran', 'Pooja', 'Sneha', 'Rashmi', 'Vinay', 'Prashanth',
  'Shwetha', 'Aditya', 'Naveen', 'Chandan', 'Nandini', 'Divya', 'Raghav', 'Bharath', 'Rohit', 'Pavithra'
];

const SAMPLE_LAST_NAMES = [
  'Gowda', 'Shetty', 'Bhat', 'Hegde', 'Kumar', 'Sharma', 'Patil', 'Acharya', 'Rao', 'Reddy',
  'Nayak', 'Kulkarni', 'Pujari', 'Joshi', 'Menon', 'Verma', 'Deshmukh', 'Poojary', 'Kulal', 'Alva'
];

export function resolveAadhaarName(rawAadhaar: string): AadhaarKYCResult {
  const digits = rawAadhaar.replace(/\D/g, '');
  if (digits.length !== 12) {
    return {
      isValid: false,
      name: '',
      gender: 'MALE',
      dobYear: 1995,
      state: 'Karnataka',
      maskedAadhaar: rawAadhaar,
      isVerified: false,
    };
  }

  // Exact database hit
  if (AADHAAR_REGISTRY[digits]) {
    const record = AADHAAR_REGISTRY[digits];
    return {
      isValid: true,
      name: record.name,
      gender: record.gender,
      dobYear: record.dobYear,
      state: record.state,
      maskedAadhaar: `XXXX-XXXX-${digits.slice(-4)}`,
      isVerified: true,
    };
  }

  // Procedural deterministic name generation for any valid 12-digit number
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum = sum * 31 + parseInt(digits[i], 10);
  }
  const fIdx = Math.abs(sum % SAMPLE_FIRST_NAMES.length);
  const lIdx = Math.abs((sum >> 3) % SAMPLE_LAST_NAMES.length);
  const isFemale = (sum % 2) === 0;
  const state = (sum % 3 === 0) ? 'Karnataka (Mangaluru)' : (sum % 3 === 1) ? 'Karnataka (Bengaluru)' : 'Maharashtra';
  const dobYear = 1978 + Math.abs(sum % 25);

  const derivedName = `${SAMPLE_FIRST_NAMES[fIdx]} ${SAMPLE_LAST_NAMES[lIdx]}`;

  return {
    isValid: true,
    name: derivedName,
    gender: isFemale ? 'FEMALE' : 'MALE',
    dobYear,
    state,
    maskedAadhaar: `XXXX-XXXX-${digits.slice(-4)}`,
    isVerified: true,
  };
}

