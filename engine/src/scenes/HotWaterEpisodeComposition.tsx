import React from 'react';
import { AbsoluteFill, Sequence, Video, Audio, staticFile } from 'remotion';
import { AnimeSpeechBubble, DialogueWord } from '../components/AnimeSpeechBubble';

// Sequence Cut Durations (24 FPS) calibrated with full video length & breathing room:
// Cut 1: 84 frames (3.500s) - Maya Urgent Sick Hook
// Cut 2: 80 frames (3.333s) - Jia Table Slam & Full Glare (speech ends at 2.20s, +1.13s breathing room)
// Cut 3: 96 frames (4.000s) - Maya Disbelief & Questioning
// Cut 4: 144 frames (6.000s) - Jia Fast Hot Water Rant (speech ends at 5.66s, +0.34s breathing room)
// Cut 5: 84 frames (3.500s) - Maya Deadpan Punchline
export const HOT_WATER_CUT_DURATIONS = {
  cut1: 84,
  cut2: 80,
  cut3: 96,
  cut4: 144,
  cut5: 84,
};

export const HOT_WATER_TOTAL_FRAMES =
  HOT_WATER_CUT_DURATIONS.cut1 +
  HOT_WATER_CUT_DURATIONS.cut2 +
  HOT_WATER_CUT_DURATIONS.cut3 +
  HOT_WATER_CUT_DURATIONS.cut4 +
  HOT_WATER_CUT_DURATIONS.cut5; // 488 frames (~20.33s)

// ── CUT 1: Maya Urgent Sick Hook ──
const cut1Words: DialogueWord[] = [
  { hanzi: '头', pinyin: 'tóu', start: 0.36, end: 0.46, isHighlight: true },
  { hanzi: '好', pinyin: 'hǎo', start: 0.46, end: 0.78, isHighlight: true },
  { hanzi: '疼，', pinyin: 'téng', start: 0.78, end: 1.24, isHighlight: true },
  { hanzi: '我', pinyin: 'wǒ', start: 1.76, end: 1.92 },
  { hanzi: '是', pinyin: 'shì', start: 1.92, end: 2.08 },
  { hanzi: '不', pinyin: 'bu', start: 2.08, end: 2.22 },
  { hanzi: '是', pinyin: 'shì', start: 2.22, end: 2.40 },
  { hanzi: '感', pinyin: 'gǎn', start: 2.50, end: 2.60, isHighlight: true },
  { hanzi: '冒', pinyin: 'mào', start: 2.60, end: 2.92, isHighlight: true },
  { hanzi: '了？', pinyin: 'le', start: 2.92, end: 3.14 },
];

// ── CUT 2: Jia Command + Table Slam ──
const cut2Words: DialogueWord[] = [
  { hanzi: '快！', pinyin: 'kuài', start: 0.35, end: 0.75 },
  { hanzi: '趁', pinyin: 'chèn', start: 0.75, end: 0.86 },
  { hanzi: '热', pinyin: 'rè', start: 0.86, end: 1.06 },
  { hanzi: '喝！', pinyin: 'hē', start: 1.06, end: 1.35 },
  { hanzi: '多', pinyin: 'duō', start: 1.50, end: 1.68 },
  { hanzi: '喝', pinyin: 'hē', start: 1.68, end: 1.82, isHighlight: true },
  { hanzi: '热', pinyin: 'rè', start: 1.82, end: 2.00, isHighlight: true },
  { hanzi: '水！', pinyin: 'shuǐ', start: 2.00, end: 2.20, isHighlight: true },
];

// ── CUT 3: Maya Disbelief ──
const cut3WordsPart1: DialogueWord[] = [
  { hanzi: '可', pinyin: 'kě', start: 0.18, end: 0.40 },
  { hanzi: '是，', pinyin: 'shì', start: 0.40, end: 0.60 },
  { hanzi: '这', pinyin: 'zhè', start: 1.02, end: 1.18 },
  { hanzi: '里', pinyin: 'lǐ', start: 1.18, end: 1.30 },
  { hanzi: '面', pinyin: 'miàn', start: 1.30, end: 1.42, breakAfter: true },
  { hanzi: '连', pinyin: 'lián', start: 1.42, end: 1.60 },
  { hanzi: '药', pinyin: 'yào', start: 1.60, end: 1.82, isHighlight: true },
  { hanzi: '都', pinyin: 'dōu', start: 1.82, end: 1.98 },
  { hanzi: '没', pinyin: 'méi', start: 1.98, end: 2.18 },
  { hanzi: '有……', pinyin: 'yǒu', start: 2.18, end: 2.50 },
];

