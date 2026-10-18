import React, { useState } from 'react';
import { ParkingLocation } from '../../types';
import { Navigation, Compass, Layers, Zap, Car } from 'lucide-react';

interface InteractiveParkingMapProps {
  locations: ParkingLocation[];
  selectedLocation: ParkingLocation | null;
  onSelectLocation: (loc: ParkingLocation) => void;
  showRoutePolyline?: boolean;
  activeDestination?: ParkingLocation | null;
  className?: string;
}

export const InteractiveParkingMap: React.FC<InteractiveParkingMapProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
  showRoutePolyline = false,
  activeDestination = null,
  className = '',
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [viewMode, setViewMode] = useState<'standard' | 'satellite'>('standard');

  // Map coordinates projection to SVG viewbox (0,0 to 800,600)
  const mapPoints = [
    { id: 'loc-sit', x: 400, y: 250 }, // Srinivas Institute of Technology, Mangaluru
    { id: 'loc-1', x: 570, y: 180 }, // Nexus Orion
    { id: 'loc-2', x: 190, y: 150 }, // Aerocity Airport
    { id: 'loc-3', x: 620, y: 420 }, // Cyber Gateway
    { id: 'loc-4', x: 230, y: 470 }, // Apollo Health
  ];

  // User location point near SIT Mangaluru Campus
  const userPoint = { x: 340, y: 320 };

  const getAvailableSlotsCount = (loc: ParkingLocation) => {
    let count = 0;
    loc.floors.forEach((f) => {
      f.slots.forEach((s) => {
        if (s.status === 'available') count++;
      });
    });
    return count;
  };

  const getStatusColor = (avail: number) => {
    if (avail === 0) return '#D9534F'; // Red full
    if (avail <= 4) return '#E8A33D'; // Amber limited
    return '#2FAE7B'; // Green plenty
  };

  const targetPoint = activeDestination
    ? mapPoints.find((p) => p.id === activeDestination.id) || mapPoints[0]
    : selectedLocation
    ? mapPoints.find((p) => p.id === selectedLocation.id) || mapPoints[0]
    : null;

  return (
    <div className={`relative w-full h-full min-h-[360px] overflow-hidden select-none bg-[#E9EEF4] dark:bg-[#0B1220] ${className}`}>
      {/* SVG Map Canvas */}
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full object-cover transition-transform duration-300"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <defs>
          <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={viewMode === 'standard' ? '#FFFFFF' : '#334155'} />
            <stop offset="100%" stopColor={viewMode === 'standard' ? '#F1F5F9' : '#1E293B'} />
          </linearGradient>

          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E9CCA" />
            <stop offset="100%" stopColor="#2FAE7B" />
          </linearGradient>

          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Map Background Tiles / City Blocks */}
        <rect width="800" height="600" fill={viewMode === 'standard' ? '#E9EEF4' : '#0B1220'} />

        {/* River / Water body */}
        <path
          d="M-20,380 C150,350 240,410 380,390 C520,370 650,440 820,410 L820,480 C650,510 520,440 380,460 C240,480 150,420 -20,450 Z"
          fill={viewMode === 'standard' ? '#D0E5F5' : '#0E2238'}
        />

        {/* Green Parks / Public spaces */}
        <rect x="80" y="80" width="160" height="120" rx="16" fill={viewMode === 'standard' ? '#DBEFE3' : '#102820'} />
        <rect x="530" y="340" width="190" height="130" rx="20" fill={viewMode === 'standard' ? '#DBEFE3' : '#102820'} />
        <rect x="140" y="480" width="150" height="90" rx="14" fill={viewMode === 'standard' ? '#DBEFE3' : '#102820'} />

        {/* Srinivas Institute of Technology, Mangaluru Campus Layout & 6 Live Bays */}
        {(() => {
          const sitLoc = locations.find((l) => l.id === 'loc-sit');
          const sitSlots = sitLoc?.floors[0]?.slots || [
            { id: '1', number: 'Slot 01', status: 'available' },
            { id: '2', number: 'Slot 02', status: 'reserved' },
            { id: '3', number: 'Slot 03', status: 'occupied' },
            { id: '4', number: 'Slot 04', status: 'available' },
            { id: '5', number: 'Slot 05', status: 'available' },
            { id: '6', number: 'Slot 06', status: 'available' },
          ];

          return (
            <g transform="translate(290, 130)">
              {/* Campus Boundary Outline */}
              <rect
                x="0"
                y="0"
                width="220"
                height="210"
                rx="18"
                fill={viewMode === 'standard' ? '#EBF5FB' : '#0F1E33'}
                stroke="#2E9CCA"
                strokeWidth="1.8"
                strokeDasharray="6 4"
                opacity="0.95"
              />
              {/* College Main Administrative & Academic Block */}
              <rect
                x="15"
                y="14"
                width="190"
                height="46"
                rx="10"
                fill={viewMode === 'standard' ? '#12213A' : '#182742'}
                filter="url(#shadow)"
              />
              <text
                x="110"
                y="33"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="bold"
                letterSpacing="0.3"
                fontFamily="sans-serif"
              >
                Srinivas Institute of Technology
              </text>
              <text
                x="110"
                y="47"
                textAnchor="middle"
                fill="#2E9CCA"
                fontSize="7.5"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                Mangaluru · Valachil Campus
              </text>

              {/* 10 Permanent Slots Bay Area */}
              <rect
                x="14"
                y="66"
                width="192"
                height="132"
                rx="12"
                fill={viewMode === 'standard' ? '#FFFFFF' : '#142036'}
                stroke={viewMode === 'standard' ? '#CBD5E1' : '#233654'}
                strokeWidth="1.5"
              />
              <text
                x="22"
                y="79"
                fill={viewMode === 'standard' ? '#334155' : '#94A3B8'}
                fontSize="7"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                MAIN GATE LIVE CAMERA BAYS (10 CAR SLOTS)
              </text>

              {/* 10 Individual Live Slots Visual (2 rows of 5) */}
              {sitSlots.slice(0, 10).map((s, idx) => {
                const sColor =
                  s.status === 'available' ? '#2FAE7B' : s.status === 'reserved' ? '#E8A33D' : '#D9534F';
                const col = idx % 5;
                const row = Math.floor(idx / 5);
                const sX = 18 + col * 36;
                const sY = 85 + row * 49;

                return (
                  <g key={s.id || idx} transform={`translate(${sX}, ${sY})`}>
                    <rect
                      x="0"
                      y="0"
                      width="33"
                      height="44"
                      rx="5"
                      fill={sColor}
                      fillOpacity="0.16"
                      stroke={sColor}
                      strokeWidth="1.5"
                    />
                    <text
                      x="16.5"
                      y="11"
                      textAnchor="middle"
                      fill={sColor}
                      fontSize="6.5"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {idx + 1 < 10 ? `S-0${idx + 1}` : `S-${idx + 1}`}
                    </text>
                    <circle cx="16.5" cy="20" r="3.5" fill={sColor} />
                    <text
                      x="16.5"
                      y="31"
                      textAnchor="middle"
                      fill={sColor}
                      fontSize="5.5"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {s.status === 'available' ? 'EMPTY' : s.status === 'reserved' ? 'RSVD' : 'BUSY'}
                    </text>
                    <text
                      x="16.5"
                      y="39"
                      textAnchor="middle"
                      fill="#2E9CCA"
                      fontSize="4.5"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      AI LIVE
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}


        {/* Secondary City Street Grid */}
        <g stroke={viewMode === 'standard' ? '#DCE3EC' : '#1A293E'} strokeWidth="12" strokeLinecap="round">
          <line x1="80" y1="40" x2="80" y2="560" />
          <line x1="260" y1="40" x2="260" y2="560" />
          <line x1="490" y1="40" x2="490" y2="560" />
          <line x1="680" y1="40" x2="680" y2="560" />

          <line x1="30" y1="120" x2="770" y2="120" />
          <line x1="30" y1="240" x2="770" y2="240" />
          <line x1="30" y1="360" x2="770" y2="360" />
          <line x1="30" y1="500" x2="770" y2="500" />
        </g>

        {/* Major Expressways / Arterial Avenues */}
        <g stroke="url(#roadGrad)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" filter="url(#shadow)">
          <path d="M-20,200 C200,200 350,220 480,290 C600,360 700,430 820,450" />
          <path d="M260,-20 L260,320 C260,370 300,410 400,440 L780,480" />
          <path d="M720,-20 C640,180 520,280 390,320 C280,360 120,440 -20,540" />
        </g>

        {/* Road center dashed markings */}
        <g stroke="#CBD5E1" strokeWidth="2" strokeDasharray="8 8" opacity="0.6">
          <path d="M-20,200 C200,200 350,220 480,290 C600,360 700,430 820,450" fill="none" />
          <path d="M260,-20 L260,320 C260,370 300,410 400,440 L780,480" fill="none" />
          <path d="M720,-20 C640,180 520,280 390,320 C280,360 120,440 -20,540" fill="none" />
        </g>

        {/* Navigation Turn-by-Turn Route Polyline (When Navigating) */}
        {showRoutePolyline && targetPoint && (
          <g>
            <path
              d={`M ${userPoint.x},${userPoint.y} Q ${(userPoint.x + targetPoint.x) / 2 + 30},${
                (userPoint.y + targetPoint.y) / 2 - 20
              } ${targetPoint.x},${targetPoint.y}`}
              fill="none"
              stroke="#2E9CCA"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="10 6"
              className="animate-pulse"
            />
            {/* Simulated Animated Vehicle Moving on Route */}
            <circle
              cx={(userPoint.x + targetPoint.x) / 2 + 15}
              cy={(userPoint.y + targetPoint.y) / 2 - 10}
              r="6"
              fill="#1D4E8F"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        )}

        {/* User Current Location Dot with Animated Radar Pulse */}
        <g transform={`translate(${userPoint.x}, ${userPoint.y})`}>
          <circle r="22" fill="#2E9CCA" opacity="0.25" className="animate-radar origin-center" />
          <circle r="12" fill="#2E9CCA" opacity="0.4" />
          <circle r="7" fill="#1D4E8F" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* User Heading Direction Cone */}
          <polygon points="0,-14 -4,-7 4,-7" fill="#2E9CCA" />
        </g>

        {/* Parking Location Custom Pins */}
        {locations.map((loc) => {
          const pt = mapPoints.find((p) => p.id === loc.id) || { x: 400, y: 300 };
          const availCount = getAvailableSlotsCount(loc);
          const statusBg = getStatusColor(availCount);
          const isSelected = selectedLocation?.id === loc.id;

          return (
            <g
              key={loc.id}
              transform={`translate(${pt.x}, ${pt.y})`}
              className="cursor-pointer transition-transform duration-200"
              onClick={() => onSelectLocation(loc)}
              style={{ transform: isSelected ? 'scale(1.18)' : 'scale(1)' }}
            >
              {/* Pin Drop Shadow */}
              <ellipse cx="0" cy="14" rx="14" ry="4" fill="#000000" opacity="0.22" />

              {/* Pin Base Pointer */}
              <path
                d="M 0,12 C -2,8 -14,-2 -14,-14 C -14,-24 -6,-32 0,-32 C 6,-32 14,-24 14,-14 C 14,-2 2,8 0,12 Z"
                fill={isSelected ? '#12213A' : '#FFFFFF'}
                stroke={isSelected ? '#2E9CCA' : '#CBD5E1'}
                strokeWidth={isSelected ? '2.5' : '1.5'}
                filter="url(#shadow)"
              />

              {/* Center Status Indicator */}
              <circle cx="0" cy="-14" r="9" fill={statusBg} />
              <text
                x="0"
                y="-10.5"
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill="#FFFFFF"
                fontFamily="sans-serif"
              >
                P
              </text>

              {/* Availability Label Badge */}
              <g transform="translate(0, -38)">
                <rect
                  x="-36"
                  y="-12"
                  width="72"
                  height="16"
                  rx="8"
                  fill="#12213A"
                  stroke={statusBg}
                  strokeWidth="1.2"
                />
                <circle cx="-27" cy="-4" r="3" fill={statusBg} />
                <text
                  x="-20"
                  y="-1"
                  fontSize="8.5"
                  fontWeight="600"
                  fill="#FFFFFF"
                  fontFamily="sans-serif"
                >
                  {availCount > 0 ? `${availCount} free` : 'FULL'}
                </text>
                <text
                  x="20"
                  y="-1"
                  fontSize="7.5"
                  fontWeight="500"
                  fill="#94A3B8"
                  fontFamily="sans-serif"
                >
                  ₹{loc.hourlyRate}
                </text>
              </g>

              {/* Selection Ring */}
              {isSelected && (
                <circle
                  cx="0"
                  cy="-14"
                  r="20"
                  fill="none"
                  stroke="#2E9CCA"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                  className="animate-spin"
                  style={{ animationDuration: '8s' }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Floating Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <button
          onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 1.6))}
          className="w-9 h-9 rounded-xl bg-white dark:bg-[#162235] text-[#12213A] dark:text-white shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-lg hover:bg-slate-50 active:scale-95 transition-all"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.85))}
          className="w-9 h-9 rounded-xl bg-white dark:bg-[#162235] text-[#12213A] dark:text-white shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-lg hover:bg-slate-50 active:scale-95 transition-all"
          title="Zoom Out"
        >
          -
        </button>
        <button
          onClick={() => {
            setZoomLevel(1);
            if (locations[0]) onSelectLocation(locations[0]);
          }}
          className="w-9 h-9 rounded-xl bg-white dark:bg-[#162235] text-[#1D4E8F] dark:text-[#2E9CCA] shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 active:scale-95 transition-all"
          title="Recenter"
        >
          <Compass className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode((m) => (m === 'standard' ? 'satellite' : 'standard'))}
          className="w-9 h-9 rounded-xl bg-white dark:bg-[#162235] text-slate-600 dark:text-slate-300 shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 active:scale-95 transition-all"
          title="Toggle Theme"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {/* Floating GPS Current Location Chip */}
      <div className="absolute top-4 left-4 z-10">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#12213A]/90 backdrop-blur-md shadow-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#12213A] dark:text-slate-200">
          <span className="w-2 h-2 rounded-full bg-[#2E9CCA] animate-ping" />
          <span>GPS Active · SIT Mangaluru Campus</span>
        </div>
      </div>
    </div>
  );
};
