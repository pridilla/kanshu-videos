import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene3Gini: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.gini;

  const entrySpring = spring({ frame, fps: 60, config: { damping: 14, stiffness: 180 } });
  const scaleSpring = spring({ frame: frame - 20, fps: 60, config: { damping: 14, stiffness: 140 } });
  const rightSpring = spring({ frame: frame - 90, fps: 60, config: { damping: 12, stiffness: 160 } });

  // Slider animation representing 0 to 100
  const sliderProgress = interpolate(frame, [40, 200], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 03"
        title="GINI COEFFICIENT // MATHEMATICAL DEFINITION"
        subtitle="SCALE 0.0 - 100.0 SPECTRUM"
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
        {/* Title Tag */}
        <div
          style={{
            fontFamily: SWISS_FONTS.mono,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            color: theme.accent,
            textTransform: 'uppercase',
            marginBottom: 16,
          }}
        >
          METRIKA NEROVNOSTI
        </div>

        {/* Main Display Heading */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: -3,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            opacity: entrySpring,
            transform: `translateY(${interpolate(entrySpring, [0, 1], [40, 0])}px)`,
          }}
        >
          GINIHO<br />
          KOEFICIENT
        </div>

        {/* Technical Definition Axis (0 to 100) */}
        <div
          style={{
            marginTop: 50,
            padding: '30px',
            backgroundColor: theme.card,
            border: '2px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 12,
            opacity: scaleSpring,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: SWISS_FONTS.mono, fontSize: 20, color: theme.sub }}>
            <span>INDEX ŠKÁLA</span>
            <span style={{ color: theme.accent, fontWeight: 700 }}>0 (MIN) ➔ 100 (MAX)</span>
          </div>

          {/* Precision axis rule */}
          <div style={{ position: 'relative', height: 16, backgroundColor: 'rgba(255,255,255,0.1)', marginTop: 24, borderRadius: 8 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: '100%',
                width: `${sliderProgress}%`,
                backgroundColor: theme.accent,
                borderRadius: 8,
              }}
            />
            {/* Sliding needle */}
            <div
              style={{
                position: 'absolute',
                left: `${sliderProgress}%`,
                top: -12,
                width: 6,
                height: 40,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 0 16px #0066FF',
                transform: 'translateX(-50%)',
              }}
            />
          </div>
        </div>

        {/* Side-by-Side Comparison: 0 vs 100 */}
        <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
          {/* 0 = Total Equality */}
          <div
            style={{
              flex: 1,
              padding: '32px 24px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '2px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 80, fontWeight: 900, color: theme.accent, lineHeight: 1 }}>
              0
            </div>
            <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 24, fontWeight: 800, textAlign: 'center', marginTop: 12, textTransform: 'uppercase' }}>
              VŠETCI ROVNAKO
            </div>
            {/* Diagram: 5 equal height bars */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 120, marginTop: 30 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{ width: 22, height: 65, backgroundColor: '#0066FF', borderRadius: 3 }} />
              ))}
            </div>
            <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 15, color: theme.sub, marginTop: 18, textAlign: 'center' }}>
              Rovnaký plat na cent
            </div>
          </div>

          {/* 100 = Total Inequality */}
          <div
            style={{
              flex: 1,
              padding: '32px 24px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '2px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: rightSpring,
              transform: `translateY(${interpolate(rightSpring, [0, 1], [30, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 80, fontWeight: 900, color: '#FF2A00', lineHeight: 1 }}>
              100
            </div>
            <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 24, fontWeight: 800, textAlign: 'center', marginTop: 12, textTransform: 'uppercase' }}>
              1 MÁ VŠETKO
            </div>
            {/* Diagram: 4 tiny bars + 1 sky-high bar */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 120, marginTop: 30 }}>
              <div style={{ width: 22, height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 }} />
              <div style={{ width: 22, height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 }} />
              <div style={{ width: 22, height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 }} />
              <div style={{ width: 22, height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 }} />
              <div style={{ width: 22, height: 115, backgroundColor: '#FF2A00', borderRadius: 3 }} />
            </div>
            <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 15, color: theme.sub, marginTop: 18, textAlign: 'center' }}>
              Monopol celého majetku
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
