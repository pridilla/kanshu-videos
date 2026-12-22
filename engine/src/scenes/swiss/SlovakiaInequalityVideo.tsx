import React from 'react';
import { Audio, interpolate, Series, staticFile, useCurrentFrame } from 'remotion';
import { Scene1Hook } from './Scene1Hook';
import { Scene2Interrupt } from './Scene2Interrupt';
import { Scene3Gini } from './Scene3Gini';
import { Scene4Eurostat } from './Scene4Eurostat';
import { Scene5BrainDrain } from './Scene5BrainDrain';
import { Scene6Politicians } from './Scene6Politicians';
import { Scene7CTA } from './Scene7CTA';
import { SwissCaptions } from './SwissCaptions';
import { NahorWatermark } from './NahorWatermark';

export const SWISS_TOTAL_FRAMES = 3163;
export const SWISS_FPS = 60;

export const SlovakiaInequalityVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Dynamic theme for watermark based on scene background color
  // Scene 2 (frames 250..539) is Yellow -> dark watermark
  // Scene 4 (frames 899..1550) is Milk White -> dark watermark
  // All other scenes are Dark or Red -> light watermark
  const watermarkTheme: 'light' | 'dark' =
    (frame >= 250 && frame < 539) || (frame >= 899 && frame < 1550) ? 'dark' : 'light';

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        backgroundColor: '#000000',
        overflow: 'hidden',
        transform: 'scale(1.018)',
        transformOrigin: 'center center',
        filter: 'contrast(1.015) saturate(1.02)',
      }}
    >
      {/* 1. Voiceover Audio Track */}
      <Audio src={staticFile('slovakia_inequality/audio.mp3')} />

      {/* 2. Background Music Track (Phase-shifted by 36 frames, -17 dB with 2.0s fade out) */}
      <Audio
        src={staticFile('slovakia_inequality/bg_music.mp3')}
        startFrom={36}
        volume={(f) => {
          const fadeStart = SWISS_TOTAL_FRAMES - 120; // Last 2 seconds (120 frames @ 60fps)
          if (f > fadeStart) {
            return interpolate(f, [fadeStart, SWISS_TOTAL_FRAMES], [0.14, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
          }
          return 0.14;
        }}
      />

      {/* 3. Sequential Swiss Scenes */}
      <Series>
        {/* Scene 1: The Provocative Hook (starts immediately at 0.14s) */}
        <Series.Sequence durationInFrames={250}>
          <Scene1Hook />
        </Series.Sequence>

        {/* Scene 2: Pattern Interrupt / Subversion (5.36s - 10.18s) */}
        <Series.Sequence durationInFrames={289}>
          <Scene2Interrupt />
        </Series.Sequence>

        {/* Scene 3: Gini Scale Infographic (10.18s - 16.18s) */}
        <Series.Sequence durationInFrames={360}>
          <Scene3Gini />
        </Series.Sequence>

        {/* Scene 4: Eurostat Leaderboard (16.18s - 27.02s) */}
        <Series.Sequence durationInFrames={651}>
          <Scene4Eurostat />
        </Series.Sequence>

        {/* Scene 5: Egalitarian Trap & Brain Drain (27.02s - 37.32s) */}
        <Series.Sequence durationInFrames={618}>
          <Scene5BrainDrain />
        </Series.Sequence>

        {/* Scene 6: The Political Lie (37.32s - 48.08s) */}
        <Series.Sequence durationInFrames={645}>
          <Scene6Politicians />
        </Series.Sequence>

        {/* Scene 7: Call to Action / Split Debate (48.08s - 53.90s) */}
        <Series.Sequence durationInFrames={350}>
          <Scene7CTA />
        </Series.Sequence>
      </Series>

      {/* 4. Global Synchronized Swiss Captions */}
      <SwissCaptions />

      {/* 5. Persistent nahor.sk Watermark Corner Bug */}
      <div
        style={{
          position: 'absolute',
          top: 110,
          right: 68,
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          pointerEvents: 'none',
        }}
      >
        <NahorWatermark theme={watermarkTheme} size={48} />
      </div>
    </div>
  );
};