const cut3WordsPart2: DialogueWord[] = [
  { hanzi: '就', pinyin: 'jiù', start: 2.80, end: 3.04 },
  { hanzi: '是', pinyin: 'shì', start: 3.04, end: 3.16 },
  { hanzi: '开', pinyin: 'kāi', start: 3.25, end: 3.40, isHighlight: true },
  { hanzi: '水', pinyin: 'shuǐ', start: 3.40, end: 3.62, isHighlight: true },
  { hanzi: '啊！', pinyin: 'a', start: 3.62, end: 3.85 },
];

// ── CUT 4: Jia Rhythmic Rant ──
const cut4WordsPart1: DialogueWord[] = [
  { hanzi: '头', pinyin: 'tóu', start: 0.40, end: 0.48 },
  { hanzi: '疼，', pinyin: 'téng', start: 0.48, end: 0.78 },
  { hanzi: '喝', pinyin: 'hē', start: 0.80, end: 0.94, isHighlight: true },
  { hanzi: '热', pinyin: 'rè', start: 0.94, end: 1.12, isHighlight: true },
  { hanzi: '水！', pinyin: 'shuǐ', start: 1.12, end: 1.35, isHighlight: true, breakAfter: true },
  { hanzi: '胃', pinyin: 'wèi', start: 1.64, end: 1.88 },
  { hanzi: '疼，', pinyin: 'téng', start: 1.88, end: 2.20 },
  { hanzi: '喝', pinyin: 'hē', start: 2.30, end: 2.50, isHighlight: true },
  { hanzi: '热', pinyin: 'rè', start: 2.50, end: 2.72, isHighlight: true },
  { hanzi: '水！', pinyin: 'shuǐ', start: 2.72, end: 2.95, isHighlight: true },
];

const cut4WordsPart2: DialogueWord[] = [
  { hanzi: '就', pinyin: 'jiù', start: 3.14, end: 3.30 },
  { hanzi: '算', pinyin: 'suàn', start: 3.30, end: 3.44 },
  { hanzi: '你', pinyin: 'nǐ', start: 3.44, end: 3.62 },
  { hanzi: '失', pinyin: 'shī', start: 3.62, end: 3.76, isHighlight: true },
  { hanzi: '恋', pinyin: 'liàn', start: 3.76, end: 3.98, isHighlight: true },
  { hanzi: '了，', pinyin: 'le', start: 3.98, end: 4.15, breakAfter: true },
  { hanzi: '也', pinyin: 'yě', start: 4.36, end: 4.54 },
  { hanzi: '必', pinyin: 'bì', start: 4.54, end: 4.76 },
  { hanzi: '须', pinyin: 'xū', start: 4.76, end: 5.08 },
  { hanzi: '喝', pinyin: 'hē', start: 5.08, end: 5.28, isHighlight: true },
  { hanzi: '热', pinyin: 'rè', start: 5.28, end: 5.50, isHighlight: true },
  { hanzi: '水！', pinyin: 'shuǐ', start: 5.50, end: 5.66, isHighlight: true },
];

// ── CUT 5: Maya Deadpan Punchline ──
const cut5Words: DialogueWord[] = [
  { hanzi: '所', pinyin: 'suǒ', start: 0.25, end: 0.45 },
  { hanzi: '以，', pinyin: 'yǐ', start: 0.45, end: 0.70 },
  { hanzi: '热', pinyin: 'rè', start: 1.25, end: 1.50, isHighlight: true },
  { hanzi: '水', pinyin: 'shuǐ', start: 1.50, end: 1.70, isHighlight: true, breakAfter: true },
  { hanzi: '是', pinyin: 'shì', start: 1.70, end: 1.88 },
  { hanzi: '魔', pinyin: 'mó', start: 1.88, end: 2.10, isHighlight: true },
  { hanzi: '法', pinyin: 'fǎ', start: 2.10, end: 2.26, isHighlight: true },
  { hanzi: '药', pinyin: 'yào', start: 2.26, end: 2.50, isHighlight: true },
  { hanzi: '水', pinyin: 'shuǐ', start: 2.50, end: 2.72, isHighlight: true },
  { hanzi: '吗？！', pinyin: 'ma', start: 2.72, end: 3.10 },
];

