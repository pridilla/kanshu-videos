import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene2Interrupt: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.interrupt;

  // Punchy snappy spring
  const slamSpring = spring({ frame, fps: 60, config: { damping: 10, stiffness: 220 } });
  const arrowSpring = spring({ frame: frame - 20, fps: 60, config: { damping: 12, stiffness: 180 } });
  const meterSpring = spring({ frame: frame - 15, fps: 60, config: { damping: 14, stiffness: 120 } });

  // Plunging meter value
  const meterVal = interpolate(meterSpring, [0, 1], [85, 12]);

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 02"
        title="THE SUBVERSION // REALITY CHECK"
        subtitle="SURPLUS VS DEFICIT ANALYSIS"
      />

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
        {/* Contrast Pill */}
        <div
          style={{
            backgroundColor: theme.accent,
            color: '#F7FF00',
            padding: '10px 24px',
            borderRadius: 4,
            alignSelf: 'flex-start',
            fontFamily: SWISS_FONTS.mono,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 35,
          }}
        >
          PARADOX // REALITA DÁT
        </div>

        {/* Massive Swiss Display Typography */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: -3,
            color: theme.text,
            textTransform: 'uppercase',
            transform: `scale(${interpolate(slamSpring, [0, 1], [0.85, 1])})`,
          }}
        >
          MÁME JEJ TOTIŽ
        </div>

        {/* Slamming Word: ZÚFALO MÁLO */}
        <div
          style={{
            marginTop: 20,
            fontFamily: SWISS_FONTS.sans,
            fontSize: 135,
            fontWeight: 900,
            lineHeight: 0.88,
            letterSpacing: -5,
            color: theme.text,
            textTransform: 'uppercase',
          }}
        >
          ZÚFALO,
          <div
            style={{
              backgroundColor: '#0A0A0A',
              color: '#F7FF00',
              padding: '12px 28px',
              display: 'inline-block',
              marginTop: 10,
              transform: `rotate(-1.5deg) scale(${interpolate(slamSpring, [0, 1], [0.8, 1])})`,
            }}
          >
            ALE ZÚFALO MÁLO!
          </div>
        </div>

        {/* Technical Level Meter Crashing Down */}
        <div
          style={{
            marginTop: 70,
            padding: '36px',
            backgroundColor: 'rgba(0, 0, 0, 0.06)',
            border: '3px solid #0A0A0A',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            fontFamily: SWISS_FONTS.mono,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 22, fontWeight: 700 }}>NAMERANÁ NEROVNOSŤ</span>
            <span style={{ fontSize: 44, fontWeight: 900 }}>{meterVal.toFixed(1)}%</span>
          </div>

          {/* Bar track */}
          <div style={{ height: 28, backgroundColor: 'rgba(0,0,0,0.15)', position: 'relative', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${meterVal}%`,
                backgroundColor: '#0A0A0A',
                transition: 'width 0.1s linear',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 600, opacity: 0.7 }}>
            <span>MIN (EXTRÉMNE ROVNÉ)</span>
            <span>PRIEMER EÚ</span>
            <span>MAX (USA)</span>
          </div>
        </div>

        {/* Big downward graphic arrow */}
        <div
          style={{
            marginTop: 40,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            opacity: arrowSpring,
            transform: `translateY(${interpolate(arrowSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 70, fontWeight: 900, lineHeight: 1 }}>↓</div>
          <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 28, fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.2 }}>
            Slovensko patrí k najviac rovnostárskym krajinám celej planéty.
          </div>
        </div>
      </div>
    </div>
  );
};
