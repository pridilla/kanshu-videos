import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  Video,
  Audio,
  staticFile,
  useCurrentFrame,
} from 'remotion';

// Sequence Cut Definitions at 24 FPS (39 frames per clip = ~1.625s)
export const SCENE_DURATION = 39;
export const MEME_CUT_DURATIONS = {
  scene1: SCENE_DURATION, // 风和日丽
  scene2: SCENE_DURATION, // 心旷神怡
  scene3: SCENE_DURATION, // 鸟语花香
  scene4: SCENE_DURATION, // 呆若木鸡
  scene5: SCENE_DURATION, // 鸡飞狗跳
  scene6: SCENE_DURATION, // 走投无路
};

export const MEME_TOTAL_FRAMES = SCENE_DURATION * 6; // 234 frames (~9.75s @ 24 FPS)
export const PART2_START_FRAME = SCENE_DURATION * 3; // Frame 117

interface ChengyuCardProps {
  hanzi: string;
  pinyin: string;
  literal: string;
  meaning: string;
}

const ChengyuCard: React.FC<ChengyuCardProps> = ({
  hanzi,
  pinyin,
  literal,
  meaning,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: '66.7%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: '16px 28px',
        borderRadius: 14,
        width: '86%',
        maxWidth: 580,
        textAlign: 'center',
        zIndex: 50,
      }}
    >
      {/* Pinyin */}
      <div
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 18,
          fontWeight: 700,
          color: '#64748B',
          letterSpacing: 2,
          textTransform: 'uppercase',
          marginBottom: 2,
        }}
      >
        {pinyin}
      </div>

      {/* Hanzi */}
      <div
        style={{
          fontFamily: '"Noto Sans SC", sans-serif',
          fontSize: 48,
          fontWeight: 900,
          color: '#0F172A',
          letterSpacing: 6,
          marginBottom: 4,
        }}
      >
        {hanzi}
      </div>

      {/* Literal Translation */}
      <div
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 16,
          fontWeight: 500,
          color: '#64748B',
          marginBottom: 3,
        }}
      >
        "{literal}"
      </div>

      {/* Actual Non-Literal Meaning */}
      <div
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 20,
          fontWeight: 800,
          color: '#0F172A',
        }}
      >
        Meaning: {meaning}
      </div>
    </div>
  );
};

export const Meme100DaysComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const isPart2 = frame >= PART2_START_FRAME;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {/* ──────────────────────────────────────────────────────────── */}
      {/* VIDEO CUTS + 1 AMBIENT SFX AUDIO TRACK PER SCENE             */}
      {/* ──────────────────────────────────────────────────────────── */}

      {/* Scene 1: 风和日丽 (0 - 39) */}
      <Sequence from={0} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene1_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene1.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="风和日丽"
          pinyin="fēng hé rì lì"
          literal="Gentle breeze and warm sun"
          meaning="Pleasant, sunny weather"
        />
      </Sequence>

      {/* Scene 2: 心旷神怡 (39 - 78) */}
      <Sequence from={SCENE_DURATION} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene2_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene2.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="心旷神怡"
          pinyin="xīn kuàng shén yí"
          literal="Relaxed spirit, carefree mind"
          meaning="Completely at peace"
        />
      </Sequence>

      {/* Scene 3: 鸟语花香 (78 - 117) */}
      <Sequence from={SCENE_DURATION * 2} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene3_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene3.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="鸟语花香"
          pinyin="niǎo yǔ huā xiāng"
          literal="Birds singing, flowers fragrant"
          meaning="Springtime bliss"
        />
      </Sequence>

      {/* Scene 4: 呆若木鸡 (117 - 156) */}
      <Sequence from={SCENE_DURATION * 3} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene4_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene4.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="呆若木鸡"
          pinyin="dāi ruò mù jī"
          literal="Stupefied like a wooden chicken"
          meaning="Brain completely frozen"
        />
      </Sequence>

      {/* Scene 5: 鸡飞狗跳 (156 - 195) */}
      <Sequence from={SCENE_DURATION * 4} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene5_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene5.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="鸡飞狗跳"
          pinyin="jī fēi gǒu tiào"
          literal="Chickens flying, dogs jumping"
          meaning="Total frantic chaos"
        />
      </Sequence>

      {/* Scene 6: 走投无路 (195 - 234) */}
      <Sequence from={SCENE_DURATION * 5} durationInFrames={SCENE_DURATION}>
        <Video
          src={staticFile('content/meme_100days/scene6_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio
          src={staticFile('content/meme_100days/audio/sfx_scene6.mp3')}
          volume={1.0}
        />
        <ChengyuCard
          hanzi="走投无路"
          pinyin="zǒu tóu wú lù"
          literal="No road to go, nowhere to turn"
          meaning="At a complete dead end"
        />
      </Sequence>

      {/* ──────────────────────────────────────────────────────────── */}
      {/* TOP HEADER AT 1/3 OF THE SCREEN (STATIC, WHITE BACKGROUND)   */}
      {/* ──────────────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: '33.3%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '86%',
          maxWidth: 600,
          backgroundColor: '#FFFFFF',
          padding: '16px 24px',
          borderRadius: 14,
          textAlign: 'center',
          zIndex: 60,
        }}
      >
        {!isPart2 ? (
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 24,
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.3,
            }}
          >
            What I thought reading Chinese
            <br />
            <span style={{ color: '#2563EB' }}>after 100 days</span> would feel like:
          </span>
        ) : (
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 24,
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.3,
            }}
          >
            What reading Chinese
            <br />
            <span style={{ color: '#DC2626' }}>after 100 days</span> ACTUALLY feels like:
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};