export const HotWaterEpisodeComposition: React.FC = () => {
  const cut1Start = 0;
  const cut2Start = cut1Start + HOT_WATER_CUT_DURATIONS.cut1;
  const cut3Start = cut2Start + HOT_WATER_CUT_DURATIONS.cut2;
  const cut4Start = cut3Start + HOT_WATER_CUT_DURATIONS.cut3;
  const cut5Start = cut4Start + HOT_WATER_CUT_DURATIONS.cut4;

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      {/* Background Ambience Loop */}
      <Audio
        src={staticFile('moyu/ambience.mp3')}
        volume={0.08}
        loop
      />

      {/* Chinese Lofi Background Music (Jade Tea Loop) */}
      <Audio
        src={staticFile('chinese_lofi_bgm.mp3')}
        volume={(f) => {
          const fadeIn = Math.min(1, f / 12);
          const fadeOut = Math.min(1, (HOT_WATER_TOTAL_FRAMES - f) / 18);
          return 0.13 * fadeIn * Math.max(0, fadeOut);
        }}
      />

      {/* ── TOP PERSISTENT HOOK BANNER (Full Video) ── */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 90,
          pointerEvents: 'none',
          padding: '0 24px',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(16px)',
            color: '#FEF08A',
            padding: '14px 24px',
            fontFamily: '"Finger Paint", Inter, sans-serif',
            fontSize: '24px',
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            lineHeight: 1.35,
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.40)',
            borderRadius: '18px',
            border: 'none',
            maxWidth: '640px',
          }}
        >
          Learning Chinese became 10x easier with these stories:
        </div>
      </div>

      {/* ── CUT 1: Maya Urgent Sick Hook (84 frames / 3.50s) ── */}
      <Sequence from={cut1Start} durationInFrames={HOT_WATER_CUT_DURATIONS.cut1}>
        <Video
          src={staticFile('hot_water/renders/cut1_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          englishTranslation="My head hurts... did I catch a cold?!"
          words={cut1Words}
          activeStart={0.0}
          activeEnd={3.35}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 2: Jia Deadpan Table Slam (80 frames / 3.33s - full follow-through) ── */}
      <Sequence from={cut2Start} durationInFrames={HOT_WATER_CUT_DURATIONS.cut2}>
        <Video
          src={staticFile('hot_water/renders/cut2_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          englishTranslation="Quick! Drink it while it's hot! Drink more hot water!"
          words={cut2Words}
          activeStart={0.0}
          activeEnd={3.20}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 3: Maya Disbelief (96 frames / 4.00s) ── */}
      <Sequence from={cut3Start} durationInFrames={HOT_WATER_CUT_DURATIONS.cut3}>
        <Video
          src={staticFile('hot_water/renders/cut3_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* First Half: Denial/Puzzled */}
        <AnimeSpeechBubble
          englishTranslation="Wait... there isn't even medicine in this..."
          words={cut3WordsPart1}
          activeStart={0.0}
          activeEnd={2.60}
          yPosition={740}
        />
        {/* Second Half: It's just water */}
        <AnimeSpeechBubble
          englishTranslation="...it's literally just plain hot water?!"
          words={cut3WordsPart2}
          activeStart={2.65}
          activeEnd={3.98}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 4: Jia Fast Hot Water Rant (144 frames / 6.00s - full follow-through) ── */}
      <Sequence from={cut4Start} durationInFrames={HOT_WATER_CUT_DURATIONS.cut4}>
        <Video
          src={staticFile('hot_water/renders/cut4_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Phrase 1: Headache & Stomachache */}
        <AnimeSpeechBubble
          englishTranslation="Headache? Hot water! Stomachache? Hot water!"
          words={cut4WordsPart1}
          activeStart={0.0}
          activeEnd={3.05}
          yPosition={740}
        />
        {/* Phrase 2: The Heartbreak Climax */}
        <AnimeSpeechBubble
          englishTranslation="Even if you get dumped, DRINK HOT WATER!"
          words={cut4WordsPart2}
          activeStart={3.10}
          activeEnd={5.95}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 5: Maya Deadpan Punchline (84 frames / 3.50s) ── */}
      <Sequence from={cut5Start} durationInFrames={HOT_WATER_CUT_DURATIONS.cut5}>
        <Video
          src={staticFile('hot_water/renders/cut5_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          englishTranslation="So... hot water is a magic potion?!"
          words={cut5Words}
          activeStart={0.0}
          activeEnd={3.30}
          yPosition={740}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
