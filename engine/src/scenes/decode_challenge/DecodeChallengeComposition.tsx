import React, { useEffect, useRef } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import alignmentData from '../../../public/decode_challenge/narration_master_alignment.json';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
} from './MorphEngine';
import {
  drawStageAtmosphere,
  drawAct0HookWheel,
  drawAct1TreeScene,
  drawAct2PersonXiuScene,
  drawAct3FireMountainScene,
  drawAct4EyeHandKanScene,
  drawAct5PayoffAndKanshuScene,
  drawEnergyShockwave,
} from './PictographActors';

interface CipherSlot {
  char: string;
  pinyin: string;
  unlockFrame: number;
  orbStartFrame: number;
  color: string;
  isPunct?: boolean;
}

const CIPHER_SLOTS: CipherSlot[] = [
  { char: '人', pinyin: 'rén', orbStartFrame: 830, unlockFrame: 852, color: '#F59E0B' },
  { char: '休', pinyin: 'xiū', orbStartFrame: 980, unlockFrame: 1002, color: '#FBBF24' },
  { char: '，', pinyin: '', orbStartFrame: 0, unlockFrame: 0, color: '#64748B', isPunct: true },
  { char: '看', pinyin: 'kàn', orbStartFrame: 1705, unlockFrame: 1728, color: '#FBBF24' },
  { char: '森', pinyin: 'sēn', orbStartFrame: 690, unlockFrame: 712, color: '#10B981' },
  { char: '林', pinyin: 'lín', orbStartFrame: 540, unlockFrame: 562, color: '#34D399' },
  { char: '火', pinyin: 'huǒ', orbStartFrame: 1118, unlockFrame: 1140, color: '#EF4444' },
  { char: '山', pinyin: 'shān', orbStartFrame: 1252, unlockFrame: 1274, color: '#F97316' },
];

