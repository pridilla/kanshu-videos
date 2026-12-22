import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

// Deterministic hash for boiling linework
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export interface BoilingPaperCutoutProps {
  children: React.ReactNode;
  width?: number | string;
  height?: number | string;
  borderWidth?: number;
  borderColor?: string;
  borderRadius?: number;
  backgroundColor?: string;
  elevation?: number; // Drop shadow depth
  boilAmount?: number; // 0 to 4 px jitter
  boilFps?: number;
  style?: React.CSSProperties;
  className?: string;
  stampText?: string; // Optional cinnabar seal chop stamp
}

export const BoilingPaperCutout: React.FC<BoilingPaperCutoutProps> = ({
  children,
  width,
  height,
  borderWidth = 3,
  borderColor = 'rgba(255, 255, 255, 0.95)',
  borderRadius = 24,
  backgroundColor = '#FAF7F0',
  elevation = 20,
  boilAmount = 1.5,
  boilFps = 12,
  style = {},
  stampText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Boiling index changes at boilFps
  const boilStep = Math.floor((frame / fps) * boilFps);

  // Small deterministic boiling wobble
  const rotJit = (hash(boilStep * 3 + 1) - 0.5) * 0.6 * (boilAmount / 1.5);
  const xJit = (hash(boilStep * 5 + 7) - 0.5) * boilAmount;
  const yJit = (hash(boilStep * 7 + 11) - 0.5) * boilAmount;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        backgroundColor,
        borderRadius,
        border: `${borderWidth}px solid ${borderColor}`,
        boxShadow: `0 ${elevation}px ${elevation * 2}px rgba(15, 23, 42, 0.28), 0 4px 10px rgba(0, 0, 0, 0.12)`,
        transform: `translate(${xJit}px, ${yJit}px) rotate(${rotJit}deg)`,
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Subtle paper deckle texture overlay */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 20px rgba(180, 140, 90, 0.12)',
          zIndex: 5,
        }}
      />

      {children}

      {/* Optional Traditional Vermilion Cinnabar Chop Stamp */}
      {stampText && (
        <div
          style={{
            position: 'absolute',
            bottom: 14,
            right: 14,
            border: '2px solid #C23A22',
            borderRadius: 6,
            padding: '2px 6px',
            color: '#C23A22',
            fontSize: 16,
            fontWeight: 900,
            fontFamily: '"Noto Sans SC", serif',
            letterSpacing: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            transform: 'rotate(-4deg)',
            boxShadow: '0 2px 6px rgba(194, 58, 34, 0.3)',
            zIndex: 10,
          }}
        >
          {stampText}
        </div>
      )}
    </div>
  );
};
