import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  Video,
  Audio,
  staticFile,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  Img,
} from 'remotion';
import { FONTS } from '../shared/constants';
import { ChineseBackground } from '../components/ChineseBackground';
import { FloatingParticles } from '../components/Icons';
import { RealtimeCaptions, AlignedWord } from '../components/RealtimeCaptions';

// Alignment Data
import scene01Align from '../../public/maodun/scene01_alignment.json';
import scene02Align from '../../public/maodun/scene02_alignment.json';
import scene03Align from '../../public/maodun/scene03_alignment.json';
import scene04Align from '../../public/maodun/scene04_alignment.json';
import scene05Align from '../../public/maodun/scene05_alignment.json';

// Clean phonetic STT transcriptions for educational subtitles
const cleanWords = (words: Array<{ word: string; start: number; end: number }>): AlignedWord[] => {
  return words.map((w) => ({
    ...w,
    word: w.word
      .replace(/\bmaul\b/gi, 'máo')
      .replace(/\bdun\b/gi, 'dùn')
      .replace(/\bmaodun\b/gi, 'máodùn')
      .replace(/kanxu\.app/gi, 'kanshu.app'),
  }));
};

// Scene Frame Durations (at 60 FPS)
export const SCENE_DURATIONS = {
  scene1: Math.round(scene01Align.trimmed_duration * 60), // 228 frames (3.80s)
  scene2: Math.round(scene02Align.trimmed_duration * 60), // 275 frames (4.58s)
  scene3: Math.round(scene03Align.trimmed_duration * 60), // 709 frames (11.82s)
  scene4: Math.round(scene04Align.trimmed_duration * 60), // 382 frames (6.36s)
  scene5: Math.round(scene05Align.trimmed_duration * 60), // 138 frames (2.30s)
};

export const MAODUN_TOTAL_FRAMES =
  SCENE_DURATIONS.scene1 +
  SCENE_DURATIONS.scene2 +
  SCENE_DURATIONS.scene3 +
  SCENE_DURATIONS.scene4 +
  SCENE_DURATIONS.scene5;

// ── CANONICAL ROTATING DASHED SPOTLIGHT COMPONENT ─────────────────────────────
const DynamicSmoothSpotlight: React.FC<{
  x: number;
  y: number;
  radius?: number;
  frame: number;
  isDarkMode?: boolean;
}> = ({ x, y, radius = 130, frame, isDarkMode = false }) => {
  const rotation = (frame * 0.8) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <svg
        width={radius * 2 + 40}
        height={radius * 2 + 40}
        viewBox={`0 0 ${radius * 2 + 40} ${radius * 2 + 40}`}
        style={{
          transform: `rotate(${rotation}deg)`,
        }}
      >
        <circle
          cx={radius + 20}
          cy={radius + 20}
          r={radius}
          fill="none"
          stroke={isDarkMode ? '#FFFFFF' : '#0F172A'}
          strokeWidth="7"
          strokeDasharray="22 14"
          filter={
            isDarkMode
              ? 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.95)) drop-shadow(0 6px 20px rgba(59, 130, 246, 0.5))'
              : 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.95)) drop-shadow(0 6px 20px rgba(15, 23, 42, 0.5))'
          }
        />
      </svg>
    </div>
  );
};

