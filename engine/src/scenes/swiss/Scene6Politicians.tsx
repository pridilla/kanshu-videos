import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene6Politicians: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.politics;

  const titleSpring = spring({ frame, fps: 60, config: { damping: 14, stiffness: 180 } });
  const strikeSpring = spring({ frame: frame - 40, fps: 60, config: { damping: 10, stiffness: 220 } });
  const punchSpring = spring({ frame: frame - 100, fps: 60, config: { damping: 12, stiffness: 160 } });

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 06"
        title="POLITICAL MYTHOLOGY // DEBUNKED"
        subtitle="THE EXPANSION OF FISCAL EXTRACTION"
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
        {/* Warning Pill */}
        <div
          style={{
            backgroundColor: '#0A0A0A',
            color: '#FFFFFF',
            padding: '10px 24px',
            alignSelf: 'flex-start',
            fontFamily: SWISS_FONTS.mono,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 25,
            opacity: titleSpring,
          }}
        >
          PROPAGANDA VS FAKTY
        </div>

        {/* Header */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 68,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: -2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          KEĎ TI POLITIK TVRDÍ:<br />
          <span style={{ fontSize: 50, color: 'rgba(255,255,255,0.85)' }}>
            „TREBA VIAC PREROZDEĽOVAŤ“
          </span>
        </div>

        {/* Crossed-out False Narrative Card */}
        <div
          style={{
            position: 'relative',
            marginTop: 35,
            padding: '30px',
            backgroundColor: '#A80016',
            border: '3px solid #FFFFFF',
            overflow: 'hidden',
          }}
        >
          <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 32, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase' }}>
            SLUB: „VYŠŠIE DANE PRE BOHATÝCH = SPRAVODLIVOSŤ“
          </div>
          <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 18, color: 'rgba(255,255,255,0.7)', marginTop: 8 }}>
            STATUS: DEMAGÓGIA POPRETIÁ DÁTAMI EUROSTATU
          </div>

          {/* Big Diagonal Stamp: KLAMÚ VÁM! */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) rotate(-10deg) scale(${interpolate(strikeSpring, [0, 1], [2, 1])})`,
              backgroundColor: '#0A0A0A',
              color: '#F7FF00',
              padding: '16px 40px',
              fontFamily: SWISS_FONTS.sans,
              fontSize: 56,
              fontWeight: 900,
              letterSpacing: 2,
              border: '4px solid #F7FF00',
              opacity: strikeSpring,
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
              whiteSpace: 'nowrap',
            }}
          >
            KLAMÚ VÁM!
          </div>
        </div>

        {/* Punchline Card */}
        <div
          style={{
            marginTop: 40,
            padding: '36px',
            backgroundColor: '#0A0A0A',
            border: '2px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            opacity: punchSpring,
            transform: `translateY(${interpolate(punchSpring, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 20, color: '#F7FF00', fontWeight: 800, letterSpacing: 1.5 }}>
            SKUTOČNÝ DÔVOD:
          </div>
          <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 44, fontWeight: 900, lineHeight: 1.1, color: '#FFFFFF', textTransform: 'uppercase' }}>
            VYTIAHNUŤ TI Z VRECKA ĎALŠIE PENIAZE
          </div>
          <div style={{ height: 2, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '10px 0' }} />
          <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 18, color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.4 }}>
            Štát nemá problém s nedostatkom daní. Slovensko má problém s rovnostárstvom, ktoré ničí motiváciu pracovať a tvoriť.
          </div>
        </div>
      </div>
    </div>
  );
};
