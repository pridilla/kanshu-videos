import React from 'react';
import { AbsoluteFill, Sequence, Video, Audio, staticFile } from 'remotion';
import { AnimeSpeechBubble, DialogueWord } from '../components/AnimeSpeechBubble';

// Exact Sequence Cut Durations matching MiniMax H3 full video renders (24 FPS)
// Cut 1: 5.167s -> 124 frames
// Cut 2: 3.083s -> 74 frames
// Cut 3: 5.917s -> 142 frames
// Cut 4: 5.167s -> 124 frames
// Cut 5: 5.917s -> 142 frames

export const CHICU_CUT_DURATIONS = {
  cut1: 124,
  cut2: 74,
  cut3: 142,
  cut4: 124,
  cut5: 142,
};

export const CHICU_TOTAL_FRAMES =
  CHICU_CUT_DURATIONS.cut1 +
  CHICU_CUT_DURATIONS.cut2 +
  CHICU_CUT_DURATIONS.cut3 +
  CHICU_CUT_DURATIONS.cut4 +
  CHICU_CUT_DURATIONS.cut5; // 606 frames (~25.25s)

// Dialogue Data with word-level phonetic alignment derived via ElevenLabs Scribe STT
const cut1Words: DialogueWord[] = [
  { hanzi: '佳', pinyin: 'jiā', start: 0.34, end: 0.60 },
  { hanzi: '佳！', pinyin: 'jiā', start: 0.60, end: 0.90 },
  { hanzi: '他', pinyin: 'tā', start: 1.30, end: 1.38 },
  { hanzi: '要', pinyin: 'yào', start: 1.38, end: 1.62 },
  { hanzi: '是', pinyin: 'shì', start: 1.62, end: 1.88 },
  { hanzi: '出', pinyin: 'chū', start: 1.88, end: 2.02, isHighlight: true },
  { hanzi: '轨', pinyin: 'guǐ', start: 2.02, end: 2.32, isHighlight: true },
  { hanzi: '了！', pinyin: 'le', start: 2.32, end: 2.44 },
  { hanzi: '我', pinyin: 'wǒ', start: 2.94, end: 3.20 },
  { hanzi: '真', pinyin: 'zhēn', start: 3.20, end: 3.36 },
  { hanzi: '的', pinyin: 'de', start: 3.36, end: 3.60 },
  { hanzi: '必', pinyin: 'bì', start: 3.60, end: 3.70 },
  { hanzi: '须', pinyin: 'xū', start: 3.70, end: 3.90 },
  { hanzi: '喝', pinyin: 'hē', start: 3.90, end: 4.20, isHighlight: true },
  { hanzi: '醋', pinyin: 'cù', start: 4.20, end: 4.50, isHighlight: true },
  { hanzi: '吗？！', pinyin: 'ma', start: 4.50, end: 4.86 },
];

const cut2Words: DialogueWord[] = [
  { hanzi: '哈？！', pinyin: 'hā', start: 0.12, end: 0.32 },
  { hanzi: '你', pinyin: 'nǐ', start: 0.84, end: 1.06 },
  { hanzi: '在', pinyin: 'zài', start: 1.06, end: 1.16 },
  { hanzi: '说', pinyin: 'shuō', start: 1.16, end: 1.28 },
  { hanzi: '什', pinyin: 'shén', start: 1.28, end: 1.54 },
  { hanzi: '么', pinyin: 'me', start: 1.54, end: 1.64 },
  { hanzi: '胡', pinyin: 'hú', start: 1.64, end: 1.80 },
  { hanzi: '话', pinyin: 'huà', start: 1.80, end: 2.10 },
  { hanzi: '呀！', pinyin: 'ya', start: 2.10, end: 2.48 },
];