// ── SHOCKWAVE RING FOR PARABLE CLASH ──────────────────────────────────────────
const ShockwaveRing: React.FC<{
  triggerFrame: number;
  frame: number;
  x?: number;
  y?: number;
  color?: string;
}> = ({ triggerFrame, frame, x = 540, y = 460, color = '#FF6F59' }) => {
  const { fps } = useVideoConfig();
  const relFrame = frame - triggerFrame;
  if (relFrame < 0 || relFrame > 45) return null;

  const progress = spring({
    frame: relFrame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const radius = interpolate(progress, [0, 1], [40, 520]);
  const opacity = interpolate(progress, [0, 0.3, 1], [0.9, 0.6, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x,
        width: radius * 2,
        height: radius * 2,
        borderRadius: '50%',
        border: `5px solid ${color}`,
        transform: 'translate(-50%, -50%)',
        opacity,
        pointerEvents: 'none',
        zIndex: 55,
        boxShadow: `0 0 35px ${color}`,
      }}
    />
  );
};

// ── CANONICAL ORGANIC CENTER TAG & CAT FLIPBOOK COMPONENT ──────────────────────
const OrganicCenterTag: React.FC<{
  emoji: string;
  radical: string;
  pinyin: string;
  translation: string;
  catImages: string[];
  frame: number;
  enterFrame: number;
  exitFrame?: number;
  isDarkMode?: boolean;
}> = ({
  emoji,
  radical,
  pinyin,
  translation,
  catImages,
  frame,
  enterFrame,
  exitFrame = 99999,
  isDarkMode = false,
}) => {
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 16, mass: 0.7, stiffness: 160 },
  });

  const exitSpring = spring({
    frame: Math.max(0, frame - exitFrame),
    fps,
    config: { damping: 16, mass: 0.7, stiffness: 160 },
  });

  const enterX =
    enterFrame === 0
      ? 0
      : interpolate(enterSpring, [0, 1], [-1400, 0], {
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
  const exitX =
    frame >= exitFrame
      ? interpolate(exitSpring, [0, 1], [0, 1400], {
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        })
      : 0;

  const currentX = enterX + exitX;
  const driftY = Math.sin((frame - enterFrame) * 0.08) * 1.5;
  const tiltAngle = (currentX / 1400) * 8;

  const flipSpeed = 22; // ~2.7 fps calm hand-drawn doodle cadence
  const relativeFrame = Math.max(0, frame - enterFrame);
  const cycleIndex = Math.floor(relativeFrame / flipSpeed) % catImages.length;
  const currentCatSrc = catImages[cycleIndex];

  if (frame < enterFrame || (frame >= exitFrame && exitSpring >= 0.99)) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 760,
        left: '50%',
        transform: `translateX(calc(-50% + ${currentX}px)) translateY(${driftY}px) rotate(${tiltAngle}deg)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        zIndex: 90,
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {/* Dark Pill Tag */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#1E293B' : '#0F172A',
          color: '#FFFFFF',
          padding: '12px 36px',
          borderRadius: 28,
          boxShadow: isDarkMode
            ? '0 20px 50px rgba(0, 0, 0, 0.7)'
            : '0 16px 40px rgba(15, 23, 42, 0.45)',
          border: isDarkMode
            ? '2px solid #FF6F59'
            : '2px solid rgba(255, 111, 89, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 40 }}>{emoji}</span>
          <span
            style={{
              fontFamily: '"Noto Sans SC", sans-serif',
              fontSize: 38,
              fontWeight: 900,
              color: '#FFFFFF',
            }}
          >
            {radical}
          </span>
          <span
            style={{
              fontFamily: 'Roboto, sans-serif',
              fontSize: 26,
              fontWeight: 700,
              color: '#94A3B8',
              fontStyle: 'italic',
            }}
          >
            ({pinyin})
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 26,
            fontWeight: 800,
            color: '#FF6F59',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          {translation}
        </div>
      </div>

      {/* Flipbook Cat Mascot */}
      {currentCatSrc && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 8,
          }}
        >
          <Img
            src={staticFile(currentCatSrc)}
            alt="Cat Doodle"
            style={{
              height: 480,
              width: 'auto',
              objectFit: 'contain',
              filter: isDarkMode
                ? 'invert(1) brightness(1.8) drop-shadow(0 0 30px rgba(255, 255, 255, 0.4))'
                : 'drop-shadow(0 14px 28px rgba(15, 23, 42, 0.18))',
            }}
          />
        </div>
      )}
    </div>
  );
};

// ── SCENE 1: FRONT HOST VIDEO (HOOK) ──────────────────────────────────────────
const Scene01Host: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Video
        src={staticFile('maodun/scene01_host.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <RealtimeCaptions
        words={cleanWords(scene01Align.words)}
        positionBottom={260}
      />
    </AbsoluteFill>
  );
};

// ── SCENE 2: THE INDIVIDUAL WORDS (矛 máo — SPEAR, 盾 dùn — SHIELD) ───────────
const Scene02Words: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase timings within Scene 2 (275 frames total)
  // 0 - 72: "Mao dun."
  // 72 - 174: "Mao means spear."
  // 174 - 275: "Dun means shield."
  const isPhase2A = frame < 72;
  const isPhase2B = frame >= 72 && frame < 174;
  const isPhase2C = frame >= 174;

  const shiftSpring = spring({
    frame: Math.max(0, frame - 72),
    fps,
    config: { damping: 15, mass: 0.8, stiffness: 140 },
  });

  const shiftToDunSpring = spring({
    frame: Math.max(0, frame - 174),
    fps,
    config: { damping: 15, mass: 0.8, stiffness: 140 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      <ChineseBackground
        frame={frame}
        lessonTotalFrames={SCENE_DURATIONS.scene2}
        isDarkMode={false}
      />
      <FloatingParticles count={15} color="#FF6F59" />

      {/* Main Character Stage (No Headers) */}
      <div
        style={{
          position: 'absolute',
          top: 380,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          height: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 40,
        }}
      >
        {/* Phase 2A: Both characters side by side */}
        {isPhase2A && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
            <div
              style={{
                fontSize: 210,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#0F172A',
                textShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
              }}
            >
              矛
            </div>
            <div
              style={{
                fontSize: 210,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#0F172A',
                textShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
              }}
            >
              盾
            </div>
          </div>
        )}

        {/* Phase 2B: 矛 centered & highlighted */}
        {isPhase2B && (
          <>
            <div
              style={{
                fontSize: 220,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FF6F59',
                textShadow: '0 16px 50px rgba(255, 111, 89, 0.45)',
                transform: `scale(${interpolate(shiftSpring, [0, 1], [0.9, 1.0])})`,
              }}
            >
              矛
            </div>
            <DynamicSmoothSpotlight
              x={540}
              y={160}
              radius={135}
              frame={frame}
              isDarkMode={false}
            />
          </>
        )}

        {/* Phase 2C: 盾 centered & highlighted */}
        {isPhase2C && (
          <>
            <div
              style={{
                fontSize: 220,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FF6F59',
                textShadow: '0 16px 50px rgba(255, 111, 89, 0.45)',
                transform: `scale(${interpolate(shiftToDunSpring, [0, 1], [0.9, 1.0])})`,
              }}
            >
              盾
            </div>
            <DynamicSmoothSpotlight
              x={540}
              y={160}
              radius={135}
              frame={frame}
              isDarkMode={false}
            />
          </>
        )}
      </div>

      {/* Organic Tags for individual words & final word */}
      <OrganicCenterTag
        emoji="⚔️"
        radical="矛盾"
        pinyin="máodùn"
        translation="CONTRADICTION"
        catImages={['cats/maodun/cat_maodun_f1.png', 'cats/maodun/cat_maodun_f2.png']}
        frame={frame}
        enterFrame={0}
        exitFrame={72}
        isDarkMode={false}
      />

      <OrganicCenterTag
        emoji="🗡️"
        radical="矛"
        pinyin="máo"
        translation="SPEAR"
        catImages={['cats/maodun/cat_spear_f1.png', 'cats/maodun/cat_spear_f2.png']}
        frame={frame}
        enterFrame={72}
        exitFrame={174}
        isDarkMode={false}
      />

      <OrganicCenterTag
        emoji="🛡️"
        radical="盾"
        pinyin="dùn"
        translation="SHIELD"
        catImages={['cats/maodun/cat_shield_f1.png', 'cats/maodun/cat_shield_f2.png']}
        frame={frame}
        enterFrame={174}
        exitFrame={275}
        isDarkMode={false}
      />

      {/* Subtitles */}
      <RealtimeCaptions
        words={cleanWords(scene02Align.words)}
        positionBottom={260}
      />
    </AbsoluteFill>
  );
};

// ── SCENE 3: THE ANCIENT PARABLE (STORY & PARADOX CLASH) ─────────────────────
const Scene03Parable: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase timings within Scene 3 (709 frames total)
  // 0 - 132: "A merchant once boasted in your marketplace,"
  // 132 - 276: "'My máo can pierce any shield.'"
  // 276 - 390: "'My dùn can block any spear.'"
  // 390 - 564: "Then someone in the crowd asked just one question,"
  // 564 - 709: "'What happens when your máo hits your dùn?'"
  const isPhase3A = frame < 132;
  const isPhase3B = frame >= 132 && frame < 276;
  const isPhase3C = frame >= 276 && frame < 390;
  const isPhase3D = frame >= 390 && frame < 564;
  const isPhase3E = frame >= 564;

  // Collision animation for 3E
  const clashProgress = spring({
    frame: Math.max(0, frame - 564),
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 220 },
  });

  const maoClashX = interpolate(clashProgress, [0, 1], [320, 470]);
  const dunClashX = interpolate(clashProgress, [0, 1], [760, 610]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A' }}>
      <ChineseBackground
        frame={frame}
        lessonTotalFrames={SCENE_DURATIONS.scene3}
        isDarkMode={true}
      />
      <FloatingParticles count={18} color="#60A5FA" />

      {/* Main Character Stage (No Headers) */}
      <div
        style={{
          position: 'absolute',
          top: 380,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          height: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 40,
        }}
      >
        {/* Phase 3A: Marketplace introduction with both weapons on display */}
        {isPhase3A && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 70, opacity: 0.85 }}>
            <div
              style={{
                fontSize: 200,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FFFFFF',
                textShadow: '0 10px 40px rgba(255, 255, 255, 0.25)',
              }}
            >
              矛
            </div>
            <div
              style={{
                fontSize: 200,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FFFFFF',
                textShadow: '0 10px 40px rgba(255, 255, 255, 0.25)',
              }}
            >
              盾
            </div>
          </div>
        )}

        {/* Phase 3B: Spear Boast - "My máo can pierce any shield!" */}
        {isPhase3B && (
          <>
            <div
              style={{
                fontSize: 220,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FF6F59',
                textShadow: '0 16px 50px rgba(255, 111, 89, 0.65)',
              }}
            >
              矛
            </div>
            <DynamicSmoothSpotlight
              x={540}
              y={160}
              radius={135}
              frame={frame}
              isDarkMode={true}
            />
          </>
        )}

        {/* Phase 3C: Shield Boast - "My dùn can block any spear!" */}
        {isPhase3C && (
          <>
            <div
              style={{
                fontSize: 220,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#60A5FA',
                textShadow: '0 16px 50px rgba(96, 165, 250, 0.65)',
              }}
            >
              盾
            </div>
            <DynamicSmoothSpotlight
              x={540}
              y={160}
              radius={135}
              frame={frame}
              isDarkMode={true}
            />
          </>
        )}

        {/* Phase 3D: Tension Stand-off across canvas */}
        {isPhase3D && (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 320,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 190,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FF6F59',
                textShadow: '0 10px 40px rgba(255, 111, 89, 0.45)',
              }}
            >
              矛
            </div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 60,
                color: '#FFFFFF',
                fontWeight: 900,
              }}
            >
              ⚔️
            </div>
            <div
              style={{
                position: 'absolute',
                left: 760,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 190,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#60A5FA',
                textShadow: '0 10px 40px rgba(96, 165, 250, 0.45)',
              }}
            >
              盾
            </div>
          </div>
        )}

        {/* Phase 3E: Collision / Paradox Clash */}
        {isPhase3E && (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: maoClashX,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 200,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#FF6F59',
                textShadow: '0 16px 50px rgba(255, 111, 89, 0.75)',
              }}
            >
              矛
            </div>
            <div
              style={{
                position: 'absolute',
                left: dunClashX,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 200,
                fontWeight: 900,
                fontFamily: '"Noto Sans SC", sans-serif',
                color: '#60A5FA',
                textShadow: '0 16px 50px rgba(96, 165, 250, 0.75)',
              }}
            >
              盾
            </div>
            <ShockwaveRing
              triggerFrame={564}
              frame={frame}
              x={540}
              y={160}
              color="#FF6F59"
            />
          </div>
        )}
      </div>

      {/* Organic Tags for translations */}
      <OrganicCenterTag
        emoji="🗡️"
        radical="矛"
        pinyin="máo"
        translation="SPEAR"
        catImages={['cats/maodun/cat_spear_f1.png', 'cats/maodun/cat_spear_f2.png']}
        frame={frame}
        enterFrame={132}
        exitFrame={276}
        isDarkMode={true}
      />

      <OrganicCenterTag
        emoji="🛡️"
        radical="盾"
        pinyin="dùn"
        translation="SHIELD"
        catImages={['cats/maodun/cat_shield_f1.png', 'cats/maodun/cat_shield_f2.png']}
        frame={frame}
        enterFrame={276}
        exitFrame={390}
        isDarkMode={true}
      />

      <OrganicCenterTag
        emoji="⚔️"
        radical="矛盾"
        pinyin="máodùn"
        translation="CONTRADICTION"
        catImages={['cats/maodun/cat_maodun_f1.png', 'cats/maodun/cat_maodun_f2.png']}
        frame={frame}
        enterFrame={564}
        exitFrame={709}
        isDarkMode={true}
      />

      {/* Subtitles */}
      <RealtimeCaptions
        words={cleanWords(scene03Align.words)}
        positionBottom={260}
      />
    </AbsoluteFill>
  );
};

// ── SCENE 4: SYNTHESIS & FINAL WORD (矛盾 máodùn — CONTRADICTION) ──────────────
const Scene04Synthesis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0 - 168: "The paradox was so perfect it became the word itself,"
  // 168 - 382: "maodun, contradiction, still used in Chinese today."
  const mergeProgress = spring({
    frame,
    fps,
    config: { damping: 14, mass: 0.8, stiffness: 140 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF9F6' }}>
      <ChineseBackground
        frame={frame}
        lessonTotalFrames={SCENE_DURATIONS.scene4}
        isDarkMode={false}
      />
      <FloatingParticles count={20} color="#FF6F59" />

      {/* Main Character Stage (No Headers) */}
      <div
        style={{
          position: 'absolute',
          top: 380,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          height: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: interpolate(mergeProgress, [0, 1], [60, 20]),
          zIndex: 40,
        }}
      >
        <div
          style={{
            fontSize: 210,
            fontWeight: 900,
            fontFamily: '"Noto Sans SC", sans-serif',
            color: '#FF6F59',
            textShadow: '0 16px 50px rgba(255, 111, 89, 0.45)',
          }}
        >
          矛
        </div>
        <div
          style={{
            fontSize: 210,
            fontWeight: 900,
            fontFamily: '"Noto Sans SC", sans-serif',
            color: '#0F172A',
            textShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
          }}
        >
          盾
        </div>

        <DynamicSmoothSpotlight
          x={540}
          y={160}
          radius={190}
          frame={frame}
          isDarkMode={false}
        />
      </div>

      {/* Organic Tag for Final Word */}
      <OrganicCenterTag
        emoji="⚔️"
        radical="矛盾"
        pinyin="máodùn"
        translation="CONTRADICTION"
        catImages={['cats/maodun/cat_maodun_f1.png', 'cats/maodun/cat_maodun_f2.png']}
        frame={frame}
        enterFrame={10}
        exitFrame={382}
        isDarkMode={false}
      />

      {/* Subtitles */}
      <RealtimeCaptions
        words={cleanWords(scene04Align.words)}
        positionBottom={260}
      />
    </AbsoluteFill>
  );
};

// ── SCENE 5: END HOST VIDEO (OUTRO CTA) ───────────────────────────────────────
const Scene05Host: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Video
        src={staticFile('maodun/scene05_host.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <RealtimeCaptions
        words={cleanWords(scene05Align.words)}
        positionBottom={360}
      />

      {/* Official Kanshu Brand Logo Badge */}
      <div
        style={{
          position: 'absolute',
          bottom: 180,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 100,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            backgroundColor: '#FFFFFF',
            padding: '14px 38px',
            borderRadius: 999,
            border: '2px solid rgba(255, 111, 89, 0.45)',
            boxShadow: '0 16px 44px rgba(0, 0, 0, 0.35), 0 4px 16px rgba(255, 111, 89, 0.25)',
          }}
        >
          <Img
            src={staticFile('kanshu_favicon.svg')}
            style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              boxShadow: '0 4px 14px rgba(255, 111, 89, 0.35)',
            }}
          />
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 38,
              color: '#0F172A',
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            kanshu.app
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── MASTER COMPOSITION: 矛盾 (máodùn) ─────────────────────────────────────────
export const MaodunMasterComposition: React.FC = () => {
  const d = SCENE_DURATIONS;

  return (
    <AbsoluteFill style={{ background: '#000000' }}>
      {/* Background Music Track (Low-Volume Chinese Lo-Fi Ambient) */}
      <Audio
        src={staticFile('chinese_lofi_bgm.mp3')}
        volume={0.14}
        startFrom={120}
      />

      {/* ── SCENE 1: Host Video Hook (3.80s / Frames 0 - 228) ── */}
      <Sequence from={0} durationInFrames={d.scene1}>
        <Scene01Host />
        {/* Crisp hook impact softened to avoid mobile distortion */}
        <Audio src={staticFile('sfx_hit.mp3')} volume={0.45} />
      </Sequence>

      {/* ── SCENE 2: The Individual Words (4.58s / Frames 228 - 503) ── */}
      <Sequence from={d.scene1} durationInFrames={d.scene2}>
        <Audio src={staticFile('maodun/scene02_voice.wav')} volume={1.0} />
        {/* Soft parchment transition whoosh */}
        <Audio src={staticFile('sfx/sfx_whoosh_soft.mp3')} volume={0.28} />
        {/* Focus 1 (Frame 72): 矛 center + Spear Cat pop */}
        <Sequence from={72} durationInFrames={60}>
          <Audio src={staticFile('sfx/sfx_tap_wood.mp3')} volume={0.28} />
        </Sequence>
        {/* Focus 2 (Frame 174): 盾 center + Shield Cat pop */}
        <Sequence from={174} durationInFrames={60}>
          <Audio src={staticFile('sfx/sfx_tap_ceramic.mp3')} volume={0.28} />
        </Sequence>
        <Scene02Words />
      </Sequence>

      {/* ── SCENE 3: The Ancient Parable & Paradox Clash (11.82s / Frames 503 - 1212) ── */}
      <Sequence from={d.scene1 + d.scene2} durationInFrames={d.scene3}>
        <Audio src={staticFile('maodun/scene03_voice.wav')} volume={1.0} />
        {/* Transition into dark marketplace */}
        <Audio src={staticFile('sfx/sfx_whoosh_soft.mp3')} volume={0.28} />
        {/* Focus 1 (Frame 132): Spear boast spotlight */}
        <Sequence from={132} durationInFrames={70}>
          <Audio src={staticFile('sfx/sfx_brush.mp3')} volume={0.25} />
        </Sequence>
        {/* Focus 2 (Frame 276): Shield boast spotlight */}
        <Sequence from={276} durationInFrames={90}>
          <Audio src={staticFile('sfx/sfx_metal_ring.mp3')} volume={0.26} />
        </Sequence>
        {/* Climax Collision (Frame 564): Spear hits Shield + Shockwave */}
        <Sequence from={564} durationInFrames={90}>
          <Audio src={staticFile('sfx/sfx_clash.mp3')} volume={0.42} />
        </Sequence>
        <Scene03Parable />
      </Sequence>

      {/* ── SCENE 4: Synthesis & Final Word: 矛盾 (6.36s / Frames 1212 - 1594) ── */}
      <Sequence from={d.scene1 + d.scene2 + d.scene3} durationInFrames={d.scene4}>
        <Audio src={staticFile('maodun/scene04_voice.wav')} volume={1.0} />
        {/* Transition back to synthesis + gentle chime */}
        <Audio src={staticFile('sfx/sfx_whoosh_soft.mp3')} volume={0.24} />
        <Audio src={staticFile('sfx_chime.mp3')} volume={0.30} />
        {/* Synthesis Climax (Frame 168): Aura ring expands on 矛盾 */}
        <Sequence from={168} durationInFrames={120}>
          <Audio src={staticFile('sfx/sfx_shimmer.mp3')} volume={0.28} />
        </Sequence>
        <Scene04Synthesis />
      </Sequence>

      {/* ── SCENE 5: Host Video Outro CTA (2.00s / Frames 1594 - 1714) ── */}
      <Sequence from={d.scene1 + d.scene2 + d.scene3 + d.scene4} durationInFrames={d.scene5}>
        {/* Smooth transition into host video */}
        <Audio src={staticFile('sfx/sfx_whoosh_soft.mp3')} volume={0.22} />
        {/* Kanshu Logo Pill spring pop-in */}
        <Sequence from={15} durationInFrames={40}>
          <Audio src={staticFile('sfx/sfx_ui_pop.mp3')} volume={0.28} />
        </Sequence>
        <Scene05Host />
      </Sequence>
    </AbsoluteFill>
  );
};
