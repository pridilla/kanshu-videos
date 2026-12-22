import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ALIGNED_WORDS, AlignedWord } from './alignmentData';
import { SWISS_FONTS } from './theme';

interface SwissCaptionsProps {
  textColor?: string;
  accentBg?: string;
  accentText?: string;
  badgeBg?: string;
  borderColor?: string;
}

export const SwissCaptions: React.FC<SwissCaptionsProps> = ({
  textColor = '#FFFFFF',
  accentBg = '#F7FF00',
  accentText = '#0A0A0A',
  badgeBg = 'rgba(0, 0, 0, 0.75)',
  borderColor = 'rgba(255, 255, 255, 0.2)',
}) => {
  const frame = useCurrentFrame();
  const currentTime = frame / 60;

  // Determine reference word index
  let referenceIdx = ALIGNED_WORDS.findIndex(
    (w) => currentTime >= w.start && currentTime < w.end
  );

  if (referenceIdx === -1) {
    const nextIdx = ALIGNED_WORDS.findIndex((w) => w.start > currentTime);
    if (nextIdx !== -1) {
      const prevIdx = nextIdx - 1;
      // If previous word ended very recently (< 0.25s), keep previous chunk
      if (prevIdx >= 0 && currentTime - ALIGNED_WORDS[prevIdx].end < 0.25) {
        referenceIdx = prevIdx;
      } else {
        referenceIdx = nextIdx;
      }
    } else {
      referenceIdx = ALIGNED_WORDS.length - 1;
    }
  }

  if (referenceIdx < 0) {
    referenceIdx = 0;
  }

  // Group into dynamic window of 4 words centered around active chunk
  const CHUNK_SIZE = 4;
  const chunkStart = Math.floor(referenceIdx / CHUNK_SIZE) * CHUNK_SIZE;
  const currentChunk = ALIGNED_WORDS.slice(chunkStart, chunkStart + CHUNK_SIZE);

  // Find the active or last spoken word in this chunk so a word is ALWAYS highlighted
  const spokenWordsInChunk = currentChunk.filter((item) => currentTime >= item.start);
  const activeInChunkIdx = spokenWordsInChunk.length > 0 ? spokenWordsInChunk.length - 1 : 0;
  const highlightedGlobalIdx = chunkStart + activeInChunkIdx;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 620, // ~1/3 from the bottom of 1920 (prime eye level, unobstructed)
        left: 60,
        right: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 90,
        pointerEvents: 'none',
        fontFamily: SWISS_FONTS.sans,
      }}
    >
      {/* Mini technical badge */}
      <div
        style={{
          fontFamily: SWISS_FONTS.mono,
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 2,
          color: textColor,
          opacity: 0.6,
          textTransform: 'uppercase',
          marginBottom: 10,
          backgroundColor: 'rgba(0,0,0,0.5)',
          padding: '4px 12px',
          border: `1px solid ${borderColor}`,
          borderRadius: 4,
        }}
      >
        LIVE TRANSCRIPT // CHUNK {Math.floor(referenceIdx / CHUNK_SIZE) + 1}
      </div>

      {/* Main Swiss Caption Pill */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
          padding: '18px 28px',
          backgroundColor: badgeBg,
          border: `2px solid ${borderColor}`,
          borderRadius: 16,
          backdropFilter: 'blur(16px)',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
          width: 960,
          minHeight: 90,
          boxSizing: 'border-box',
        }}
      >
        {currentChunk.map((item, idx) => {
          const globalIdx = chunkStart + idx;
          const isHighlighted = globalIdx === highlightedGlobalIdx;
          const isPast = globalIdx < highlightedGlobalIdx;

          return (
            <span
              key={globalIdx}
              style={{
                fontFamily: SWISS_FONTS.sans,
                fontSize: 42,
                fontWeight: 900,
                letterSpacing: -0.5,
                padding: '8px 16px',
                borderRadius: 8,
                backgroundColor: isHighlighted ? accentBg : 'transparent',
                color: isHighlighted ? accentText : textColor,
                opacity: isHighlighted ? 1 : isPast ? 1 : 0.35,
                boxShadow: isHighlighted ? '0 4px 16px rgba(247, 255, 0, 0.4)' : 'none',
                transition: 'background-color 0.08s ease, color 0.08s ease, opacity 0.08s ease',
                textTransform: 'uppercase',
                display: 'inline-block',
                lineHeight: 1.1,
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
