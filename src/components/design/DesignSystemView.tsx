import React from 'react';
import {
  userLightTokens,
  userDarkTokens,
  adminDarkTokens,
  typography,
  layout,
} from '../../theme/tokens';
import { ShieldCheck, CheckCircle2, Lock, ArrowRight, Zap } from 'lucide-react';

export const DesignSystemView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in text-[#F1F5F9] font-sans">
      {/* Intro Header */}
      <div>
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#0E9F8E] text-white font-bold flex items-center justify-center text-sm shadow-sm">
            P
          </div>
          <h2 className="text-[22px] sm:text-[24px] font-medium text-[#F1F5F9]">
            VisionPark Central Theme Tokens
          </h2>
        </div>
        <p className="text-[13px] text-[#94A3B8]">
          Centralized design tokens for the User app (light & dark) and Admin operator console (dark amber).
        </p>
      </div>

      {/* 1. User App Light Tokens */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#334155]">
          <h3 className="text-[16px] font-medium text-[#F1F5F9]">
            1. User App Tokens (Light Theme)
          </h3>
          <span className="text-[12px] font-mono text-[#0E9F8E]">Teal Palette</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(userLightTokens).map(([key, hex]) => (
            <div
              key={key}
              className="p-3.5 rounded-[16px] border border-[#334155] bg-[#1E293B] shadow-sm flex flex-col justify-between space-y-2"
            >
              <div
                className="w-full h-12 rounded-[10px] border border-black/10 flex items-center justify-center font-mono text-[11px] font-medium"
                style={{
                  backgroundColor: hex,
                  color: ['#FFFFFF', '#F5F8FA', '#DDE5EC'].includes(hex) ? '#0B1F3A' : '#FFFFFF',
                }}
              >
                {hex}
              </div>
              <div>
                <div className="font-medium text-[13px] text-[#F1F5F9] capitalize">{key}</div>
                <div className="font-mono text-[11px] text-[#94A3B8]">{hex}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Admin App Dark Tokens */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#334155]">
          <h3 className="text-[16px] font-medium text-[#F1F5F9]">
            2. Admin App Tokens (Dark Theme)
          </h3>
          <span className="text-[12px] font-mono text-[#F5A524]">Amber-on-Dark Console</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(adminDarkTokens).map(([key, hex]) => (
            <div
              key={key}
              className="p-3.5 rounded-[16px] border border-[#334155] bg-[#1E293B] shadow-sm flex flex-col justify-between space-y-2"
            >
              <div
                className="w-full h-12 rounded-[10px] border border-white/10 flex items-center justify-center font-mono text-[11px] font-medium"
                style={{
                  backgroundColor: hex,
                  color: hex === '#F5A524' ? '#1A1203' : ['#F1F5F9', '#94A3B8'].includes(hex) ? '#0F172A' : '#FFFFFF',
                }}
              >
                {hex}
              </div>
              <div>
                <div className="font-medium text-[13px] text-[#F1F5F9] capitalize">{key}</div>
                <div className="font-mono text-[11px] text-[#94A3B8]">{hex}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. User App Dark Mode Tokens */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#334155]">
          <h3 className="text-[16px] font-medium text-[#F1F5F9]">
            3. User App Optional Dark Theme Tokens (#14B8A6 Primary)
          </h3>
          <span className="text-[12px] font-mono text-[#14B8A6]">Dark Teal Accent</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(userDarkTokens).map(([key, hex]) => (
            <div
              key={key}
              className="p-3.5 rounded-[16px] border border-[#334155] bg-[#1E293B] shadow-sm flex flex-col justify-between space-y-2"
            >
              <div
                className="w-full h-12 rounded-[10px] border border-white/10 flex items-center justify-center font-mono text-[11px] font-medium"
                style={{
                  backgroundColor: hex,
                  color: ['#F1F5F9', '#94A3B8'].includes(hex) ? '#0F172A' : '#FFFFFF',
                }}
              >
                {hex}
              </div>
              <div>
                <div className="font-medium text-[13px] text-[#F1F5F9] capitalize">{key}</div>
                <div className="font-mono text-[11px] text-[#94A3B8]">{hex}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Frame, Corners & Typography Rules */}
      <div className="space-y-4">
        <h3 className="text-[16px] font-medium text-[#F1F5F9] pb-2 border-b border-[#334155]">
          4. Layout & Typography Rules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px]">
          <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] space-y-2">
            <h4 className="font-medium text-[#F1F5F9]">Typography Hierarchy</h4>
            <ul className="space-y-1 text-[#94A3B8]">
              <li>• Titles: 22 to 24 px medium</li>
              <li>• Section headers: 16 to 18 px medium</li>
              <li>• Body: 14 px normal</li>
              <li>• Captions: 12 px</li>
              <li>• Text contrast ≥ 4.5:1 everywhere</li>
            </ul>
          </div>

          <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] space-y-2">
            <h4 className="font-medium text-[#F1F5F9]">Corner Radii</h4>
            <ul className="space-y-1 text-[#94A3B8]">
              <li>• 12 px on inputs and buttons</li>
              <li>• 16 px on cards</li>
              <li>• 18 to 20 px on bottom sheets</li>
              <li>• Min 44 px tap targets</li>
            </ul>
          </div>

          <div className="p-4 rounded-[16px] bg-[#1E293B] border border-[#334155] space-y-2">
            <h4 className="font-medium text-[#F1F5F9]">Consistent Status Rules</h4>
            <ul className="space-y-1 text-[#94A3B8]">
              <li>• Green / Teal (#0E9F8E / #22C55E) = Available</li>
              <li>• Amber (#F5A524) = Reserved / Limited</li>
              <li>• Red (#E5484D / #EF4444) = Full / Occupied</li>
              <li>• Very light elevation, no heavy neon</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
