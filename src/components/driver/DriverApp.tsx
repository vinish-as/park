import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import { ParkingLocation, Booking } from '../../types';
import { DriverHeader } from './DriverHeader';
import { MapDiscoveryView } from './MapDiscoveryView';
import { ActiveParkingView } from './ActiveParkingView';
import { ParkingHistoryView } from './ParkingHistoryView';
import { UserProfileView } from './UserProfileView';
import { BottomNav, DriverTab } from './BottomNav';
import { LocationDetailModal } from './LocationDetailModal';
import { BookingCheckoutModal } from './BookingCheckoutModal';
import { BookingConfirmedModal } from './BookingConfirmedModal';
import { OnboardingModal } from './OnboardingModal';
import { AuthPage } from './AuthPage';
import { QRScannerModal } from '../common/QRScannerModal';
import { Navigation, X, CheckCircle, ArrowRight } from 'lucide-react';

export const DriverApp: React.FC = () => {
  const {
    locations,
    activeLocation,
    activeBooking,
    setSelectedLocationId,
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
    <div className="relative w-full min-h-screen bg-[#F4F7FB] dark:bg-[#0C1424] text-[#202733] dark:text-white flex flex-col font-sans transition-colors duration-200">
      {/* Top Driver App Header */}
      <DriverHeader
        onOpenWallet={() => setActiveTab('profile')}
        onOpenVehicles={() => setActiveTab('profile')}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenQRScanner={() => setShowQRScanner(true)}
      />

      {/* Main Tab Screen Content */}
      <main className="flex-1 w-full relative">
        {activeTab === 'explore' && (
          <MapDiscoveryView
            onSelectLocationDetail={(loc) => setSelectedDetailLocation(loc)}
            onInitiateBooking={(loc) => handleStartBooking(loc)}
          />
        )}

        {activeTab === 'active' && (
          <ActiveParkingView
            onSessionFinished={() => {
              setActiveTab('history');
            }}
          />
        )}

        {activeTab === 'history' && <ParkingHistoryView />}

        {activeTab === 'profile' && <UserProfileView />}
      </main>

      {/* In-App Turn-by-Turn Routing Simulation Overlay */}
      {navigatingToBooking && (
        <div className="fixed inset-x-0 bottom-16 z-50 p-4 max-w-md mx-auto animate-fade-in">
          <div className="rounded-3xl bg-[#12213A] text-white p-4 shadow-2xl border border-white/20">
            <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#2E9CCA] flex items-center justify-center text-white">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs">Live Turn-by-Turn Guidance</h4>
                  <p className="text-[10px] text-slate-300">
                    Routing to {navigatingToBooking.locationName} ({navigatingToBooking.slotNumber})
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setNavigatingToBooking(null);
                  setNavStepIndex(0);
                }}
                className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 text-xs font-semibold mb-3 flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-[#2E9CCA] flex-shrink-0" />
              <span>{navigationSteps[navStepIndex]}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Step {navStepIndex + 1} of {navigationSteps.length}
              </span>
              {navStepIndex < navigationSteps.length - 1 ? (
                <button
                  onClick={() => setNavStepIndex((i) => i + 1)}
                  className="px-3 py-1.5 rounded-xl bg-[#2E9CCA] text-white text-xs font-semibold hover:bg-[#2587b0]"
                >
                  Next Step →
                </button>
              ) : (
                <button
                  onClick={() => {
                    setNavigatingToBooking(null);
                    setNavStepIndex(0);
                    setActiveTab('active');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#2FAE7B] text-white text-xs font-semibold"
                >
                  Arrived at Gate ✓
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Navigation Bar */}
      <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />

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
