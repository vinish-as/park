import React, { useState } from 'react';
import { ParkingProvider, useParking } from './context/ParkingContext';
import { PortalSelectPage } from './components/gateway/PortalSelectPage';
import { DriverApp } from './components/driver/DriverApp';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminAuthPage } from './components/admin/AdminAuthPage';
import { AuthPage } from './components/driver/AuthPage';
import { GlobalActiveParkingAlert } from './components/common/GlobalActiveParkingAlert';
import { Wifi, Battery } from 'lucide-react';

export type ActiveScreen = 'portal_select' | 'user_auth' | 'user_app' | 'admin_auth' | 'admin_app';

const AppContent: React.FC = () => {
  const {
    activeBooking,
    setDriverTab,
    user,
    isGuest,
    startGuestSession,
    endGuestSession,
  } = useParking();
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('portal_select');
  const returnToPortal = () => {
    if (isGuest) endGuestSession();
    setActiveScreen('portal_select');
  };

  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Light icons for dark screens; dark icons for light user app
  const isDarkStatusBar = activeScreen !== 'user_app' || user.darkMode;

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#070B14] p-0 sm:p-4 text-[#F1F5F9] font-sans overflow-hidden">
      
      {/* Background Decorative Glow (Subtle Ambience) */}
      <div className="hidden sm:block absolute w-[500px] h-[500px] rounded-full bg-[#0E9F8E]/10 blur-[120px] -top-20 -left-20 pointer-events-none" />
      <div className="hidden sm:block absolute w-[500px] h-[500px] rounded-full bg-[#F5A524]/10 blur-[120px] -bottom-20 -right-20 pointer-events-none" />

      {/* Titanium Mobile Phone Frame */}
      <div className="relative w-full max-w-[420px] h-[100dvh] sm:h-[880px] sm:max-h-[96vh] sm:rounded-[48px] p-0 sm:p-[10px] bg-[#0F172A] sm:border-[5px] sm:border-[#334155] sm:shadow-[0_25px_80px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden">
        
        {/* Internal Mobile Screen Area: [transform:translateZ(0)] isolate ensures all fixed modals stay inside this frame */}
        <div
          className={`relative flex-1 w-full h-full sm:rounded-[40px] overflow-hidden flex flex-col [transform:translateZ(0)] isolate transition-colors duration-200 ${
            user.darkMode || activeScreen === 'admin_app' || activeScreen === 'admin_auth'
              ? 'dark bg-[#0F172A]'
              : 'bg-[#F5F8FA]'
          }`}
        >
          
          {/* Transparent Status Bar (Dynamic dark/light icons based on active screen) */}
          <div
            className={`h-11 px-6 flex items-center justify-between text-[13px] font-medium select-none z-50 flex-shrink-0 transition-colors ${
              isDarkStatusBar ? 'text-[#F1F5F9]' : 'text-[#0B1F3A]'
            }`}
          >
            <span>{currentTime}</span>

            {/* Dynamic Island Notch Pill */}
            <div className="w-24 h-5 rounded-full bg-black/90 text-white flex items-center justify-center px-2 text-[10px] font-mono shadow-sm">
              {activeBooking ? (
                <span className="flex items-center gap-1 text-[#0E9F8E]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0E9F8E] animate-pulse" />
                  {activeBooking.slotNumber.slice(0, 7)}
                </span>
              ) : (
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>

          {/* In-Screen Global Parking Alert (confined inside the mobile frame) */}
          <GlobalActiveParkingAlert
            onNavigateToActiveParking={() => {
              setActiveScreen('user_app');
              setDriverTab('active');
            }}
          />

          {/* Main App Content Viewport */}
          <div className="flex-1 w-full min-h-0 overflow-hidden flex flex-col relative">
            {/* 1. Starting Gateway Portal Selection Screen */}
            {activeScreen === 'portal_select' && (
              <PortalSelectPage
                onSelectUser={() => setActiveScreen('user_auth')}
                onSelectAdmin={() => setActiveScreen('admin_auth')}
                onSelectGuest={() => {
                  startGuestSession();
                  setActiveScreen('user_app');
                }}
              />
            )}

            {/* 2. User Sign In / Sign Up Screen */}
            {activeScreen === 'user_auth' && (
              <AuthPage
                isPage={true}
                onClose={() => setActiveScreen('portal_select')}
                onSuccess={() => {
                  setDriverTab('profile');
                  setActiveScreen('user_app');
                }}
                onBackToPortal={() => setActiveScreen('portal_select')}
              />
            )}

            {/* 3. Driver & Commuter App (5 tabs) */}
            {activeScreen === 'user_app' && (
              <DriverApp onSwitchPortal={returnToPortal} />
            )}

            {/* 4. Admin Operator Login Screen */}
            {activeScreen === 'admin_auth' && (
              <AdminAuthPage
                onBackToPortal={() => setActiveScreen('portal_select')}
                onSuccess={() => setActiveScreen('admin_app')}
                onSwitchToDriver={() => setActiveScreen('user_auth')}
              />
            )}

            {/* 5. Admin & Operator Dashboard */}
            {activeScreen === 'admin_app' && (
              <AdminDashboard onBackToPortal={() => setActiveScreen('portal_select')} />
            )}
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="h-4 bg-transparent flex items-center justify-center pointer-events-none z-40 flex-shrink-0">
            <div className="w-32 h-1 rounded-full bg-slate-400/40" />
          </div>

        </div>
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
