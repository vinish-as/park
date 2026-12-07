import React, { useState } from 'react';
import {
  X,
  Star,
  MapPin,
  Shield,
  Zap,
  Car,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { ParkingLocation } from '../../types';
import { useParking } from '../../context/ParkingContext';

interface LocationDetailModalProps {
  location: ParkingLocation | null;
  isOpen: boolean;
  onClose: () => void;
  onProceedToBooking: (location: ParkingLocation) => void;
}

export const LocationDetailModal: React.FC<LocationDetailModalProps> = ({
  location,
  isOpen,
  onClose,
  onProceedToBooking,
}) => {
  const { t, cameraState, liveMongoSlots } = useParking();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0);

  if (!isOpen || !location) return null;

  const hasLiveAvailability =
    location.id === 'loc-sit' &&
    cameraState.connected &&
    cameraState.carTotal + cameraState.bikeTotal > 0;
  const reservedCars = cameraState.slots.filter(
    (slot) =>
      slot.kind === 'car' &&
      slot.status === 'EMPTY' &&
      liveMongoSlots.some(
        (mongoSlot) => mongoSlot.slotNumber === slot.id && mongoSlot.status === 'reserved'
      )
  ).length;
  const availableCars = Math.max(
    0,
    cameraState.carTotal - cameraState.carOccupied - reservedCars
  );
  const availableBikes = Math.max(0, cameraState.bikeTotal - cameraState.bikeOccupied);

  const activeFloor = location.floors[selectedFloorIdx] || location.floors[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#1E293B] rounded-t-[20px] sm:rounded-[16px] shadow-xl border border-[#DDE5EC] dark:border-[#334155] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Sticky Header with Close */}
        <div className="relative w-full h-48 sm:h-56 overflow-hidden bg-slate-900 flex-shrink-0">
          <img
            src={location.photos[activePhotoIdx] || location.photoUrl}
            alt={location.name}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors z-10"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Distance & Rating Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#0E9F8E]" />
              {location.distanceKm} km away
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white text-[#0B1F3A] text-xs font-semibold flex items-center gap-1 shadow-sm">
              <Star className="w-3 h-3 fill-[#F5A524] text-[#F5A524]" />
              {location.rating} ({location.reviewCount})
            </span>
          </div>

          {/* Title on Photo bottom */}
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <h3 className="font-semibold text-lg sm:text-xl leading-tight">
              {location.name}
            </h3>
            <p className="text-xs text-white/80 line-clamp-1 mt-0.5">{location.address}</p>
          </div>

          {/* Photo Dots */}
          {location.photos.length > 1 && (
            <div className="absolute bottom-3 right-4 flex items-center gap-1 z-10">
              {location.photos.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activePhotoIdx ? 'w-4 bg-[#0E9F8E]' : 'w-1.5 bg-white/60'
                  }`}
                  aria-label={`Photo ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Live Availability Banner */}
          <div className={`flex items-center justify-between p-3.5 rounded-[12px] text-xs ${
            hasLiveAvailability
              ? 'bg-[#0E9F8E]/10 border border-[#0E9F8E]/25'
              : 'bg-slate-100 dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[12px] bg-[#0E9F8E]/20 text-[#0E9F8E] flex items-center justify-center font-bold">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  hasLiveAvailability ? 'bg-[#0E9F8E]' : 'bg-slate-400'
                }`} />
              </div>
              <div>
                <div className="font-semibold text-[#0B1F3A] dark:text-[#F1F5F9]">
                  {hasLiveAvailability
                    ? `Cars: ${
                        cameraState.carTotal > 0
                          ? `${availableCars} available, ${cameraState.carOccupied} occupied`
                          : 'unavailable'
                      } · Bikes: ${
                        cameraState.bikeTotal > 0
                          ? `${availableBikes} available, ${cameraState.bikeOccupied} occupied`
                          : 'unavailable'
                      }`
                    : 'Live availability unavailable'}
                </div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[11px]">
                  {hasLiveAvailability
                    ? 'Physical occupancy verified by the live camera feed'
                    : 'Waiting for live camera telemetry'}
                </div>
              </div>
            </div>
            <span className="font-mono font-bold text-base text-[#0B1F3A] dark:text-[#F1F5F9]">
              ₹{location.hourlyRate}/hr
            </span>
          </div>

          {/* Amenities Grid */}
          <div>
            <h4 className="font-medium text-xs text-[#5B6B7C] dark:text-[#94A3B8] uppercase tracking-wider mb-2">
              {t.amenities}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {location.amenities.hasEV && (
                <div className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-xs text-[#0B1F3A] dark:text-[#F1F5F9]">
                  <Zap className="w-4 h-4 text-[#0E9F8E]" />
                  <span>EV Fast Charge</span>
                </div>
              )}
              {location.amenities.hasCovered && (
                <div className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-xs text-[#0B1F3A] dark:text-[#F1F5F9]">
                  <Shield className="w-4 h-4 text-[#0E9F8E]" />
                  <span>Covered Roof</span>
                </div>
              )}
              {location.amenities.hasCCTV && (
                <div className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-xs text-[#0B1F3A] dark:text-[#F1F5F9]">
                  <CheckCircle2 className="w-4 h-4 text-[#0E9F8E]" />
                  <span>24/7 CCTV & ANPR</span>
                </div>
              )}
              {location.amenities.hasValet && (
                <div className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155] text-xs text-[#0B1F3A] dark:text-[#F1F5F9]">
                  <Car className="w-4 h-4 text-[#0E9F8E]" />
                  <span>Valet Service</span>
                </div>
              )}
            </div>
          </div>

          {/* Floor & Live Slots Visual Matrix */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-xs text-[#5B6B7C] dark:text-[#94A3B8] uppercase tracking-wider">
                Live Slot Map by Floor
              </h4>
              {/* Floor tabs */}
              <div className="flex gap-1">
                {location.floors.map((floor, idx) => (
                  <button
                    key={floor.id}
                    onClick={() => setSelectedFloorIdx(idx)}
                    className={`px-2.5 py-1 rounded-[8px] text-xs font-medium transition-colors ${
                      idx === selectedFloorIdx
                        ? 'bg-[#0E9F8E] text-white'
                        : 'bg-[#F5F8FA] dark:bg-[#0F172A] text-[#5B6B7C] dark:text-[#94A3B8]'
                    }`}
                  >
                    {floor.name.split(' ')[0]} {floor.name.split(' ')[1] || ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-[16px] bg-[#F5F8FA] dark:bg-[#0F172A] border border-[#DDE5EC] dark:border-[#334155]">
              <div className="grid grid-cols-4 gap-2 mb-3">
                {activeFloor.slots.map((slot) => {
                  const match = slot.id.match(/^sit-([sb])(\d+)$/);
                  const cameraSlot =
                    hasLiveAvailability && match
                      ? cameraState.slots.find(
                          (item) =>
                            item.kind === (match[1] === 'b' ? 'bike' : 'car') &&
                            item.id === Number(match[2])
                        )
                      : undefined;
                  const isOcc = cameraSlot?.status === 'OCCUPIED';
                  const isRes =
                    cameraSlot?.status === 'EMPTY' &&
                    match?.[1] === 's' &&
                    liveMongoSlots.some(
                      (mongoSlot) =>
                        mongoSlot.slotNumber === Number(match[2]) &&
                        mongoSlot.status === 'reserved'
                    );
                  const isAvail = cameraSlot?.status === 'EMPTY' && !isRes;

                  return (
                    <div
                      key={slot.id}
                      className={`p-2 rounded-[12px] border text-center font-mono text-xs font-semibold transition-all ${
                        !cameraSlot
                          ? 'border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                          : isAvail
                          ? 'border-[#0E9F8E]/30 bg-[#0E9F8E]/10 text-[#0E9F8E]'
                          : isRes
                          ? 'border-[#F5A524]/40 bg-[#F5A524]/10 text-[#F5A524]'
                          : isOcc
                          ? 'border-[#E5484D]/30 bg-[#E5484D]/10 text-[#E5484D]'
                          : 'border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {slot.isEV && <Zap className="w-3 h-3 text-[#0E9F8E]" />}
                        <span>{slot.number}</span>
                      </div>
                      <span className="text-[10px] font-sans font-normal opacity-80 block">
                        {!cameraSlot ? 'N/A' : isAvail ? 'AVAILABLE' : isRes ? 'RESERVED' : isOcc ? 'OCCUPIED' : 'N/A'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Status Legend */}
              <div className="flex items-center justify-around pt-2.5 border-t border-[#DDE5EC] dark:border-[#334155] text-[11px] text-[#5B6B7C] dark:text-[#94A3B8]">
                {hasLiveAvailability ? (
                  <>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0E9F8E]" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F5A524]" /> Reserved
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D]" /> Occupied
                </span>
                  </>
                ) : (
                  <span>Slot status unavailable</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="p-4 bg-white dark:bg-[#1E293B] border-t border-[#DDE5EC] dark:border-[#334155] flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] block">Estimated Fare</span>
            <div className="flex items-baseline gap-1">
              <span className="font-semibold text-xl text-[#0B1F3A] dark:text-[#F1F5F9]">
                ₹{location.hourlyRate}
              </span>
              <span className="text-xs text-[#5B6B7C] dark:text-[#94A3B8]">/ hour</span>
            </div>
          </div>

          <button
            onClick={() => onProceedToBooking(location)}
            className="flex-1 min-h-[44px] py-3 px-5 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-sm transition-all flex items-center justify-center gap-2 shadow-none"
          >
            <span>{t.reserveSlot}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
