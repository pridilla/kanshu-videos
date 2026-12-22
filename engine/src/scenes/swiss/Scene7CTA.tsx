import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene7CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.cta;

  const titleSpring = spring({ frame, fps: 60, config: { damping: 14, stiffness: 180 } });
  const card1Spring = spring({ frame: frame - 15, fps: 60, config: { damping: 12, stiffness: 180 } });
  const card2Spring = spring({ frame: frame - 30, fps: 60, config: { damping: 12, stiffness: 180 } });
  const ctaSpring = spring({ frame: frame - 45, fps: 60, config: { damping: 10, stiffness: 200 } });

  // Blinking pulsing arrow
  const isPulse = Math.floor(frame / 15) % 2 === 0;

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 07"
        title="VERDICT // COMMUNITY CONSENSUS"
        subtitle="CALL TO PARTICIPATION"
      />

      <div
        style={{
          position: 'absolute',
          top: 260,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
        }}
      >
        {/* Subtitle Badge */}
        <div
          style={{
            backgroundColor: theme.accent,
            color: '#0A0A0A',
            padding: '10px 24px',
            alignSelf: 'flex-start',
            fontFamily: SWISS_FONTS.mono,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 25,
            opacity: titleSpring,
          }}
        >
          OTÁZKA PRE TEBA
        </div>

        {/* Display Title */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.0,
            letterSpacing: -2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          AKÁ BY MALA BYŤ CESTA SLOVENSKA?
        </div>

        {/* Option A vs Option B Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 40 }}>
          {/* Option A */}
          <div
            style={{
              padding: '28px 32px',
              backgroundColor: '#171717',
              border: '2px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: card1Spring,
              transform: `translateX(${interpolate(card1Spring, [0, 1], [-40, 0])}px)`,
            }}
          >
            <div>
              <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 20, color: '#FF2A00', fontWeight: 800 }}>
                MOŽNOSŤ [ A ]
              </div>
              <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
                BRAŤ ÚSPEŠNÝM EŠTE VIAC
              </div>
            </div>
            <div style={{ fontSize: 36 }}>📉</div>
          </div>

          {/* Option B */}
          <div
            style={{
              padding: '28px 32px',
              backgroundColor: '#1C1C1C',
              border: `3px solid ${theme.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 16px 40px rgba(247, 255, 0, 0.15)',
              opacity: card2Spring,
              transform: `translateX(${interpolate(card2Spring, [0, 1], [40, 0])}px)`,
            }}
          >
            <div>
              <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 20, color: theme.accent, fontWeight: 800 }}>
                MOŽNOSŤ [ B ]
              </div>
              <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
                KONEČNE NECHAŤ ĽUDÍ ZAROBIŤ
              </div>
            </div>
            <div style={{ fontSize: 36 }}>🚀</div>
          </div>
        </div>

        {/* Comment Prompt Box */}
        <div
          style={{
            marginTop: 45,
            padding: '30px',
            backgroundColor: isPulse ? theme.accent : '#FFFFFF',
            color: '#0A0A0A',
            textAlign: 'center',
            opacity: ctaSpring,
            transform: `scale(${interpolate(ctaSpring, [0, 1], [0.9, 1])})`,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 40, fontWeight: 900, letterSpacing: -1, textTransform: 'uppercase' }}>
            NAPÍŠ DO KOMENTÁRA 👇
          </div>
          <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 20, fontWeight: 700, marginTop: 8, letterSpacing: 1 }}>
            HLASUJ [ A ] ALEBO [ B ]
          </div>
        </div>
      </div>
    </div>
  );
};
