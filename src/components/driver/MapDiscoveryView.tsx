import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Zap,
  Bike,
  MapPin,
  ChevronUp,
  ChevronDown,
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle,
  RefreshCw,
  Car,
  Radio,
  School,
  X,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { ParkingLocation, ParkingSlot, SlotStatus } from '../../types';
import { InteractiveParkingMap } from './InteractiveParkingMap';
import { ParkingCard } from './ParkingCard';

import { MongoStatusModal } from '../common/MongoStatusModal';

interface MapDiscoveryViewProps {
  onSelectLocationDetail: (location: ParkingLocation) => void;
  onInitiateBooking: (location: ParkingLocation) => void;
}

type FilterType = 'all' | 'ev' | 'bike' | 'budget' | 'bengaluru' | 'delhi' | 'hyderabad';

const POPULAR_SEARCHES = [
  'Srinivas Institute of Technology',
  'Nexus Orion Mall',
  'Aerocity Airport T3',
  'Cyber Gateway IT Park',
  'Apollo Health City',
  'EV Fast Charging',
];

export const MapDiscoveryView: React.FC<MapDiscoveryViewProps> = ({
  onSelectLocationDetail,
  onInitiateBooking,
}) => {
  const {
    locations,
    activeLocation,
    setSelectedLocationId,
    toggleSlotStatus,
    mongoStatus,
    isMongoConnected,
    syncMongoSlot,
  } = useParking();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showMongoModal, setShowMongoModal] = useState(false);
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

  // Primary Campus Location: Srinivas Institute of Technology, Mangaluru
  const sitLocation = locations.find((l) => l.id === 'loc-sit') || locations[0];
  const sitFloor = sitLocation?.floors[0];
  const sitSlots = sitFloor?.slots || [];

  const emptySlotsCount = sitSlots.filter((s) => s.status === 'available').length;
  const reservedSlotsCount = sitSlots.filter((s) => s.status === 'reserved').length;
  const occupiedSlotsCount = sitSlots.filter((s) => s.status === 'occupied').length;

  const isSearching = searchQuery.trim().length > 0;


  // Filter locations (used only when user conducts a search)
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const q = searchQuery.toLowerCase().trim();
      // If not searching, other places are not displayed in the search list
      if (!q) return false;

      const matchesQuery =
        loc.name.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        (q.includes('ev') && loc.amenities.hasEV) ||
        (q.includes('bike') && loc.floors.some((f) => f.slots.some((s) => s.type === 'bike')));

      if (!matchesQuery) return false;

      // Category filter
      if (activeFilter === 'ev') return loc.amenities.hasEV;
      if (activeFilter === 'bike') {
        return loc.floors.some((f) => f.slots.some((s) => s.type === 'bike'));
      }
      if (activeFilter === 'budget') return loc.hourlyRate <= 40;
      if (activeFilter === 'bengaluru') return loc.city.toLowerCase().includes('bengaluru');
      if (activeFilter === 'delhi') return loc.city.toLowerCase().includes('delhi');
      if (activeFilter === 'hyderabad') return loc.city.toLowerCase().includes('hyderabad');

      return true;
    });
  }, [locations, searchQuery, activeFilter]);

  // Calculate open slots for a location
  const getOpenSlotsCount = (loc: ParkingLocation) => {
    return loc.floors.reduce(
      (acc, f) => acc + f.slots.filter((s) => s.status === 'available').length,
      0
    );
  };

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

  // Interactive Live Status Cycler for testing monitoring: Empty -> Reserved -> Occupied -> Empty
  const handleCycleSlotStatus = (slot: ParkingSlot) => {
    if (!sitLocation || !sitFloor) return;
    const nextStatus: SlotStatus =
      slot.status === 'available'
        ? 'reserved'
        : slot.status === 'reserved'
        ? 'occupied'
        : 'available';
    toggleSlotStatus(sitLocation.id, sitFloor.id, slot.id, nextStatus);
  };

  return (
    <div className="relative w-full h-[calc(100vh-125px)] md:h-[calc(100vh-110px)] flex flex-col md:flex-row overflow-hidden bg-[#F4F7FB] dark:bg-[#0C1424]">
      {/* Background Watermark for Srinivas Institute of Technology, Mangaluru */}
      <div
        className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex flex-col items-center justify-center select-none"
        aria-hidden="true"
      >
        <div className="text-center px-4 opacity-[0.035] dark:opacity-[0.05] font-display font-black text-2xl sm:text-4xl md:text-5xl uppercase tracking-widest leading-relaxed">
          Srinivas Institute of Technology, Mangaluru
        </div>
        <div className="text-[10px] uppercase tracking-widest font-mono text-[#2E9CCA] opacity-[0.14] mt-2">
          Valachil Campus · Smart Live Parking System · 6 Permanent Bays
        </div>
      </div>

      {/* Top Floating Search & Filter Bar (Mobile only floating, Desktop integrated in sidebar) */}
      <div ref={searchContainerRef} className="md:hidden absolute top-3 inset-x-3 z-30 space-y-2">
        {/* Search input with rich glassmorphism */}
        <div className="relative flex items-center bg-white/95 dark:bg-[#142036]/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-700 px-3.5 py-2.5 transition-all focus-within:ring-2 focus-within:ring-[#2E9CCA]/50">
          <Search className="w-4 h-4 text-[#2E9CCA] mr-2.5 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            placeholder="Search places, malls, airports..."
            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#12213A] dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery ? (
            <button
              onClick={() => {
                setSearchQuery('');
                setIsSearchFocused(false);
              }}
              className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-white flex items-center justify-center text-xs font-bold"
              title="Clear search"
            >
              ✕
            </button>
          ) : (
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
              SIT Mangaluru
            </span>
          )}
        </div>

        {/* Live Search Results Dropdown Overlay on Mobile */}
        {isSearchFocused && (
          <div className="w-full bg-white dark:bg-[#142036] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-[360px] flex flex-col animate-fade-in z-50">
            <div className="p-2.5 bg-slate-50 dark:bg-[#10192A] border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#2E9CCA]" />
                  <span>Popular Destinations</span>
                </span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[10px] text-[#2E9CCA] font-semibold hover:underline"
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
                    onClick={() => {
                      setSearchQuery(item);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#162235] border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-[#2E9CCA] hover:text-[#1D4E8F] dark:hover:text-[#2E9CCA] transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {filteredLocations.length === 0 ? (
                <div className="p-6 text-center text-slate-400">
                  <Compass className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                  <p className="text-xs font-semibold">
                    {searchQuery
                      ? `No parking facilities matched "${searchQuery}"`
                      : 'Type above to search for other places and malls'}
                  </p>
                </div>
              ) : (
                filteredLocations.map((loc) => {
                  const openSlots = getOpenSlotsCount(loc);
                  const isCurrent = activeLocation?.id === loc.id;

                  return (
                    <div
                      key={loc.id}
                      onClick={() => handleSelectFromSearch(loc)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                        isCurrent
                          ? 'border-[#2E9CCA] bg-[#EBF7FC]/80 dark:bg-[#1E2D48]/80'
                          : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#18263D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={loc.photoUrl}
                          alt={loc.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <h4 className="font-display font-bold text-xs text-[#12213A] dark:text-white truncate">
                            {loc.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 truncate">
                            {loc.city} · {loc.distanceKm} km
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-mono font-bold text-xs text-[#12213A] dark:text-white block">
                          ₹{loc.hourlyRate}/hr
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleQuickBook(e, loc)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#2E9CCA] text-white text-xs font-semibold hover:bg-[#2587b0] shadow-sm flex items-center gap-1"
                        >
                          <span>Book</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Quick Filters on Mobile */}
        {isSearching && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 animate-fade-in">
            <button
              onClick={() => setActiveFilter('all')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                activeFilter === 'all'
                  ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white'
                  : 'bg-white/90 dark:bg-[#162235]/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-white'
              }`}
            >
              All Matches ({filteredLocations.length})
            </button>
            <button
              onClick={() => setActiveFilter('ev')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                activeFilter === 'ev'
                  ? 'bg-[#2FAE7B] text-white'
                  : 'bg-white/90 dark:bg-[#162235]/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-emerald-500" />
              <span>EV</span>
            </button>
            <button
              onClick={() => setActiveFilter('bike')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                activeFilter === 'bike'
                  ? 'bg-[#1D4E8F] text-white'
                  : 'bg-white/90 dark:bg-[#162235]/90 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-white'
              }`}
            >
              <Bike className="w-3.5 h-3.5 text-blue-500" />
              <span>Bikes</span>
            </button>
          </div>
        )}
      </div>

      {/* Slots Control Panel (Left Sidebar in Desktop / Pull-Up Bottom Sheet in Mobile) */}
      <div
        className={`z-20 bg-white/95 dark:bg-[#142036]/95 backdrop-blur-md transition-all duration-300 flex flex-col order-2 md:order-1
          md:w-[460px] lg:w-[500px] xl:w-[540px] md:h-full md:border-r md:border-t-0 md:rounded-none md:shadow-xl md:border-slate-200 dark:md:border-slate-800
          rounded-t-3xl shadow-2xl border-t border-slate-200 dark:border-slate-700
          ${sheetExpanded ? 'h-[85%]' : isSearching ? 'h-[280px]' : 'h-[390px] md:h-full'}
        `}
      >
        {/* Desktop Search Header */}
        <div className="hidden md:block p-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="relative flex items-center bg-slate-100/90 dark:bg-[#10192A] rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-[#2E9CCA]/50">
            <Search className="w-4 h-4 text-[#2E9CCA] mr-2 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places, malls, airports..."
              className="w-full bg-transparent text-xs font-semibold text-[#12213A] dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 hover:text-slate-700 flex items-center justify-center text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Drag Handle & Panel Header */}
        <div
          onClick={() => setSheetExpanded(!sheetExpanded)}
          className="pt-2.5 pb-2 px-4 flex flex-col items-center cursor-pointer md:cursor-default select-none border-b border-slate-100 dark:border-slate-800"
        >
          {/* Mobile Drag Bar Indicator */}
          <div className="md:hidden w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mb-2" />

          {isSearching ? (
            /* Search Results Header */
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2E9CCA] animate-pulse" />
                <div>
                  <h3 className="font-display font-bold text-xs sm:text-sm text-[#12213A] dark:text-white">
                    Search Results: {filteredLocations.length} locations
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Matching "{searchQuery}"
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold text-[#1D4E8F] dark:text-[#2E9CCA] flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  <span>Clear Search</span>
                </button>
                <button className="md:hidden text-slate-400 hover:text-slate-600">
                  {sheetExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            /* Default Campus Live Monitoring Header */
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#12213A] to-[#1D4E8F] flex items-center justify-center text-white flex-shrink-0 shadow-sm border border-white/10">
                  <School className="w-4 h-4 text-[#2E9CCA]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#12213A] dark:text-white truncate">
                      Srinivas Institute of Technology
                    </h3>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Main Campus Bay · Valachil · 6 Permanent Slots
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span>LIVE</span>
                </div>
                <button className="md:hidden text-slate-400 hover:text-slate-600">
                  {sheetExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sheet Content Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {isSearching ? (
            /* SEARCH RESULTS VIEW: Other places shown only when searched */
            filteredLocations.length === 0 ? (
              <div className="py-8 text-center text-slate-500">
                <p className="text-sm font-semibold">No other locations match "{searchQuery}"</p>
                <p className="text-xs text-slate-400 mt-1">
                  Try searching for "Orion", "Aerocity", "Hyderabad", or "Delhi"
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                  }}
                  className="mt-3 px-3 py-1.5 rounded-xl bg-[#2E9CCA] text-white text-xs font-semibold"
                >
                  Return to Srinivas Campus Live Slots
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[11px] text-slate-500 font-medium">
                    Found {filteredLocations.length} external facilities
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[11px] font-semibold text-[#2E9CCA] hover:underline"
                  >
                    ← Back to SIT Mangaluru Monitor
                  </button>
                </div>
                {filteredLocations.map((loc) => (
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
            )
          ) : (
            /* DEFAULT VIEW: 6 Permanent Slots Live Monitor for Srinivas Institute of Technology */
            <div className="space-y-3">
              {/* MongoDB Real-Time Synced Status Banner */}
              <div
                onClick={() => setShowMongoModal(true)}
                className="p-2.5 rounded-xl bg-gradient-to-r from-[#0E201B] to-[#12213A] border border-[#00F59B]/40 hover:border-[#00F59B] cursor-pointer flex items-center justify-between text-[10px] shadow-xs hover:shadow-md transition-all group"
                title="Click to view MongoDB Compass smart_parking collections & telemetry"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#00F59B] animate-ping shrink-0" />
                  <div className="min-w-0">
                    <span className="font-bold text-[#00F59B] flex items-center gap-1 truncate group-hover:underline">
                      <span>🍃 MongoDB Compass: smart_parking (4 Collections)</span>
                    </span>
                    <span className="text-[9px] text-slate-300 block truncate">
                      db.smart_parking · [entries, slot_status, booking, vehicles]
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded-md bg-[#00F59B]/20 text-[#00F59B] font-mono font-bold text-[9px] border border-[#00F59B]/40">
                    {isMongoConnected ? 'COMPASS CONNECTED' : 'BUFFER ACTIVE'}
                  </span>
                </div>
              </div>

              {/* Status Tally Counter Pills */}
              <div className="flex items-center justify-between gap-1.5 p-2 rounded-xl bg-slate-100/90 dark:bg-[#101A2C] border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{emptySlotsCount} Empty</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span>{reservedSlotsCount} Reserved</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>{occupiedSlotsCount} Occupied</span>
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <Radio className="w-3 h-3 text-[#2E9CCA] animate-pulse" />
                  <span>MongoDB Live Synced</span>
                </div>
              </div>

              {/* 6 Permanent Slots Grid (2 Slots Per Row) */}
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {sitSlots.map((slot, index) => {
                  const isEmpty = slot.status === 'available';
                  const isReserved = slot.status === 'reserved';
                  const isOccupied = slot.status === 'occupied';
                  const isMongoManaged = index < 4; // Slots 1, 2, 3, 4 are MongoDB connected!

                  const statusBorder = isEmpty
                    ? 'border-emerald-500/40 hover:border-emerald-500'
                    : isReserved
                    ? 'border-amber-500/40 hover:border-amber-500'
                    : 'border-rose-500/40 hover:border-rose-500';

                  const statusBg = isEmpty
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                    : isReserved
                    ? 'bg-amber-50/40 dark:bg-amber-950/15'
                    : 'bg-rose-50/40 dark:bg-rose-950/15';

                  const statusBadgeBg = isEmpty
                    ? 'bg-emerald-500 text-white'
                    : isReserved
                    ? 'bg-amber-500 text-white'
                    : 'bg-rose-500 text-white';

                  const statusLabel = isEmpty
                    ? 'EMPTY'
                    : isReserved
                    ? 'RSVD'
                    : 'BUSY';

                  return (
                    <div
                      key={slot.id || index}
                      className={`relative rounded-xl border ${statusBorder} ${statusBg} p-2 sm:p-2.5 transition-all duration-200 shadow-xs flex flex-col justify-between overflow-hidden min-w-0`}
                    >
                      {/* Top Slot Header */}
                      <div className="flex items-center justify-between gap-1 mb-1.5 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className={`w-6 h-6 rounded-lg bg-white dark:bg-[#1A2840] border ${isMongoManaged ? 'border-emerald-400 dark:border-emerald-600' : 'border-slate-200 dark:border-slate-700'} flex items-center justify-center font-mono font-bold text-[10px] text-[#12213A] dark:text-white shrink-0 shadow-xs`}>
                            S-0{index + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="font-display font-bold text-[11px] text-[#12213A] dark:text-white truncate">
                                {slot.number}
                              </span>
                              {slot.isEV && (
                                <span className="text-[7.5px] px-1 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-0.5 shrink-0">
                                  <Zap className="w-2 h-2" /> EV
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              {isMongoManaged ? (
                                <span className="text-[8px] font-bold text-[#00F59B] dark:text-[#00F59B] flex items-center gap-0.5 truncate">
                                  <span>🍃 MongoDB</span>
                                </span>
                              ) : (
                                <span className="text-[9px] text-slate-400 capitalize block truncate">
                                  {slot.type} Bay (Local)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Live Status Badge */}
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold tracking-wide uppercase shrink-0 shadow-xs ${statusBadgeBg}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      {/* Live Telemetry Info Row */}
                      <div className="py-1 px-1.5 rounded-lg bg-white/80 dark:bg-[#131F33]/85 border border-slate-200/60 dark:border-slate-800 text-[9px] mb-2 min-w-0">
                        {isEmpty && (
                          <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300 font-semibold gap-1">
                            <span className="flex items-center gap-1 truncate text-[9px]">
                              <CheckCircle className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                              <span className="truncate">{isMongoManaged ? 'DB: Empty' : 'IR Clear'}</span>
                            </span>
                            <span className="font-mono text-[9.5px] font-bold text-[#12213A] dark:text-white shrink-0">
                              ₹{slot.pricePerHour}/hr
                            </span>
                          </div>
                        )}

                        {isReserved && (
                          <div className="flex items-center justify-between text-amber-700 dark:text-amber-300 font-semibold gap-1">
                            <span className="flex items-center gap-1 min-w-0 truncate">
                              <Car className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                              <span className="font-mono text-[8.5px] truncate">{slot.currentPlate || 'KA 19 AB'}</span>
                            </span>
                            <span className="text-[8px] font-mono text-amber-600 dark:text-amber-400 font-bold opacity-80 shrink-0">
                              {isMongoManaged ? 'DB: Reserved' : `#${slot.bookedByBookingId ? slot.bookedByBookingId.replace('VP-', '') : '9482'}`}
                            </span>
                          </div>
                        )}

                        {isOccupied && (
                          <div className="flex items-center justify-between text-rose-700 dark:text-rose-300 font-semibold gap-1">
                            <span className="flex items-center gap-1 min-w-0 truncate">
                              <Car className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                              <span className="font-mono text-[8.5px] font-bold truncate">{slot.currentPlate || 'KA 19 MG'}</span>
                            </span>
                            <span className="text-[8px] text-rose-600 dark:text-rose-400 opacity-80 shrink-0 font-medium">
                              {isMongoManaged ? 'DB: Occupied' : (slot.occupiedSince || '08:30')}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Action Bar */}
                      <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/50 dark:border-slate-800/80 min-w-0">
                        {/* Quick Interactive Status Simulator Toggle */}
                        <button
                          type="button"
                          onClick={() => handleCycleSlotStatus(slot)}
                          className="px-1.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[9px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 transition-colors shrink-0"
                          title={isMongoManaged ? "Click to toggle & sync to MongoDB database" : "Click to simulate live status"}
                        >
                          <RefreshCw className="w-2.5 h-2.5 text-[#2E9CCA]" />
                          <span>{isMongoManaged ? 'DB Toggle' : 'Test'}</span>
                        </button>

                        {/* Booking or Status Action */}
                        {isEmpty ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLocationId(sitLocation.id);
                              onInitiateBooking(sitLocation);
                            }}
                            className="px-2 py-1 rounded-md bg-[#2FAE7B] hover:bg-[#259769] text-white text-[9px] font-bold shadow-xs flex items-center gap-0.5 transition-all shrink-0"
                          >
                            <span>Book</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        ) : (
                          <span className="text-[8.5px] text-slate-400 font-mono italic truncate">
                            {isReserved ? 'Reserved' : 'Occupied'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>


              {/* Campus ANPR & Live Feed Telemetry Footer */}
              <div className="p-2.5 rounded-xl bg-[#12213A] text-white flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#2FAE7B] animate-ping" />
                  <span className="font-semibold text-slate-200">
                    SIT Gate 1 ANPR Camera Online · IoT Sensors Synced
                  </span>
                </div>
                <span className="text-slate-400 font-mono text-[9px]">6/6 Bays Live</span>
              </div>

              {/* Gentle Hint to Search for Other Places */}
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#10192A] border border-slate-200/60 dark:border-slate-800 text-center">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Looking for other city parking facilities?
                </p>
                <p className="text-[10px] text-slate-400">
                  Search in the top bar (e.g., "Airport", "Orion", "Delhi") to view other locations.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Map View (Order 1 on Mobile above sheet, Order 2 on Desktop side-by-side) */}
      <div className="flex-1 w-full h-full min-h-[280px] md:min-h-full relative overflow-hidden order-1 md:order-2">
        <InteractiveParkingMap
          locations={isSearching ? filteredLocations : [sitLocation]}
          selectedLocation={isSearching ? activeLocation : sitLocation}
          onSelectLocation={(loc) => {
            setSelectedLocationId(loc.id);
          }}
          className="w-full h-full"
        />
      </div>
      {/* MongoDB Atlas Live Telemetry & Inspector Modal */}
      <MongoStatusModal
        isOpen={showMongoModal}
        onClose={() => setShowMongoModal(false)}
      />
    </div>
  );
};

