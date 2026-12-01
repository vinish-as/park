import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { ParkingLocation, Booking } from '../../types';
import { DriverHeader } from './DriverHeader';
import { MapDiscoveryView } from './MapDiscoveryView';
import { ActiveParkingView } from './ActiveParkingView';
import { ParkingHistoryView } from './ParkingHistoryView';
import { UserProfileView } from './UserProfileView';
import { WalletView } from './WalletView';
import { BottomNav, DriverTab } from './BottomNav';
import { LocationDetailModal } from './LocationDetailModal';
import { BookingCheckoutModal } from './BookingCheckoutModal';
import { BookingConfirmedModal } from './BookingConfirmedModal';
import { OnboardingModal } from './OnboardingModal';
import { AuthPage } from './AuthPage';
import { QRScannerModal } from '../common/QRScannerModal';
import { Navigation, ArrowRight } from 'lucide-react';

interface DriverAppProps {
  onSwitchPortal?: () => void;
}

export const DriverApp: React.FC<DriverAppProps> = ({ onSwitchPortal }) => {
  const {
    activeBooking,
    driverTab: activeTab,
    setDriverTab: setActiveTab,
  } = useParking();

  const [selectedDetailLocation, setSelectedDetailLocation] = useState<ParkingLocation | null>(null);
  const [checkoutLocation, setCheckoutLocation] = useState<ParkingLocation | null>(null);
  const [justConfirmedBooking, setJustConfirmedBooking] = useState<Booking | null>(null);

  // First-time onboarding / Auth / QR Scanner modal toggles
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return !localStorage.getItem('vp_onboarded');
  });
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showQRScanner, setShowQRScanner] = useState<boolean>(false);

  // Turn-by-turn in-app navigation overlay simulation
  const [navigatingToBooking, setNavigatingToBooking] = useState<Booking | null>(null);
  const [navStepIndex, setNavStepIndex] = useState(0);

  const navigationSteps = [
    'Head north on 17th Cross Rd toward 8th Main (200m)',
    'Turn right onto Outer Ring Road / Expressway (850m)',
    'Take the ramp on the left toward Parking Entrance Gate B1 (150m)',
    'Arrive at Boom Barrier Gate 1 — ANPR Camera scanning license plate...',
    'Barrier lifted! Proceed to reserved slot on Level B1.',
  ];

  const handleOnboardingComplete = () => {
    localStorage.setItem('vp_onboarded', 'true');
    setShowOnboarding(false);
  };

  const handleStartBooking = (location: ParkingLocation) => {
    setSelectedDetailLocation(null);
    setCheckoutLocation(location);
  };

  const handleBookingSuccess = (booking: Booking) => {
    setCheckoutLocation(null);
    setJustConfirmedBooking(booking);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F5F8FA] dark:bg-[#0F172A] text-[#0B1F3A] dark:text-[#F1F5F9] flex flex-col font-sans transition-colors duration-200">
      {/* Top Driver App Header */}
      <div className="flex-shrink-0 z-20">
        <DriverHeader
          onOpenWallet={() => setActiveTab('wallet')}
          onOpenVehicles={() => setActiveTab('profile')}
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenQRScanner={() => setShowQRScanner(true)}
          onSwitchPortal={onSwitchPortal}
        />
      </div>

      {/* Main Tab Screen Content (5 tabs: Map, Bookings, Wallet, History, Profile) */}
      <main className="flex-1 w-full overflow-hidden relative flex flex-col min-h-0">
        {activeTab === 'explore' ? (
          <div className="w-full h-full flex-1 overflow-hidden">
            <MapDiscoveryView
              onSelectLocationDetail={(loc) => setSelectedDetailLocation(loc)}
              onInitiateBooking={(loc) => handleStartBooking(loc)}
            />
          </div>
        ) : (
          <div className="w-full h-full flex-1 overflow-y-auto no-scrollbar pb-6">
            {activeTab === 'active' && (
              <ActiveParkingView
                onSessionFinished={() => {
                  setActiveTab('history');
                }}
              />
            )}
            {activeTab === 'wallet' && <WalletView />}
            {activeTab === 'history' && <ParkingHistoryView />}
            {activeTab === 'profile' && <UserProfileView onSwitchPortal={onSwitchPortal} />}
          </div>
        )}
      </main>

      {/* In-App Turn-by-Turn Routing Simulation Overlay */}
      {navigatingToBooking && (
        <div className="fixed inset-x-0 bottom-16 z-50 p-4 max-w-md mx-auto animate-fade-in">
          <div className="rounded-[16px] bg-[#0B1F3A] text-white p-4 shadow-md border border-[#334155]">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[10px] bg-[#0E9F8E] flex items-center justify-center text-white">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-medium text-[13px]">Live Turn-by-Turn Guidance</h4>
                  <p className="text-[11px] text-slate-300">
                    Routing to {navigatingToBooking.locationName} ({navigatingToBooking.slotNumber})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNavigatingToBooking(null);
                  setNavStepIndex(0);
                }}
                className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-[12px] bg-white/10 text-[13px] font-medium mb-3 flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-[#0E9F8E] flex-shrink-0" />
              <span>{navigationSteps[navStepIndex]}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Step {navStepIndex + 1} of {navigationSteps.length}
              </span>
              {navStepIndex < navigationSteps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setNavStepIndex((i) => i + 1)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-[10px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[12px] font-medium"
                >
                  Next Step →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setNavigatingToBooking(null);
                    setNavStepIndex(0);
                    setActiveTab('active');
                  }}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-[10px] bg-[#0E9F8E] text-white text-[12px] font-medium"
                >
                  Arrived at Gate ✓
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Navigation Bar (5 tabs) */}
      <div className="flex-shrink-0 z-20">
        <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
      </div>

      {/* Modals */}
      <LocationDetailModal
        location={selectedDetailLocation}
        isOpen={Boolean(selectedDetailLocation)}
        onClose={() => setSelectedDetailLocation(null)}
        onProceedToBooking={(loc) => handleStartBooking(loc)}
      />

      <BookingCheckoutModal
        location={checkoutLocation}
        isOpen={Boolean(checkoutLocation)}
        onClose={() => setCheckoutLocation(null)}
        onSuccess={handleBookingSuccess}
      />

      <BookingConfirmedModal
        booking={justConfirmedBooking}
        isOpen={Boolean(justConfirmedBooking)}
        onClose={() => setJustConfirmedBooking(null)}
        onNavigateToActive={() => {
          setJustConfirmedBooking(null);
          setActiveTab('active');
        }}
        onStartRouteNavigation={() => {
          if (justConfirmedBooking) {
            setNavigatingToBooking(justConfirmedBooking);
            setJustConfirmedBooking(null);
            setActiveTab('explore');
          }
        }}
      />

      <OnboardingModal isOpen={showOnboarding} onComplete={handleOnboardingComplete} />

      <AuthPage isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        initialBooking={activeBooking}
      />
    </div>
  );
};