const cut3WordsPart1: DialogueWord[] = [
  { hanzi: '“吃', pinyin: 'chī', start: 0.38, end: 0.52, isHighlight: true },
  { hanzi: '醋”', pinyin: 'cù', start: 0.52, end: 0.96, isHighlight: true },
  { hanzi: '是', pinyin: 'shì', start: 0.96, end: 1.06 },
  { hanzi: '指', pinyin: 'zhǐ', start: 1.06, end: 1.52 },
  { hanzi: '嫉', pinyin: 'jí', start: 1.52, end: 1.68 },
  { hanzi: '妒！', pinyin: 'dù', start: 1.68, end: 1.70 },
];

const cut3WordsPart2: DialogueWord[] = [
  { hanzi: '唐', pinyin: 'táng', start: 2.28, end: 2.48 },
  { hanzi: '朝', pinyin: 'cháo', start: 2.48, end: 2.66 },
  { hanzi: '宰', pinyin: 'zǎi', start: 2.66, end: 2.88 },
  { hanzi: '相', pinyin: 'xiàng', start: 2.88, end: 3.06 },
  { hanzi: '夫', pinyin: 'fū', start: 3.06, end: 3.22 },
  { hanzi: '人', pinyin: 'rén', start: 3.22, end: 3.36 },
  { hanzi: '的', pinyin: 'de', start: 3.36, end: 3.48 },
  { hanzi: '典', pinyin: 'diǎn', start: 3.48, end: 3.76 },
  { hanzi: '故！', pinyin: 'gù', start: 3.76, end: 3.82 },
  { hanzi: '可', pinyin: 'kě', start: 4.28, end: 4.36 },
  { hanzi: '不', pinyin: 'bù', start: 4.36, end: 4.56 },
  { hanzi: '是', pinyin: 'shì', start: 4.56, end: 4.72 },
  { hanzi: '让', pinyin: 'ràng', start: 4.72, end: 5.00 },
  { hanzi: '你', pinyin: 'nǐ', start: 5.00, end: 5.36 },
  { hanzi: '真', pinyin: 'zhēn', start: 5.36, end: 5.58 },
  { hanzi: '喝！', pinyin: 'hē', start: 5.58, end: 5.72, isHighlight: true },
];

const cut4Words: DialogueWord[] = [
  { hanzi: '咦？！', pinyin: 'yí', start: 0.78, end: 1.00 },
  { hanzi: '他！', pinyin: 'tā', start: 1.60, end: 1.74 },
  { hanzi: '他', pinyin: 'tā', start: 2.62, end: 2.74 },
  { hanzi: '居', pinyin: 'jū', start: 2.74, end: 2.84 },
  { hanzi: '然', pinyin: 'rán', start: 2.84, end: 2.96 },
  { hanzi: '在', pinyin: 'zài', start: 2.96, end: 3.26 },
  { hanzi: '跟', pinyin: 'gēn', start: 3.26, end: 3.42 },
  { hanzi: '别', pinyin: 'bié', start: 3.42, end: 3.46 },
  { hanzi: '的', pinyin: 'de', start: 3.46, end: 3.64 },
  { hanzi: '女', pinyin: 'nǚ', start: 3.64, end: 3.82 },
  { hanzi: '生', pinyin: 'shēng', start: 3.82, end: 3.90 },
  { hanzi: '聊', pinyin: 'liáo', start: 3.90, end: 4.28 },
  { hanzi: '天？！', pinyin: 'tiān', start: 4.28, end: 4.50 },
];

