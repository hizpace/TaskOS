import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
  minDurationMs?: number;
}

// 5x7 dot-matrix representations for 0-9 and %
const DIGIT_MATRICES: Record<string, number[][]> = {
  '0': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 1, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '1': [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
  ],
  '2': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ],
  '3': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '4': [
    [0, 0, 0, 1, 0],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0],
  ],
  '5': [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '6': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '7': [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
  ],
  '8': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '9': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '%': [
    [1, 1, 0, 0, 0, 1],
    [1, 1, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 1, 0, 0, 1, 1],
    [1, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 0, 0],
  ],
};

// Bottom-left arrow motif from reference image
const ARROW_MATRIX = [
  [0, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
  [1, 1, 1, 1, 1],
  [0, 0, 0, 1, 0],
  [0, 0, 1, 0, 0],
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  minDurationMs = 1500,
}) => {
  const [percent, setPercent] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / minDurationMs);

      // Eased progress so it feels mechanical/organic
      const targetPercent = Math.min(100, Math.floor(progress * 100));
      setPercent(targetPercent);

      if (progress >= 1) {
        clearInterval(interval);
        setTimeout(() => {
          setIsFading(true);
          setTimeout(() => {
            onComplete();
          }, 350);
        }, 200);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [minDurationMs, onComplete]);

  // Render a character matrix as SVG circles
  const renderMatrix = (matrix: number[][], dotRadius = 7, dotGap = 8) => {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const step = dotRadius * 2 + dotGap;
    const width = cols * step - dotGap;
    const height = rows * step - dotGap;

    const circles: React.ReactElement[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (matrix[r][c] === 1) {
          circles.push(
            <circle
              key={`${r}-${c}`}
              cx={c * step + dotRadius}
              cy={r * step + dotRadius}
              r={dotRadius}
              fill="#ffffff"
            />
          );
        }
      }
    }

    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: 'inline-block' }}
      >
        {circles}
      </svg>
    );
  };

  const percentString = `${percent}%`;

  return (
    <div
      className={`loading-screen-overlay ${isFading ? 'loading-screen-overlay--fading' : ''}`}
      aria-live="polite"
      aria-label={`Loading SemOS ${percent}%`}
    >
      {/* Left Column */}
      <div className="loading-screen-left">
        <div className="loading-screen-label">
          <span>SEM_OS // SYSTEM BOOT...</span>
          <span className="loading-screen-cursor" aria-hidden="true" />
        </div>

        <div className="loading-screen-arrow-wrap">
          {renderMatrix(ARROW_MATRIX, 6, 6)}
        </div>
      </div>

      {/* Right Column: Giant Dot-Matrix Percentage */}
      <div className="loading-screen-right">
        <div className="loading-screen-matrix-row">
          {percentString.split('').map((char, idx) => {
            const matrix = DIGIT_MATRICES[char];
            if (!matrix) return null;
            return (
              <div key={idx} className="loading-digit-wrap">
                {renderMatrix(matrix, 7, 7)}
              </div>
            );
          })}
        </div>

        <div className="loading-screen-tag">
          SEM • OS
        </div>
      </div>
    </div>
  );
};

