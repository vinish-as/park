import React from 'react';
import { useParking } from '../../context/ParkingContext';
import { DollarSign, TrendingUp, Zap, Clock, ShieldCheck } from 'lucide-react';

export const PricingSurgeManager: React.FC = () => {
  const { pricingConfig, updatePricingConfig } = useParking();

  return (
    <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div>
        <h3 className="font-display font-bold text-base text-[#12213A] dark:text-white">
          Dynamic Pricing & Automated Gate Rules
        </h3>
        <p className="text-xs text-slate-500">
          Adjust pilot location rates, rush hour surge multipliers, and boom barrier automation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Dynamic Surge Multiplier Slider */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#2E9CCA]" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                Rush Hour Surge Multiplier
              </label>
            </div>
            <span className="font-mono font-bold text-base px-2.5 py-0.5 rounded-lg bg-[#2E9CCA]/20 text-[#1D4E8F] dark:text-[#2E9CCA]">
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
            className="w-full accent-[#2E9CCA] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
            <span>1.0x (Standard Base)</span>
            <span>1.5x (Busy Rush)</span>
            <span>2.5x (Peak Event)</span>
          </div>
        </div>

        {/* Base Hourly Rate Config */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2FAE7B]" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                Base Hourly Parking Fee
              </label>
            </div>
            <span className="font-mono font-bold text-base px-2.5 py-0.5 rounded-lg bg-[#2FAE7B]/20 text-[#2FAE7B]">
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
            className="w-full accent-[#2FAE7B] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
            <span>₹20/hr (Economy)</span>
            <span>₹40/hr (Standard)</span>
            <span>₹120/hr (Airport/VIP)</span>
          </div>
        </div>

        {/* EV Surcharge Config */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-500" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                EV Fast Charging Surcharge
              </label>
            </div>
            <span className="font-mono font-bold text-base px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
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
            className="w-full accent-emerald-500 cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
            <span>Free Charging (₹0)</span>
            <span>Standard (₹25/hr)</span>
            <span>Ultra Fast (₹60/hr)</span>
          </div>
        </div>

        {/* Overstay Penalty Rate Config */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-500" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                Overstay Fine Rate (Per Minute)
              </label>
            </div>
            <span className="font-mono font-bold text-base px-2.5 py-0.5 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400">
              ₹{pricingConfig.overstayFinePerMinute ?? 2}/min
            </span>
          </div>

          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={pricingConfig.overstayFinePerMinute ?? 2}
            onChange={(e) => updatePricingConfig({ overstayFinePerMinute: parseInt(e.target.value, 10) })}
            className="w-full accent-rose-500 cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
            <span>₹1/min (Lenient)</span>
            <span>₹2/min (Standard)</span>
            <span>₹10/min (Strict Campus)</span>
          </div>
        </div>

        {/* Base Penalty Surcharge */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                Base Overstay Penalty Fee
              </label>
            </div>
            <span className="font-mono font-bold text-base px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
              ₹{pricingConfig.baseOverstayFine ?? 50}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="200"
            step="10"
            value={pricingConfig.baseOverstayFine ?? 50}
            onChange={(e) => updatePricingConfig({ baseOverstayFine: parseInt(e.target.value, 10) })}
            className="w-full accent-amber-500 cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
            <span>₹0 (No Base Fee)</span>
            <span>₹50 (Standard Penalty)</span>
            <span>₹200 (Heavy Congestion)</span>
          </div>
        </div>

        {/* Gate Automation Rules */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1D4E8F] dark:text-[#2E9CCA]" />
              <label className="text-xs font-bold text-[#12213A] dark:text-white">
                Automatic ANPR Gate Lifting
              </label>
            </div>
            <button
              onClick={() => updatePricingConfig({ autoGateOpen: !pricingConfig.autoGateOpen })}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                pricingConfig.autoGateOpen ? 'bg-[#2FAE7B]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  pricingConfig.autoGateOpen ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            When enabled, boom barrier lifts automatically within 0.8s of ANPR plate match for paid bookings. Overstay fine must be cleared before exit.
          </p>
          <div className="mt-2 text-[10px] font-mono text-[#2FAE7B] font-bold">
            Status: {pricingConfig.autoGateOpen ? 'Autonomous AI Gate Active' : 'Manual Guard Approval Mode'}
          </div>
        </div>
      </div>
    </div>
  );
};
