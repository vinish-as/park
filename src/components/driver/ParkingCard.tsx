import React from 'react';
import { Star, MapPin, Zap, Shield, Car, ArrowRight } from 'lucide-react';
import { ParkingLocation } from '../../types';
import { useParking } from '../../context/ParkingContext';
import { getLocalizedLocationName } from '../../utils/translations';

interface ParkingCardProps {
  location: ParkingLocation;
  isSelected?: boolean;
  onSelect: () => void;
  onBookNow: () => void;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  location,
  isSelected = false,
  onSelect,
  onBookNow,
}) => {
  const { language, t } = useParking();
  const localizedName = getLocalizedLocationName(location.name, language);
  const localizedTagline = getLocalizedLocationName(location.tagline, language);

  // Count available spots
  let availableSlots = 0;
  let totalSlots = 0;
  location.floors.forEach((f) => {
    totalSlots += f.slots.length;
    f.slots.forEach((s) => {
      if (s.status === 'available') availableSlots++;
    });
  });

  const isFull = availableSlots === 0;
  const isLimited = availableSlots > 0 && availableSlots <= 4;

  return (
    <div
      onClick={onSelect}
      className={`group relative rounded-2xl bg-white dark:bg-[#162235] border transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md cursor-pointer ${
        isSelected
          ? 'border-[#2E9CCA] ring-2 ring-[#2E9CCA]/30 dark:ring-[#2E9CCA]/20'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex p-3 gap-3">
        {/* Thumbnail with overlay badges */}
        <div className="relative w-28 h-28 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
          <img
            src={location.photoUrl}
            alt={localizedName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {/* Distance Badge */}
          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[10px] font-semibold text-white flex items-center gap-0.5">
            <MapPin className="w-2.5 h-2.5 text-[#2E9CCA]" />
            <span>{location.distanceKm} km</span>
          </div>

          {/* Rating */}
          <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-black/80 backdrop-blur-sm text-[10px] font-bold text-[#12213A] dark:text-white flex items-center gap-0.5 shadow-sm">
            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
            <span>{location.rating}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-1 mb-0.5">
              <h4 className="font-display font-bold text-sm text-[#12213A] dark:text-white truncate">
                {localizedName}
              </h4>
            </div>

            <p className="text-[11px] text-slate-500 line-clamp-1 mb-2">
              {localizedTagline}
            </p>

            {/* Live Availability Status Pill */}
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  isFull
                    ? 'bg-rose-50 text-[#D9534F] border border-rose-200 dark:bg-rose-950/30'
                    : isLimited
                    ? 'bg-amber-50 text-[#E8A33D] border border-amber-200 dark:bg-amber-950/30'
                    : 'bg-emerald-50 text-[#2FAE7B] border border-emerald-200 dark:bg-emerald-950/30'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isFull ? 'bg-[#D9534F]' : isLimited ? 'bg-[#E8A33D]' : 'bg-[#2FAE7B] animate-pulse'
                  }`}
                />
                <span>
                  {isFull ? 'Lot Full' : `${availableSlots} spots free`}
                </span>
              </span>

              {location.amenities.hasEV && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-[10px] font-semibold">
                  <Zap className="w-2.5 h-2.5" /> EV
                </span>
              )}
            </div>
          </div>

          {/* Pricing & CTA */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400 block -mb-0.5">Starting at</span>
              <span className="font-display font-bold text-base text-[#12213A] dark:text-white">
                ₹{location.hourlyRate}
              </span>
              <span className="text-[11px] text-slate-500 font-normal">/hr</span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBookNow();
              }}
              disabled={isFull}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#12213A] dark:bg-[#1D4E8F] hover:bg-[#1D4E8F] text-white text-xs font-semibold shadow-sm active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all"
            >
              <span>Book</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
