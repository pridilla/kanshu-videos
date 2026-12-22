import React from 'react';
import { AbsoluteFill, Sequence, Video, Audio, staticFile } from 'remotion';
import { AnimeSpeechBubble, DialogueWord } from '../components/AnimeSpeechBubble';

// Sequence Cut Definitions at 24 FPS
export const GREEN_HAT_CUT_DURATIONS = {
  cut1: 86,  // 3.60s
  cut2: 96,  // 4.00s
  cut3: 159, // 6.64s
  cut4: 83,  // 3.44s
  cut5: 79,  // 3.28s
};

export const GREEN_HAT_TOTAL_FRAMES =
  GREEN_HAT_CUT_DURATIONS.cut1 +
  GREEN_HAT_CUT_DURATIONS.cut2 +
  GREEN_HAT_CUT_DURATIONS.cut3 +
  GREEN_HAT_CUT_DURATIONS.cut4 +
  GREEN_HAT_CUT_DURATIONS.cut5; // 503 frames (~20.9s)

// Note: In a full production run, these timings would be populated precisely from ElevenLabs JSON.
// Mocking the rough phonetic timings based on durations for the composition template.

const cut1Words: DialogueWord[] = [
  { hanzi: '小', pinyin: 'xiǎo', start: 0.2, end: 0.4 },
  { hanzi: '雅，', pinyin: 'yǎ', start: 0.4, end: 0.8 },
  { hanzi: '你', pinyin: 'nǐ', start: 1.0, end: 1.2 },
  { hanzi: '疯', pinyin: 'fēng', start: 1.2, end: 1.4 },
  { hanzi: '了', pinyin: 'le', start: 1.4, end: 1.6 },
  { hanzi: '吗？！', pinyin: 'ma', start: 1.6, end: 1.8 },
  { hanzi: '绝', pinyin: 'jué', start: 2.0, end: 2.2 },
  { hanzi: '对', pinyin: 'duì', start: 2.2, end: 2.4 },
  { hanzi: '不', pinyin: 'bù', start: 2.4, end: 2.6 },
  { hanzi: '能', pinyin: 'néng', start: 2.6, end: 2.8 },
  { hanzi: '送', pinyin: 'sòng', start: 2.8, end: 3.0 },
  { hanzi: '绿', pinyin: 'lǜ', start: 3.0, end: 3.2, isHighlight: true },
  { hanzi: '帽', pinyin: 'mào', start: 3.2, end: 3.4, isHighlight: true },
  { hanzi: '子！', pinyin: 'zi', start: 3.4, end: 3.6, isHighlight: true },
];

const cut2Words: DialogueWord[] = [
  { hanzi: '为', pinyin: 'wèi', start: 0.5, end: 0.8 },
  { hanzi: '什', pinyin: 'shén', start: 0.8, end: 1.1 },
  { hanzi: '么？', pinyin: 'me', start: 1.1, end: 1.4 },
  { hanzi: '他', pinyin: 'tā', start: 1.8, end: 2.1 },
  { hanzi: '最', pinyin: 'zuì', start: 2.1, end: 2.4 },
  { hanzi: '喜', pinyin: 'xǐ', start: 2.4, end: 2.7 },
  { hanzi: '欢', pinyin: 'huān', start: 2.7, end: 3.0 },
  { hanzi: '绿', pinyin: 'lǜ', start: 3.0, end: 3.3 },
  { hanzi: '色', pinyin: 'sè', start: 3.3, end: 3.6 },
  { hanzi: '啊！', pinyin: 'a', start: 3.6, end: 4.0 },
];

const cut3Words: DialogueWord[] = [
  { hanzi: '在', pinyin: 'zài', start: 1.0, end: 1.3 },
  { hanzi: '中', pinyin: 'zhōng', start: 1.3, end: 1.6 },
  { hanzi: '国，', pinyin: 'guó', start: 1.6, end: 2.0 },
  { hanzi: '‘戴', pinyin: 'dài', start: 2.5, end: 2.8, isHighlight: true },
  { hanzi: '绿', pinyin: 'lǜ', start: 2.8, end: 3.1, isHighlight: true },
  { hanzi: '帽', pinyin: 'mào', start: 3.1, end: 3.4, isHighlight: true },
  { hanzi: '子’', pinyin: 'zi', start: 3.4, end: 3.8, isHighlight: true },
  { hanzi: '的', pinyin: 'de', start: 4.0, end: 4.2 },
  { hanzi: '意', pinyin: 'yì', start: 4.2, end: 4.5 },
  { hanzi: '思', pinyin: 'si', start: 4.5, end: 4.8 },
  { hanzi: '是……', pinyin: 'shì', start: 4.8, end: 5.5 },
  { hanzi: '你', pinyin: 'nǐ', start: 5.8, end: 6.0 },
  { hanzi: '背', pinyin: 'bèi', start: 6.0, end: 6.2 },
  { hanzi: '叛', pinyin: 'pàn', start: 6.2, end: 6.4 },
  { hanzi: '了', pinyin: 'le', start: 6.4, end: 6.5 },
  { hanzi: '他！', pinyin: 'tā', start: 6.5, end: 6.64 },
];

