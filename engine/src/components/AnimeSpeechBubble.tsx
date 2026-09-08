import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface DialogueWord {
  hanzi: string;
  pinyin: string;
  start: number; // in seconds
  end: number;   // in seconds
  isHighlight?: boolean;
}

export interface AnimeSpeechBubbleProps {
  tailPosition?: 'left' | 'right' | 'center';
  englishTranslation: string;
  words: DialogueWord[];
  activeStart: number; // in seconds relative to current sequence
  activeEnd: number;   // in seconds relative to current sequence
  yPosition?: number;  // pixel top or bottom offset
}

export const AnimeSpeechBubble: React.FC<AnimeSpeechBubbleProps> = ({
  tailPosition = 'center',
  englishTranslation,
  words,
  activeStart,
  activeEnd,
  yPosition = 70,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Don't render if outside active range
  if (currentTime < activeStart || currentTime > activeEnd + 0.1) {
    return null;
  }

  // Manga action entry pop
  const localFrame = Math.max(0, (currentTime - activeStart) * fps);
  const popSpring = spring({
    frame: localFrame,
    fps,
    config: {
      damping: 13,
      mass: 0.6,
      stiffness: 220,
    },
  });

  const scale = interpolate(popSpring, [0, 1], [0.85, 1]);
  const opacity = interpolate(popSpring, [0, 1], [0, 1]);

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
        transformOrigin: tailPosition === 'left' ? '25% 100%' : tailPosition === 'right' ? '75% 100%' : '50% 100%',
        filter: 'drop-shadow(0 14px 28px rgba(0, 0, 0, 0.45)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.25))',
      }}
    >
      <div
        style={{
          width: 'fit-content',
          maxWidth: '670px',
          backgroundColor: '#FFFFFF',
          borderRadius: '26px',
          padding: '14px 22px 12px',
          border: '4px solid #18181B', // Classic punchy manga ink border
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
          }}
        >
          {words.map((w, idx) => {
            const isCurrentlySpoken = currentTime >= w.start && currentTime <= w.end;
            const isSpecialVocab = !!w.isHighlight;

            // COLOR LOGIC:
            // 1. Currently spoken word -> Rich amber ink on electric yellow marker box
            // 2. Target keyword (摸鱼) -> High-contrast crimson red
            // 3. Normal words -> Jet Black ink (#18181B)
            let hanziColor = '#18181B';
            let pinyinColor = '#475569';
            let bgColor = 'transparent';

            if (isCurrentlySpoken) {
              hanziColor = '#B45309';
              pinyinColor = '#B45309';
              bgColor = '#FEF08A';
            } else if (isSpecialVocab) {
              hanziColor = '#DC2626';
              pinyinColor = '#EF4444';
              bgColor = 'rgba(254, 226, 226, 0.65)';
            }

            return (
              <ruby
                key={idx}
                style={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '2px 5px',
                  borderRadius: '8px',
                  backgroundColor: bgColor,
                  transition: 'background-color 0.05s ease-out',
                }}
              >
                {/* Pinyin on top - Roboto has flawless Unicode tone diacritic support */}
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
                {/* Hanzi below - Bigger 42px ZCOOL KuaiLe brush strokes */}
                <span
                  style={{
                    fontFamily: '"ZCOOL KuaiLe", "Noto Sans SC", sans-serif',
                    fontWeight: 900,
                    fontSize: '42px',
                    color: hanziColor,
                    letterSpacing: '-0.3px',
                  }}
                >
                  {w.hanzi}
                </span>
              </ruby>
            );
          })}
        </div>

        {/* Tier 2: Centered Contextual English Translation Banner with British Flag */}
        <div
          style={{
            backgroundColor: '#F4F4F5',
            borderRadius: '14px',
            padding: '7px 16px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            border: '2px solid #E4E4E7',
            width: 'fit-content',
            maxWidth: '100%',
          }}
        >
          {/* British Flag SVG Badge */}
          <div
            style={{
              width: '22px',
              height: '15px',
              borderRadius: '3px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              flexShrink: 0,
              display: 'flex',
            }}
          >
            <svg width="22" height="15" viewBox="0 0 60 40" style={{ width: '100%', height: '100%' }}>
              <clipPath id="s">
                <path d="M0,0 v40 h60 v-40 z"/>
              </clipPath>
              <clipPath id="t">
                <path d="M30,20 L60,40 H40 L20,20 H0 L30,40 H20 L0,20 V0 L30,20 L0,0 H10 L30,15 L50,0 H60 L30,20 Z"/>
              </clipPath>
              <g clipPath="url(#s)">
                <path d="M0,0 v40 h60 v-40 z" fill="#012169"/>
                <path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" strokeWidth="6"/>
                <path d="M0,0 L60,40 M60,0 L0,40" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4"/>
                <path d="M30,0 v40 M0,20 h60" stroke="#fff" strokeWidth="10"/>
                <path d="M30,0 v40 M0,20 h60" stroke="#C8102E" strokeWidth="6"/>
              </g>
            </svg>
          </div>

          <span
            style={{
              fontFamily: 'Inter, -apple-system, sans-serif',
              fontWeight: 700,
              fontSize: '17px',
              color: '#18181B',
              lineHeight: 1.25,
              letterSpacing: '-0.2px',
              textAlign: 'center',
            }}
          >
            {englishTranslation}
          </span>
        </div>

        {/* Dynamic Action Manga Bubble Tail */}
        <div
          style={{
            position: 'absolute',
            bottom: '-22px',
            left: tailPosition === 'left' ? '72px' : tailPosition === 'right' ? 'auto' : '50%',
            right: tailPosition === 'right' ? '72px' : 'auto',
            transform: tailPosition === 'center' ? 'translateX(-50%)' : 'none',
            width: '32px',
            height: '24px',
          }}
        >
          <svg width="32" height="24" viewBox="0 0 32 24" fill="none">
            <path
              d="M0 0L16 22L32 0"
              stroke="#18181B"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path
              d="M2 0L16 20L30 0H2Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
