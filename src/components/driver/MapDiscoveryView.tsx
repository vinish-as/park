import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Bike,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Car,
  X,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { ParkingLocation } from '../../types';
import { InteractiveParkingMap } from './InteractiveParkingMap';
import { ParkingCard } from './ParkingCard';
import { MongoStatusModal } from '../common/MongoStatusModal';

interface MapDiscoveryViewProps {
  onSelectLocationDetail: (location: ParkingLocation) => void;
  onInitiateBooking: (location: ParkingLocation) => void;
}

type FilterType = 'all' | 'ev' | 'bike' | 'budget';

const POPULAR_SEARCHES = [
  'Srinivas Institute of Technology',
  'Forum Fiza Mall',
  'City Centre Mall',
  'Mangalore Central Railway',
  'KMC Hospital Ambedkar Circle',
  'Kadri Park & Temple',
  'Panambur Beach Port',
  'Nexus Orion Mall',
  'Aerocity Airport T3',
];

export const MapDiscoveryView: React.FC<MapDiscoveryViewProps> = ({
  onSelectLocationDetail,
  onInitiateBooking,
}) => {
  const {
    locations,
    activeLocation,
    setSelectedLocationId,
    isMongoConnected,
    liveMongoSlots,
    cameraState,
  } = useParking();

  const isLiveTelemetryAvailable =
    cameraState.connected && (cameraState.carTotal > 0 || cameraState.bikeTotal > 0);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter] = useState<FilterType>('all');
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showMongoModal, setShowMongoModal] = useState(false);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Primary Campus Location: Srinivas Institute of Technology
  const sitLocation = locations.find((l) => l.id === 'loc-sit') || locations[0];
  const cameraCarSlots = isLiveTelemetryAvailable
    ? cameraState.slots.filter((slot) => slot.kind === 'car')
    : [];
  const cameraBikeSlots = isLiveTelemetryAvailable
    ? cameraState.slots.filter((slot) => slot.kind === 'bike')
    : [];
  const reservedCarSlotIds = new Set(
    liveMongoSlots
      .filter((slot) => slot.status === 'reserved')
      .map((slot) => slot.slotNumber)
  );
  const cameraOccupiedCars = cameraState.carOccupied;
  const cameraOccupiedBikes = cameraState.bikeOccupied;
  const reservedCars = cameraCarSlots.filter(
    (slot) => slot.status === 'EMPTY' && reservedCarSlotIds.has(slot.id)
  ).length;
  const availableCars = Math.max(
    0,
    cameraState.carTotal - cameraOccupiedCars - reservedCars
  );
  const availableBikes = Math.max(0, cameraState.bikeTotal - cameraOccupiedBikes);

  const isSearching = searchQuery.trim().length > 0;

  // Filter locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;

      const matchesQuery =
        loc.name.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        (q.includes('ev') && loc.amenities.hasEV);

      if (!matchesQuery) return false;
      if (activeFilter === 'ev') return loc.amenities.hasEV;
      if (activeFilter === 'bike') {
        return loc.floors.some((f) => f.slots.some((s) => s.type === 'bike'));
      }
      if (activeFilter === 'budget') return loc.hourlyRate <= 40;

      return true;
    });
  }, [locations, searchQuery, activeFilter]);

  const handleSelectFromSearch = (loc: ParkingLocation) => {
    setSelectedLocationId(loc.id);
    setIsSearchFocused(false);
    onSelectLocationDetail(loc);
  };

  const handleQuickBook = (e: React.MouseEvent, loc: ParkingLocation) => {
    e.stopPropagation();
    setSelectedLocationId(loc.id);
    setIsSearchFocused(false);
    onInitiateBooking(loc);
  };

  // Simulate skeleton loading on search change
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val.trim()) {
      setIsLoadingAvailability(true);
      const timer = setTimeout(() => setIsLoadingAvailability(false), 300);
      return () => clearTimeout(timer);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#F5F8FA] dark:bg-[#0F172A]">
      {/* 1. Map-First Full Screen Map */}
      <div className="flex-1 w-full relative overflow-hidden">
        <InteractiveParkingMap
          locations={isSearching ? filteredLocations : locations}
          selectedLocation={activeLocation || sitLocation}
          onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
          className="w-full h-full"
        />

        {/* Floating Search Bar at the Top (White, rounded 12px, subtle shadow) */}
        <div
          ref={searchContainerRef}
          className="absolute top-3 inset-x-3 z-30 max-w-sm mx-auto space-y-2 pointer-events-auto"
        >
          <div className="relative flex items-center bg-white dark:bg-[#1E293B] rounded-[12px] shadow-sm border border-[#DDE5EC] dark:border-[#334155] px-3.5 py-2.5 transition-all focus-within:border-[#0E9F8E] focus-within:ring-1 focus-within:ring-[#0E9F8E]">
            <Search className="w-5 h-5 text-[#5B6B7C] dark:text-[#94A3B8] mr-2.5 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Search parking, campus, malls..."
              className="w-full bg-transparent text-[14px] text-[#0B1F3A] dark:text-[#F1F5F9] placeholder:text-[#5B6B7C] dark:placeholder:text-[#94A3B8] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchFocused(false);
                }}
                className="w-6 h-6 rounded-full bg-[#F5F8FA] dark:bg-[#0F172A] text-[#5B6B7C] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9] flex items-center justify-center text-xs"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]">
                Live Map
              </span>
            )}
          </div>

          {/* Search Dropdown / Popular Suggestions */}
          {isSearchFocused && (
            <div className="w-full bg-white dark:bg-[#1E293B] rounded-[16px] shadow-md border border-[#DDE5EC] dark:border-[#334155] overflow-hidden max-h-[320px] flex flex-col animate-fade-in z-50">
              <div className="p-3 bg-[#F5F8FA] dark:bg-[#0F172A] border-b border-[#DDE5EC] dark:border-[#334155]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-medium text-[#5B6B7C] dark:text-[#94A3B8]">
                    Suggested Places
                  </span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[12px] text-[#0E9F8E] dark:text-[#14B8A6] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SEARCHES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSearchQuery(item)}
                      className="px-2.5 py-1 rounded-[8px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] text-[12px] text-[#0B1F3A] dark:text-[#F1F5F9] hover:border-[#0E9F8E] transition-colors"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredLocations.map((loc) => (
                  <div
                    key={loc.id}
                    onClick={() => handleSelectFromSearch(loc)}
                    className="p-2.5 rounded-[12px] hover:bg-[#F5F8FA] dark:hover:bg-[#0F172A] transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate">
                        {loc.name}
                      </h4>
                      <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] truncate">
                        {loc.city} · {loc.distanceKm} km
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                        ₹{loc.hourlyRate}/hr
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleQuickBook(e, loc)}
                        className="px-3 py-1.5 rounded-[10px] bg-[#0E9F8E] text-white text-[12px] font-medium hover:bg-[#0B7F72]"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Draggable Bottom Sheet Above the Nav Bar */}
      <div
        className={`z-20 bg-white dark:bg-[#1E293B] transition-all duration-300 flex flex-col rounded-t-[20px] shadow-sm border-t border-[#DDE5EC] dark:border-[#334155] flex-shrink-0 ${
          sheetExpanded ? 'h-[75%]' : 'h-[350px]'
        }`}
      >
        {/* Draggable Top Handle */}
        <div
          onClick={() => setSheetExpanded(!sheetExpanded)}
          className="pt-3 pb-2 px-4 flex flex-col items-center cursor-pointer select-none border-b border-[#DDE5EC] dark:border-[#334155]"
        >
          {/* 18-20px rounded top handle */}
          <div className="w-12 h-1.5 rounded-full bg-[#DDE5EC] dark:bg-[#334155] mb-2" />

          <div className="w-full flex items-center justify-between">
            <div>
              <h3 className="text-[16px] sm:text-[18px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                Nearby Parking
              </h3>
              <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                {filteredLocations.length} parking locations
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isLiveTelemetryAvailable ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0E9F8E] dark:bg-[#14B8A6] animate-pulse" />
                  Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E5484D]/10 text-[#E5484D] border border-[#E5484D]/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5484D]" />
                  Offline
                </span>
              )}
              <button
                type="button"
                className="text-[#5B6B7C] dark:text-[#94A3B8] p-1"
                aria-label="Toggle Bottom Sheet Height"
              >
                {sheetExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Content list with nearby parking */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Skeleton Loaders while loading */}
          {isLoadingAvailability ? (
            <div className="space-y-3">
              <div className="skeleton-shimmer h-28 rounded-[16px]" />
              <div className="skeleton-shimmer h-28 rounded-[16px]" />
              <div className="skeleton-shimmer h-28 rounded-[16px]" />
            </div>
          ) : (
            <>
              {/* Srinivas Campus Primary Live Slots Section */}
              <div className="p-3.5 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate">
                      {sitLocation.name}
                    </h4>
                    <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                      {isLiveTelemetryAvailable
                        ? 'Valachil Campus · Live camera telemetry'
                        : 'Valachil Campus · Physical availability unavailable'}
                    </p>
                  </div>
                  {isLiveTelemetryAvailable ? (
                    <span className="text-[11px] font-medium text-[#0E9F8E] dark:text-[#14B8A6] shrink-0">
                      Live
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-[#E5484D]/10 text-[#E5484D] border border-[#E5484D]/25 shrink-0">
                      Feed Offline
                    </span>
                  )}
                </div>

                {!isLiveTelemetryAvailable && (
                  <div className="px-2.5 py-1.5 rounded-[10px] bg-[#E5484D]/10 border border-[#E5484D]/25 text-[#E5484D] text-[11px] leading-snug">
                    Live camera data is unavailable. Parking occupancy will appear when the camera reconnects.
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-[12px] font-medium">
                  <div className="rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] p-2.5">
                    <div className="flex items-center gap-1.5 text-[#0B1F3A] dark:text-[#F1F5F9]">
                      <Car className="w-3.5 h-3.5 text-[#0E9F8E]" />
                      Car availability
                    </div>
                    <p className="mt-1 text-[#0E9F8E] dark:text-[#14B8A6]">
                      {isLiveTelemetryAvailable && cameraState.carTotal > 0
                        ? `${availableCars} available · ${cameraOccupiedCars} occupied`
                        : 'Unavailable'}
                    </p>
                  </div>
                  <div className="rounded-[10px] bg-white dark:bg-[#1E293B] border border-[#DDE5EC] dark:border-[#334155] p-2.5">
                    <div className="flex items-center gap-1.5 text-[#0B1F3A] dark:text-[#F1F5F9]">
                      <Bike className="w-3.5 h-3.5 text-[#0E9F8E]" />
                      Bike availability
                    </div>
                    <p className="mt-1 text-[#0E9F8E] dark:text-[#14B8A6]">
                      {isLiveTelemetryAvailable && cameraState.bikeTotal > 0
                        ? `${availableBikes} available · ${cameraOccupiedBikes} occupied`
                        : 'Unavailable'}
                    </p>
                  </div>
                </div>

                {isLiveTelemetryAvailable && (
                  <div className="space-y-2">
                    {[
                      { label: 'Car slots', items: cameraCarSlots },
                      { label: 'Bike slots', items: cameraBikeSlots },
                    ].map(({ label, items }) => (
                      <div key={label}>
                        <p className="mb-1 text-[10px] uppercase tracking-wide text-[#5B6B7C] dark:text-[#94A3B8]">
                          {label}
                        </p>
                        {items.length > 0 ? (
                          <div className="grid grid-cols-5 gap-1.5">
                            {items.map((slot) => {
                              const reserved =
                                slot.kind === 'car' &&
                                slot.status === 'EMPTY' &&
                                reservedCarSlotIds.has(slot.id);
                              const status = slot.status === 'OCCUPIED'
                                ? 'Occupied'
                                : reserved
                                ? 'Reserved'
                                : 'Available';
                              const color = slot.status === 'OCCUPIED'
                                ? 'border-[#E5484D]/30 text-[#E5484D]'
                                : reserved
                                ? 'border-[#F5A524]/40 text-[#B45309]'
                                : 'border-[#0E9F8E]/30 text-[#0E9F8E]';
                              return (
                                <div
                                  key={`${slot.kind}-${slot.id}`}
                                  className={`rounded-[8px] border bg-white dark:bg-[#1E293B] p-1.5 text-center ${color}`}
                                >
                                  <span className="block font-mono text-[10px]">
                                    {slot.id < 10 ? `0${slot.id}` : slot.id}
                                  </span>
                                  <span className="block text-[8px] uppercase">
                                    {status}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8]">
                            Slot-level data unavailable.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[10px] text-[#5B6B7C] dark:text-[#94A3B8]">
                  MongoDB: {isMongoConnected ? `${liveMongoSlots.length} slot records received` : 'Unavailable'}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">
                  ₹{sitLocation.hourlyRate}/hr
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLocationId(sitLocation.id);
                      onInitiateBooking(sitLocation);
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white text-[13px] font-medium shadow-sm transition-colors flex items-center gap-1"
                  >
                    <span>Reserve slot</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* List of Nearby Parking Facilities */}
              <div className="space-y-3">
                {filteredLocations
                  .filter((loc) => loc.id !== 'loc-sit')
                  .map((loc) => (
                    <ParkingCard
                      key={loc.id}
                      location={loc}
                      isSelected={activeLocation?.id === loc.id}
                      onSelect={() => {
                        setSelectedLocationId(loc.id);
                        onSelectLocationDetail(loc);
                      }}
                      onBookNow={() => {
                        setSelectedLocationId(loc.id);
                        onInitiateBooking(loc);
                      }}
                    />
                  ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* MongoDB Status Modal */}
      <MongoStatusModal
        isOpen={showMongoModal}
        onClose={() => setShowMongoModal(false)}
      />
    </div>
  );
};
