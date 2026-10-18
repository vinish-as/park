import React, { useState } from 'react';
import { ParkingProvider, useParking } from './context/ParkingContext';
import { TopSwitcher, AppViewMode } from './components/navigation/TopSwitcher';
import { DriverApp } from './components/driver/DriverApp';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AISimulatorView } from './components/admin/AISimulatorView';
import { DesignSystemView } from './components/design/DesignSystemView';
import { AdminAuthPage } from './components/admin/AdminAuthPage';
import { TwilioAlertHub } from './components/sms/TwilioAlertHub';
import { GlobalActiveParkingAlert } from './components/common/GlobalActiveParkingAlert';
import { Clock, ShieldCheck, Sparkles, Radio } from 'lucide-react';

const AppContent: React.FC = () => {
  const { resetToDefaults, activeBooking, isAdminAuthenticated, setDriverTab } = useParking();
  const [currentMode, setCurrentMode] = useState<AppViewMode>('driver');
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(true);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#070D18] text-[#F1F5F9] font-sans selection:bg-[#00E5FF]/25 selection:text-[#00E5FF] overflow-x-hidden">
      {/* Global Active Parking 5-Min Expiry & Overstay Alarm Banner on ALL pages */}
      <GlobalActiveParkingAlert
        onNavigateToActiveParking={() => {
          setCurrentMode('driver');
          setDriverTab('active');
        }}
      />

      {/* Background Cyber Mesh & Atmospheric Aurora */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
        {/* Subtle Cyber Grid */}
        <div className="absolute inset-0 bg-cyber-grid opacity-30" />
        
        {/* Ambient Aurora Glow Orbs */}
        <div className="absolute w-[600px] h-[600px] bg-[#00E5FF]/10 rounded-full blur-[160px] -top-32 -left-20 animate-pulse-glow" />
        <div className="absolute w-[700px] h-[700px] bg-[#1D4E8F]/20 rounded-full blur-[180px] -bottom-32 -right-20" />
        <div className="absolute w-[450px] h-[450px] bg-[#00F59B]/8 rounded-full blur-[150px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

        {/* Large Elegant Telemetry Watermark */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-[0.04]">
          <div className="text-center px-6 max-w-7xl font-display font-black uppercase text-4xl sm:text-6xl md:text-8xl tracking-widest leading-none">
            Srinivas Institute of Technology
          </div>
          <div className="mt-4 font-mono text-sm tracking-[0.4em] uppercase text-[#00E5FF]">
            Autonomous IoT Parking Ground · Valachil Campus · Mangaluru
          </div>
        </div>

        {/* Corner HUD Telemetry Coordinates */}
        <div className="hidden lg:flex absolute top-16 left-6 font-mono text-[10px] text-slate-500/60 flex-col gap-1">
          <span>SYS.LAT: 12.8687° N</span>
          <span>SYS.LNG: 74.9317° E</span>
          <span className="text-[#00E5FF]/60">SIT_VALACHIL_NODE::04</span>
        </div>
        <div className="hidden lg:flex absolute top-16 right-6 font-mono text-[10px] text-slate-500/60 flex-col items-end gap-1">
          <span className="flex items-center gap-1.5 text-[#00F59B]/70">
            <Radio className="w-2.5 h-2.5 animate-pulse" /> ONLINE
          </span>
          <span>YOLOv8-PARKNET ACTIVE</span>
          <span>ANPR OCR: 99.1% CONF</span>
        </div>
      </div>

      {/* Top Global Floating Command Header */}
      <div className="relative z-30">
        <TopSwitcher
          currentMode={currentMode}
          onSelectMode={(mode) => setCurrentMode(mode)}
          isPhoneFrame={isPhoneFrame}
          onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
          onResetData={resetToDefaults}
        />
      </div>

      {/* Main View Area */}
      <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center p-0">
        {currentMode === 'driver' && (
          <>
            {isPhoneFrame ? (
              <div className="py-5 px-3 sm:px-4 w-full flex justify-center items-center">
                {/* iPhone 16 Pro Titanium Chassis with Physical Buttons */}
                <div className="relative flex items-center justify-center">
                  {/* Left Side Buttons: Action Button & Volume */}
                  <div className="hidden sm:flex flex-col gap-3 absolute -left-[4px] top-28 z-0">
                    {/* Action Button */}
                    <div className="w-[3px] h-7 rounded-l-sm bg-slate-600 border-l border-slate-400" />
                    {/* Volume Up */}
                    <div className="w-[3px] h-12 rounded-l-sm bg-slate-600 border-l border-slate-400" />
                    {/* Volume Down */}
                    <div className="w-[3px] h-12 rounded-l-sm bg-slate-600 border-l border-slate-400" />
                  </div>

                  {/* Right Side Button: Power Key */}
                  <div className="hidden sm:flex flex-col gap-3 absolute -right-[4px] top-36 z-0">
                    <div className="w-[3px] h-16 rounded-r-sm bg-slate-600 border-r border-slate-400" />
                  </div>

                  {/* Phone Bezel & Outer Shell */}
                  <div className="relative w-full max-w-[405px] h-[860px] max-h-[92vh] rounded-[52px] p-[10px] bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.9),0_0_35px_-5px_rgba(0,229,255,0.2)] ring-1 ring-white/20 flex flex-col overflow-hidden">
                    {/* Titanium Outer Chamfer Highlight */}
                    <div className="absolute inset-0 rounded-[52px] border border-white/25 pointer-events-none" />

                    {/* Internal Screen Area */}
                    <div className="relative flex-1 rounded-[42px] overflow-hidden bg-[#F4F7FC] dark:bg-[#070D18] flex flex-col shadow-inner">
                      {/* Interactive Dynamic Island */}
                      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-32 h-7 rounded-full bg-black z-50 flex items-center justify-between px-3 text-white pointer-events-none shadow-md">
                        {activeBooking ? (
                          <div className="w-full flex items-center justify-between text-[10px] font-mono font-bold text-[#00E5FF]">
                            <span className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00F59B] animate-ping" />
                              {activeBooking.slotNumber}
                            </span>
                            <span className="text-white text-[9px]">ACTIVE</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-[#1A233A] border border-white/20" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]/80" />
                            </div>
                            <span className="w-2 h-2 rounded-full bg-[#00F59B]/80" />
                          </>
                        )}
                      </div>

                      {/* Screen Gloss Reflection Sheen */}
                      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-white/10 to-transparent rounded-bl-[120px] pointer-events-none z-40" />

                      {/* Driver App inside Screen */}
                      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar pt-2">
                        <DriverApp />
                      </div>

                      {/* Bottom Home Bar */}
                      <div className="h-5 bg-white/95 dark:bg-[#0E1726]/95 backdrop-blur-md flex items-center justify-center pointer-events-none relative z-40 border-t border-slate-200/50 dark:border-white/5">
                        <div className="w-32 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full min-h-screen bg-[#F4F7FC] dark:bg-[#070D18]">
                <DriverApp />
              </div>
            )}
          </>
        )}

        {currentMode === 'admin' && (
          <div className="w-full min-h-screen bg-[#F4F7FC] dark:bg-[#070D18]">
            {isAdminAuthenticated ? (
              <AdminDashboard />
            ) : (
              <AdminAuthPage onSwitchToDriver={() => setCurrentMode('driver')} />
            )}
          </div>
        )}

        {currentMode === 'simulator' && (
          <div className="w-full min-h-screen bg-[#F4F7FC] dark:bg-[#070D18]">
            {isAdminAuthenticated ? (
              <div className="max-w-7xl mx-auto p-3 sm:p-5 lg:p-7">
                <AISimulatorView />
              </div>
            ) : (
              <AdminAuthPage onSwitchToDriver={() => setCurrentMode('driver')} />
            )}
          </div>
        )}

        {currentMode === 'sms_alerts' && (
          <div className="w-full min-h-screen bg-[#F4F7FC] dark:bg-[#070D18]">
            {isAdminAuthenticated ? (
              <TwilioAlertHub />
            ) : (
              <AdminAuthPage onSwitchToDriver={() => setCurrentMode('driver')} />
            )}
          </div>
        )}

        {currentMode === 'design_system' && (
          <div className="w-full min-h-screen bg-[#F4F7FC] dark:bg-[#070D18]">
            {isAdminAuthenticated ? (
              <DesignSystemView />
            ) : (
              <AdminAuthPage onSwitchToDriver={() => setCurrentMode('driver')} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export function App() {
  return (
    <ParkingProvider>
      <AppContent />
    </ParkingProvider>
  );
}

export default App;
