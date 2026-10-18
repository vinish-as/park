import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { LiveSlotGridManager } from './LiveSlotGridManager';
import { PricingSurgeManager } from './PricingSurgeManager';
import { GateQRValidator } from './GateQRValidator';
import { RevenueAnalytics } from './RevenueAnalytics';
import { AISimulatorView } from './AISimulatorView';
import { AdminApprovalsManager } from './AdminApprovalsManager';
import { TwilioAlertHub } from '../sms/TwilioAlertHub';
import { DesignSystemView } from '../design/DesignSystemView';
import { CameraLiveModal } from '../common/CameraLiveModal';
import {
  Building2,
  Car,
  TrendingUp,
  Zap,
  Activity,
  Layers,
  DollarSign,
  QrCode,
  ShieldCheck,
  BarChart3,
  Moon,
  Sun,
  Camera,
  LogOut,
  UserCheck,
  Lock,
  BellRing,
  Palette,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    locations,
    activeLocation,
    selectedLocationId,
    setSelectedLocationId,
    pricingConfig,
    user,
    toggleDarkMode,
    currentAdmin,
    adminUsers,
    logoutAdmin,
    cameraState,
  } = useParking();

  const [showCameraModal, setShowCameraModal] = useState(false);

  const [activeAdminTab, setActiveAdminTab] = useState<
    'facility' | 'approvals' | 'ai_vision' | 'sms_alerts' | 'design_system' | 'gate_qr' | 'pricing' | 'analytics'
  >('facility');

  const pendingApprovalsCount = adminUsers.filter((a) => a.status === 'pending').length;

  // Compute live occupancy stats for active facility
  let totalCapacity = 0;
  let occupiedCount = 0;
  let reservedCount = 0;
  let availableCount = 0;
  let evAvailableCount = 0;

  activeLocation.floors.forEach((f) => {
    f.slots.forEach((s) => {
      totalCapacity++;
      if (s.status === 'occupied') occupiedCount++;
      else if (s.status === 'reserved') reservedCount++;
      else if (s.status === 'available') {
        availableCount++;
        if (s.isEV) evAvailableCount++;
      }
    });
  });

  const occupancyRate = Math.round(((occupiedCount + reservedCount) / totalCapacity) * 100);

  return (
    <div className="w-full min-h-screen bg-[#F4F7FB] dark:bg-[#0C1424] text-[#202733] dark:text-white p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#12213A] text-[#2E9CCA] flex items-center justify-center font-display font-extrabold text-xl shadow-md">
            VP
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[#12213A] dark:text-white leading-none">
                VisionPark Admin Hub
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-300">
                MASTER CONTROL ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Intelligent ANPR Detection, Twilio Alerts, Design System & Facility Management
            </p>
          </div>
        </div>

        {/* Admin Session Info, Facility Selector & Dark Mode */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Admin Profile Card */}
          {currentAdmin && (
            <div className="flex items-center gap-2.5 bg-white dark:bg-[#162235] px-3.5 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00E5FF] to-[#1D4E8F] text-white flex items-center justify-center font-bold text-xs">
                {currentAdmin.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs text-[#12213A] dark:text-white truncate">
                    {currentAdmin.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold uppercase">
                    {currentAdmin.role.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono block">
                  {currentAdmin.employeeId}
                </span>
              </div>
              <button
                type="button"
                onClick={logoutAdmin}
                className="ml-1 p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/50 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
                title="Log out administrator session"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Location Selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-[#162235] px-3 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <Building2 className="w-4 h-4 text-[#2E9CCA]" />
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-[#12213A] dark:text-white focus:outline-none cursor-pointer"
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id} className="dark:bg-[#162235]">
                  {loc.name} ({loc.city})
                </option>
              ))}
            </select>
          </div>

          {/* Live Camera AI Stream Status Button */}
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className={`flex items-center gap-2 px-3 py-2 rounded-2xl border text-xs font-semibold shadow-sm transition-all ${
              cameraState.connected
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:bg-rose-100'
            }`}
            title="Click to inspect live Python AI Camera feed and configuration"
          >
            <Camera className="w-4 h-4 text-[#2E9CCA] animate-pulse" />
            <span className="hidden sm:inline">Camera AI:</span>
            <span>{cameraState.connected ? 'LIVE (Port 5000)' : 'Offline'}</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cameraState.connected ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'
              }`}
            />
          </button>

          <button
            onClick={toggleDarkMode}
            className="w-10 h-10 rounded-2xl bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 shadow-sm transition-colors"
            title="Toggle theme"
          >
            {user.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* KPI Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Occupancy Rate */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Real-Time Occupancy</span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#12213A] dark:text-white mt-0.5">
              {occupancyRate}%
            </div>
            <span className="text-[11px] text-[#2FAE7B] font-semibold">
              {availableCount} spots vacant right now
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-[#2FAE7B] flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Hourly Rate & Surge */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Effective Parking Rate</span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#12213A] dark:text-white mt-0.5">
              ₹{activeLocation.hourlyRate}/hr
            </div>
            <span className="text-[11px] text-slate-400">
              Surge Multiplier: {pricingConfig.surgeMultiplier}x
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-[#E8A33D] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Live Bay Status */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Active Vehicles</span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#12213A] dark:text-white mt-0.5">
              {occupiedCount + reservedCount}
            </div>
            <span className="text-[11px] text-slate-400">
              {occupiedCount} parked · {reservedCount} reserved
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-[#1D4E8F] dark:text-[#2E9CCA] flex items-center justify-center">
            <Car className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: EV Charging Bays */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Available EV Chargers</span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#2FAE7B] mt-0.5">
              {evAvailableCount}
            </div>
            <span className="text-[11px] text-slate-400">60 kW Fast Chargers Online</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveAdminTab('facility')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'facility'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Live Slot Grid Manager</span>
        </button>

        {/* Dedicated Admin Approvals & Database Permissions Tab */}
        <button
          onClick={() => setActiveAdminTab('approvals')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap relative ${
            activeAdminTab === 'approvals'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#00F59B]" />
          <span>Admin Approvals & Permissions</span>
          {pendingApprovalsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white font-mono text-[9px] font-bold animate-pulse">
              {pendingApprovalsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('ai_vision')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'ai_vision'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Camera className="w-4 h-4 text-[#2E9CCA]" />
          <span>AI Vision & CCTV HUD</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('sms_alerts')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'sms_alerts'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <BellRing className="w-4 h-4 text-[#00E5FF]" />
          <span>Twilio SMS & Alerts Hub</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('design_system')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'design_system'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Palette className="w-4 h-4 text-[#00E5FF]" />
          <span>Design System</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('gate_qr')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'gate_qr'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Gate QR & Plate Validator</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('pricing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'pricing'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Dynamic Surge & Overstay Fine</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeAdminTab === 'analytics'
              ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white shadow-md'
              : 'bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Revenue Reports & CSV</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeAdminTab === 'facility' && <LiveSlotGridManager />}
        {activeAdminTab === 'approvals' && <AdminApprovalsManager />}
        {activeAdminTab === 'ai_vision' && <AISimulatorView />}
        {activeAdminTab === 'sms_alerts' && <TwilioAlertHub />}
        {activeAdminTab === 'design_system' && <DesignSystemView />}
        {activeAdminTab === 'gate_qr' && <GateQRValidator />}
        {activeAdminTab === 'pricing' && <PricingSurgeManager />}
        {activeAdminTab === 'analytics' && <RevenueAnalytics />}
      </div>

      {/* Python Camera Live Telemetry & Endpoint Modal */}
      <CameraLiveModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
      />
    </div>
  );
};
