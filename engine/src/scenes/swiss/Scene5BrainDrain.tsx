import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

export const Scene5BrainDrain: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.drain;

  const headerSpring = spring({ frame, fps: 60, config: { damping: 14, stiffness: 180 } });
  const cutSpring = spring({ frame: frame - 25, fps: 60, config: { damping: 10, stiffness: 220 } });
  const flightsSpring = spring({ frame: frame - 70, fps: 60, config: { damping: 14, stiffness: 160 } });

  const DEPARTURES = [
    { role: 'ŠPIČKOVÍ LEKÁRI', dest: 'VIEDEŇ (AT)', wage: '+280% ČISTÝ PRÍJEM' },
    { role: 'VEDCI & IT INŽINIERI', dest: 'PRAHA / BRNO (CZ)', wage: '+190% ZÁZEMIE' },
    { role: 'PODNIKATELIA & TALENT', dest: 'ZÁPADNÁ EURÓPA', wage: 'SLOBODA TVORIŤ' },
  ];

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 05"
        title="CONSEQUENCE // EGALITARIAN TRAP"
        subtitle="CAPITAL & BRAIN DRAIN DYNAMICS"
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
        {/* Provocative sub-header */}
        <div
          style={{
            fontFamily: SWISS_FONTS.mono,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            color: theme.accent,
            textTransform: 'uppercase',
            marginBottom: 16,
            opacity: headerSpring,
          }}
        >
          SOCIÁLNY RAJ? ANI NÁHODOU.
        </div>

        {/* Big Display Title: ROVNOSŤ V CHUDOBE */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: -3,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          ROVNOSŤ V
          <div
            style={{
              backgroundColor: theme.accent,
              color: '#FFFFFF',
              display: 'inline-block',
              padding: '8px 24px',
              marginLeft: 16,
              transform: `scale(${interpolate(cutSpring, [0, 1], [0.85, 1])})`,
            }}
          >
            CHUDOBE
          </div>
        </div>

        {/* Leveling Scissors / Equalizer Mechanism */}
        <div
          style={{
            marginTop: 40,
            padding: '28px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            border: '2px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            fontFamily: SWISS_FONTS.mono,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.sub, fontSize: 18 }}>
            <span>MECHANIZMUS DUSENIA</span>
            <span style={{ color: theme.accent, fontWeight: 700 }}>KTO VYTŔČA, TOHO OREŽÚ</span>
          </div>

          {/* Leveling animation bar */}
          <div style={{ position: 'relative', height: 80, display: 'flex', alignItems: 'flex-end', gap: 14 }}>
            {[30, 35, 95, 40, 32].map((height, i) => {
              const isPeak = i === 2;
              // If it's the peak (high skill), it gets chopped down by the cutSpring!
              const currentH = isPeak ? interpolate(cutSpring, [0, 1], [95, 38]) : height;

              return (
                <div key={i} style={{ flex: 1, height: `${currentH}%`, backgroundColor: isPeak ? theme.accent : 'rgba(255,255,255,0.2)', borderRadius: 4, transition: 'height 0.1s' }} />
              );
            })}
            {/* Guillotine line */}
            <div
              style={{
                position: 'absolute',
                top: 45,
                left: 0,
                right: 0,
                height: 3,
                backgroundColor: theme.accent,
                borderTop: '2px dashed #FFF',
              }}
            />
          </div>
        </div>

        {/* Departure Board / Brain Drain */}
        <div
          style={{
            marginTop: 40,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            opacity: flightsSpring,
            transform: `translateY(${interpolate(flightsSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: SWISS_FONTS.mono,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 2,
              color: '#FFFFFF',
              borderBottom: '2px solid rgba(255,255,255,0.2)',
              paddingBottom: 8,
              textTransform: 'uppercase',
            }}
          >
            ODCHODY ZO SLOVENSKA (DEPARTURES)
          </div>

          {DEPARTURES.map((dep, idx) => (
            <div
              key={idx}
              style={{
                padding: '20px 24px',
                backgroundColor: 'rgba(255, 85, 0, 0.08)',
                border: '1.5px solid rgba(255, 85, 0, 0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontFamily: SWISS_FONTS.sans, fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
                  {dep.role}
                </div>
                <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 16, color: theme.accent, marginTop: 4 }}>
                  {dep.wage}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 26 }}>➔</span>
                <span style={{ fontFamily: SWISS_FONTS.mono, fontSize: 22, fontWeight: 900, color: '#FFFFFF' }}>
                  {dep.dest}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
