import React, { useState } from 'react';
import {
  X,
  Star,
  MapPin,
  Clock,
  Shield,
  Zap,
  Car,
  CheckCircle2,
  Navigation,
  ArrowRight,
  Info,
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
  const { t } = useParking();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0);

  if (!isOpen || !location) return null;

  let availableCount = 0;
  let totalCount = 0;
  location.floors.forEach((f) => {
    totalCount += f.slots.length;
    f.slots.forEach((s) => {
      if (s.status === 'available') availableCount++;
    });
  });

  const activeFloor = location.floors[selectedFloorIdx] || location.floors[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#142036] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col overflow-hidden">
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
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Distance & Rating Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#2E9CCA]" />
              {location.distanceKm} km away
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#12213A] text-xs font-bold flex items-center gap-1 shadow">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {location.rating} ({location.reviewCount})
            </span>
          </div>

          {/* Title on Photo bottom */}
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <h3 className="font-display font-bold text-lg sm:text-xl leading-tight">
              {location.name}
            </h3>
            <p className="text-xs text-white/80 line-clamp-1">{location.address}</p>
          </div>

          {/* Photo Dots */}
          {location.photos.length > 1 && (
            <div className="absolute bottom-3 right-4 flex items-center gap-1 z-10">
              {location.photos.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === activePhotoIdx ? 'w-4 bg-[#2E9CCA]' : 'bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Live Availability Banner */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#2FAE7B]/20 text-[#2FAE7B] flex items-center justify-center font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2FAE7B] animate-ping" />
              </div>
              <div>
                <div className="font-bold text-[#12213A] dark:text-white">
                  {availableCount} Available Spots Right Now
                </div>
                <div className="text-emerald-700 dark:text-emerald-300 text-[11px]">
                  Verified by Overhead AI Cameras ({totalCount} total capacity)
                </div>
              </div>
            </div>
            <span className="font-mono font-bold text-base text-[#12213A] dark:text-white">
              ₹{location.hourlyRate}/hr
            </span>
          </div>

          {/* Amenities Grid */}
          <div>
            <h4 className="font-display font-semibold text-xs text-slate-500 uppercase tracking-wider mb-2">
              {t.amenities}
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {location.amenities.hasEV && (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-[#1A2942] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <Zap className="w-4 h-4 text-emerald-500" />
                  <span>EV Fast Charge</span>
                </div>
              )}
              {location.amenities.hasCovered && (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-[#1A2942] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <Shield className="w-4 h-4 text-blue-500" />
                  <span>Covered Roof</span>
                </div>
              )}
              {location.amenities.hasCCTV && (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-[#1A2942] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                  <span>24/7 CCTV & ANPR</span>
                </div>
              )}
              {location.amenities.hasValet && (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-[#1A2942] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <Car className="w-4 h-4 text-purple-500" />
                  <span>Valet Service</span>
                </div>
              )}
            </div>
          </div>

          {/* Floor & Live Slots Visual Matrix */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-display font-semibold text-xs text-slate-500 uppercase tracking-wider">
                Live Slot Map by Floor
              </h4>
              {/* Floor tabs */}
              <div className="flex gap-1">
                {location.floors.map((floor, idx) => (
                  <button
                    key={floor.id}
                    onClick={() => setSelectedFloorIdx(idx)}
                    className={`px-2 py-0.5 rounded-lg text-xs font-semibold transition-colors ${
                      idx === selectedFloorIdx
                        ? 'bg-[#12213A] dark:bg-[#2E9CCA] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {floor.name.split(' ')[0]} {floor.name.split(' ')[1] || ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#12213A] border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-4 gap-2 mb-3">
                {activeFloor.slots.map((slot) => {
                  const isAvail = slot.status === 'available';
                  const isOcc = slot.status === 'occupied';
                  const isRes = slot.status === 'reserved';

                  return (
                    <div
                      key={slot.id}
                      className={`p-2 rounded-xl border text-center font-mono text-xs font-bold transition-all ${
                        isAvail
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : isRes
                          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                          : 'border-rose-200 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {slot.isEV && <Zap className="w-3 h-3 text-emerald-600" />}
                        <span>{slot.number}</span>
                      </div>
                      <span className="text-[10px] font-sans font-normal opacity-80 block">
                        {isAvail ? 'FREE' : isRes ? 'BOOKED' : 'FULL'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Status Legend */}
              <div className="flex items-center justify-around pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2FAE7B]" /> Available
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E8A33D]" /> Reserved
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D9534F]" /> Occupied
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="p-4 bg-white dark:bg-[#142036] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-400 block -mb-0.5">Estimated Fare</span>
            <span className="font-display font-bold text-xl text-[#12213A] dark:text-white">
              ₹{location.hourlyRate}
            </span>
            <span className="text-xs text-slate-500 font-normal"> / hour</span>
          </div>

          <button
            onClick={() => onProceedToBooking(location)}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#12213A] dark:bg-[#2E9CCA] hover:bg-[#1D4E8F] text-white font-semibold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <span>{t.reserveSlot}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
