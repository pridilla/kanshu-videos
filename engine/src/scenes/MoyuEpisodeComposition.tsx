import React from 'react';
import { AbsoluteFill, Sequence, Video, Audio, staticFile } from 'remotion';
import { AnimeSpeechBubble, DialogueWord } from '../components/AnimeSpeechBubble';

// Sequence Cut Definitions at 24 FPS
// Cut 1: 40 frames (1.67s)
// Cut 2: 124 frames (5.17s)
// Cut 3: 74 frames (3.08s)
// Cut 4: 158 frames (6.58s)
// Cut 5: 142 frames (5.92s)

export const MOYU_CUT_DURATIONS = {
  cut1: 40,
  cut2: 124,
  cut3: 74,
  cut4: 158,
  cut5: 142,
};

export const MOYU_TOTAL_FRAMES =
  MOYU_CUT_DURATIONS.cut1 +
  MOYU_CUT_DURATIONS.cut2 +
  MOYU_CUT_DURATIONS.cut3 +
  MOYU_CUT_DURATIONS.cut4 +
  MOYU_CUT_DURATIONS.cut5; // 538 frames (~22.42s)

// Dialogue Data with word-level phonetic alignment and translations
const cut1Words: DialogueWord[] = [
  { hanzi: '你', pinyin: 'nǐ', start: 0.0, end: 0.16 },
  { hanzi: '又', pinyin: 'yòu', start: 0.16, end: 0.4 },
  { hanzi: '在', pinyin: 'zài', start: 0.4, end: 0.56 },
  { hanzi: '摸', pinyin: 'mō', start: 0.56, end: 0.8, isHighlight: true },
  { hanzi: '鱼', pinyin: 'yú', start: 0.8, end: 1.12, isHighlight: true },
  { hanzi: '？！', pinyin: '', start: 1.12, end: 1.25 },
];

const cut2WordsPart1: DialogueWord[] = [
  { hanzi: '哇', pinyin: 'wā', start: 0.0, end: 0.36 },
  { hanzi: '啊！', pinyin: 'a', start: 0.36, end: 0.4 },
  { hanzi: '摸……', pinyin: 'mō', start: 1.04, end: 1.84, isHighlight: true },
  { hanzi: '摸', pinyin: 'mō', start: 2.32, end: 2.64, isHighlight: true },
  { hanzi: '鱼？！', pinyin: 'yú', start: 2.64, end: 3.36, isHighlight: true },
];

const cut2WordsPart2: DialogueWord[] = [
  { hanzi: '我', pinyin: 'wǒ', start: 3.76, end: 3.92 },
  { hanzi: '哪', pinyin: 'nǎ', start: 3.92, end: 4.08 },
  { hanzi: '有', pinyin: 'yǒu', start: 4.08, end: 4.24 },
  { hanzi: '摸', pinyin: 'mō', start: 4.24, end: 4.56, isHighlight: true },
  { hanzi: '鱼！', pinyin: 'yú', start: 4.56, end: 4.96, isHighlight: true },
];

const cut3Words: DialogueWord[] = [
  { hanzi: '这', pinyin: 'zhè', start: 0.0, end: 0.16 },
  { hanzi: '里', pinyin: 'lǐ', start: 0.16, end: 0.4 },
  { hanzi: '连', pinyin: 'lián', start: 0.4, end: 0.64 },
  { hanzi: '水', pinyin: 'shuǐ', start: 0.64, end: 0.88 },
  { hanzi: '都', pinyin: 'dōu', start: 0.88, end: 1.12 },
  { hanzi: '没', pinyin: 'méi', start: 1.12, end: 1.36 },
  { hanzi: '有，', pinyin: 'yǒu', start: 1.36, end: 1.6 },
  { hanzi: '哪', pinyin: 'nǎ', start: 1.6, end: 1.84 },
  { hanzi: '来', pinyin: 'lái', start: 1.84, end: 2.08 },
  { hanzi: '的', pinyin: 'de', start: 2.08, end: 2.32 },
  { hanzi: '鱼', pinyin: 'yú', start: 2.32, end: 2.64, isHighlight: true },
  { hanzi: '啊？', pinyin: 'a', start: 2.64, end: 2.88 },
];

const cut4WordsPart1: DialogueWord[] = [
  { hanzi: '傻', pinyin: 'shǎ', start: 0.0, end: 0.48 },
  { hanzi: '瓜，', pinyin: 'guā', start: 0.48, end: 0.64 },
  { hanzi: '摸', pinyin: 'mō', start: 1.04, end: 1.36, isHighlight: true },
  { hanzi: '鱼', pinyin: 'yú', start: 1.36, end: 1.52, isHighlight: true },
  { hanzi: '的', pinyin: 'de', start: 1.52, end: 1.68 },
  { hanzi: '意', pinyin: 'yì', start: 1.68, end: 1.96 },
  { hanzi: '思', pinyin: 'si', start: 1.96, end: 2.24 },
  { hanzi: '是——', pinyin: 'shì', start: 2.24, end: 2.68 },
];

const cut4WordsPart2: DialogueWord[] = [
  { hanzi: '不', pinyin: 'bù', start: 2.88, end: 3.04 },
  { hanzi: '认', pinyin: 'rèn', start: 3.04, end: 3.36 },
  { hanzi: '真', pinyin: 'zhēn', start: 3.36, end: 3.68 },
  { hanzi: '学', pinyin: 'xué', start: 3.68, end: 3.96 },
  { hanzi: '习，', pinyin: 'xí', start: 3.96, end: 4.24 },
  { hanzi: '偷', pinyin: 'tōu', start: 4.56, end: 5.12 },
  { hanzi: '偷', pinyin: 'tōu', start: 5.12, end: 5.36 },
  { hanzi: '偷', pinyin: 'tōu', start: 5.36, end: 5.44 },
  { hanzi: '懒！', pinyin: 'lǎn', start: 5.44, end: 6.0 },
];

