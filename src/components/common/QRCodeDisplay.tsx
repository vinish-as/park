import React from 'react';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  showScanline?: boolean;
  className?: string;
  label?: string;
  onClick?: () => void;
  sublabel?: string;
}

// Deterministic 25x25 QR Matrix generator for crisp high-contrast vector rendering
function generateMatrix(text: string, size = 25): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  // Finder patterns at three corners (7x7)
  function drawFinder(r: number, c: number) {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        if (
          i === 0 || i === 6 || j === 0 || j === 6 ||
          (i >= 2 && i <= 4 && j >= 2 && j <= 4)
        ) {
          matrix[r + i][c + j] = true;
        }
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Generate pseudo-random deterministic data pattern based on input string
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  let bitIndex = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Avoid finder areas
      const inFinder1 = r < 8 && c < 8;
      const inFinder2 = r < 8 && c >= size - 8;
      const inFinder3 = r >= size - 8 && c < 8;
      const inTiming = (r === 6 || c === 6) && (r < 8 || c < 8 || r >= size - 8 || c >= size - 8);

      if (inFinder1 || inFinder2 || inFinder3 || inTiming) continue;

      const pseudoRandom = Math.sin(hash * 0.13 + bitIndex * 1.618) > 0.05;
      matrix[r][c] = pseudoRandom;
      bitIndex++;
    }
  }

  return matrix;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  value,
  size = 240,
  showScanline = false,
  className = '',
  label,
  onClick,
  sublabel,
}) => {
  const matrix = React.useMemo(() => generateMatrix(value), [value]);
  const matrixSize = matrix.length;
  const cellSize = size / matrixSize;

  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center p-6 bg-white rounded-[16px] border border-[#DDE5EC] shadow-sm select-none ${
        onClick ? 'cursor-pointer hover:border-[#0E9F8E] transition-colors' : ''
      } ${className}`}
    >
      {/* High-Contrast Large QR Container */}
      <div
        className="relative overflow-hidden bg-white p-3 rounded-[12px]"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full block shape-rendering-crispEdges"
        >
          <rect width={size} height={size} fill="#FFFFFF" />
          {matrix.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (!cell) return null;
              return (
                <rect
                  key={`${rIdx}-${cIdx}`}
                  x={cIdx * cellSize}
                  y={rIdx * cellSize}
                  width={cellSize + 0.3}
                  height={cellSize + 0.3}
                  fill="#000000"
                />
              );
            })
          )}
        </svg>

        {showScanline && (
          <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[#0E9F8E] to-transparent animate-scanline pointer-events-none" />
        )}
      </div>

      {label && (
        <div className="mt-3 text-center">
          <p className="text-[14px] font-mono font-medium tracking-wide text-[#0B1F3A] uppercase">
            {label}
          </p>
          {sublabel && (
            <p className="text-[12px] text-[#5B6B7C] mt-0.5">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
