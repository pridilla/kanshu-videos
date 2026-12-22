import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface DialogueWord {
  hanzi: string;
  pinyin: string;
  start: number; // in seconds
  end: number;   // in seconds
  isHighlight?: boolean;
  breakAfter?: boolean;
}

export interface AnimeSpeechBubbleProps {
  tailPosition?: 'left' | 'right' | 'center';
  englishTranslation: string;
  words: DialogueWord[];
  activeStart: number; // in seconds relative to current sequence
  activeEnd: number;   // in seconds relative to current sequence
  yPosition?: number;  // pixel top or bottom offset
  theme?: 'light' | 'dark';
}

export const AnimeSpeechBubble: React.FC<AnimeSpeechBubbleProps> = ({
  englishTranslation,
  words,
  activeStart,
  activeEnd,
  yPosition = 740,
  theme = 'light',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Don't render if outside active range
  if (currentTime < activeStart || currentTime > activeEnd + 0.1) {
    return null;
  }

  // Smooth pop entry animation
  const localFrame = Math.max(0, (currentTime - activeStart) * fps);
  const popSpring = spring({
    frame: localFrame,
    fps,
    config: {
      damping: 14,
      mass: 0.6,
      stiffness: 220,
    },
  });

  const scale = interpolate(popSpring, [0, 1], [0.90, 1]);
  const opacity = interpolate(popSpring, [0, 1], [0, 1]);

  const isDark = theme === 'dark';

  return (
    <div
      style={{
        position: 'absolute',
        top: yPosition,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        pointerEvents: 'none',
        padding: '0 24px',
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      {/* Modern Borderless Rounded Rectangle Card */}
      <div
        style={{
          width: 'max-content',
          maxWidth: '670px',
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.90)' : 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(16px)',
          borderRadius: '22px',
          padding: '16px 24px 14px',
          border: 'none',
          boxShadow: isDark
            ? '0 14px 40px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35)'
            : '0 12px 32px rgba(0, 0, 0, 0.22), 0 3px 8px rgba(0, 0, 0, 0.10)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        {/* Tier 1: Chinese Ruby Hanzi + Pinyin synchronized */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'center',
            rowGap: '6px',
            columnGap: '4px',
            lineHeight: 1.15,
            width: 'max-content',
            maxWidth: '100%',
          }}
        >
          {words.map((w, idx) => {
            const isCurrentlySpoken = currentTime >= w.start && currentTime <= w.end;
            const isSpecialVocab = !!w.isHighlight;

            let hanziColor = isDark ? '#FFFFFF' : '#0F172A';
            let pinyinColor = isDark ? '#94A3B8' : '#475569';
            let bgColor = 'transparent';

            if (isCurrentlySpoken) {
              hanziColor = isDark ? '#000000' : '#B45309';
              pinyinColor = isDark ? '#000000' : '#B45309';
              bgColor = isDark ? '#FACC15' : '#FEF08A';
            } else if (isSpecialVocab) {
              hanziColor = isDark ? '#F87171' : '#DC2626';
              pinyinColor = isDark ? '#FCA5A5' : '#EF4444';
              bgColor = isDark ? 'rgba(239, 68, 68, 0.25)' : 'rgba(254, 226, 226, 0.70)';
            }

            return (
              <React.Fragment key={idx}>
                <ruby
                  style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '2px 6px',
                    borderRadius: '8px',
                    backgroundColor: bgColor,
                    transition: 'background-color 0.05s ease-out',
                  }}
                >
                  {/* Pinyin on top */}
                  <rt
                    style={{
                      fontFamily: 'Roboto, Inter, -apple-system, sans-serif',
                      fontWeight: 700,
                      fontSize: '17px',
                      color: pinyinColor,
                      lineHeight: '19px',
                      userSelect: 'none',
                      letterSpacing: '0.4px',
                    }}
                  >
                    {w.pinyin}
                  </rt>
                  {/* Hanzi below */}
                  <span
                    style={{
                      fontFamily: '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
                      fontWeight: 900,
                      fontSize: '38px',
                      color: hanziColor,
                      letterSpacing: '-0.3px',
                    }}
                  >
                    {w.hanzi}
                  </span>
                </ruby>
                {w.breakAfter && (
                  <div
                    key={`break-${idx}`}
                    style={{ flexBasis: '100%', height: 0, width: 0 }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Tier 2: Large Contextual English Translation Row (No Flag, Bigger Font) */}
        <div
          style={{
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
            borderRadius: '12px',
            padding: '6px 20px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 'fit-content',
            maxWidth: '100%',
          }}
        >
          <span
            style={{
              fontFamily: 'Inter, -apple-system, sans-serif',
              fontWeight: 700,
              fontSize: '23px',
              color: isDark ? '#F8FAFC' : '#1E293B',
              lineHeight: 1.25,
              letterSpacing: '-0.2px',
              textAlign: 'center',
            }}
          >
            {englishTranslation}
          </span>
        </div>
      </div>
    </div>
  );
};