const cut5WordsPart1: DialogueWord[] = [
  { hanzi: '我……', pinyin: 'wǒ', start: 0.0, end: 0.64 },
  { hanzi: '我', pinyin: 'wǒ', start: 0.96, end: 1.04 },
  { hanzi: '这', pinyin: 'zhè', start: 1.04, end: 1.2 },
  { hanzi: '不', pinyin: 'bú', start: 1.2, end: 1.36 },
  { hanzi: '是', pinyin: 'shì', start: 1.36, end: 1.52 },
  { hanzi: '偷', pinyin: 'tōu', start: 1.52, end: 1.76 },
  { hanzi: '懒！', pinyin: 'lǎn', start: 1.76, end: 2.36 },
];

const cut5WordsPart2: DialogueWord[] = [
  { hanzi: '我', pinyin: 'wǒ', start: 2.72, end: 2.88 },
  { hanzi: '的', pinyin: 'de', start: 2.88, end: 3.04 },
  { hanzi: '大', pinyin: 'dà', start: 3.04, end: 3.28 },
  { hanzi: '脑', pinyin: 'nǎo', start: 3.28, end: 3.68 },
  { hanzi: '在……', pinyin: 'zài', start: 3.68, end: 4.48 },
  { hanzi: '休', pinyin: 'xiū', start: 4.8, end: 5.2 },
  { hanzi: '息！', pinyin: 'xi', start: 5.2, end: 5.68 },
];

export const MoyuEpisodeComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      {/* Background Ambience Loop */}
      <Audio
        src={staticFile('moyu/ambience.mp3')}
        volume={0.25}
        loop
      />

      {/* ── CUT 1: Jia Accusation Hook ── */}
      <Sequence from={0} durationInFrames={MOYU_CUT_DURATIONS.cut1}>
        <Video
          src={staticFile('moyu/cut1.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="You're touching fish (slacking off) AGAIN?!"
          words={cut1Words}
          activeStart={0.0}
          activeEnd={1.65}
          yPosition={70}
        />
      </Sequence>

      {/* ── CUT 2: Maya Panic Phone Slam ── */}
      <Sequence from={MOYU_CUT_DURATIONS.cut1} durationInFrames={MOYU_CUT_DURATIONS.cut2}>
        <Video
          src={staticFile('moyu/cut2.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Sentence 1: Panic reaction */}
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Whoa! Touch... touching fish?!"
          words={cut2WordsPart1}
          activeStart={0.0}
          activeEnd={3.5}
          yPosition={70}
        />
        {/* Sentence 2: Denial */}
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="When was I touching fish?!"
          words={cut2WordsPart2}
          activeStart={3.6}
          activeEnd={5.15}
          yPosition={70}
        />
      </Sequence>

      {/* ── CUT 3: Maya Literal Search ── */}
      <Sequence
        from={MOYU_CUT_DURATIONS.cut1 + MOYU_CUT_DURATIONS.cut2}
        durationInFrames={MOYU_CUT_DURATIONS.cut3}
      >
        <Video
          src={staticFile('moyu/cut3.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="There isn't even water here, where would a fish come from?!"
          words={cut3Words}
          activeStart={0.0}
          activeEnd={3.05}
          yPosition={70}
        />
      </Sequence>

      {/* ── CUT 4: Two-Shot Explanation ── */}
      <Sequence
        from={MOYU_CUT_DURATIONS.cut1 + MOYU_CUT_DURATIONS.cut2 + MOYU_CUT_DURATIONS.cut3}
        durationInFrames={MOYU_CUT_DURATIONS.cut4}
      >
        <Video
          src={staticFile('moyu/cut4.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Phrase 1: The setup */}
        <AnimeSpeechBubble
          tailPosition="left"
          englishTranslation="Silly, 'touching fish' means—"
          words={cut4WordsPart1}
          activeStart={0.0}
          activeEnd={2.75}
          yPosition={70}
        />
        {/* Phrase 2: The definition */}
        <AnimeSpeechBubble
          tailPosition="left"
          englishTranslation="Secretly slacking off and not studying!"
          words={cut4WordsPart2}
          activeStart={2.85}
          activeEnd={6.55}
          yPosition={70}
        />
      </Sequence>

      {/* ── CUT 5: Maya Proud Punchline ── */}
      <Sequence
        from={
          MOYU_CUT_DURATIONS.cut1 +
          MOYU_CUT_DURATIONS.cut2 +
          MOYU_CUT_DURATIONS.cut3 +
          MOYU_CUT_DURATIONS.cut4
        }
        durationInFrames={MOYU_CUT_DURATIONS.cut5}
      >
        <Video
          src={staticFile('moyu/cut5.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Part 1: Denial */}
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="I'm... I'm not slacking off!"
          words={cut5WordsPart1}
          activeStart={0.0}
          activeEnd={2.55}
          yPosition={65}
        />
        {/* Part 2: Excuse punchline */}
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="My brain is just taking a rest!"
          words={cut5WordsPart2}
          activeStart={2.65}
          activeEnd={5.85}
          yPosition={65}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
