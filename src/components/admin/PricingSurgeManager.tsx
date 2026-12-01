import React from 'react';
import { useParking } from '../../context/ParkingContext';
import { DollarSign, TrendingUp, Zap, Clock, ShieldCheck } from 'lucide-react';

export const PricingSurgeManager: React.FC = () => {
  const { pricingConfig, updatePricingConfig } = useParking();

  return (
    <div className="bg-[#1E293B] rounded-[16px] p-4 border border-[#334155] shadow-sm space-y-4 text-[#F1F5F9]">
      <div>
        <h3 className="font-semibold text-[15px] text-[#F1F5F9]">
          Dynamic Pricing & Automated Surge Rules
        </h3>
        <p className="text-[11.5px] text-[#94A3B8]">
          Adjust facility base rate, rush hour surge multipliers, and EV charging surcharges.
        </p>
      </div>

      <div className="space-y-3">
        {/* Dynamic Surge Multiplier Slider */}
        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#F5A524]" />
              <label className="text-xs font-semibold text-[#F1F5F9]">
                Rush Hour Surge Multiplier
              </label>
            </div>
            <span className="font-mono font-bold text-sm px-2 py-0.5 rounded-[6px] bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30">
              {pricingConfig.surgeMultiplier.toFixed(1)}x
            </span>
          </div>

          <input
            type="range"
            min="1.0"
            max="2.5"
            step="0.1"
            value={pricingConfig.surgeMultiplier}
            onChange={(e) => updatePricingConfig({ surgeMultiplier: parseFloat(e.target.value) })}
            className="w-full accent-[#F5A524] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-[#94A3B8] font-mono">
            <span>1.0x (Standard)</span>
            <span>1.5x (Busy)</span>
            <span>2.5x (Peak)</span>
          </div>
        </div>

        {/* Base Hourly Rate Config */}
        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-[#22C55E]" />
              <label className="text-xs font-semibold text-[#F1F5F9]">
                Base Hourly Parking Fee
              </label>
            </div>
            <span className="font-mono font-bold text-sm px-2 py-0.5 rounded-[6px] bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              ₹{pricingConfig.baseHourlyRate}/hr
            </span>
          </div>

          <input
            type="range"
            min="20"
            max="120"
            step="5"
            value={pricingConfig.baseHourlyRate}
            onChange={(e) => updatePricingConfig({ baseHourlyRate: parseInt(e.target.value, 10) })}
            className="w-full accent-[#22C55E] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-[#94A3B8] font-mono">
            <span>₹20/hr (Campus)</span>
            <span>₹50/hr (City)</span>
            <span>₹120/hr (Peak)</span>
          </div>
        </div>

        {/* EV Surcharge Config */}
        <div className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#22C55E]" />
              <label className="text-xs font-semibold text-[#F1F5F9]">
                EV Fast Charging Surcharge
              </label>
            </div>
            <span className="font-mono font-bold text-sm px-2 py-0.5 rounded-[6px] bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              +₹{pricingConfig.evSurchargePerHour}/hr
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="60"
            step="5"
            value={pricingConfig.evSurchargePerHour}
            onChange={(e) => updatePricingConfig({ evSurchargePerHour: parseInt(e.target.value, 10) })}
            className="w-full accent-[#22C55E] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-[#94A3B8] font-mono">
            <span>₹0 (Free EV)</span>
            <span>+₹15/hr (Standard)</span>
            <span>+₹60/hr (Fast DC)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
