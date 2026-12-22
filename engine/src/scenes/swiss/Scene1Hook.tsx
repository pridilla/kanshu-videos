import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.hook;

  // Kinetic snappy spring entries
  const titleSpring = spring({ frame: frame + 8, fps: 60, config: { damping: 12, stiffness: 240 } });
  const boxSpring = spring({ frame: frame + 2, fps: 60, config: { damping: 14, stiffness: 220 } });
  const subSpring = spring({ frame: frame - 20, fps: 60, config: { damping: 15, stiffness: 150 } });

  // Flashing alert badge
  const isBlink = Math.floor(frame / 12) % 2 === 0;

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 01"
        title="HYPOTHESIS // ECONOMIC CRISIS"
      />

      {/* Main Content Area */}
      <div
        style={{
          position: 'absolute',
          top: 270,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
        }}
      >
        {/* Status Tag */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            alignSelf: 'flex-start',
            backgroundColor: isBlink ? theme.accent : '#222',
            color: isBlink ? '#FFF' : '#AAA',
            padding: '10px 20px',
            borderRadius: 6,
            fontFamily: SWISS_FONTS.mono,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 40,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [-40, 0])}px)`,
            opacity: titleSpring,
          }}
        >
          <span>⚠</span>
          <span>CRITICAL ISSUE // 2024</span>
        </div>

        {/* Big Swiss Display Text */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.04,
            letterSpacing: -3,
            color: theme.text,
            textTransform: 'uppercase',
            transform: `translateY(${interpolate(titleSpring, [0, 1], [60, 0])}px)`,
            opacity: titleSpring,
          }}
        >
          SLOVENSKO<br />
          MÁ OBROVSKÝ<br />
          <span style={{ color: theme.sub }}>PROBLÉM:</span>
        </div>

        {/* High-Impact Hero Block: NEROVNOSŤ */}
        <div
          style={{
            marginTop: 40,
            backgroundColor: theme.accent,
            padding: '24px 36px',
            display: 'inline-block',
            alignSelf: 'flex-start',
            transform: `scale(${interpolate(boxSpring, [0, 1], [0.85, 1])}) translateY(${interpolate(boxSpring, [0, 1], [40, 0])}px)`,
            opacity: boxSpring,
            boxShadow: '0 24px 60px rgba(255, 42, 0, 0.35)',
          }}
        >
          <div
            style={{
              fontFamily: SWISS_FONTS.sans,
              fontSize: 120,
              fontWeight: 900,
              letterSpacing: -4,
              color: '#FFFFFF',
              lineHeight: 0.9,
              textTransform: 'uppercase',
            }}
          >
            NEROVNOSŤ
          </div>
          <div
            style={{
              fontFamily: SWISS_FONTS.mono,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 3,
              color: 'rgba(255, 255, 255, 0.85)',
              marginTop: 12,
              textTransform: 'uppercase',
            }}
          >
            PRÍJMOVÁ POLARIZÁCIA
          </div>
        </div>

        {/* Technical Coordinate Graphic */}
        <div
          style={{
            marginTop: 70,
            padding: '30px',
            border: `2px solid rgba(255, 255, 255, 0.15)`,
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            fontFamily: SWISS_FONTS.mono,
            opacity: subSpring,
            transform: `translateY(${interpolate(subSpring, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.sub, fontSize: 18 }}>
            <span>INDICATOR</span>
            <span style={{ color: '#FFF', fontWeight: 700 }}>DISPOSABLE INCOME GAP</span>
          </div>
          <div style={{ height: 2, backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.sub, fontSize: 18 }}>
            <span>PUBLIC PERCEPTION</span>
            <span style={{ color: theme.accent, fontWeight: 800 }}>EXTRÉMNE VYSOKÁ (MYLNÉ)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
