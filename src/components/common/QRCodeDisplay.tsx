import React from 'react';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  showScanline?: boolean;
  className?: string;
  label?: string;
}

// Deterministic 25x25 QR Matrix generator for crisp vector rendering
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

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  showScanline?: boolean;
  className?: string;
  label?: string;
  onClick?: () => void;
  sublabel?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  value,
  size = 200,
  showScanline = true,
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
      className={`relative flex flex-col items-center justify-center p-3.5 bg-white dark:bg-[#0E1726] rounded-2xl shadow-md border border-slate-200 dark:border-slate-700/80 transition-all ${
        onClick ? 'cursor-pointer hover:border-[#00E5FF] hover:shadow-[0_0_20px_rgba(0,229,255,0.25)] group' : ''
      } ${className}`}
    >
      <div className="relative overflow-hidden p-2 bg-white rounded-xl" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full block shape-rendering-crispEdges"
        >
          <rect width={size} height={size} fill="#ffffff" />
          {matrix.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (!cell) return null;
              return (
                <rect
                  key={`${rIdx}-${cIdx}`}
                  x={cIdx * cellSize}
                  y={rIdx * cellSize}
                  width={cellSize + 0.2}
                  height={cellSize + 0.2}
                  fill="#0A1120"
                />
              );
            })
          )}
        </svg>

        {showScanline && (
          <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent shadow-[0_0_8px_#00E5FF] animate-scanline pointer-events-none" />
        )}

        {onClick && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center backdrop-blur-[2px]">
            <span className="px-2.5 py-1 rounded-lg bg-black/80 text-[#00E5FF] border border-cyan-500/50 text-[10px] font-bold font-mono shadow-lg">
              🔍 Click to Inspect
            </span>
          </div>
        )}
      </div>

      {label && (
        <div className="mt-2 text-center">
          <p className="text-[11px] font-mono font-bold tracking-wider text-[#0A1120] dark:text-slate-200 uppercase">
            {label}
          </p>
          {sublabel && <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>}
        </div>
      )}
    </div>
  );
};

