import React from 'react';
import { Star, MapPin, Zap, ArrowRight } from 'lucide-react';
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
  const { language, cameraState } = useParking();
  const localizedName = getLocalizedLocationName(location.name, language);
  const localizedTagline = getLocalizedLocationName(location.tagline, language);

  const hasLiveAvailability =
    location.id === 'loc-sit' &&
    cameraState.connected &&
    cameraState.carTotal + cameraState.bikeTotal > 0;
  const availableSlots = hasLiveAvailability
    ? Math.max(
        0,
        cameraState.carTotal -
          cameraState.carOccupied +
          cameraState.bikeTotal -
          cameraState.bikeOccupied
      )
    : null;
  const isFull = hasLiveAvailability && availableSlots === 0;
  const isLimited = hasLiveAvailability && availableSlots !== null && availableSlots <= 4;

  return (
    <div
      onClick={onSelect}
      className={`group relative rounded-[16px] bg-white dark:bg-[#1E293B] border transition-all duration-200 overflow-hidden shadow-sm hover:shadow cursor-pointer ${
        isSelected
          ? 'border-[#0E9F8E] dark:border-[#14B8A6] ring-2 ring-[#0E9F8E]/20'
          : 'border-[#DDE5EC] dark:border-[#334155]'
      }`}
    >
      <div className="flex p-3.5 gap-3.5">
        {/* Thumbnail */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[12px] overflow-hidden flex-shrink-0 bg-[#F5F8FA] dark:bg-[#0F172A]">
          <img
            src={location.photoUrl}
            alt={localizedName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {/* Distance Badge */}
          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[6px] bg-[#0B1F3A]/75 text-[11px] font-medium text-white flex items-center gap-0.5">
            <MapPin className="w-3 h-3 text-[#0E9F8E] dark:text-[#14B8A6]" />
            <span>{location.distanceKm} km</span>
          </div>

          {/* Rating */}
          <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-[6px] bg-white/95 dark:bg-[#0F172A]/90 text-[11px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] flex items-center gap-0.5 shadow-sm">
            <Star className="w-3 h-3 fill-[#F5A524] text-[#F5A524]" />
            <span>{location.rating}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-1 mb-0.5">
              <h4 className="text-[16px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9] truncate">
                {localizedName}
              </h4>
            </div>

            <p className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8] line-clamp-1 mb-2">
              {localizedTagline}
            </p>

            {/* Live Availability Status Pill */}
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[12px] font-medium ${
                  !hasLiveAvailability
                    ? 'bg-slate-100 text-slate-500 border border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    : isFull
                    ? 'bg-[#E5484D]/10 text-[#E5484D] border border-[#E5484D]/25'
                    : isLimited
                    ? 'bg-[#F5A524]/10 text-[#F5A524] border border-[#F5A524]/25'
                    : 'bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] border border-[#0E9F8E]/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    !hasLiveAvailability
                      ? 'bg-slate-400'
                      : isFull
                      ? 'bg-[#E5484D]'
                      : isLimited
                      ? 'bg-[#F5A524]'
                      : 'bg-[#0E9F8E] dark:bg-[#14B8A6]'
                  }`}
                />
                <span>
                  {!hasLiveAvailability
                    ? 'Availability unavailable'
                    : isFull
                    ? 'Full'
                    : `${availableSlots} slots free`}
                </span>
              </span>

              {location.amenities.hasEV && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[6px] bg-[#0E9F8E]/10 text-[#0E9F8E] dark:text-[#14B8A6] text-[11px] font-medium">
                  <Zap className="w-3 h-3" /> EV
                </span>
              )}
            </div>
          </div>

          {/* Pricing & Single "Reserve slot" button */}
          <div className="flex items-center justify-between pt-2 border-t border-[#DDE5EC] dark:border-[#334155]">
            <div>
              <span className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8] block">Price</span>
              <span className="text-[16px] font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
                ₹{location.hourlyRate}
              </span>
              <span className="text-[12px] text-[#5B6B7C] dark:text-[#94A3B8]">/hr</span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBookNow();
              }}
              disabled={isFull}
              className="min-h-[44px] px-3.5 py-2 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] dark:bg-[#14B8A6] dark:hover:bg-[#0D9488] text-white text-[14px] font-medium shadow-sm active:scale-98 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1.5"
            >
              <span>Reserve slot</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
