import React from 'react';
import { AbsoluteFill, Img, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AnimeSpeechBubble, DialogueWord } from '../components/AnimeSpeechBubble';

export const SMASH_CUT_SHOT1A_FRAMES = 20; // 0.83s weary tea stare
export const SMASH_CUT_SHOT1B_FRAMES = 93; // 3.875s dialogue
export const SMASH_CUT_TOTAL_FRAMES = SMASH_CUT_SHOT1A_FRAMES + SMASH_CUT_SHOT1B_FRAMES; // 113 frames (4.71s)

const AUDIO_RMS_24FPS: number[] = [
  0.31, 0.62, 0.41, 0.38, 0.41, 0.48, 0.27, 0.23, 0.15, 0.20,
  0.14, 0.13, 0.05, 0.15, 0.19, 0.18, 0.21, 0.19, 0.07, 0.11,
  0.12, 0.31, 0.10, 0.19, 0.80, 0.96, 0.62, 0.34, 0.36, 0.57,
  0.91, 0.94, 0.70, 0.06, 0.27, 0.40, 0.40, 0.75, 0.77, 0.65,
  0.58, 0.56, 0.55, 0.49, 0.46, 0.28, 0.15, 0.14, 0.09, 0.08,
  0.04, 0.16, 0.10, 0.16, 0.13, 0.16, 0.16, 0.13, 0.14, 0.49,
  0.45, 0.48, 0.40, 0.64, 0.49, 0.46, 0.51, 0.52, 0.37, 0.86,
  0.22, 0.34, 1.00, 0.86, 0.66, 0.68, 0.74, 0.86, 0.75, 0.85,
  0.80, 0.79, 0.81, 0.78, 0.70, 0.61, 0.45, 0.33, 0.27, 0.17,
  0.22, 0.24, 0.21
];

const cut1Words: DialogueWord[] = [
  { hanzi: '头', pinyin: 'tóu', start: 1.00, end: 1.25, isHighlight: true },
  { hanzi: '好', pinyin: 'hǎo', start: 1.25, end: 1.55, isHighlight: true },
  { hanzi: '疼，', pinyin: 'téng', start: 1.55, end: 1.95, isHighlight: true },
  { hanzi: '我', pinyin: 'wǒ', start: 2.45, end: 2.65 },
  { hanzi: '是', pinyin: 'shì', start: 2.65, end: 2.80 },
  { hanzi: '不', pinyin: 'bù', start: 2.80, end: 2.95 },
  { hanzi: '是', pinyin: 'shì', start: 2.95, end: 3.10 },
  { hanzi: '感', pinyin: 'gǎn', start: 3.10, end: 3.35, isHighlight: true },
  { hanzi: '冒', pinyin: 'mào', start: 3.35, end: 3.55, isHighlight: true },
  { hanzi: '了？', pinyin: 'le', start: 3.55, end: 3.85 },
];

export const HotWaterAnimeSmashCut: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
      {/* Ambience Track */}
      <Audio src={staticFile('moyu/ambience.mp3')} volume={0.15} loop />

      {/* ── SHOT 1A: Setup / Weary Stare (Pose A) ── */}
      <Sequence from={0} durationInFrames={SMASH_CUT_SHOT1A_FRAMES}>
        <Img
          src={staticFile('hot_water/maya_pose_a.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </Sequence>

      {/* ── SHOT 1B: Instant Anime Smash Cut to Headache MCU ── */}
      <Sequence from={SMASH_CUT_SHOT1A_FRAMES} durationInFrames={SMASH_CUT_SHOT1B_FRAMES}>
        <DialogueShot />
      </Sequence>
    </AbsoluteFill>
  );
};

const DialogueShot: React.FC = () => {
  const frame = useCurrentFrame();

  // 12 FPS Stepped mouth flaps
  const steppedFrame = Math.floor(frame / 2) * 2;
  const energy = AUDIO_RMS_24FPS[steppedFrame] ?? 0;

  let mouthCel = 'maya_mcu_closed.jpg';
  if (energy >= 0.50) {
    mouthCel = 'maya_mcu_open.jpg';
  } else if (energy >= 0.18) {
    mouthCel = 'maya_mcu_half.jpg';
  }

  // Comedic screen vibration on "头好疼" shock
  let shakeY = 0;
  let shakeX = 0;
  if (frame >= 24 && frame <= 32) {
    const decay = (32 - frame) / 8;
    shakeY = Math.sin(frame * 2.5) * 6 * decay;
    shakeX = Math.cos(frame * 3.1) * 4 * decay;
  }

  return (
    <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
      {/* Dialogue Audio */}
      <Audio src={staticFile('hot_water/cut1_maya_v2.mp3')} volume={1.0} />

      {/* Smash cut impact SFX */}
      <Audio src={staticFile('chicu/sfx_anime_gasp_shock.mp3')} volume={0.4} />

      {/* Cel Image */}
      <Img
        src={staticFile(`hot_water/${mouthCel}`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Speech Bubble */}
      <AnimeSpeechBubble
        tailPosition="center"
        englishTranslation="My head hurts... did I catch a cold?"
        words={cut1Words}
        activeStart={0.9}
        activeEnd={3.85}
        yPosition={760}
      />
    </AbsoluteFill>
  );
};