const cut4Words: DialogueWord[] = [
  { hanzi: '啊？！', pinyin: 'a', start: 0.5, end: 1.0 },
  { hanzi: '那', pinyin: 'nà', start: 1.5, end: 1.8 },
  { hanzi: '我', pinyin: 'wǒ', start: 1.8, end: 2.0 },
  { hanzi: '刚', pinyin: 'gāng', start: 2.0, end: 2.2 },
  { hanzi: '刚', pinyin: 'gāng', start: 2.2, end: 2.4 },
  { hanzi: '已', pinyin: 'yǐ', start: 2.4, end: 2.6 },
  { hanzi: '经', pinyin: 'jīng', start: 2.6, end: 2.8 },
  { hanzi: '寄', pinyin: 'jì', start: 2.8, end: 3.0 },
  { hanzi: '出', pinyin: 'chū', start: 3.0, end: 3.2 },
  { hanzi: '去', pinyin: 'qù', start: 3.2, end: 3.3 },
  { hanzi: '了！', pinyin: 'le', start: 3.3, end: 3.44 },
];

const cut5Words: DialogueWord[] = [
  { hanzi: '完', pinyin: 'wán', start: 1.0, end: 1.5 },
  { hanzi: '了，', pinyin: 'le', start: 1.5, end: 2.0 },
  { hanzi: '他', pinyin: 'tā', start: 2.2, end: 2.4 },
  { hanzi: '现', pinyin: 'xiàn', start: 2.4, end: 2.6 },
  { hanzi: '在', pinyin: 'zài', start: 2.6, end: 2.8 },
  { hanzi: '肯', pinyin: 'kěn', start: 2.8, end: 3.0 },
  { hanzi: '定', pinyin: 'dìng', start: 3.0, end: 3.1 },
  { hanzi: '在', pinyin: 'zài', start: 3.1, end: 3.2 },
  { hanzi: '哭。', pinyin: 'kū', start: 3.2, end: 3.28 },
];

export const GreenHatComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      
      {/* ── TOP CURIOSITY BANNER (0-75 frames) ── */}
      <Sequence from={0} durationInFrames={75}>
        <div style={{
          position: 'absolute',
          top: 180,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          zIndex: 50
        }}>
          <div style={{
            backgroundColor: '#DC2626',
            color: 'white',
            padding: '12px 24px',
            fontFamily: 'Inter',
            fontWeight: 800,
            fontSize: '36px',
            textAlign: 'center',
            textTransform: 'uppercase',
            boxShadow: '4px 4px 0px #18181B',
            border: '4px solid #18181B',
            borderRadius: '12px'
          }}>
            WHY YOU NEVER BUY A CHINESE MAN A GREEN HAT 🧢
          </div>
        </div>
      </Sequence>

      {/* ── CUT 1: Jia Panic ── */}
      <Sequence from={0} durationInFrames={GREEN_HAT_CUT_DURATIONS.cut1}>
        <Video
          src={staticFile('green_hat/cut1_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Maya, are you crazy?! You absolutely cannot gift a green hat!"
          words={cut1Words}
          activeStart={0.0}
          activeEnd={3.6}
          yPosition={750}
        />
      </Sequence>

      {/* ── CUT 2: Maya Confusion ── */}
      <Sequence from={GREEN_HAT_CUT_DURATIONS.cut1} durationInFrames={GREEN_HAT_CUT_DURATIONS.cut2}>
        <Video
          src={staticFile('green_hat/cut2_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Why? Green is his favorite color!"
          words={cut2Words}
          activeStart={0.0}
          activeEnd={4.0}
          yPosition={750}
        />
      </Sequence>

      {/* ── CUT 3: The Dark Truth ── */}
      <Sequence
        from={GREEN_HAT_CUT_DURATIONS.cut1 + GREEN_HAT_CUT_DURATIONS.cut2}
        durationInFrames={GREEN_HAT_CUT_DURATIONS.cut3}
      >
        <Video
          src={staticFile('green_hat/cut3_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="In China, 'wearing a green hat' means... you cheated on him!"
          words={cut3Words}
          activeStart={0.0}
          activeEnd={6.64}
          yPosition={750}
        />
      </Sequence>

      {/* ── CUT 4: Maya Horror ── */}
      <Sequence
        from={GREEN_HAT_CUT_DURATIONS.cut1 + GREEN_HAT_CUT_DURATIONS.cut2 + GREEN_HAT_CUT_DURATIONS.cut3}
        durationInFrames={GREEN_HAT_CUT_DURATIONS.cut4}
      >
        <Video
          src={staticFile('green_hat/cut4_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="Ah?! But I just mailed it!"
          words={cut4Words}
          activeStart={0.0}
          activeEnd={3.44}
          yPosition={750}
        />
      </Sequence>

      {/* ── CUT 5: Punchline ── */}
      <Sequence
        from={
          GREEN_HAT_CUT_DURATIONS.cut1 +
          GREEN_HAT_CUT_DURATIONS.cut2 +
          GREEN_HAT_CUT_DURATIONS.cut3 +
          GREEN_HAT_CUT_DURATIONS.cut4
        }
        durationInFrames={GREEN_HAT_CUT_DURATIONS.cut5}
      >
        <Video
          src={staticFile('green_hat/cut5_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <AnimeSpeechBubble
          tailPosition="center"
          englishTranslation="It's over, he's definitely crying right now."
          words={cut5Words}
          activeStart={0.0}
          activeEnd={3.28}
          yPosition={750}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