const cut5Words: DialogueWord[] = [
  { hanzi: '吨、', pinyin: 'dūn', start: 0.30, end: 0.65 },
  { hanzi: '吨、', pinyin: 'dūn', start: 0.65, end: 1.02 },
  { hanzi: '吨！', pinyin: 'dūn', start: 1.02, end: 1.06 },
  { hanzi: '我', pinyin: 'wǒ', start: 1.52, end: 1.70 },
  { hanzi: '今', pinyin: 'jīn', start: 1.70, end: 2.04 },
  { hanzi: '天', pinyin: 'tiān', start: 2.04, end: 2.36 },
  { hanzi: '就', pinyin: 'jiù', start: 2.36, end: 2.58 },
  { hanzi: '要', pinyin: 'yào', start: 2.58, end: 2.78 },
  { hanzi: '把', pinyin: 'bǎ', start: 2.78, end: 2.86 },
  { hanzi: '这', pinyin: 'zhè', start: 2.86, end: 3.06 },
  { hanzi: '瓶', pinyin: 'píng', start: 3.06, end: 3.28 },
  { hanzi: '醋', pinyin: 'cù', start: 3.28, end: 3.58, isHighlight: true },
  { hanzi: '全', pinyin: 'quán', start: 3.58, end: 4.00 },
  { hanzi: '吃', pinyin: 'chī', start: 4.00, end: 4.18, isHighlight: true },
  { hanzi: '了！', pinyin: 'le', start: 4.18, end: 4.46 },
];

export const ChicuEpisodeComposition: React.FC = () => {
  const cut1Start = 0;
  const cut2Start = cut1Start + CHICU_CUT_DURATIONS.cut1;
  const cut3Start = cut2Start + CHICU_CUT_DURATIONS.cut2;
  const cut4Start = cut3Start + CHICU_CUT_DURATIONS.cut3;
  const cut5Start = cut4Start + CHICU_CUT_DURATIONS.cut4;

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      {/* Background Ambience Loop */}
      <Audio
        src={staticFile('moyu/ambience.mp3')}
        volume={0.20}
        loop
      />

      {/* ── CUT 1: Maya Urgent Question Hook ── */}
      <Sequence from={cut1Start} durationInFrames={CHICU_CUT_DURATIONS.cut1}>
        <Video
          src={staticFile('chicu/renders/cut1_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio src={staticFile('chicu/sfx_table_slap.mp3')} volume={0.65} />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="If he cheats! Do I REALLY have to drink vinegar?!"
          words={cut1Words}
          activeStart={0.0}
          activeEnd={5.16}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 2: Jia Deadpan Scoff ── */}
      <Sequence from={cut2Start} durationInFrames={CHICU_CUT_DURATIONS.cut2}>
        <Video
          src={staticFile('chicu/renders/cut2_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Huh?! What kind of nonsense are you talking about?!"
          words={cut2Words}
          activeStart={0.0}
          activeEnd={3.08}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 3: Side-Profile Lore Breakdown ── */}
      <Sequence from={cut3Start} durationInFrames={CHICU_CUT_DURATIONS.cut3}>
        <Video
          src={staticFile('chicu/renders/cut3_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* First Half: Definition */}
        <AnimeSpeechBubble
          tailPosition="left"
          englishTranslation="‘Eating vinegar’ means being JEALOUS!"
          words={cut3WordsPart1}
          activeStart={0.0}
          activeEnd={1.95}
          yPosition={740}
        />
        {/* Second Half: Tang Dynasty Lore */}
        <AnimeSpeechBubble
          tailPosition="left"
          englishTranslation="It's a Tang dynasty story! Not an actual drink challenge!"
          words={cut3WordsPart2}
          activeStart={1.95}
          activeEnd={5.91}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 4: Maya Sudden Spotting ── */}
      <Sequence from={cut4Start} durationInFrames={CHICU_CUT_DURATIONS.cut4}>
        <Video
          src={staticFile('chicu/renders/cut4_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Wait?! He! He's chatting with another girl right now?!"
          words={cut4Words}
          activeStart={0.0}
          activeEnd={5.16}
          yPosition={740}
        />
      </Sequence>

      {/* ── CUT 5: Maya Battle Cry Climax ── */}
      <Sequence from={cut5Start} durationInFrames={CHICU_CUT_DURATIONS.cut5}>
        <Video
          src={staticFile('chicu/renders/cut5_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Audio src={staticFile('chicu/sfx_anime_sparkle_punchline.mp3')} volume={0.7} />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Gulp, gulp, gulp! I am going to eat this whole bottle of vinegar today!"
          words={cut5Words}
          activeStart={0.0}
          activeEnd={5.91}
          yPosition={740}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
