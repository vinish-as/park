import React from 'react';
import {
  Car,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  MapPin,
  Zap,
  Lock,
} from 'lucide-react';

interface PortalSelectPageProps {
  onSelectUser: () => void;
  onSelectAdmin: () => void;
  onSelectGuest: () => void;
}

export const PortalSelectPage: React.FC<PortalSelectPageProps> = ({
  onSelectUser,
  onSelectAdmin,
  onSelectGuest,
}) => {
  return (
    <div className="relative w-full h-full min-h-0 flex flex-col justify-between p-5 bg-[#0F172A] text-[#F1F5F9] font-sans overflow-y-auto no-scrollbar">
      
      {/* Top Branding Section */}
      <div className="pt-4 sm:pt-6 space-y-4 text-center">
        {/* Logo Mark + Wordmark */}
        <div className="inline-flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-[14px] bg-[#0E9F8E] text-white font-bold flex items-center justify-center text-xl shadow-lg">
            P
          </div>
          <div className="text-left">
            <h1 className="text-[24px] font-medium tracking-tight text-white leading-none">
              VisionPark
            </h1>
            <span className="text-[11px] font-medium text-[#0E9F8E] tracking-wider uppercase">
              Smart Mobility & Parking
            </span>
          </div>
        </div>

        <div className="max-w-[320px] mx-auto">
          <p className="text-[14px] text-[#94A3B8] leading-relaxed">
            Select your portal to continue. Experience contactless gate entry, live AI camera tracking, and instant slot reservations.
          </p>
        </div>
      </div>

      {/* Main Portals Selection Cards */}
      <div className="my-6 space-y-4">
        {/* Card 1: User / Driver Portal */}
        <div className="p-4 sm:p-5 rounded-[16px] bg-[#1E293B] border-2 border-[#0E9F8E]/40 hover:border-[#0E9F8E] transition-all space-y-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-[12px] bg-[#0E9F8E]/15 border border-[#0E9F8E]/30 text-[#0E9F8E] flex items-center justify-center flex-shrink-0">
              <Car className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="text-[17px] font-medium text-white">
                  Driver & Commuter
                </h3>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-[6px] bg-[#0E9F8E]/20 text-[#0E9F8E] border border-[#0E9F8E]/30">
                  User App
                </span>
              </div>
              <p className="text-[13px] text-[#94A3B8] mt-1 leading-snug">
                Find nearby parking bays, view live availability, reserve slots, and generate instant gate QR passes.
              </p>
            </div>
          </div>

          <div className="pt-1 space-y-2">
            <button
              type="button"
              onClick={onSelectUser}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#0E9F8E] hover:bg-[#0B7F72] text-white font-medium text-[14px] transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>User Sign In / Sign Up</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSelectGuest}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] border border-[#475569] hover:border-[#0E9F8E] bg-[#0F172A]/40 hover:bg-[#0E9F8E]/10 text-[#E2E8F0] font-medium text-[14px] transition-colors"
            >
              Continue as Guest
            </button>
          </div>
        </div>

        {/* Card 2: Admin / Operator Console */}
        <div className="p-4 sm:p-5 rounded-[16px] bg-[#1E293B] border-2 border-[#F5A524]/40 hover:border-[#F5A524] transition-all space-y-3.5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-[12px] bg-[#F5A524]/15 border border-[#F5A524]/30 text-[#F5A524] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="text-[17px] font-medium text-white">
                  Operator Console
                </h3>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-[6px] bg-[#F5A524]/20 text-[#F5A524] border border-[#F5A524]/30">
                  Admin Only
                </span>
              </div>
              <p className="text-[13px] text-[#94A3B8] mt-1 leading-snug">
                AI CCTV telemetry, live slot grid management, gate barrier validation, and revenue analytics.
              </p>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onSelectAdmin}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] bg-[#F5A524] hover:bg-[#D97706] text-[#1A1203] font-medium text-[14px] transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Lock className="w-4 h-4" />
              <span>Operator Console Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer Badges & Info */}
      <div className="pt-2 pb-3 border-t border-[#334155] text-center space-y-2">
        <div className="flex items-center justify-center gap-3 text-[11px] text-[#94A3B8]">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-[#0E9F8E]" /> Contactless QR
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#F5A524]" /> AI Cameras
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#22C55E]" /> Live Slots
          </span>
        </div>
        <p className="text-[11px] text-[#64748B]">
          SIT Mangaluru Campus Smart Mobility System
        </p>
      </div>

    </div>
  );
};

