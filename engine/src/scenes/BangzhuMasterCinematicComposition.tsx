import React from 'react';
import {
  AbsoluteFill,
  Sequence,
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
import { TactilePaperCanvas } from '../components/TactilePaperCanvas';
import { BoilingPaperCutout } from '../components/BoilingPaperCutout';
import { RealtimeCaptions, AlignedWord } from '../components/RealtimeCaptions';
import bangzhuConfig from '../../../content/04_etymology_bangzhu/config.json';

export const BANGZHU_MASTER_FRAMES = 3241; // 54.02s @ 60 FPS

// Key milestone frames
const F_HOOK_END = 508;     // 8.47s
const F_BANG_END = 1763;    // 29.39s
const F_ZHU_END = 2920;     // 48.66s
const F_TOTAL = 3241;       // 54.02s

// Deterministic camera shake helper for high impacts
const shakeXY = (frame: number, amount: number) => {
  const f = Math.floor(frame * 0.4);
  const x = Math.sin(f * 17.1 + 3.4) * amount;
  const y = Math.cos(f * 23.3 + 9.1) * amount;
  return [x, y];
};

// ── EXPANDING GOLDEN SHOCKWAVE RING ──────────────────────────────────────────
const GoldShockwaveRing: React.FC<{
  triggerFrame: number;
  frame: number;
  x?: number;
  y?: number;
  color?: string;
  maxRadius?: number;
}> = ({ triggerFrame, frame, x = 540, y = 560, color = '#FFC837', maxRadius = 520 }) => {
  const { fps } = useVideoConfig();
  const relFrame = frame - triggerFrame;
  if (relFrame < 0 || relFrame > 40) return null;

  const progress = spring({
    frame: relFrame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const radius = interpolate(progress, [0, 1], [30, maxRadius]);
  const opacity = interpolate(progress, [0, 0.25, 1], [0.95, 0.6, 0]);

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
        zIndex: 45,
        boxShadow: `0 0 40px ${color}`,
      }}
    />
  );
};

// ── DYNAMIC CALLIGRAPHIC DASHED SPOTLIGHT ────────────────────────────────────
const CalligraphicSpotlight: React.FC<{
  x: number;
  y: number;
  radius?: number;
  frame: number;
  color?: string;
}> = ({ x, y, radius = 135, frame, color = '#FF6F59' }) => {
  const rotation = (frame * 0.9) % 360;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 55,
      }}
    >
      <svg
        width={radius * 2 + 50}
        height={radius * 2 + 50}
        viewBox={`0 0 ${radius * 2 + 50} ${radius * 2 + 50}`}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <circle
          cx={radius + 25}
          cy={radius + 25}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeDasharray="26 14"
          filter="drop-shadow(0 0 16px rgba(255, 111, 89, 0.7))"
        />
      </svg>
    </div>
  );
};

export const BangzhuMasterCinematicComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene determination
  const isScene1 = frame < F_HOOK_END;
  const isScene2 = frame >= F_HOOK_END && frame < F_BANG_END;
  const isScene3 = frame >= F_BANG_END && frame < F_ZHU_END;
  const isScene4 = frame >= F_ZHU_END;

  // Global continuous camera push (+3.5% across 54s)
  const continuousPush = 1 + (frame / F_TOTAL) * 0.035;

  // Scene transition punch zooms
  const hookZoom = frame < 150
    ? interpolate(frame, [0, 25, 45, 120, 160], [1.35, 1.25, 1.25, 1.05, 1.0], { extrapolateRight: 'clamp' })
    : 1.0;

  const scene2Zoom = isScene2 && frame < F_HOOK_END + 35
    ? Math.sin(((frame - F_HOOK_END) / 35) * Math.PI) * 0.08
    : 0;

  const scene3Zoom = isScene3 && frame < F_BANG_END + 35
    ? Math.sin(((frame - F_BANG_END) / 35) * Math.PI) * 0.09
    : 0;

  const scene4Zoom = isScene4 && frame < F_ZHU_END + 40
    ? Math.sin(((frame - F_ZHU_END) / 40) * Math.PI) * 0.12
    : 0;

  const totalCameraScale = (hookZoom + scene2Zoom + scene3Zoom + scene4Zoom) * continuousPush;

  // Impact shakes
  let [shakeX, shakeY] = [0, 0];
  if (frame < 25) {
    [shakeX, shakeY] = shakeXY(frame, (1 - frame / 25) * 14);
  } else if (frame >= 2366 && frame < 2410) {
    // Altar lifting physical heave
    const rel = frame - 2366;
    [shakeX, shakeY] = shakeXY(frame, (1 - rel / 44) * 12);
  } else if (frame >= F_ZHU_END && frame < F_ZHU_END + 30) {
    // Synthesis clash
    const rel = frame - F_ZHU_END;
    [shakeX, shakeY] = shakeXY(frame, (1 - rel / 30) * 15);
  }

  // BGM Volume: gentle ducking
  const bgmVolume = 0.11;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FAF7F0',
        overflow: 'hidden',
        transform: `scale(${totalCameraScale}) translate(${shakeX}px, ${shakeY}px)`,
        transformOrigin: '50% 45%',
      }}
    >
      {/* ── AUDIO SOUND DESIGN MESH ────────────────────────────────────────── */}
      {/* 1. Master ElevenLabs Voiceover */}
      <Audio
        src={staticFile('bangzhu_voice_single_pass_fast.mp3')}
        volume={1.0}
      />

      {/* 2. Royalty-Free Chinese Lofi Background Music */}
      <Audio
        src={staticFile('chinese_lofi_bgm.mp3')}
        volume={bgmVolume}
        loop
      />

      {/* 3. Multi-Track Tactile Sound Effects */}
      {/* Frame 0 Sub-bass Impact */}
      <Sequence from={0} durationInFrames={60}>
        <Audio src={staticFile('sfx_hit.mp3')} volume={0.55} />
      </Sequence>

      {/* Scene Transitions */}
      <Sequence from={F_HOOK_END - 10} durationInFrames={60}>
        <Audio src={staticFile('sfx_whoosh.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_BANG_END - 10} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_whoosh_soft.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={F_ZHU_END - 15} durationInFrames={90}>
        <Audio src={staticFile('sfx/sfx_clash.mp3')} volume={0.5} />
        <Audio src={staticFile('sfx/sfx_metal_ring.mp3')} volume={0.4} />
      </Sequence>

      {/* Radical pop-ins in Scene 1 */}
      <Sequence from={206} durationInFrames={40}>
        <Audio src={staticFile('sfx_pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={285} durationInFrames={40}>
        <Audio src={staticFile('sfx/sfx_tap_wood.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={340} durationInFrames={40}>
        <Audio src={staticFile('sfx/sfx_tap_ceramic.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={430} durationInFrames={50}>
        <Audio src={staticFile('sfx/sfx_clash.mp3')} volume={0.4} />
      </Sequence>

      {/* Cobbler shoe stitching brush in Scene 2 */}
      <Sequence from={1122} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_brush.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={1440} durationInFrames={60}>
        <Audio src={staticFile('sfx/sfx_tap_wood.mp3')} volume={0.45} />
      </Sequence>

      {/* Altar heave in Scene 3 */}
      <Sequence from={2366} durationInFrames={70}>
        <Audio src={staticFile('sfx/sfx_clash.mp3')} volume={0.55} />
      </Sequence>

      {/* ── TACTILE MULBERRY PAPER CANVAS (12 FPS BOILING GRAIN) ─────────────── */}
      <TactilePaperCanvas
        width={1080}
        height={1920}
        isDarkMode={frame < 140}
        boilFps={12}
        showFibers={true}
        showVignette={true}
        intensity={1.0}
      />

      {/* ── SCREEN-SPACE SPOTLIGHT TARGETS ──────────────────────────────────── */}
      {/* Scene 2: 帮 Radical Highlights */}
      {isScene2 && frame < 867 && (
        <CalligraphicSpotlight x={540} y={325} radius={110} frame={frame} color="#3B82F6" />
      )}
      {isScene2 && frame >= 867 && frame < 1122 && (
        <CalligraphicSpotlight x={540} y={445} radius={110} frame={frame} color="#FF6F59" />
      )}
      {isScene2 && frame >= 1122 && (
        <CalligraphicSpotlight x={540} y={385} radius={165} frame={frame} color="#FFC837" />
      )}

      {/* Scene 3: 助 Radical Highlights */}
      {isScene3 && frame >= 1902 && frame < 2132 && (
        <CalligraphicSpotlight x={475} y={385} radius={110} frame={frame} color="#D97706" />
      )}
      {isScene3 && frame >= 2132 && frame < 2366 && (
        <CalligraphicSpotlight x={605} y={385} radius={110} frame={frame} color="#EF4444" />
      )}
      {isScene3 && frame >= 2366 && (
        <CalligraphicSpotlight x={540} y={385} radius={165} frame={frame} color="#FFC837" />
      )}

      {/* ── TOP BADGE & BRAND HEADER ────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <div
          style={{
            backgroundColor: '#0F172A',
            color: '#FFC837',
            fontFamily: FONTS.display,
            fontSize: 26,
            fontWeight: 900,
            padding: '8px 24px',
            borderRadius: 30,
            border: '2px solid rgba(255, 200, 55, 0.7)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
            letterSpacing: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>KANSHU ETYMOLOGY</span>
          <span style={{ color: '#FF6F59' }}>•</span>
          <span style={{ color: '#FFFFFF' }}>汉字故事</span>
        </div>

        {/* Dynamic Chapter Indicator */}
        <div
          style={{
            fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 22,
            fontWeight: 700,
            color: '#64748B',
            letterSpacing: 1,
          }}
        >
          {isScene1 && 'THE MYSTERY OF 帮助'}
          {isScene2 && 'CHARACTER 1: 帮 (bāng) — CLOTH REINFORCEMENT'}
          {isScene3 && 'CHARACTER 2: 助 (zhù) — MUSCLE POWER'}
          {isScene4 && 'SYNTHESIS: ANCIENT HUMAN COOPERATION'}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          SCENE 1: THE KINETIC "VISUAL JOLT" HOOK (Frames 0 – 508 / 0.0s – 8.47s)
         ══════════════════════════════════════════════════════════════════════════ */}
      {isScene1 && (
        <>
          {/* 3-Beat Kinetic Hero Word Takeover (Frames 0 to 140) */}
          {frame < 140 && (
            <AbsoluteFill
              style={{
                backgroundColor: '#0F172A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 120,
              }}
            >
              {frame < 35 && (
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 220,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textAlign: 'center',
                    textShadow: '0 20px 60px rgba(0,0,0,0.8)',
                    transform: `scale(${spring({ frame, fps, config: { damping: 9, mass: 0.4, stiffness: 280 } })})`,
                  }}
                >
                  WHY
                </div>
              )}
              {frame >= 35 && frame < 75 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    transform: `scale(${spring({ frame: frame - 35, fps, config: { damping: 10, mass: 0.5, stiffness: 260 } })})`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 100,
                      color: '#94A3B8',
                      letterSpacing: 4,
                    }}
                  >
                    DOES
                  </div>
                  <div
                    style={{
                      fontFamily: '"Noto Sans SC", sans-serif',
                      fontSize: 190,
                      fontWeight: 900,
                      color: '#FF6F59',
                      textShadow: '0 20px 50px rgba(255, 111, 89, 0.7)',
                    }}
                  >
                    帮助
                  </div>
                </div>
              )}
              {frame >= 75 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 16,
                    textAlign: 'center',
                    padding: '0 40px',
                    transform: `scale(${spring({ frame: frame - 75, fps, config: { damping: 9, mass: 0.5, stiffness: 290 } })})`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 85,
                      fontWeight: 900,
                      color: '#FFFFFF',
                      lineHeight: 1.15,
                      textShadow: '0 15px 40px rgba(0,0,0,0.8)',
                    }}
                  >
                    CONTAIN <span style={{ color: '#38BDF8' }}>CLOTH</span>
                    <br />
                    &amp; <span style={{ color: '#EF4444' }}>MUSCLE?!</span> 🔥
                  </div>
                </div>
              )}
            </AbsoluteFill>
          )}

          {/* Central Stage: Intact Compound Word 帮助 (Frames 140 - 508) */}
          {frame >= 140 && (
            <div
              style={{
                position: 'absolute',
                top: 290,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                zIndex: 40,
              }}
            >
              {/* Intact Chinese Characters 帮助 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 30,
                }}
              >
                <div
                  style={{
                    fontFamily: '"Noto Sans SC", serif',
                    fontSize: 240,
                    fontWeight: 900,
                    color: '#0F172A',
                    filter: 'drop-shadow(0 14px 28px rgba(15, 23, 42, 0.25))',
                  }}
                >
                  帮
                </div>
                <div
                  style={{
                    fontFamily: '"Noto Sans SC", serif',
                    fontSize: 240,
                    fontWeight: 900,
                    color: '#0F172A',
                    filter: 'drop-shadow(0 14px 28px rgba(15, 23, 42, 0.25))',
                  }}
                >
                  助
                </div>
              </div>

              {/* Pinyin with tone diacritics */}
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 48,
                  fontWeight: 900,
                  color: '#FF6F59',
                  letterSpacing: 4,
                  marginTop: -15,
                  textShadow: '0 4px 12px rgba(255, 111, 89, 0.3)',
                }}
              >
                bāng zhù
              </div>

              {/* English Meaning Pill */}
              <div
                style={{
                  backgroundColor: '#0F172A',
                  color: '#FAF7F0',
                  padding: '8px 28px',
                  borderRadius: 20,
                  fontSize: 26,
                  fontWeight: 800,
                  fontFamily: FONTS.display,
                  letterSpacing: 2,
                  marginTop: 12,
                  boxShadow: '0 10px 24px rgba(15, 23, 42, 0.25)',
                }}
              >
                TO HELP • ASSISTANCE
              </div>

              {/* 4 Orbiting Tactile Paper Cutout Badges */}
              <div
                style={{
                  position: 'relative',
                  width: 900,
                  height: 380,
                  marginTop: 35,
                }}
              >
                {/* 1. 巾 Cloth Strip (mention at Frame 206) */}
                {(() => {
                  const active = frame >= 206;
                  const popSpring = spring({
                    frame: Math.max(0, frame - 206),
                    fps,
                    config: { damping: 11, mass: 0.6, stiffness: 220 },
                  });
                  const scale = active ? interpolate(popSpring, [0, 1], [0.6, 1.15]) : 0.9;
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        top: 20,
                        left: 60,
                        transform: `scale(${scale})`,
                        zIndex: active ? 60 : 30,
                      }}
                    >
                      <BoilingPaperCutout
                        width={340}
                        height={140}
                        backgroundColor={active ? '#FFF5EB' : '#FFFFFF'}
                        borderColor={active ? '#FF6F59' : 'rgba(255,255,255,0.9)'}
                        borderWidth={active ? 4 : 2}
                        elevation={active ? 25 : 12}
                        stampText="巾"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', padding: '0 20px', gap: 16 }}>
                          <span style={{ fontSize: 56 }}>🧵</span>
                          <div>
                            <div style={{ fontSize: 32, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                              巾 (jīn)
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: '#FF6F59', fontFamily: FONTS.display }}>
                              WOVEN CLOTH
                            </div>
                          </div>
                        </div>
                      </BoilingPaperCutout>
                    </div>
                  );
                })()}

                {/* 2. 邦 City Wall / Territory (mention at Frame 285) */}
                {(() => {
                  const active = frame >= 285;
                  const popSpring = spring({
                    frame: Math.max(0, frame - 285),
                    fps,
                    config: { damping: 11, mass: 0.6, stiffness: 220 },
                  });
                  const scale = active ? interpolate(popSpring, [0, 1], [0.6, 1.15]) : 0.9;
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        top: 20,
                        right: 60,
                        transform: `scale(${scale})`,
                        zIndex: active ? 60 : 30,
                      }}
                    >
                      <BoilingPaperCutout
                        width={340}
                        height={140}
                        backgroundColor={active ? '#EFF6FF' : '#FFFFFF'}
                        borderColor={active ? '#3B82F6' : 'rgba(255,255,255,0.9)'}
                        borderWidth={active ? 4 : 2}
                        elevation={active ? 25 : 12}
                        stampText="邦"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', padding: '0 20px', gap: 16 }}>
                          <span style={{ fontSize: 56 }}>🏰</span>
                          <div>
                            <div style={{ fontSize: 32, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                              邦 (bāng)
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: '#3B82F6', fontFamily: FONTS.display }}>
                              CITY WALL
                            </div>
                          </div>
                        </div>
                      </BoilingPaperCutout>
                    </div>
                  );
                })()}

                {/* 3. 且 Heavy Stone Altar (mention at Frame 340) */}
                {(() => {
                  const active = frame >= 340;
                  const popSpring = spring({
                    frame: Math.max(0, frame - 340),
                    fps,
                    config: { damping: 11, mass: 0.6, stiffness: 220 },
                  });
                  const scale = active ? interpolate(popSpring, [0, 1], [0.6, 1.15]) : 0.9;
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 20,
                        left: 60,
                        transform: `scale(${scale})`,
                        zIndex: active ? 60 : 30,
                      }}
                    >
                      <BoilingPaperCutout
                        width={340}
                        height={140}
                        backgroundColor={active ? '#FEF3C7' : '#FFFFFF'}
                        borderColor={active ? '#F59E0B' : 'rgba(255,255,255,0.9)'}
                        borderWidth={active ? 4 : 2}
                        elevation={active ? 25 : 12}
                        stampText="且"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', padding: '0 20px', gap: 16 }}>
                          <span style={{ fontSize: 56 }}>⛩️</span>
                          <div>
                            <div style={{ fontSize: 32, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                              且 (zhǔ)
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: '#D97706', fontFamily: FONTS.display }}>
                              STONE ALTAR
                            </div>
                          </div>
                        </div>
                      </BoilingPaperCutout>
                    </div>
                  );
                })()}

                {/* 4. 力 Flexing Muscle (mention at Frame 430) */}
                {(() => {
                  const active = frame >= 430;
                  const popSpring = spring({
                    frame: Math.max(0, frame - 430),
                    fps,
                    config: { damping: 11, mass: 0.6, stiffness: 220 },
                  });
                  const scale = active ? interpolate(popSpring, [0, 1], [0.6, 1.15]) : 0.9;
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 20,
                        right: 60,
                        transform: `scale(${scale})`,
                        zIndex: active ? 60 : 30,
                      }}
                    >
                      <BoilingPaperCutout
                        width={340}
                        height={140}
                        backgroundColor={active ? '#FEF2F2' : '#FFFFFF'}
                        borderColor={active ? '#EF4444' : 'rgba(255,255,255,0.9)'}
                        borderWidth={active ? 4 : 2}
                        elevation={active ? 25 : 12}
                        stampText="力"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', height: '100%', padding: '0 20px', gap: 16 }}>
                          <span style={{ fontSize: 56 }}>💪</span>
                          <div>
                            <div style={{ fontSize: 32, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                              力 (lì)
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: '#DC2626', fontFamily: FONTS.display }}>
                              FLEXED MUSCLE
                            </div>
                          </div>
                        </div>
                      </BoilingPaperCutout>
                    </div>
                  );
                })()}
              </div>

              {/* Kanshu Cat Mascot at the base */}
              <div
                style={{
                  marginTop: 15,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BoilingPaperCutout
                  width={220}
                  height={220}
                  borderRadius={110}
                  elevation={18}
                  style={{ border: '4px solid #FFFFFF' }}
                >
                  <Img
                    src={staticFile('bangzhu_art/artisan_cat.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </BoilingPaperCutout>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          SCENE 2: CHARACTER 1 BREAKDOWN — 帮 (bāng) (Frames 508 – 1763)
         ══════════════════════════════════════════════════════════════════════════ */}
      {isScene2 && (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 40,
          }}
        >
          {/* Main Hero Hanzi: 帮 (bāng) */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Sans SC", serif',
                fontSize: 270,
                fontWeight: 900,
                color: '#0F172A',
                lineHeight: 1,
                filter: 'drop-shadow(0 16px 32px rgba(15, 23, 42, 0.28))',
              }}
            >
              帮
            </div>

            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 44,
                fontWeight: 900,
                color: '#FF6F59',
                letterSpacing: 4,
                marginTop: 6,
              }}
            >
              bāng • TO HELP / ASSIST
            </div>
          </div>

          {/* Sub-Phases of Character 1 Breakdown */}
          {/* Phase 2A: Top 邦 (Frames 508 - 867) */}
          {frame < 867 && (
            <div
              style={{
                marginTop: 35,
                transform: `scale(${spring({ frame: frame - 508, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } })})`,
              }}
            >
              <BoilingPaperCutout
                width={760}
                height={480}
                backgroundColor="#FFFFFF"
                elevation={24}
                stampText="邦 封邑"
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 40px', textAlign: 'center' }}>
                  <div style={{ fontSize: 80, marginBottom: 10 }}>🏰</div>
                  <div style={{ fontSize: 44, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                    Top: 邦 (bāng)
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#3B82F6', fontFamily: FONTS.display, marginTop: 6 }}>
                    ANCIENT TERRITORY &amp; COMMUNITY BORDER
                  </div>
                  <div style={{ fontSize: 24, color: '#475569', marginTop: 16, lineHeight: 1.4, maxWidth: 620 }}>
                    Originally depicted a tree border (丰) planted alongside a walled city (邑), marking a protected community territory!
                  </div>
                </div>
              </BoilingPaperCutout>
            </div>
          )}

          {/* Phase 2B: Bottom 巾 (Frames 867 - 1122) */}
          {frame >= 867 && frame < 1122 && (
            <div
              style={{
                marginTop: 35,
                transform: `scale(${spring({ frame: frame - 867, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } })})`,
              }}
            >
              <BoilingPaperCutout
                width={760}
                height={480}
                backgroundColor="#FFFFFF"
                elevation={24}
                stampText="巾 织布"
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 40px', textAlign: 'center' }}>
                  <div style={{ fontSize: 80, marginBottom: 10 }}>🧵</div>
                  <div style={{ fontSize: 44, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                    Bottom: 巾 (jīn)
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#FF6F59', fontFamily: FONTS.display, marginTop: 6 }}>
                    STRIP OF WOVEN CLOTH
                  </div>
                  <div style={{ fontSize: 24, color: '#475569', marginTop: 16, lineHeight: 1.4, maxWidth: 620 }}>
                    A direct pictograph of a piece of woven cloth hanging from a belt or loom — tough, flexible, and binding!
                  </div>
                </div>
              </BoilingPaperCutout>
            </div>
          )}

          {/* Phase 2C & 2D: Ancient Cobbler Physical Action Insert (Frames 1122 - 1763) */}
          {frame >= 1122 && (
            <div
              style={{
                marginTop: 25,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 25,
                transform: `scale(${spring({ frame: frame - 1122, fps, config: { damping: 12, mass: 0.6, stiffness: 180 } })})`,
              }}
            >
              {/* Cobbler Shoe Reinforcement Artwork */}
              <BoilingPaperCutout
                width={520}
                height={520}
                backgroundColor="#FFFFFF"
                elevation={28}
                stampText="鞋帮 补边"
              >
                <Img
                  src={staticFile('bangzhu_art/shoe_reinforce.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </BoilingPaperCutout>

              {/* Artisan Cat Mascot cheering */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15 }}>
                <BoilingPaperCutout
                  width={220}
                  height={220}
                  borderRadius={110}
                  elevation={20}
                  style={{ border: '4px solid #FFFFFF' }}
                >
                  <Img
                    src={staticFile('bangzhu_art/artisan_cat.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </BoilingPaperCutout>

                <div
                  style={{
                    backgroundColor: '#0F172A',
                    color: '#FFC837',
                    padding: '12px 20px',
                    borderRadius: 18,
                    fontSize: 22,
                    fontWeight: 900,
                    fontFamily: FONTS.display,
                    textAlign: 'center',
                    maxWidth: 240,
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.3)',
                  }}
                >
                  SHOE UPPER:
                  <br />
                  <span style={{ color: '#FFFFFF' }}>鞋帮 (xiébāng)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          SCENE 3: CHARACTER 2 BREAKDOWN — 助 (zhù) (Frames 1763 – 2920)
         ══════════════════════════════════════════════════════════════════════════ */}
      {isScene3 && (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 40,
          }}
        >
          {/* Main Hero Hanzi: 助 (zhù) */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Sans SC", serif',
                fontSize: 270,
                fontWeight: 900,
                color: '#0F172A',
                lineHeight: 1,
                filter: 'drop-shadow(0 16px 32px rgba(15, 23, 42, 0.28))',
              }}
            >
              助
            </div>

            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 44,
                fontWeight: 900,
                color: '#FF6F59',
                letterSpacing: 4,
                marginTop: 6,
              }}
            >
              zhù • MUSCLE POWER &amp; ASSIST
            </div>
          </div>

          {/* Sub-Phases of Character 2 Breakdown */}
          {/* Phase 3B: Left 且 (Frames 1902 - 2132) */}
          {frame >= 1902 && frame < 2132 && (
            <div
              style={{
                marginTop: 35,
                transform: `scale(${spring({ frame: frame - 1902, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } })})`,
              }}
            >
              <BoilingPaperCutout
                width={760}
                height={480}
                backgroundColor="#FFFFFF"
                elevation={24}
                stampText="且 祖庙石台"
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 40px', textAlign: 'center' }}>
                  <div style={{ fontSize: 80, marginBottom: 10 }}>⛩️</div>
                  <div style={{ fontSize: 44, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                    Left: 且 (zhǔ)
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#D97706', fontFamily: FONTS.display, marginTop: 6 }}>
                    ANCIENT HEAVY STONE ALTAR PEDESTAL
                  </div>
                  <div style={{ fontSize: 24, color: '#475569', marginTop: 16, lineHeight: 1.4, maxWidth: 620 }}>
                    Ancestral pictograph of a massive, sacred carved stone altar used in royal ceremonies — colossal and immovable by one person alone!
                  </div>
                </div>
              </BoilingPaperCutout>
            </div>
          )}

          {/* Phase 3C: Right 力 (Frames 2132 - 2366) */}
          {frame >= 2132 && frame < 2366 && (
            <div
              style={{
                marginTop: 35,
                transform: `scale(${spring({ frame: frame - 2132, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } })})`,
              }}
            >
              <BoilingPaperCutout
                width={760}
                height={480}
                backgroundColor="#FFFFFF"
                elevation={24}
                stampText="力 肌肉臂力"
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 40px', textAlign: 'center' }}>
                  <div style={{ fontSize: 80, marginBottom: 10 }}>💪</div>
                  <div style={{ fontSize: 44, fontWeight: 900, fontFamily: '"Noto Sans SC", sans-serif', color: '#0F172A' }}>
                    Right: 力 (lì)
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#EF4444', fontFamily: FONTS.display, marginTop: 6 }}>
                    FLEXED BICEP &amp; PHYSICAL STRENGTH
                  </div>
                  <div style={{ fontSize: 24, color: '#475569', marginTop: 16, lineHeight: 1.4, maxWidth: 620 }}>
                    Depicts a powerful sinewy arm flexing or a heavy farming plow driven into the earth — the raw essence of human labor and strength!
                  </div>
                </div>
              </BoilingPaperCutout>
            </div>
          )}

          {/* Phase 3D & 3E: Altar Lifting Physical Action Insert (Frames 2366 - 2920) */}
          {frame >= 2366 && (
            <div
              style={{
                marginTop: 25,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 25,
                transform: `scale(${spring({ frame: frame - 2366, fps, config: { damping: 12, mass: 0.6, stiffness: 180 } })})`,
              }}
            >
              {/* Altar Lifting Artwork */}
              <BoilingPaperCutout
                width={520}
                height={520}
                backgroundColor="#FFFFFF"
                elevation={28}
                stampText="举鼎 合力"
              >
                <Img
                  src={staticFile('bangzhu_art/altar_lift.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </BoilingPaperCutout>

              {/* Teamwork Callout */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15 }}>
                <BoilingPaperCutout
                  width={220}
                  height={220}
                  borderRadius={110}
                  elevation={20}
                  style={{ border: '4px solid #FFFFFF' }}
                >
                  <Img
                    src={staticFile('bangzhu_art/ancient_artisan.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </BoilingPaperCutout>

                <div
                  style={{
                    backgroundColor: '#0F172A',
                    color: '#FF6F59',
                    padding: '12px 20px',
                    borderRadius: 18,
                    fontSize: 22,
                    fontWeight: 900,
                    fontFamily: FONTS.display,
                    textAlign: 'center',
                    maxWidth: 240,
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.3)',
                  }}
                >
                  TEAMWORK:
                  <br />
                  <span style={{ color: '#FFFFFF' }}>众擎易举</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          SCENE 4: SYNTHESIS & REVELATORY CLIMAX (Frames 2920 – 3241)
         ══════════════════════════════════════════════════════════════════════════ */}
      {isScene4 && (
        <div
          style={{
            position: 'absolute',
            top: 240,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 40,
          }}
        >
          {/* Golden Shockwave on Synthesis Start */}
          <GoldShockwaveRing triggerFrame={F_ZHU_END} frame={frame} x={540} y={420} maxRadius={600} />

          {/* Synthesis Intact Character Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 40,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              padding: '20px 50px',
              borderRadius: 36,
              border: '4px solid #FFC837',
              boxShadow: '0 20px 60px rgba(15, 23, 42, 0.25)',
              transform: `scale(${spring({ frame: frame - F_ZHU_END, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } })})`,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 180, fontWeight: 900, fontFamily: '"Noto Sans SC", serif', color: '#0F172A', lineHeight: 1 }}>
                帮
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#3B82F6', fontFamily: FONTS.display }}>
                PROTECTION (邦+巾)
              </div>
            </div>

            <div style={{ fontSize: 60, fontWeight: 900, color: '#FF6F59', fontFamily: FONTS.display }}>
              +
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 180, fontWeight: 900, fontFamily: '"Noto Sans SC", serif', color: '#0F172A', lineHeight: 1 }}>
                助
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#EF4444', fontFamily: FONTS.display }}>
                STRENGTH (且+力)
              </div>
            </div>
          </div>

          {/* Equal Sign & Result Banner */}
          <div
            style={{
              marginTop: 25,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 15,
            }}
          >
            <div
              style={{
                backgroundColor: '#0F172A',
                color: '#FFC837',
                padding: '14px 44px',
                borderRadius: 24,
                fontSize: 32,
                fontWeight: 900,
                fontFamily: FONTS.display,
                letterSpacing: 3,
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.35)',
                border: '2px solid rgba(255, 200, 55, 0.7)',
                textAlign: 'center',
              }}
            >
              = 帮助 (bāngzhù) • MUTUAL COOPERATION
            </div>

            {/* Museum Artifact Rubbings & Kanshu Duo Collage */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                marginTop: 15,
              }}
            >
              <BoilingPaperCutout
                width={360}
                height={400}
                backgroundColor="#FFFFFF"
                elevation={22}
                stampText="文物珍藏"
              >
                <Img
                  src={staticFile('bangzhu_art/oracle_rubbings.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </BoilingPaperCutout>

              <BoilingPaperCutout
                width={360}
                height={400}
                backgroundColor="#FFFFFF"
                elevation={22}
                stampText="看书 Kanshu"
              >
                <Img
                  src={staticFile('bangzhu_art/jia_maya_cat.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </BoilingPaperCutout>
            </div>
          </div>
        </div>
      )}

      {/* ── REALTIME WORD-ALIGNED CAPTIONS ──────────────────────────────────── */}
      <RealtimeCaptions
        words={bangzhuConfig.wordsAlignment as AlignedWord[]}
        positionBottom={280}
      />
    </AbsoluteFill>
  );
};
