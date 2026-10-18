import React from 'react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { Zap, Check, ArrowRight, Star, Car, Shield, ShieldCheck } from 'lucide-react';

export const DesignSystemView: React.FC = () => {
  const brandColors = [
    { role: 'Primary (Navy)', hex: '#12213A', usage: 'Headers, primary buttons, nav bar', textDark: false },
    { role: 'Secondary (Blue)', hex: '#1D4E8F', usage: 'Secondary actions, links, active states', textDark: false },
    { role: 'Accent (Cyan)', hex: '#2E9CCA', usage: 'Highlights, CTAs, icons, progress indicators', textDark: false },
    { role: 'Success (Green)', hex: '#2FAE7B', usage: 'Confirmations, "available" slot status', textDark: false },
    { role: 'Background (Light)', hex: '#F4F7FB', usage: 'App background', textDark: true },
    { role: 'Surface (Card)', hex: '#FFFFFF', usage: 'Cards, sheets, modals', textDark: true },
    { role: 'Text (Primary)', hex: '#202733', usage: 'Body text', textDark: false },
    { role: 'Text (Muted)', hex: '#5A6472', usage: 'Secondary text, captions', textDark: false },
    { role: 'Border / Divider', hex: '#D9E2EC', usage: 'Card borders, dividers', textDark: true },
  ];

  const statusColors = [
    { name: 'Available / Vacant', hex: '#2FAE7B', label: 'Plenty of space (> 5 spots free)' },
    { name: 'Reserved / Booked', hex: '#E8A33D', label: 'Driver booking active or spot held' },
    { name: 'Occupied / Full', hex: '#D9534F', label: 'Car detected by AI camera' },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in text-[#202733] dark:text-white">
      {/* Intro Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-xl bg-[#12213A] text-[#2E9CCA] font-bold flex items-center justify-center text-sm">
            VP
          </div>
          <h2 className="font-display font-extrabold text-2xl">VisionPark Design System & Token Library</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Component specifications, typography scale, and curated brand palette based on the VisionPark brand guidelines.
        </p>
      </div>

      {/* 1. Brand Palette */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
          1. Brand Colors & Contrast Tokens
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {brandColors.map((color) => (
            <div
              key={color.hex}
              className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#142036] shadow-sm flex items-center gap-3.5"
            >
              <div
                className="w-14 h-14 rounded-xl border border-black/10 flex-shrink-0 shadow-inner flex items-center justify-center font-mono font-bold text-[10px]"
                style={{ backgroundColor: color.hex, color: color.textDark ? '#202733' : '#FFFFFF' }}
              >
                {color.hex}
              </div>
              <div>
                <div className="font-bold text-xs text-[#12213A] dark:text-white">{color.role}</div>
                <div className="font-mono text-[11px] text-[#2E9CCA] font-semibold">{color.hex}</div>
                <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{color.usage}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Status Indicators */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
          2. Slot & Gate Status Colors
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {statusColors.map((st) => (
            <div
              key={st.name}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#142036] shadow-sm flex items-center gap-3"
            >
              <span className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: st.hex }} />
              <div>
                <span className="font-bold text-xs" style={{ color: st.hex }}>
                  {st.name}
                </span>
                <p className="text-[11px] text-slate-500">{st.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Typography Scale */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
          3. Typography Hierarchy
        </h3>
        <div className="p-5 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block mb-1">Display (28-32px Bold)</span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#12213A] dark:text-white">
              Intelligent Parking Detection
            </div>
          </div>

          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block mb-1">H2 (18-20px Semibold)</span>
            <div className="font-display font-bold text-lg text-[#12213A] dark:text-white">
              Nearby Smart Parking Facilities
            </div>
          </div>

          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block mb-1">Body (14-15px Regular)</span>
            <p className="text-sm text-slate-700 dark:text-slate-300 max-w-xl">
              VisionPark combines overhead camera AI slot detection with contactless license plate recognition for effortless parking.
            </p>
          </div>

          <div>
            <span className="text-[10px] font-mono text-slate-400 block mb-1">Caption & Meta (11-12px)</span>
            <div className="text-xs text-slate-500 font-medium">
              Verified by 24/7 CCTV Sensors · 15 min free grace period · GSTIN 29AAACV4481P1Z9
            </div>
          </div>
        </div>
      </div>

      {/* 4. Component Gallery */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-lg text-[#12213A] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
          4. Reusable UI Components
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Buttons */}
          <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Buttons & CTAs</h4>
            <div className="flex flex-wrap gap-2">
              <button className="px-4 py-2 rounded-xl bg-[#12213A] text-white text-xs font-semibold shadow-sm hover:bg-[#1D4E8F]">
                Primary Navy Button
              </button>
              <button className="px-4 py-2 rounded-xl bg-[#2E9CCA] text-white text-xs font-semibold shadow-sm hover:bg-[#2587b0]">
                Accent Cyan Button
              </button>
              <button className="px-4 py-2 rounded-xl bg-[#2FAE7B] text-white text-xs font-semibold shadow-sm hover:bg-[#279469]">
                Success Green CTA
              </button>
              <button className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800">
                Outline Action
              </button>
            </div>
          </div>

          {/* Badges & Pills */}
          <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Badges & Status Pills</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#2FAE7B] border border-emerald-200 dark:bg-emerald-950/40">
                ● 14 spots free
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-[#E8A33D] border border-amber-200 dark:bg-amber-950/40">
                ● Limited (2 spots)
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-[#D9534F] border border-rose-200 dark:bg-rose-950/40">
                ● Lot Full
              </span>
              <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 flex items-center gap-1">
                <Zap className="w-3 h-3" /> EV Fast Charge
              </span>
            </div>
          </div>

          {/* Skeleton Loaders */}
          <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Skeleton Loaders (Shimmer Effect)
            </h4>
            <div className="space-y-2">
              <div className="h-4 w-3/4 rounded-lg skeleton-shimmer" />
              <div className="h-3 w-1/2 rounded-lg skeleton-shimmer" />
              <div className="h-8 w-full rounded-xl skeleton-shimmer" />
            </div>
          </div>

          {/* Vector Scannable QR Pass */}
          <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-1">
                Contactless QR Gate Pass
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Rendered with dynamic laser scanline animation for gate barrier scanners.
              </p>
            </div>
            <QRCodeDisplay value="VP-DEMO|MH02CZ4481|A07" size={90} showScanline={true} />
          </div>
        </div>
      </div>
    </div>
  );
};
