import React, { useState, useEffect, useCallback } from 'react';
import { useParking } from '../../context/ParkingContext';
import { LiveSlotGridManager } from './LiveSlotGridManager';
import { PricingSurgeManager } from './PricingSurgeManager';
import { GateQRValidator } from './GateQRValidator';
import { RevenueAnalytics } from './RevenueAnalytics';
import { AISimulatorView } from './AISimulatorView';
import { AdminApprovalsManager } from './AdminApprovalsManager';
import { TwilioAlertHub } from '../sms/TwilioAlertHub';
import { CameraLiveModal } from '../common/CameraLiveModal';
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  BarChart3,
  Settings,
  LogOut,
  Building2,
  Camera,
  Layers,
  QrCode,
  ShieldCheck,
  TrendingUp,
  Car,
  BellRing,
  DollarSign,
  AlertTriangle,
  User,
  ArrowLeft,
  RefreshCw,
  Radio,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';

type AdminNavTab = 'dashboard' | 'locations' | 'bookings' | 'reports' | 'settings';

interface AdminDashboardProps {
  onBackToPortal?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToPortal }) => {
  const {
    locations,
    activeLocation,
    selectedLocationId,
    setSelectedLocationId,
    currentAdmin,
    adminUsers,
    logoutAdmin,
    resetToDefaults,
    cameraState,
    bookings,
    user,
    language,
    setLanguage,
    toggleDarkMode,
  } = useParking();

  const handleLogout = () => {
    logoutAdmin();
    if (onBackToPortal) onBackToPortal();
  };

  const [activeNavTab, setActiveNavTab] = useState<AdminNavTab>('settings');
  const [subModule, setSubModule] = useState<'default' | 'camera_ai' | 'sms_alerts' | 'approvals' | 'gate_qr' | 'pricing'>('default');
  const [showCameraModal, setShowCameraModal] = useState(false);

  // Inactivity auto sign-out (15 minutes of no activity)
  const [inactivityTimerSecs, setInactivityTimerSecs] = useState(900);

  const resetInactivity = useCallback(() => {
    setInactivityTimerSecs(900);
  }, []);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetInactivity));

    const interval = setInterval(() => {
      setInactivityTimerSecs((prev) => {
        if (prev <= 1) {
          logoutAdmin();
          alert('You have been signed out due to inactivity for security compliance.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetInactivity));
      clearInterval(interval);
    };
  }, [resetInactivity, logoutAdmin]);

  // Compute live occupancy stats for active facility
  let totalCapacity = 0;
  let occupiedCount = 0;
  let reservedCount = 0;
  let availableCount = 0;

  activeLocation.floors.forEach((f) => {
    f.slots.forEach((s) => {
      totalCapacity++;
      if (s.status === 'occupied') occupiedCount++;
      else if (s.status === 'reserved') reservedCount++;
      else if (s.status === 'available') availableCount++;
    });
  });

  const occupancyRate = totalCapacity > 0 ? Math.round(((occupiedCount + reservedCount) / totalCapacity) * 100) : 0;
  const activeBookingsCount = bookings.filter((b) => b.status === 'active' || b.status === 'confirmed').length;
  const todayRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0) + 3420;
  const pendingApprovalsCount = adminUsers.filter((a) => a.status === 'pending').length;

  // Role permissions
  const role = currentAdmin?.role || 'super_admin';
  const isSuperAdmin = role === 'super_admin';
  const isFacilityManager = role === 'facility_manager' || isSuperAdmin;
  const isOperator = role === 'operator' || isSuperAdmin;

  // Hourly live occupancy mock data
  const hourlyChart = [
    { hour: '08:00', rate: 25 },
    { hour: '10:00', rate: 58 },
    { hour: '12:00', rate: 82 },
    { hour: '14:00', rate: 94 },
    { hour: '16:00', rate: 76 },
    { hour: '18:00', rate: 64 },
    { hour: '20:00', rate: 40 },
  ];

  return (
    <div className="w-full h-full min-h-full bg-[#0F172A] text-[#F1F5F9] font-sans flex flex-col overflow-hidden">
      
      {/* Hidden desktop sidebar for pure mobile app experience */}
      <aside className="hidden">
        <div className="space-y-6">
          {/* Brand header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#1E293B] border border-[#334155] flex items-center justify-center text-[#F5A524] shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[17px] font-medium text-[#F1F5F9]">
                  VisionPark
                </span>
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[6px] bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30">
                  Admin
                </span>
              </div>
              <p className="text-[12px] text-[#94A3B8]">Operator console</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            <button
              onClick={() => {
                setActiveNavTab('dashboard');
                setSubModule('default');
              }}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors ${
                activeNavTab === 'dashboard' && subModule === 'default'
                  ? 'bg-[#F5A524] text-[#1A1203]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                setActiveNavTab('locations');
                setSubModule('default');
              }}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors ${
                activeNavTab === 'locations' && subModule === 'default'
                  ? 'bg-[#F5A524] text-[#1A1203]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
              }`}
            >
              <MapPin className="w-5 h-5" />
              <span>Locations</span>
            </button>

            <button
              onClick={() => {
                setActiveNavTab('bookings');
                setSubModule('default');
              }}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors ${
                activeNavTab === 'bookings'
                  ? 'bg-[#F5A524] text-[#1A1203]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
              }`}
            >
              <CalendarCheck className="w-5 h-5" />
              <span>Bookings</span>
            </button>

            {isFacilityManager && (
              <button
                onClick={() => {
                  setActiveNavTab('reports');
                  setSubModule('default');
                }}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors ${
                  activeNavTab === 'reports'
                    ? 'bg-[#F5A524] text-[#1A1203]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span>Reports</span>
              </button>
            )}

            <button
              onClick={() => {
                setActiveNavTab('settings');
                setSubModule('default');
              }}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors ${
                activeNavTab === 'settings' && subModule === 'default'
                  ? 'bg-[#F5A524] text-[#1A1203]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
          </nav>

          {/* Role specific secondary tools */}
          <div className="pt-4 border-t border-[#334155] space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8] block px-3 mb-1">
              Modules
            </span>

            {isOperator && (
              <button
                onClick={() => {
                  setActiveNavTab('locations');
                  setSubModule('gate_qr');
                }}
                className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-colors ${
                  subModule === 'gate_qr'
                    ? 'bg-[#F5A524] text-[#1A1203]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>Gate Scanner</span>
              </button>
            )}

            {isSuperAdmin && (
              <>
                <button
                  onClick={() => {
                    setActiveNavTab('settings');
                    setSubModule('approvals');
                  }}
                  className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-[10px] text-[13px] font-medium transition-colors ${
                    subModule === 'approvals'
                      ? 'bg-[#F5A524] text-[#1A1203]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Approvals</span>
                  </div>
                  {pendingApprovalsCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#EF4444] text-white text-[10px]">
                      {pendingApprovalsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveNavTab('settings');
                    setSubModule('camera_ai');
                  }}
                  className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-colors ${
                    subModule === 'camera_ai'
                      ? 'bg-[#F5A524] text-[#1A1203]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#0F172A]'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>AI Vision CCTV</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer Admin Session & Auto Sign-out Info */}
        <div className="pt-4 border-t border-[#334155] space-y-2">
          {currentAdmin && (
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#F1F5F9] truncate">
                  {currentAdmin.name}
                </p>
                <p className="text-[11px] text-[#94A3B8] font-mono capitalize">
                  {currentAdmin.role.replace('_', ' ')}
                </p>
              </div>
              <button
                type="button"
                onClick={logoutAdmin}
                className="p-2 rounded-[10px] hover:bg-[#0F172A] text-[#94A3B8] hover:text-[#EF4444] transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-[10px] text-[#94A3B8]">
            Auto sign-out in {Math.floor(inactivityTimerSecs / 60)}m
          </p>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto no-scrollbar pb-6">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#1E293B]/95 backdrop-blur-md border-b border-[#334155] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
            <div className="w-7 h-7 rounded-[8px] bg-[#F5A524] text-[#1A1203] font-bold flex items-center justify-center text-xs shadow-sm flex-shrink-0">
              VP
            </div>
            <h1 className="text-[15px] font-bold text-[#F1F5F9] truncate whitespace-nowrap">
              {activeNavTab === 'dashboard'
                ? 'Operator Console'
                : activeNavTab === 'locations'
                ? 'Slot Matrix'
                : activeNavTab === 'bookings'
                ? 'Bookings'
                : activeNavTab === 'reports'
                ? 'Analytics'
                : 'Admin Profile'}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Facility Selector */}
            <div className="flex items-center gap-1 bg-[#0F172A] px-2 py-1.5 rounded-[10px] border border-[#334155] max-w-[130px]">
              <Building2 className="w-3.5 h-3.5 text-[#F5A524] flex-shrink-0" />
              <select
                value={selectedLocationId}
                onChange={(e) => setSelectedLocationId(e.target.value)}
                className="bg-transparent text-[11px] font-medium text-[#F1F5F9] focus:outline-none cursor-pointer truncate max-w-[95px]"
                title="Select facility"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id} className="bg-[#1E293B]">
                    {loc.name.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Camera Modal Trigger */}
            <button
              type="button"
              onClick={() => setShowCameraModal(true)}
              className="p-1.5 rounded-[10px] bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
              title="Camera status"
            >
              <Camera className="w-4 h-4 text-[#F5A524]" />
            </button>

            {/* Logout & Switch Portal button */}
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-[10px] bg-[#0F172A] border border-[#334155] text-[#EF4444] hover:bg-[#EF4444]/15 transition-colors"
              title="Sign out / Switch Portal"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab Content */}
        <div className="p-3.5 sm:p-4 space-y-4">
          {activeNavTab === 'dashboard' && subModule === 'default' && (
            <>
              {/* Dashboard top row: 4 stat cards arranged neatly in a 2x2 grid for mobile */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* 1. Occupancy % */}
                <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#94A3B8] block">Occupancy</span>
                    <div className="text-[20px] font-bold text-[#F1F5F9] mt-0.5">
                      {occupancyRate}%
                    </div>
                    <span className="text-[10.5px] text-[#22C55E] font-medium">
                      {availableCount} free
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-[10px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                {/* 2. Active bookings */}
                <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#94A3B8] block">Active Books</span>
                    <div className="text-[20px] font-bold text-[#F1F5F9] mt-0.5">
                      {activeBookingsCount}
                    </div>
                    <span className="text-[10.5px] text-[#94A3B8]">
                      {reservedCount} rsv · {occupiedCount} park
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-[10px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center flex-shrink-0">
                    <Car className="w-4 h-4" />
                  </div>
                </div>

                {/* 3. Today's revenue */}
                <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#94A3B8] block">Revenue</span>
                    <div className="text-[20px] font-bold text-[#F1F5F9] mt-0.5">
                      ₹{todayRevenue.toLocaleString()}
                    </div>
                    <span className="text-[10.5px] text-[#22C55E]">
                      Auto FastPass
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-[10px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>

                {/* 4. Alerts */}
                <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#94A3B8] block">Alerts</span>
                    <div className="text-[20px] font-bold text-[#F1F5F9] mt-0.5">
                      {pendingApprovalsCount > 0 ? pendingApprovalsCount : '0'}
                    </div>
                    <span className="text-[10.5px] text-[#EF4444]">
                      {pendingApprovalsCount > 0 ? 'Pending action' : 'Normal'}
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-[10px] bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Live Bay Grid Manager directly prominent on dashboard */}
              <div className="pt-1">
                <LiveSlotGridManager />
              </div>

              {/* Below slot matrix: Live occupancy chart and list of locations */}
              <div className="space-y-4">
                {/* Live Occupancy Chart */}
                <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#F1F5F9]">
                        Live Occupancy Curve
                      </h3>
                      <p className="text-[11px] text-[#94A3B8]">
                        Hourly utilization · {activeLocation.name.split(',')[0]}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-[#F5A524] font-medium">
                      Current: {occupancyRate}%
                    </span>
                  </div>

                  {/* Clean Bar chart */}
                  <div className="h-36 flex items-end justify-between gap-1.5 pt-4">
                    {hourlyChart.map((item) => (
                      <div key={item.hour} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <div
                          style={{ height: `${item.rate}%` }}
                          className={`w-full max-w-[28px] rounded-t-[4px] transition-all ${
                            item.rate > 80
                              ? 'bg-[#EF4444]'
                              : item.rate > 50
                              ? 'bg-[#F5A524]'
                              : 'bg-[#22C55E]'
                          }`}
                        />
                        <span className="text-[10px] text-[#94A3B8] font-mono">
                          {item.hour}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* List of locations with colored status dots */}
                <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-semibold text-[#F1F5F9]">
                      Facility Network
                    </h3>
                    <span className="text-[11px] text-[#94A3B8]">
                      {locations.length} nodes
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto no-scrollbar">
                    {locations.map((loc) => {
                      let free = 0;
                      let total = 0;
                      loc.floors.forEach((f) => {
                        total += f.slots.length;
                        f.slots.forEach((s) => {
                          if (s.status === 'available') free++;
                        });
                      });

                      const statusColor =
                        free === 0 ? 'bg-[#EF4444]' : free <= 4 ? 'bg-[#F5A524]' : 'bg-[#22C55E]';

                      return (
                        <div
                          key={loc.id}
                          onClick={() => setSelectedLocationId(loc.id)}
                          className={`p-2.5 rounded-[12px] border transition-colors cursor-pointer flex items-center justify-between ${
                            selectedLocationId === loc.id
                              ? 'border-[#F5A524] bg-[#0F172A]'
                              : 'border-[#334155] hover:bg-[#0F172A]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Colored status dot */}
                            <span className={`w-2.5 h-2.5 rounded-full ${statusColor} shrink-0`} />
                            <div className="min-w-0">
                              <h4 className="text-[12.5px] font-medium text-[#F1F5F9] truncate">
                                {loc.name}
                              </h4>
                              <p className="text-[10.5px] text-[#94A3B8] truncate">{loc.city}</p>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono font-medium text-[#F1F5F9] flex-shrink-0">
                            {free}/{total} free
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeNavTab === 'locations' && subModule === 'default' && (
            <LiveSlotGridManager />
          )}

          {subModule === 'gate_qr' && (
            <GateQRValidator />
          )}

          {activeNavTab === 'bookings' && (
            <div className="space-y-4">
              <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] flex items-center justify-between">
                <div>
                  <h3 className="text-[16px] font-medium text-[#F1F5F9]">
                    Active & Historical Bookings
                  </h3>
                  <p className="text-[12px] text-[#94A3B8]">
                    Real-time vehicle reservations across facilities
                  </p>
                </div>
                <span className="text-[12px] font-mono text-[#F5A524]">
                  Total: {bookings.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-[14px] bg-[#1E293B] border border-[#334155] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-[13px] text-[#F5A524]">
                          #{b.id}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-[#22C55E]/15 text-[#22C55E]">
                          {b.slotNumber}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#F1F5F9] mt-1 font-medium">{b.locationName}</p>
                      <p className="text-[12px] text-[#94A3B8] font-mono">
                        Plate: {b.vehiclePlate} · {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[14px] font-mono font-medium text-[#22C55E] block">
                        ₹{b.totalAmount}
                      </span>
                      <span className="text-[11px] uppercase font-medium text-[#94A3B8]">
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeNavTab === 'reports' && (
            <RevenueAnalytics />
          )}

          {/* ADMIN PROFILE & CONTROL HUB TAB */}
          {activeNavTab === 'settings' && subModule === 'default' && (
            <div className="space-y-4">
              {/* 1. Admin Profile Identity Card */}
              <div className="p-4 sm:p-5 rounded-[16px] bg-[#1E293B] border border-[#334155] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-[14px] bg-[#1E293B] border border-[#F5A524]/40 text-[#F5A524] flex items-center justify-center shadow-sm">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-medium text-[#F1F5F9]">
                        {currentAdmin?.name || 'SIT Super Admin'}
                      </h3>
                      <p className="text-[12px] text-[#94A3B8]">
                        {currentAdmin?.email || 'admin@sitmangaluru.edu.in'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30 text-[10px] font-medium">
                    Super Admin
                  </span>
                </div>

                <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] flex items-center justify-between text-[12px]">
                  <div>
                    <span className="text-[#94A3B8] block">Organization & Campus</span>
                    <span className="text-[#F1F5F9] font-medium">Srinivas Institute of Technology</span>
                  </div>
                  <span className="text-[#22C55E] font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" /> 2FA Active
                  </span>
                </div>
              </div>

              {/* Console Preferences: Language & Appearance Mode */}
              <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] shadow-sm space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[12px] font-medium text-[#94A3B8] uppercase tracking-wider">
                    Console Preferences & Controls
                  </h4>
                  <span className="text-[11px] text-[#F5A524] font-medium font-mono uppercase">
                    {language.toUpperCase()}
                  </span>
                </div>

                {/* Language Switcher */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[#F1F5F9]">
                    <Globe className="w-4 h-4 text-[#F5A524]" />
                    <span className="text-[13px] font-medium">Console Language</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 p-1 rounded-[12px] bg-[#0F172A] border border-[#334155]">
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      className={`min-h-[36px] py-1 px-1.5 rounded-[8px] text-[11px] font-semibold transition-colors ${
                        language === 'en'
                          ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                          : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('kn')}
                      className={`min-h-[36px] py-1 px-1.5 rounded-[8px] text-[11px] font-semibold transition-colors ${
                        language === 'kn'
                          ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                          : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                      }`}
                    >
                      ಕನ್ನಡ
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('ta')}
                      className={`min-h-[36px] py-1 px-1.5 rounded-[8px] text-[11px] font-semibold transition-colors ${
                        language === 'ta'
                          ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                          : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                      }`}
                    >
                      தமிழ்
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('hi')}
                      className={`min-h-[36px] py-1 px-1.5 rounded-[8px] text-[11px] font-semibold transition-colors ${
                        language === 'hi'
                          ? 'bg-[#F5A524] text-[#1A1203] shadow-sm'
                          : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                      }`}
                    >
                      हिंदी
                    </button>
                  </div>
                </div>

                {/* Dark Mode / Light Mode Switch */}
                <div className="flex items-center justify-between pt-2 border-t border-[#334155]">
                  <div className="flex items-center gap-2 text-[#F1F5F9]">
                    {user.darkMode ? (
                      <Moon className="w-4 h-4 text-[#F5A524]" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#F5A524]" />
                    )}
                    <div>
                      <span className="text-[13px] font-medium block">
                        {user.darkMode ? 'Dark Design Mode' : 'Light Mode Theme'}
                      </span>
                      <span className="text-[10.5px] text-[#94A3B8]">
                        {user.darkMode ? 'Dark palette active' : 'Existing clean colors'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      user.darkMode ? 'bg-[#F5A524]' : 'bg-[#334155]'
                    }`}
                    aria-label="Toggle theme mode"
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                        user.darkMode ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 2. Surveillance & Tools Grid (Old Features Properly Arranged Inside Mobile Frame) */}
              <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[12px] font-medium text-[#94A3B8] uppercase tracking-wider">
                    Console Tools & Surveillance
                  </h4>
                  <span className="text-[11px] text-[#F5A524] font-medium">
                    7 Modules
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Tool 1: AI CCTV Simulator */}
                  <button
                    type="button"
                    onClick={() => setSubModule('camera_ai')}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-[#F1F5F9] block group-hover:text-[#F5A524]">
                        AI CCTV Vision
                      </span>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        YOLOv8 simulation
                      </span>
                    </div>
                  </button>

                  {/* Tool 2: Twilio SMS Alerts */}
                  <button
                    type="button"
                    onClick={() => setSubModule('sms_alerts')}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center">
                      <BellRing className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-[#F1F5F9] block group-hover:text-[#F5A524]">
                        Twilio SMS Hub
                      </span>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        Driver alert dispatch
                      </span>
                    </div>
                  </button>

                  {/* Tool 3: Gate Security Validator */}
                  <button
                    type="button"
                    onClick={() => setSubModule('gate_qr')}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#0E9F8E]/15 text-[#0E9F8E] flex items-center justify-center">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-[#F1F5F9] block group-hover:text-[#F5A524]">
                        Gate Scanner
                      </span>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        QR passes & ANPR
                      </span>
                    </div>
                  </button>

                  {/* Tool 4: Staff Approvals */}
                  <button
                    type="button"
                    onClick={() => setSubModule('approvals')}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-medium text-[#F1F5F9] group-hover:text-[#F5A524]">
                          Approvals
                        </span>
                        {pendingApprovalsCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-[#EF4444] text-white text-[9px]">
                            {pendingApprovalsCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        Operator clearance
                      </span>
                    </div>
                  </button>

                  {/* Tool 5: Pricing Surge */}
                  <button
                    type="button"
                    onClick={() => setSubModule('pricing')}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-[#F1F5F9] block group-hover:text-[#F5A524]">
                        Pricing Surge
                      </span>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        Peak rate multiplier
                      </span>
                    </div>
                  </button>

                  {/* Tool 6: Live Camera Telemetry Modal */}
                  <button
                    type="button"
                    onClick={() => setShowCameraModal(true)}
                    className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] hover:border-[#F5A524] text-left transition-colors group flex flex-col justify-between min-h-[90px]"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                      <Radio className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-[#F1F5F9] block group-hover:text-[#F5A524]">
                        Camera Stream
                      </span>
                      <span className="text-[11px] text-[#94A3B8] line-clamp-1">
                        Flask Python stream
                      </span>
                    </div>
                  </button>
                </div>

                {/* Tool 7: Reset System Data to defaults */}
                <div className="pt-2 border-t border-[#334155]">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Reset system data (bookings, slots, wallet balances) to clean factory defaults?')) {
                        resetToDefaults();
                        alert('System data reset to initial defaults.');
                      }
                    }}
                    className="w-full min-h-[42px] py-2 px-3 rounded-[12px] bg-[#0F172A] border border-dashed border-[#334155] hover:border-[#F5A524] text-[#94A3B8] hover:text-[#F1F5F9] text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset System Data to Defaults</span>
                  </button>
                </div>
              </div>

              {/* 3. Prominent Dedicated Admin Log Out Button */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#EF4444] border border-[#EF4444]/30 font-medium text-[14px] flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Admin Console</span>
                </button>
                <p className="text-center text-[11px] text-[#94A3B8]">
                  Auto sign-out after {Math.floor(inactivityTimerSecs / 60)}m inactivity for compliance
                </p>
              </div>
            </div>
          )}

          {/* SUB-MODULES WITH IN-FRAME BACK BUTTON */}
          {activeNavTab === 'settings' && subModule !== 'default' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#334155]">
                <button
                  type="button"
                  onClick={() => setSubModule('default')}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#F5A524] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Profile & Tools</span>
                </button>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-[6px] bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30">
                  {subModule === 'camera_ai'
                    ? 'AI CCTV'
                    : subModule === 'sms_alerts'
                    ? 'Twilio SMS'
                    : subModule === 'gate_qr'
                    ? 'Gate Scanner'
                    : subModule === 'approvals'
                    ? 'Approvals'
                    : 'Pricing Surge'}
                </span>
              </div>

              {subModule === 'camera_ai' && <AISimulatorView />}
              {subModule === 'sms_alerts' && <TwilioAlertHub />}
              {subModule === 'gate_qr' && <GateQRValidator />}
              {subModule === 'approvals' && <AdminApprovalsManager />}
              {subModule === 'pricing' && <PricingSurgeManager />}
            </div>
          )}

          {subModule === 'approvals' && activeNavTab !== 'settings' && (
            <AdminApprovalsManager />
          )}

          {subModule === 'camera_ai' && activeNavTab !== 'settings' && (
            <AISimulatorView />
          )}
        </div>
      </main>

      {/* ================= BOTTOM NAVIGATION (MOBILE) ================= */}
      {/* 5 tabs: Dashboard, Locations, Bookings, Reports, Settings */}
      <nav
        aria-label="Admin Mobile Navigation"
        className="sticky bottom-0 inset-x-0 z-40 bg-[#1E293B] border-t border-[#334155] py-1 px-2 flex items-center justify-around select-none shadow-sm flex-shrink-0"
      >
        <button
          onClick={() => {
            setActiveNavTab('dashboard');
            setSubModule('default');
          }}
          className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 ${
            activeNavTab === 'dashboard' ? 'text-[#F5A524] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[11px]">Dashboard</span>
        </button>

        <button
          onClick={() => {
            setActiveNavTab('locations');
            setSubModule('default');
          }}
          className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 ${
            activeNavTab === 'locations' ? 'text-[#F5A524] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[11px]">Locations</span>
        </button>

        <button
          onClick={() => {
            setActiveNavTab('bookings');
            setSubModule('default');
          }}
          className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 ${
            activeNavTab === 'bookings' ? 'text-[#F5A524] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          <CalendarCheck className="w-5 h-5" />
          <span className="text-[11px]">Bookings</span>
        </button>

        <button
          onClick={() => {
            setActiveNavTab('reports');
            setSubModule('default');
          }}
          className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 ${
            activeNavTab === 'reports' ? 'text-[#F5A524] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[11px]">Reports</span>
        </button>

        <button
          onClick={() => {
            setActiveNavTab('settings');
            setSubModule('default');
          }}
          className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 ${
            activeNavTab === 'settings' ? 'text-[#F5A524] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[11px]">Profile</span>
        </button>
      </nav>

      {/* Camera Live Modal */}
      <CameraLiveModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
      />
    </div>
  );
};
