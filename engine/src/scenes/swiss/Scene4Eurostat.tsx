import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SwissBackground } from './SwissBackground';
import { SCENE_THEMES, SWISS_FONTS } from './theme';

interface LeaderboardItem {
  country: string;
  code: string;
  flag: string;
  gini: number;
  highlight?: boolean;
}

const COUNTRIES: LeaderboardItem[] = [
  { country: 'SLOVENSKO', code: 'SVK', flag: '🇸🇰', gini: 21.2, highlight: true },
  { country: 'SLOVINSKO', code: 'SVN', flag: '🇸🇮', gini: 23.4 },
  { country: 'ČESKO', code: 'CZE', flag: '🇨🇿', gini: 24.8 },
  { country: 'PRIEMER EÚ', code: 'EU27', flag: '🇪🇺', gini: 29.6 },
  { country: 'SPOJENÉ ŠTÁTY', code: 'USA', flag: '🇺🇸', gini: 39.8 },
];

export const Scene4Eurostat: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.eurostat;

  const headerSpring = spring({ frame, fps: 60, config: { damping: 14, stiffness: 180 } });

  return (
    <div style={{ position: 'relative', width: 1080, height: 1920 }}>
      <SwissBackground
        bg={theme.bg}
        gridColor={theme.grid}
        textColor={theme.text}
        accentColor={theme.accent}
        figureNumber="FIG. 04"
        title="EUROSTAT RANKING // INCOME GINI"
        subtitle="EQUALISED DISPOSABLE INCOME DATASET"
      />

      <div
        style={{
          position: 'absolute',
          top: 240,
          left: 80,
          right: 80,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
        }}
      >
        {/* Eurostat Official Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            alignSelf: 'flex-start',
            backgroundColor: theme.accent,
            color: '#FFFFFF',
            padding: '8px 20px',
            fontFamily: SWISS_FONTS.mono,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 20,
            opacity: headerSpring,
          }}
        >
          <span>★</span>
          <span>EUROSTAT OFICIÁLNE DÁTA</span>
        </div>

        {/* Display Title */}
        <div
          style={{
            fontFamily: SWISS_FONTS.sans,
            fontSize: 76,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: -3,
            color: theme.text,
            textTransform: 'uppercase',
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [30, 0])}px)`,
          }}
        >
          NAJROVNEJŠIA<br />
          KRAJINA V EÚ
        </div>

        <div style={{ fontFamily: SWISS_FONTS.mono, fontSize: 17, color: theme.sub, marginTop: 10, textTransform: 'uppercase' }}>
          ČÍM NIŽŠIE ČÍSLO, TÝM VÄČŠIA PRÍJMOVÁ ROVNOSŤ
        </div>

        {/* Leaderboard Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 30 }}>
          {COUNTRIES.map((item, idx) => {
            const rowSpring = spring({
              frame: frame - 20 - idx * 12,
              fps: 60,
              config: { damping: 14, stiffness: 180 },
            });

            // Normalizing width against max Gini 45
            const barWidth = (item.gini / 45) * 100;
            const animatedWidth = interpolate(rowSpring, [0, 1], [0, barWidth]);

            return (
              <div
                key={item.code}
                style={{
                  padding: item.highlight ? '18px 24px' : '14px 20px',
                  backgroundColor: item.highlight ? '#FFFFFF' : 'rgba(0, 0, 0, 0.03)',
                  border: item.highlight ? `3.5px solid ${theme.accent}` : '1.5px solid rgba(0, 0, 0, 0.1)',
                  boxShadow: item.highlight ? '0 16px 40px rgba(0, 56, 255, 0.18)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: rowSpring,
                  transform: `translateX(${interpolate(rowSpring, [0, 1], [-40, 0])}px)`,
                }}
              >
                {/* Row Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 28 }}>{item.flag}</span>
                    <span
                      style={{
                        fontFamily: SWISS_FONTS.sans,
                        fontSize: item.highlight ? 30 : 24,
                        fontWeight: item.highlight ? 900 : 700,
                        color: item.highlight ? theme.accent : theme.text,
                        letterSpacing: -0.5,
                      }}
                    >
                      {item.country}
                    </span>
                    {item.highlight && (
                      <span
                        style={{
                          backgroundColor: '#0038FF',
                          color: '#FFF',
                          fontFamily: SWISS_FONTS.mono,
                          fontSize: 15,
                          fontWeight: 900,
                          padding: '3px 8px',
                          borderRadius: 4,
                        }}
                      >
                        #1 V EURÓPE
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontFamily: SWISS_FONTS.mono,
                      fontSize: item.highlight ? 38 : 28,
                      fontWeight: 900,
                      color: item.highlight ? theme.accent : theme.text,
                    }}
                  >
                    {item.gini.toFixed(1)}
                  </div>
                </div>

                {/* Horizontal Bar */}
                <div style={{ height: item.highlight ? 14 : 10, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 4, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${animatedWidth}%`,
                      backgroundColor: item.highlight ? theme.accent : '#555555',
                      borderRadius: 4,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
