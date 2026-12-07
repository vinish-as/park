import React, { useState } from 'react';
import { ParkingLocation } from '../../types';
import { Compass, Layers } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';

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
  const { cameraState, liveMongoSlots } = useParking();
  const isLiveTelemetry =
    cameraState.connected && (cameraState.carTotal > 0 || cameraState.bikeTotal > 0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [viewMode, setViewMode] = useState<'standard' | 'satellite'>('standard');

  // Map coordinates projection to SVG viewbox (0,0 to 800,600)
  const mapPoints = [
    { id: 'loc-sit', x: 400, y: 250 }, // Srinivas Institute of Technology
    { id: 'loc-1', x: 570, y: 180 }, // Nexus Orion
    { id: 'loc-2', x: 190, y: 150 }, // Aerocity Airport
    { id: 'loc-3', x: 620, y: 420 }, // Cyber Gateway
    { id: 'loc-4', x: 230, y: 470 }, // Apollo Health
    { id: 'loc-forum', x: 310, y: 390 }, // Forum Fiza Mall
    { id: 'loc-ccm', x: 490, y: 340 }, // City Centre Mall
    { id: 'loc-railway', x: 250, y: 360 }, // Mangalore Central Railway
    { id: 'loc-kmc', x: 480, y: 470 }, // KMC Hospital Ambedkar Circle
    { id: 'loc-kadri', x: 550, y: 270 }, // Kadri Park & Temple
    { id: 'loc-panambur', x: 140, y: 240 }, // Panambur Beach & Port
  ];

  // User location point near SIT Campus
  const userPoint = { x: 340, y: 320 };

  const getAvailableSlotsCount = (loc: ParkingLocation): number | null => {
    if (loc.id !== 'loc-sit' || !cameraState.connected || cameraState.carTotal <= 0) {
      return null;
    }
    const reserved = cameraState.slots.filter(
      (slot) =>
        slot.kind === 'car' &&
        slot.status === 'EMPTY' &&
        liveMongoSlots.some(
          (mongoSlot) => mongoSlot.slotNumber === slot.id && mongoSlot.status === 'reserved'
        )
    ).length;
    return Math.max(0, cameraState.carTotal - cameraState.carOccupied - reserved);
  };

  // Status colors: teal = available, amber = few left, red = full
  const getStatusColor = (avail: number) => {
    if (avail === 0) return '#E5484D'; // Red full/occupied
    if (avail <= 4) return '#F5A524'; // Amber reserved / few left
    return '#0E9F8E'; // Teal available
  };

  const targetPoint = activeDestination
    ? mapPoints.find((p) => p.id === activeDestination.id) || mapPoints[0]
    : selectedLocation
    ? mapPoints.find((p) => p.id === selectedLocation.id) || mapPoints[0]
    : null;

  return (
    <div
      className={`relative w-full h-full min-h-[360px] overflow-hidden select-none bg-[#F5F8FA] dark:bg-[#0F172A] ${className}`}
    >
      {/* SVG Map Canvas */}
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full object-cover transition-transform duration-300"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <defs>
          <filter id="vp-pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Map Background Surface */}
        <rect width="800" height="600" fill={viewMode === 'standard' ? '#F5F8FA' : '#0F172A'} />

        {/* River / Water body */}
        <path
          d="M-20,380 C150,350 240,410 380,390 C520,370 650,440 820,410 L820,470 C650,500 520,430 380,450 C240,470 150,410 -20,440 Z"
          fill={viewMode === 'standard' ? '#E2EDF5' : '#14233D'}
        />

        {/* Green Parks */}
        <rect x="70" y="70" width="170" height="130" rx="16" fill={viewMode === 'standard' ? '#E6F4EA' : '#162C27'} />
        <rect x="520" y="330" width="200" height="140" rx="20" fill={viewMode === 'standard' ? '#E6F4EA' : '#162C27'} />
        <rect x="130" y="480" width="160" height="90" rx="14" fill={viewMode === 'standard' ? '#E6F4EA' : '#162C27'} />

        {/* SIT Campus Area */}
        {(() => {
          const sitLoc = locations.find((l) => l.id === 'loc-sit');
          const sitSlots = sitLoc?.floors[0]?.slots || [];

          return (
            <g transform="translate(290, 130)">
              {/* Campus Boundary Outline */}
              <rect
                x="0"
                y="0"
                width="220"
                height="210"
                rx="16"
                fill={viewMode === 'standard' ? '#FFFFFF' : '#1E293B'}
                stroke="#DDE5EC"
                strokeWidth="1.5"
                filter="url(#vp-pin-shadow)"
              />
              {/* Academic Block */}
              <rect
                x="14"
                y="14"
                width="192"
                height="44"
                rx="12"
                fill={viewMode === 'standard' ? '#0B1F3A' : '#0F172A'}
              />
              <text
                x="110"
                y="32"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="500"
                fontFamily="Inter, sans-serif"
              >
                Srinivas Institute of Technology
              </text>
              <text
                x="110"
                y="46"
                textAnchor="middle"
                fill="#0E9F8E"
                fontSize="7.5"
                fontWeight="500"
                fontFamily="Inter, sans-serif"
              >
                Valachil Campus · Mangaluru
              </text>

              {/* Live Bay Area */}
              <rect
                x="14"
                y="66"
                width="192"
                height="132"
                rx="12"
                fill={viewMode === 'standard' ? '#F5F8FA' : '#172235'}
                stroke={viewMode === 'standard' ? '#DDE5EC' : '#334155'}
                strokeWidth="1"
              />
              <text
                x="22"
                y="79"
                fill={isLiveTelemetry ? (viewMode === 'standard' ? '#5B6B7C' : '#94A3B8') : '#E5484D'}
                fontSize="7"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                {isLiveTelemetry ? 'LIVE PARKING SLOTS' : 'OFFLINE · NO LIVE FEED'}
              </text>

              {/* Slot grid */}
              {sitSlots.slice(0, 10).map((s, idx) => {
                const cameraSlot = isLiveTelemetry
                  ? cameraState.slots.find((slot) => slot.kind === 'car' && slot.id === idx + 1)
                  : undefined;
                const isReserved =
                  cameraSlot?.status === 'EMPTY' &&
                  liveMongoSlots.some(
                    (mongoSlot) => mongoSlot.slotNumber === cameraSlot.id && mongoSlot.status === 'reserved'
                  );
                const sColor = !cameraSlot
                  ? '#94A3B8'
                  : cameraSlot.status === 'OCCUPIED'
                  ? '#E5484D'
                  : isReserved
                  ? '#F5A524'
                  : cameraSlot.status === 'EMPTY'
                  ? '#0E9F8E'
                  : '#94A3B8';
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
                      rx="6"
                      fill={sColor}
                      fillOpacity="0.12"
                      stroke={sColor}
                      strokeWidth="1.2"
                    />
                    <text
                      x="16.5"
                      y="11"
                      textAnchor="middle"
                      fill={sColor}
                      fontSize="6.5"
                      fontWeight="600"
                      fontFamily="Inter, sans-serif"
                    >
                      {idx + 1 < 10 ? `S-0${idx + 1}` : `S-${idx + 1}`}
                    </text>
                    <circle cx="16.5" cy="20" r="3" fill={sColor} />
                    <text
                      x="16.5"
                      y="31"
                      textAnchor="middle"
                      fill={sColor}
                      fontSize="5.5"
                      fontWeight="600"
                      fontFamily="Inter, sans-serif"
                    >
                      {!cameraSlot
                        ? 'N/A'
                        : cameraSlot.status === 'OCCUPIED'
                        ? 'FULL'
                        : isReserved
                        ? 'RSVD'
                        : 'FREE'}
                    </text>
                    <text
                      x="16.5"
                      y="39"
                      textAnchor="middle"
                      fill="#5B6B7C"
                      fontSize="4.5"
                      fontFamily="Inter, sans-serif"
                    >
                      {cameraSlot ? 'LIVE' : 'N/A'}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* Secondary Streets */}
        <g stroke={viewMode === 'standard' ? '#DDE5EC' : '#1E293B'} strokeWidth="10" strokeLinecap="round">
          <line x1="80" y1="40" x2="80" y2="560" />
          <line x1="260" y1="40" x2="260" y2="560" />
          <line x1="490" y1="40" x2="490" y2="560" />
          <line x1="680" y1="40" x2="680" y2="560" />

          <line x1="30" y1="120" x2="770" y2="120" />
          <line x1="30" y1="240" x2="770" y2="240" />
          <line x1="30" y1="360" x2="770" y2="360" />
          <line x1="30" y1="500" x2="770" y2="500" />
        </g>

        {/* Major Roads */}
        <g stroke={viewMode === 'standard' ? '#FFFFFF' : '#334155'} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" filter="url(#vp-pin-shadow)">
          <path d="M-20,200 C200,200 350,220 480,290 C600,360 700,430 820,450" />
          <path d="M260,-20 L260,320 C260,370 300,410 400,440 L780,480" />
          <path d="M720,-20 C640,180 520,280 390,320 C280,360 120,440 -20,540" />
        </g>

        {/* Road center dash */}
        <g stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.6">
          <path d="M-20,200 C200,200 350,220 480,290 C600,360 700,430 820,450" fill="none" />
          <path d="M260,-20 L260,320 C260,370 300,410 400,440 L780,480" fill="none" />
          <path d="M720,-20 C640,180 520,280 390,320 C280,360 120,440 -20,540" fill="none" />
        </g>

        {/* Navigation Turn-by-Turn Route Polyline */}
        {showRoutePolyline && targetPoint && (
          <g>
            <path
              d={`M ${userPoint.x},${userPoint.y} Q ${(userPoint.x + targetPoint.x) / 2 + 30},${
                (userPoint.y + targetPoint.y) / 2 - 20
              } ${targetPoint.x},${targetPoint.y}`}
              fill="none"
              stroke="#0E9F8E"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="8 6"
            />
            <circle
              cx={(userPoint.x + targetPoint.x) / 2 + 15}
              cy={(userPoint.y + targetPoint.y) / 2 - 10}
              r="5"
              fill="#0B1F3A"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        )}

        {/* User Current Location Dot */}
        <g transform={`translate(${userPoint.x}, ${userPoint.y})`}>
          <circle r="18" fill="#0E9F8E" opacity="0.2" className="animate-radar origin-center" />
          <circle r="9" fill="#0E9F8E" opacity="0.35" />
          <circle r="6" fill="#0E9F8E" stroke="#FFFFFF" strokeWidth="2" />

          {/* Small Place Name Label towards the point */}
          <g transform="translate(10, -28)">
            {/* Small pointer stem directed to the center dot */}
            <path
              d="M 4,18 L 0,26 L 10,18 Z"
              fill={viewMode === 'standard' ? '#0B1F3A' : '#1E293B'}
            />
            {/* Tag background pill */}
            <rect
              x="0"
              y="0"
              width="156"
              height="22"
              rx="11"
              fill={viewMode === 'standard' ? '#0B1F3A' : '#1E293B'}
              stroke="#0E9F8E"
              strokeWidth="1.5"
              filter="url(#vp-pin-shadow)"
            />
            {/* Live GPS beacon indicator */}
            <circle cx="11" cy="11" r="3.5" fill="#0E9F8E" />
            {/* Text label */}
            <text
              x="20"
              y="14.5"
              fill="#FFFFFF"
              fontSize="7.8"
              fontWeight="600"
              fontFamily="Inter, sans-serif"
            >
              Srinivas Institute of Technology
            </text>
          </g>
        </g>

        {/* Parking Location Pins (colored pins showing live free-slot counts: teal = available, amber = few left, red = full) */}
        {locations.map((loc) => {
          const pt = mapPoints.find((p) => p.id === loc.id) || { x: 400, y: 300 };
          const availCount = getAvailableSlotsCount(loc);
          const isUnavailable = availCount === null;
          const statusBg =
            availCount === null ? '#94A3B8' : getStatusColor(availCount);
          const isSelected = selectedLocation?.id === loc.id;

          return (
            <g
              key={loc.id}
              transform={`translate(${pt.x}, ${pt.y})`}
              className="cursor-pointer transition-transform duration-200"
              onClick={() => onSelectLocation(loc)}
              style={{ transform: isSelected ? 'scale(1.15)' : 'scale(1)' }}
            >
              {/* Pin Base Pointer */}
              <path
                d="M 0,12 C -2,8 -14,-2 -14,-14 C -14,-24 -6,-32 0,-32 C 6,-32 14,-24 14,-14 C 14,-2 2,8 0,12 Z"
                fill={isSelected ? '#0B1F3A' : '#FFFFFF'}
                stroke={isSelected ? '#0E9F8E' : '#DDE5EC'}
                strokeWidth={isSelected ? '2' : '1.5'}
                filter="url(#vp-pin-shadow)"
              />

              {/* Center Status Indicator */}
              <circle cx="0" cy="-14" r="8" fill={statusBg} />
              <text
                x="0"
                y="-10.5"
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill="#FFFFFF"
                fontFamily="Inter, sans-serif"
              >
                P
              </text>

              {/* Availability Label Badge */}
              <g transform="translate(0, -38)">
                <rect
                  x="-34"
                  y="-11"
                  width="68"
                  height="16"
                  rx="8"
                  fill="#FFFFFF"
                  stroke={statusBg}
                  strokeWidth="1.2"
                  filter="url(#vp-pin-shadow)"
                />
                <circle cx="-25" cy="-3" r="3" fill={statusBg} />
                <text
                  x="-18"
                  y="0"
                  fontSize="8"
                  fontWeight="600"
                  fill="#0B1F3A"
                  fontFamily="Inter, sans-serif"
                >
                  {isUnavailable ? 'N/A' : availCount > 0 ? `${availCount} free` : 'FULL'}
                </text>
                <text
                  x="18"
                  y="0"
                  fontSize="7.5"
                  fontWeight="500"
                  fill="#5B6B7C"
                  fontFamily="Inter, sans-serif"
                >
                  ₹{loc.hourlyRate}
                </text>
              </g>

              {/* Selection Ring */}
              {isSelected && (
                <circle
                  cx="0"
                  cy="-14"
                  r="18"
                  fill="none"
                  stroke="#0E9F8E"
                  strokeWidth="2"
                  strokeDasharray="4 2"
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
          className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center font-medium text-base hover:border-[#0E9F8E] transition-colors"
          title="Zoom In"
          aria-label="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.85))}
          className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-sm border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center font-medium text-base hover:border-[#0E9F8E] transition-colors"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          -
        </button>
        <button
          onClick={() => {
            setZoomLevel(1);
            if (locations[0]) onSelectLocation(locations[0]);
          }}
          className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] text-[#0E9F8E] dark:text-[#14B8A6] shadow-sm border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center hover:border-[#0E9F8E] transition-colors"
          title="Recenter"
          aria-label="Recenter Map"
        >
          <Compass className="w-5 h-5" />
        </button>
        <button
          onClick={() => setViewMode((m) => (m === 'standard' ? 'satellite' : 'standard'))}
          className="w-10 h-10 rounded-[12px] bg-white dark:bg-[#1E293B] text-[#5B6B7C] dark:text-[#94A3B8] shadow-sm border border-[#DDE5EC] dark:border-[#334155] flex items-center justify-center hover:border-[#0E9F8E] transition-colors"
          title="Toggle Map Style"
          aria-label="Toggle Map Style"
        >
          <Layers className="w-5 h-5" />
        </button>
      </div>

      {/* Floating GPS Current Location Chip */}
      <div className="absolute top-4 left-4 z-10">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-[12px] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md shadow-sm border border-[#DDE5EC] dark:border-[#334155] text-xs font-medium text-[#0B1F3A] dark:text-[#F1F5F9]">
          <span className="w-2 h-2 rounded-full bg-[#0E9F8E] dark:bg-[#14B8A6]" />
          <span>SIT Mangaluru Campus</span>
        </div>
      </div>
    </div>
  );
};
