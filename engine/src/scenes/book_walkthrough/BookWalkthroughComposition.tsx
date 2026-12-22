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
import alignmentData from '../../../public/book_walkthrough/hp_narration_alignment.json';
import { clamp, easeOutBack } from '../decode_challenge/MorphEngine';
import { drawHarryPotterStageScene } from './HarryPotterStageScene';
import {
  drawExpressiveHostCharacter,
  HostExpression,
  HostTargetTap,
} from './KanshuHostRig';

export const BookWalkthroughComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Word alignment & subtitle calculation
  const words = alignmentData.words;
  const currentSec = frame / fps;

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

  const isSpeaking =
    activeWordIdx !== -1 &&
    currentSec >= words[activeWordIdx].start &&
    currentSec <= words[activeWordIdx].end + 0.08;

  const PHRASE_SIZE = 5;
  const phraseGroupIdx = Math.floor(safeWordIdx / PHRASE_SIZE);
  const phraseWords = words.slice(
    phraseGroupIdx * PHRASE_SIZE,
    (phraseGroupIdx + 1) * PHRASE_SIZE
  );

  // Determine host expression & active tap target on the Kanshu reader page
  let expression: HostExpression = 'shocked_hook';
  if (frame >= 1545) {
    expression = 'proud_cta';
  } else if (frame >= 1166) {
    expression = 'mind_blown';
  } else if (frame >= 500) {
    expression = frame % 180 < 90 ? 'aha_explain' : 'smirk_point';
  }

  let tapTarget: HostTargetTap | null = null;
  if (frame >= 492 && frame <= 555) {
    // Tapping "麻瓜" on Line 1 of the highlighted excerpt
    tapTarget = { x: 355, y: 1148, tapFrame: 508, active: true };
  } else if (frame >= 798 && frame <= 860) {
    // Tapping "马上" on Line 2 of the highlighted excerpt
    tapTarget = { x: 245, y: 1246, tapFrame: 814, active: true };
  } else if (frame >= 965 && frame <= 1028) {
    // Tapping "东西" on Line 2 of the highlighted excerpt
    tapTarget = { x: 465, y: 1246, tapFrame: 981, active: true };
  } else if (frame >= 1150 && frame <= 1215) {
    // Tapping the Full Sentence AI button
    tapTarget = { x: 420, y: 1315, tapFrame: 1166, active: true };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // 1. Draw Top Stage Scene (Y = 122..902)
    drawHarryPotterStageScene(ctx, frame);

    // 2. Draw Expressive 2D Host Character & Articulated Tapping Arm in Bottom-Right (Y = 1380..1680)
    drawExpressiveHostCharacter(ctx, frame, isSpeaking, expression, tapTarget);
  }, [frame, width, height, isSpeaking, expression, tapTarget]);

  // Subtle energetic punch-in at Frame 0 (0:00.0) without clipping the top header pill
  const hookScale =
    frame < 24
      ? interpolate(
          spring({ frame, fps, config: { damping: 14, stiffness: 220 } }),
          [0, 1],
          [1.035, 1.0]
        )
      : 1.0;

  // Tap states
  const maguaTapped = frame >= 508;
  const mashangTapped = frame >= 814;
  const dongxiTapped = frame >= 981;
  const fullSentenceTapped = frame >= 1166;
  const showCtaHighlight = frame >= 1540;

  // Active lookup card state
  let activeLookup: {
    hanzi: string;
    pinyin: string;
    pos: string;
    meaning: string;
    literalNote: string;
    accent: string;
    bgTint: string;
    enterFrame: number;
  } | null = null;

  if (dongxiTapped && !fullSentenceTapped) {
    activeLookup = {
      hanzi: '东西',
      pinyin: 'dōng xi',
      pos: 'NOUN',
      meaning: 'things • objects • stuff',
      literalNote: 'Lit: 东 (East) + 西 (West) — from buying goods at the East & West markets!',
      accent: '#0284C7',
      bgTint: '#F0F9FF',
      enterFrame: 981,
    };
  } else if (mashangTapped && !fullSentenceTapped) {
    activeLookup = {
      hanzi: '马上',
      pinyin: 'mǎ shàng',
      pos: 'ADVERB',
      meaning: 'immediately • right away',
      literalNote: 'Lit: 马 (horse) + 上 (upon) — ancient couriers leaping on a horse!',
      accent: '#D97706',
      bgTint: '#FFFBEB',
      enterFrame: 814,
    };
  } else if (maguaTapped && !fullSentenceTapped) {
    activeLookup = {
      hanzi: '麻瓜',
      pinyin: 'má guā',
      pos: 'NOUN • HARRY POTTER',
      meaning: 'Muggle (non-magical person)',
      literalNote: 'Lit: 麻 (numb) + 瓜 (melon) — J.K. Rowling’s word localized as a clueless melon!',
      accent: '#059669',
      bgTint: '#ECFDF5',
      enterFrame: 508,
    };
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0B0F19',
        overflow: 'hidden',
        transform: `scale(${hookScale})`,
        transformOrigin: 'center 960px',
      }}
    >
      {/* Top Header Pill (Y = 48) — Instant Context on Frame 0 */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 44,
          width: 992,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          border: '2.5px solid rgba(251, 191, 36, 0.65)',
          borderRadius: 999,
          padding: '10px 28px',
          boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              backgroundColor: '#7C2D12',
              border: '2px solid #FBBF24',
              color: '#FEF3C7',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 900,
              fontSize: 18,
              padding: '3px 12px',
              borderRadius: 999,
            }}
          >
            BOOK EXCERPT
          </span>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 900,
              fontSize: 24,
              color: '#F8FAFC',
              letterSpacing: 1,
            }}
          >
            HARRY POTTER IN CHINESE
          </span>
        </div>
        <div
          style={{
            backgroundColor: '#F59E0B',
            color: '#0F172A',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 900,
            fontSize: 20,
            padding: '5px 18px',
            borderRadius: 999,
          }}
        >
          看书 KANSHU.APP
        </div>
      </div>

      {/* Bottom Stage: Authentic Warm Cream-Paper Kanshu.app E-Reader UI (Y = 924..1665) */}
      <div
        style={{
          position: 'absolute',
          top: 924,
          left: 44,
          width: 992,
          height: 742,
          backgroundColor: '#FAF6EE',
          borderRadius: 36,
          border: '4px solid #E2D9C5',
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          padding: '26px 36px',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 5,
        }}
      >
        {/* Kanshu Reader Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #E6DEC8',
            paddingBottom: 16,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                backgroundColor: '#7C2D12',
                color: '#FEF3C7',
                fontWeight: 900,
                fontSize: 20,
                padding: '6px 14px',
                borderRadius: 10,
                fontFamily: '"Noto Serif SC", serif',
              }}
            >
              看书
            </div>
            <div>
              <div
                style={{
                  fontFamily: '"Songti SC", "Noto Serif SC", serif',
                  fontWeight: 900,
                  fontSize: 25,
                  color: '#1E293B',
                }}
              >
                《哈利·波特与魔法石》
              </div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: 17,
                  color: '#64748B',
                }}
              >
                Harry Potter & the Philosopher’s Stone • Ch. 1
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#ECFDF5',
              border: '2px solid #10B981',
              borderRadius: 999,
              padding: '6px 18px',
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: '#10B981',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 800,
                fontSize: 18,
                color: '#065F46',
              }}
            >
              100% OFFLINE AI
            </span>
          </div>
        </div>

        {/* Highlighted Chinese Sentence Block on Kanshu Page */}
        <div
          style={{
            backgroundColor: fullSentenceTapped
              ? 'rgba(251, 191, 36, 0.20)'
              : 'rgba(241, 234, 218, 0.7)',
            border: fullSentenceTapped
              ? '3px solid #F59E0B'
              : '2px solid #E2D9C5',
            borderRadius: 24,
            padding: '22px 26px',
            marginBottom: 18,
            transition: 'all 0.2s ease',
          }}
        >
          {/* Line 1 of Excerpt */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 6,
              marginBottom: 16,
            }}
          >
            <span
              style={{
                fontFamily: '"Songti SC", "Noto Serif SC", serif',
                fontSize: 48,
                fontWeight: 900,
                color: '#1E293B',
              }}
            >
              “那个
            </span>

            {/* Tappable Word 1: 麻瓜 */}
            <div
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: maguaTapped ? '#D1FAE5' : '#FDE68A',
                border: maguaTapped
                  ? '3px solid #059669'
                  : '2.5px dashed #D97706',
                borderRadius: 14,
                padding: '4px 14px',
                transform: `scale(${
                  maguaTapped
                    ? 1 +
                      0.08 *
                        easeOutBack(clamp((frame - 508) / 18), 1.5) *
                        (1 - clamp((frame - 526) / 18))
                    : 1
                })`,
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 17,
                  fontWeight: 800,
                  color: maguaTapped ? '#065F46' : '#92400E',
                }}
              >
                {maguaTapped ? 'máguā • Muggle' : 'TAP #1'}
              </span>
              <span
                style={{
                  fontFamily: '"Songti SC", "Noto Serif SC", serif',
                  fontSize: 48,
                  fontWeight: 900,
                  lineHeight: 1.05,
                  color: maguaTapped ? '#064E3B' : '#78350F',
                }}
              >
                麻瓜
              </span>
            </div>

            <span
              style={{
                fontFamily: '"Songti SC", "Noto Serif SC", serif',
                fontSize: 48,
                fontWeight: 900,
                color: '#1E293B',
              }}
            >
              吃了一惊，
            </span>
          </div>

          {/* Line 2 of Excerpt */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            {/* Tappable Word 2: 马上 */}
            <div
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: mashangTapped ? '#FEF3C7' : '#FDE68A',
                border: mashangTapped
                  ? '3px solid #D97706'
                  : '2.5px dashed #D97706',
                borderRadius: 14,
                padding: '4px 14px',
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 17,
                  fontWeight: 800,
                  color: '#92400E',
                }}
              >
                {mashangTapped ? 'mǎshàng • immediately' : 'TAP #2'}
              </span>
              <span
                style={{
                  fontFamily: '"Songti SC", "Noto Serif SC", serif',
                  fontSize: 48,
                  fontWeight: 900,
                  lineHeight: 1.05,
                  color: '#78350F',
                }}
              >
                马上
              </span>
            </div>

            <span
              style={{
                fontFamily: '"Songti SC", "Noto Serif SC", serif',
                fontSize: 48,
                fontWeight: 900,
                color: '#1E293B',
              }}
            >
              把
            </span>

            {/* Tappable Word 3: 东西 */}
            <div
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: dongxiTapped ? '#E0F2FE' : '#FDE68A',
                border: dongxiTapped
                  ? '3px solid #0284C7'
                  : '2.5px dashed #D97706',
                borderRadius: 14,
                padding: '4px 14px',
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 17,
                  fontWeight: 800,
                  color: dongxiTapped ? '#0369A1' : '#92400E',
                }}
              >
                {dongxiTapped ? 'dōngxi • things' : 'TAP #3'}
              </span>
              <span
                style={{
                  fontFamily: '"Songti SC", "Noto Serif SC", serif',
                  fontSize: 48,
                  fontWeight: 900,
                  lineHeight: 1.05,
                  color: dongxiTapped ? '#0C4A6E' : '#78350F',
                }}
              >
                东西
              </span>
            </div>

            <span
              style={{
                fontFamily: '"Songti SC", "Noto Serif SC", serif',
                fontSize: 48,
                fontWeight: 900,
                color: '#1E293B',
              }}
            >
              藏起来。”
            </span>
          </div>
        </div>

        {/* Lower Kanshu Popover Zone (Left of Host Avatar: width 710px) */}
        <div style={{ width: 710, flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Before First Tap (Frames 0 - 507): Prompt showing how Kanshu works */}
          {!maguaTapped && (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '2.5px solid #CBD5E1',
                borderRadius: 22,
                padding: '20px 26px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
              }}
            >
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 20,
                  color: '#D97706',
                  marginBottom: 6,
                  letterSpacing: 0.5,
                }}
              >
                TAP ANY WORD OR SENTENCE IN KANSHU:
              </div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: 25,
                  color: '#1E293B',
                  lineHeight: 1.35,
                }}
              >
                Why does reading character-by-character say{' '}
                <span style={{ color: '#DC2626', fontWeight: 900 }}>
                  “numb melon on a horse hid East & West”
                </span>
                ?! Let’s tap each word!
              </div>
            </div>
          )}

          {/* Active Word Lookup Popover (Frames 508 - 1165) */}
          {activeLookup && (
            <div
              style={{
                backgroundColor: activeLookup.bgTint,
                border: `3px solid ${activeLookup.accent}`,
                borderRadius: 24,
                padding: '18px 26px',
                boxShadow: '0 14px 32px rgba(0,0,0,0.12)',
                transform: `scale(${
                  0.9 +
                  0.1 *
                    easeOutBack(
                      clamp((frame - activeLookup.enterFrame) / 14),
                      1.4
                    )
                })`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <span
                    style={{
                      fontFamily: '"Songti SC", "Noto Serif SC", serif',
                      fontWeight: 900,
                      fontSize: 42,
                      color: '#0F172A',
                    }}
                  >
                    {activeLookup.hanzi}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 800,
                      fontSize: 26,
                      color: activeLookup.accent,
                    }}
                  >
                    {activeLookup.pinyin}
                  </span>
                </div>
                <span
                  style={{
                    backgroundColor: activeLookup.accent,
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 800,
                    fontSize: 16,
                    padding: '4px 14px',
                    borderRadius: 999,
                  }}
                >
                  {activeLookup.pos}
                </span>
              </div>

              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 30,
                  color: '#0F172A',
                  marginBottom: 6,
                }}
              >
                ✓ {activeLookup.meaning}
              </div>
              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: 20,
                  color: '#475569',
                }}
              >
                {activeLookup.literalNote}
              </div>
            </div>
          )}

          {/* Full Sentence Offline AI Breakdown Drawer (Frames 1166+) */}
          {fullSentenceTapped && (
            <div
              style={{
                backgroundColor: '#0F172A',
                border: '3px solid #F59E0B',
                borderRadius: 24,
                padding: '18px 26px',
                boxShadow: '0 16px 36px rgba(15, 23, 42, 0.35)',
                transform: `scale(${
                  0.9 + 0.1 * easeOutBack(clamp((frame - 1166) / 14), 1.4)
                })`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 900,
                    fontSize: 19,
                    color: '#FBBF24',
                    letterSpacing: 1,
                  }}
                >
                  KANSHU OFFLINE AI • FULL SENTENCE BREAKDOWN
                </span>
              </div>

              <div
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 27,
                  color: '#FFFFFF',
                  lineHeight: 1.25,
                  marginBottom: 10,
                }}
              >
                “The Muggle was startled, and immediately hid the things away.”
              </div>

              {!showCtaHighlight ? (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      color: '#E2E8F0',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: 18,
                      padding: '4px 12px',
                      borderRadius: 10,
                    }}
                  >
                    吃了一惊 = was startled (lit. ate a shock)
                  </span>
                  <span
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      color: '#E2E8F0',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: 18,
                      padding: '4px 12px',
                      borderRadius: 10,
                    }}
                  >
                    把 + 东西 + 藏起来 = hid the things away
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    backgroundColor: '#F59E0B',
                    color: '#0F172A',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 900,
                    fontSize: 22,
                    padding: '8px 20px',
                    borderRadius: 14,
                    textAlign: 'center',
                  }}
                >
                  Download Kanshu.app on the App Store →
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Master 2D Canvas Overlay (Renders Top Stage + Bottom-Right 2D Animated Host & Reaching Hand!) */}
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
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />

      {/* Lower-Third Synchronized Kinetic Subtitles (Y = bottom 135px, clean & bold) */}
      <div
        style={{
          position: 'absolute',
          bottom: 125,
          left: 44,
          width: 992,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(9, 13, 24, 0.92)',
            border: '2px solid rgba(251, 191, 36, 0.45)',
            borderRadius: 22,
            padding: '14px 28px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '8px 12px',
            maxWidth: 940,
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.65)',
          }}
        >
          {phraseWords.map((w, i) => {
            const globalIdx = phraseGroupIdx * PHRASE_SIZE + i;
            const isCurrent = globalIdx === safeWordIdx;
            return (
              <span
                key={globalIdx}
                style={{
                  fontFamily: 'Inter, "Noto Sans SC", sans-serif',
                  fontSize: 36,
                  fontWeight: 900,
                  color: isCurrent ? '#FBBF24' : '#F8FAFC',
                  textShadow: isCurrent
                    ? '0 0 20px rgba(251, 191, 36, 0.65)'
                    : '0 2px 6px rgba(0,0,0,0.8)',
                  transform: isCurrent ? 'scale(1.06)' : 'scale(1.0)',
                  display: 'inline-block',
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Audio & Frame-Accurate SFX */}
      <Audio
        src={staticFile('book_walkthrough/hp_narration_master.mp3')}
        volume={1.0}
      />
      <Audio src={staticFile('chinese_lofi_bgm.mp3')} volume={0.12} loop />

      {/* Frame 0 Immediate Hook Impact */}
      <Sequence from={0} durationInFrames={40}>
        <Audio src={staticFile('sfx_hit.mp3')} volume={0.38} />
      </Sequence>

      {/* Tap #1 (f508 麻瓜), Tap #2 (f814 马上), Tap #3 (f981 东西) Pop SFX */}
      {[508, 814, 981].map((f) => (
        <Sequence key={`tap-${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile('sfx_pop.mp3')} volume={0.42} />
        </Sequence>
      ))}

      {/* Tap #4 (f1166 Full Sentence AI Breakdown) Shimmer + Chime */}
      <Sequence from={1166} durationInFrames={55}>
        <Audio src={staticFile('sfx/sfx_shimmer.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={1545} durationInFrames={55}>
        <Audio src={staticFile('sfx/sfx_metal_ring.mp3')} volume={0.40} />
      </Sequence>
    </AbsoluteFill>
  );
};