export const DecodeChallengeComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Determine active Act palette
  const getPalette = (f: number) => {
    if (f < 305) {
      // Act 0: Mysterious Obsidian Gold
      return {
        bgTop: '#060913',
        bgBottom: '#0F172A',
        glowColor: 'rgba(245, 158, 11, 0.22)',
        particleColor: '#FBBF24',
      };
    }
    if (f < 734) {
      // Act 1: Emerald Forest (木 -> 林 -> 森)
      return {
        bgTop: '#041712',
        bgBottom: '#082F25',
        glowColor: 'rgba(16, 185, 129, 0.28)',
        particleColor: '#6EE7B7',
        rayColor: f >= 580 ? 'rgba(251, 191, 36, 0.055)' : undefined,
      };
    }
    if (f < 1050) {
      // Act 2: Warm Sunset Rest (人 -> 休)
      return {
        bgTop: '#160D06',
        bgBottom: '#2A180B',
        glowColor: 'rgba(245, 158, 11, 0.30)',
        particleColor: '#FDE68A',
      };
    }
    if (f < 1501) {
      // Act 3: Volcanic Crimson (火 + 山 = 火山)
      return {
        bgTop: '#160606',
        bgBottom: '#2B0B0B',
        glowColor: 'rgba(239, 68, 68, 0.32)',
        particleColor: '#FB923C',
      };
    }
    if (f < 1780) {
      // Act 4: Starlight Indigo Lookout (目 + 手 = 看)
      return {
        bgTop: '#070C1F',
        bgBottom: '#131C38',
        glowColor: 'rgba(251, 191, 36, 0.26)',
        particleColor: '#FDE047',
      };
    }
    // Act 5: Grand Panorama & Kanshu Gold
    return {
      bgTop: '#080D1A',
      bgBottom: '#162038',
      glowColor: 'rgba(251, 191, 36, 0.30)',
      particleColor: '#FDE68A',
      rayColor: 'rgba(251, 191, 36, 0.045)',
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const palette = getPalette(frame);
    drawStageAtmosphere(ctx, frame, palette, 540, 860);

    // Act-specific main stage rendering
    if (frame < 305) {
      // Act 0: Hook background shockwaves, rotating cipher wheel & elemental badges
      drawAct0HookWheel(ctx, frame);
      if (frame < 45) {
        drawEnergyShockwave(ctx, 540, 830, frame / 45, '#F59E0B', 520);
      }
    } else if (frame < 734) {
      drawAct1TreeScene(ctx, frame);
    } else if (frame < 1050) {
      drawAct2PersonXiuScene(ctx, frame);
    } else if (frame < 1501) {
      drawAct3FireMountainScene(ctx, frame);
    } else if (frame < 1780) {
      drawAct4EyeHandKanScene(ctx, frame);
    } else {
      drawAct5PayoffAndKanshuScene(ctx, frame);
    }

    // Draw flying unlock energy orbs from center stage (540, 850) to top Cipher Bar slots
    if (frame >= 305 && frame < 1780) {
      for (let i = 0; i < CIPHER_SLOTS.length; i++) {
        const slot = CIPHER_SLOTS[i];
        if (slot.isPunct) continue;
        if (frame >= slot.orbStartFrame && frame <= slot.unlockFrame + 16) {
          const orbP = clamp((frame - slot.orbStartFrame) / (slot.unlockFrame - slot.orbStartFrame));
          const slotX = 115 + i * 121;
          const slotY = 235;
          const startX = 540;
          const startY = 820;

          if (orbP < 1) {
            const easeP = easeInOutCubic(orbP);
            const midX = (startX + slotX) / 2 + (i < 4 ? -140 : 140);
            const midY = 500;
            const ox =
              (1 - easeP) * (1 - easeP) * startX +
              2 * (1 - easeP) * easeP * midX +
              easeP * easeP * slotX;
            const oy =
              (1 - easeP) * (1 - easeP) * startY +
              2 * (1 - easeP) * easeP * midY +
              easeP * easeP * slotY;

            ctx.save();
            ctx.fillStyle = slot.color;
            ctx.shadowColor = slot.color;
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(ox, oy, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(ox, oy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            // Slot unlock burst
            const burstP = (frame - slot.unlockFrame) / 16;
            drawEnergyShockwave(ctx, slotX, slotY, burstP, slot.color, 95);
          }
        }
      }
    }
  }, [frame, width, height]);

  // Calculate Cipher Bar docking animation:
  // Frames 0 - 255: Centered in Hook Stage (Y = 810, scale = 1.15)
  // Frames 255 - 305: Docks smoothly to Top HUD (Y = 215, scale = 0.90)
  // Frames 1765 - 1795: Transitions into Act 5 Full Self-Read Stage
  const dockProgress = easeInOutCubic(clamp((frame - 255) / 46));
  const cipherBarY = lerp(810, 215, dockProgress);
  const cipherBarScale = lerp(1.06, 0.90, dockProgress);
  const cipherBarOpacity = frame >= 1780 ? clamp(1 - (frame - 1780) / 15) : 1;

  const unlockedCount = CIPHER_SLOTS.filter(
    (s) => !s.isPunct && frame >= s.unlockFrame
  ).length;

  // Hook punch-in scale on Frame 0
  const hookZoom =
    frame < 35
      ? interpolate(
          spring({ frame, fps, config: { damping: 12, stiffness: 200 } }),
          [0, 1],
          [1.24, 1.0]
        )
      : 1.0;

  // Build dynamic 5-word phrase groups from alignmentData for clean lower-third captions
  const words = alignmentData.words;
  const currentSec = frame / fps;

  const PHRASE_SIZE = 5;
  const activeWordIdx = words.findIndex(
    (w, idx) =>
      currentSec >= w.start &&
      (currentSec <= w.end ||
        (idx < words.length - 1 && currentSec < words[idx + 1].start))
  );
  const resolvedWordIdx =
    activeWordIdx !== -1
      ? activeWordIdx
      : words.findIndex((w) => w.start > currentSec) - 1;
  const safeWordIdx = clamp(resolvedWordIdx, 0, words.length - 1);
  const phraseGroupIdx = Math.floor(safeWordIdx / PHRASE_SIZE);
  const phraseWords = words.slice(
    phraseGroupIdx * PHRASE_SIZE,
    (phraseGroupIdx + 1) * PHRASE_SIZE
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060913',
        overflow: 'hidden',
        transform: `scale(${hookZoom})`,
      }}
    >
      {/* Master 2D Canvas Stage */}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      />

      {/* Act 0 Hook Headline & Subtext (Frames 0 - 265) */}
      {frame < 275 && (
        <div
          style={{
            position: 'absolute',
            top: 450,
            left: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: clamp(1 - (frame - 245) / 28),
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(245, 158, 11, 0.16)',
              border: '2px solid rgba(251, 191, 36, 0.65)',
              borderRadius: 999,
              padding: '10px 32px',
              color: '#FBBF24',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 900,
              fontSize: 28,
              letterSpacing: 3,
              marginBottom: 24,
              boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            }}
          >
            DECODE CHALLENGE • 0 / 7 UNLOCKED
          </div>
          <div
            style={{
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 900,
              fontSize: 56,
              textAlign: 'center',
              lineHeight: 1.15,
              maxWidth: 920,
              textShadow: '0 12px 32px rgba(0,0,0,0.8)',
            }}
          >
            Read This Chinese Sentence
            <br />
            <span style={{ color: '#FBBF24' }}>In 20 Seconds</span>
          </div>
        </div>
      )}

      {/* Persistent Gamified 7-Character Cipher Bar (Centers in Act 0, Docks to Top in Acts 1-4) */}
      {cipherBarOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: cipherBarY,
            left: '50%',
            transform: `translate(-50%, -50%) scale(${cipherBarScale})`,
            opacity: cipherBarOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 40,
          }}
        >
          {/* Top Mini Progress Header once docked */}
          {frame >= 260 && (
            <div
              style={{
                opacity: dockProgress,
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                border: '1.5px solid rgba(148, 163, 184, 0.3)',
                borderRadius: 999,
                padding: '6px 24px',
              }}
            >
              <span
                style={{
                  color: '#E2E8F0',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: 1.5,
                }}
              >
                MYSTERY SENTENCE
              </span>
              <span
                style={{
                  color: unlockedCount === 7 ? '#34D399' : '#FBBF24',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 22,
                }}
              >
                {unlockedCount} / 7 DECODED
              </span>
            </div>
          )}

          {/* 7-Character Rune Slots Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              border: '2.5px solid rgba(251, 191, 36, 0.45)',
              borderRadius: 28,
              padding: '18px 26px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
            }}
          >
            {CIPHER_SLOTS.map((slot, idx) => {
              if (slot.isPunct) {
                return (
                  <div
                    key={idx}
                    style={{
                      color: '#64748B',
                      fontSize: 54,
                      fontWeight: 900,
                      padding: '0 2px',
                    }}
                  >
                    ，
                  </div>
                );
              }
              const isUnlocked = frame >= slot.unlockFrame;
              const unlockPop = isUnlocked
                ? easeOutBack(clamp((frame - slot.unlockFrame) / 18), 1.6)
                : 0;

              return (
                <div
                  key={idx}
                  style={{
                    width: 104,
                    height: 126,
                    borderRadius: 18,
                    backgroundColor: isUnlocked
                      ? 'rgba(30, 41, 59, 0.98)'
                      : 'rgba(15, 23, 42, 0.75)',
                    border: isUnlocked
                      ? `3px solid ${slot.color}`
                      : '2px dashed rgba(148, 163, 184, 0.35)',
                    boxShadow: isUnlocked ? `0 0 24px ${slot.color}66` : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${1 + unlockPop * 0.12})`,
                    position: 'relative',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 20,
                      fontWeight: 800,
                      color: isUnlocked ? slot.color : 'rgba(148, 163, 184, 0.4)',
                      marginBottom: 2,
                    }}
                  >
                    {isUnlocked ? slot.pinyin : '?'}
                  </span>
                  <span
                    style={{
                      fontFamily: '"Songti SC", "Noto Serif SC", serif',
                      fontSize: 62,
                      fontWeight: 900,
                      lineHeight: 1.05,
                      color: isUnlocked ? '#FFFDF9' : 'rgba(226, 232, 240, 0.42)',
                    }}
                  >
                    {slot.char}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lower-Third Synchronized Kinetic Subtitles (Y = 1540px, safe from TikTok overlay) */}
      <div
        style={{
          position: 'absolute',
          bottom: 260,
          left: 0,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          padding: '0 48px',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(9, 13, 24, 0.88)',
            border: '2px solid rgba(148, 163, 184, 0.28)',
            borderRadius: 24,
            padding: '18px 34px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px 14px',
            maxWidth: 940,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)',
          }}
        >
          {phraseWords.map((w, i) => {
            const globalIdx = phraseGroupIdx * PHRASE_SIZE + i;
            const isCurrent = globalIdx === safeWordIdx;
            const cleanWord = w.word
              .replace(/^\(([^)]+)\)—/g, '$1 — ')
              .replace(/^\(([^)]+)\)/g, '$1')
              .replace(/\(([^)]+)\)/g, '$1')
              .replace(/—/g, ' — ');
            return (
              <span
                key={globalIdx}
                style={{
                  fontFamily: 'Inter, "Noto Sans SC", sans-serif',
                  fontSize: 38,
                  fontWeight: 900,
                  color: isCurrent ? '#FBBF24' : '#F8FAFC',
                  textShadow: isCurrent
                    ? '0 0 22px rgba(251, 191, 36, 0.65)'
                    : '0 2px 8px rgba(0,0,0,0.8)',
                  transform: isCurrent ? 'scale(1.07)' : 'scale(1.0)',
                  display: 'inline-block',
                }}
              >
                {cleanWord}
              </span>
            );
          })}
        </div>
      </div>

      {/* Master Audio & Multi-Track SFX Layering */}
      <Audio src={staticFile('decode_challenge/narration_master.mp3')} volume={1.0} />
      <Audio src={staticFile('chinese_lofi_bgm.mp3')} volume={0.13} loop />

      {/* Frame 0 Sub-Bass Impact */}
      <Sequence from={0} durationInFrames={45}>
        <Audio src={staticFile('sfx_hit.mp3')} volume={0.45} />
      </Sequence>

      {/* Cipher Bar Dock Whoosh (Frame 260) */}
      <Sequence from={260} durationInFrames={40}>
        <Audio src={staticFile('sfx_whoosh.mp3')} volume={0.38} />
      </Sequence>

      {/* Morph Lock & Cipher Slot Unlock SFX */}
      {[434, 549, 699, 839, 987, 1126, 1260, 1590, 1715, 2067, 2166].map((f) => (
        <Sequence key={`pop-${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile('sfx_pop.mp3')} volume={0.35} />
        </Sequence>
      ))}

      {/* Volcanic Eruption Clash (Frame 1315) */}
      <Sequence from={1315} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_clash.mp3')} volume={0.48} />
      </Sequence>

      {/* 7/7 Full Decode Shimmer (Frame 1728) & Kanshu Synthesis Chime (Frame 2245) */}
      <Sequence from={1728} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_shimmer.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={2245} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_metal_ring.mp3')} volume={0.42} />
      </Sequence>
    </AbsoluteFill>
  );
};
