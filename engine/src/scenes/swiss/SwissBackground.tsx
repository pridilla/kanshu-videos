import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SWISS_FONTS } from './theme';

interface SwissBackgroundProps {
  bg: string;
  gridColor: string;
  textColor: string;
  accentColor: string;
  figureNumber: string;
  title: string;
  subtitle?: string;
  sourceText?: string;
}

export const SwissBackground: React.FC<SwissBackgroundProps> = ({
  bg,
  gridColor,
  textColor,
  accentColor,
  figureNumber,
  title,
  subtitle = 'SYSTEM // SLOVAK ECONOMIC DATA',
  sourceText = 'SOURCE: EUROSTAT (ILC_DI12) // OECD SOCIAL EXPENDITURE DB',
}) => {
  const frame = useCurrentFrame();

  // Timecode calculation at 60fps
  const totalSecs = frame / 60;
  const mins = Math.floor(totalSecs / 60);
  const secs = Math.floor(totalSecs % 60);
  const frames = Math.floor(frame % 60);
  const timecode = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 1080,
        height: 1920,
        backgroundColor: bg,
        overflow: 'hidden',
        pointerEvents: 'none',
        fontFamily: SWISS_FONTS.sans,
      }}
    >
      {/* ── 1. MATHEMATICAL MODULAR GRID ── */}
      <svg
        width="1080"
        height="1920"
        style={{ position: 'absolute', top: 0, left: 0, opacity: 1 }}
      >
        <defs>
          <pattern id={`grid-pattern-${bg.replace('#', '')}`} width="120" height="120" patternUnits="userSpaceOnUse">
            <path
              d="M 120 0 L 0 0 0 120"
              fill="none"
              stroke={gridColor}
              strokeWidth="1.5"
            />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill={`url(#grid-pattern-${bg.replace('#', '')})`} />

        {/* Major vertical column guides (1080 / 4 = 270) */}
        <line x1="270" y1="0" x2="270" y2="1920" stroke={gridColor} strokeWidth="2.5" strokeDasharray="6 6" />
        <line x1="540" y1="0" x2="540" y2="1920" stroke={gridColor} strokeWidth="3" />
        <line x1="810" y1="0" x2="810" y2="1920" stroke={gridColor} strokeWidth="2.5" strokeDasharray="6 6" />

        {/* Major horizontal guides (1920 / 6 = 320) */}
        <line x1="0" y1="320" x2="1080" y2="320" stroke={gridColor} strokeWidth="2" strokeDasharray="4 4" />
        <line x1="0" y1="640" x2="1080" y2="640" stroke={gridColor} strokeWidth="2" />
        <line x1="0" y1="1280" x2="1080" y2="1280" stroke={gridColor} strokeWidth="2" />
        <line x1="0" y1="1600" x2="1080" y2="1600" stroke={gridColor} strokeWidth="2" strokeDasharray="4 4" />

        {/* Crosshair markers at key grid intersections */}
        {[
          [270, 320], [540, 320], [810, 320],
          [270, 640], [540, 640], [810, 640],
          [270, 1280], [540, 1280], [810, 1280],
          [270, 1600], [540, 1600], [810, 1600],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <line x1={cx - 14} y1={cy} x2={cx + 14} y2={cy} stroke={textColor} strokeWidth="2.5" opacity="0.4" />
            <line x1={cx} y1={cy - 14} x2={cx} y2={cy + 14} stroke={textColor} strokeWidth="2.5" opacity="0.4" />
          </g>
        ))}
      </svg>

      {/* ── 2. TECHNICAL CORNER BRACKETS & OUTER FRAME ── */}
      <div style={{ position: 'absolute', top: 40, left: 40, width: 40, height: 40, borderTop: `4px solid ${textColor}`, borderLeft: `4px solid ${textColor}` }} />
      <div style={{ position: 'absolute', top: 40, right: 40, width: 40, height: 40, borderTop: `4px solid ${textColor}`, borderRight: `4px solid ${textColor}` }} />
      <div style={{ position: 'absolute', bottom: 40, left: 40, width: 40, height: 40, borderBottom: `4px solid ${textColor}`, borderLeft: `4px solid ${textColor}` }} />
      <div style={{ position: 'absolute', bottom: 40, right: 40, width: 40, height: 40, borderBottom: `4px solid ${textColor}`, borderRight: `4px solid ${textColor}` }} />

      {/* ── 3. TOP TECHNICAL HEADER ── */}
      <div
        style={{
          position: 'absolute',
          top: 55,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: SWISS_FONTS.mono,
          fontSize: 20,
          letterSpacing: 1.5,
          color: textColor,
          textTransform: 'uppercase',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 14, height: 14, backgroundColor: accentColor, borderRadius: '50%' }} />
          <span style={{ fontWeight: 800 }}>{figureNumber}</span>
          <span style={{ opacity: 0.5 }}>//</span>
          <span style={{ fontWeight: 600 }}>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ opacity: 0.6 }}>TC</span>
          <span style={{ fontWeight: 700, backgroundColor: 'rgba(128,128,128,0.2)', padding: '4px 10px', borderRadius: 4 }}>
            {timecode}
          </span>
        </div>
      </div>

      {/* ── 4. TICK MARKS (VERTICAL MARGINS) ── */}
      <div style={{ position: 'absolute', left: 48, top: 400, display: 'flex', flexDirection: 'column', gap: 30 }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{ width: i % 3 === 0 ? 16 : 8, height: 2, backgroundColor: textColor, opacity: 0.4 }} />
        ))}
      </div>
      <div style={{ position: 'absolute', right: 48, top: 400, display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-end' }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{ width: i % 3 === 0 ? 16 : 8, height: 2, backgroundColor: textColor, opacity: 0.4 }} />
        ))}
      </div>

      {/* ── 5. BOTTOM TECHNICAL FOOTER ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 55,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: SWISS_FONTS.mono,
          fontSize: 16,
          letterSpacing: 1.2,
          color: textColor,
          opacity: 0.8,
          borderTop: `1.5px solid ${gridColor}`,
          paddingTop: 16,
        }}
      >
        <div>{sourceText}</div>
        <div style={{ fontWeight: 700 }}>MOD-12 // 60 FPS</div>
      </div>
    </div>
  );
};
