// scenes/storybook.js: Kanshu — "Read Harry Potter in Chinese: The Owl & The Magic Letter"
// Format: 28.0s Full-Screen Living Watercolor Animation + Foreground Book in TikTok Safe Zone (1080x1920, 24fps).
// Sentence: 猫头鹰半夜飞过窗口，给哈利送来一封魔法信。
// Fast 1.5s hook -> Tap #1 hits at 1.62s ("猫头鹰" = "cat-headed eagle" -> Hedwig the Snowy Owl!).

const STEP_TIMINGS = [
  { key: 'w1', tap:  1.62, start:  1.70, end:  3.98 }, // 猫头鹰 — the owl (lit. cat-headed eagle)
  { key: 'w2', tap:  4.08, start:  4.16, end:  6.34 }, // 半夜 — at midnight (lit. half night)
  { key: 'w3', tap:  6.44, start:  6.52, end:  8.96 }, // 飞过 — flies past
  { key: 'w4', tap:  9.06, start:  9.14, end: 11.10 }, // 窗口， — the window (lit. window mouth)
  { key: 'w5', tap: 11.20, start: 11.28, end: 13.47 }, // 给哈利 — to Harry
  { key: 'w6', tap: 13.57, start: 13.65, end: 15.49 }, // 送来 — delivers
  { key: 'w7', tap: 15.59, start: 15.67, end: 17.82 }, // 一封 — a sealed (wax-sealed)
  { key: 'w8', tap: 17.92, start: 18.00, end: 19.85 }, // 魔法 — magic (lit. spirit art)
  { key: 'w9', tap: 19.95, start: 20.03, end: 21.38 }, // 信。 — letter (lit. person + words)
];

const FULL_READ = {
  tap: 21.58,
  start: 21.66,
  end: 27.26,
  wordWindows: [
    { key: 'w1', t0: 21.66, t1: 22.97 }, // 猫头鹰
    { key: 'w2', t0: 22.97, t1: 23.41 }, // 半夜
    { key: 'w3', t0: 23.41, t1: 23.95 }, // 飞过
    { key: 'w4', t0: 23.95, t1: 24.75 }, // 窗口，
    { key: 'w5', t0: 24.75, t1: 25.76 }, // 给哈利
    { key: 'w6', t0: 25.76, t1: 26.15 }, // 送来
    { key: 'w7', t0: 26.15, t1: 26.78 }, // 一封
    { key: 'w8', t0: 26.78, t1: 27.41 }, // 魔法
    { key: 'w9', t0: 27.41, t1: 27.85 }, // 信。
  ]
};

// Detailed hand-painted tapping hand + coral knit cuff + concentric watercolor ripple
function compactTapHand(tx, ty, tapRip = 0, alphaK = 1) {
  if (alphaK <= 0.02) return;
  flushBrush();
  boilSeed(73);

  const press = tapRip > 0 && tapRip < 0.45 ? Math.sin((tapRip / 0.45) * Math.PI) * 8 : 0;

  if (tapRip > 0.01 && tapRip < 0.98) {
    const r1 = lerp(16, 62, easeOut(tapRip));
    const r2 = lerp(10, 40, easeOut(clamp(tapRip * 1.25)));
    inkLine(ellPts(tx, ty - 6, r1, r1 * 0.46, 18, 0.8), 2.4 * (1 - tapRip * 0.7), PAL.coral, 'ink', 0.4);
    inkLine(ellPts(tx, ty - 6, r2, r2 * 0.46, 14, 0.6), 1.7 * (1 - tapRip * 0.7), PAL.teal, 'inkfine', 0.4);
    flushBrush();
  }

  push();
  translate(tx + 16, ty + 73 - press * 0.5);
  rotate(-0.24);
  scale(0.44 * easeBack(clamp(alphaK), 1.2));

  const handPts = [
    [-9, -22], [0, -32], [9, -22], [11, 8],
    [24, 5], [35, 14], [38, 36], [28, 56],
    [-24, 56], [-36, 38], [-28, 18], [-12, 10]
  ];
  paint(handPts, {
    wash: '#FDE9DC', washOp: 254, fill: '#F0C1AC', fillOp: 115,
    bleed: 0.08, ink: PAL.ink, sw: 1.45, curv: 0.36
  });
  paint(rrPts(-5, -28, 10, 10, 4, 3, 0.2), {
    wash: PAL.coralLt, washOp: 252, ink: PAL.ink, sw: 0.85
  });
  inkLine([[11, 8], [11, 26]], 1.1, PAL.ink, 'inkfine', 0.2);
  inkLine([[23, 12], [22, 30]], 1.1, PAL.ink, 'inkfine', 0.2);
  flushBrush();

  const cuffPts = [[-30, 50], [32, 50], [36, 76], [-34, 76]];
  paint(cuffPts, {
    wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 135,
    bleed: 0.10, hatch: 8, hatchAngle: 35, hatchCol: PAL.coralDk,
    ink: PAL.ink, sw: 1.45, curv: 0.2
  });
  for (let rx = -18; rx <= 18; rx += 9) {
    inkLine([[rx, 53], [rx - 1, 73]], 1.0, PAL.coralDk, 'inkfine', 0.1);
  }
  flushBrush();
  pop();
}

// ============================================================================
// UNIFIED 28.0s FULL-SCREEN + FOREGROUND BOOK SCENE
// ============================================================================
scene(0.0, 28.0, (t) => {
  camBegin(540, 960, 1.0, 0);

  // Compute per-word progress (0..1) and active word key
  const wordProgs = {};
  let activeKey = null;
  let activeStepIdx = -1;

  for (let i = 0; i < STEP_TIMINGS.length; i++) {
    const st = STEP_TIMINGS[i];
    wordProgs[st.key] = seg(t, st.tap, st.tap + 0.40);
    const nextTap = i + 1 < STEP_TIMINGS.length ? STEP_TIMINGS[i + 1].tap : FULL_READ.tap;
    if (t >= st.tap && t < nextTap) {
      activeKey = st.key;
      activeStepIdx = i;
    }
  }

  const isFullRead = t >= FULL_READ.tap;
  if (isFullRead) {
    for (const ww of FULL_READ.wordWindows) {
      if (t >= ww.t0 && t < ww.t1) {
        activeKey = ww.key;
        break;
      }
    }
  }

  // At 0:00 (before Tap #1 at 1.62s), Hedwig is ALREADY perched on the glowing streetlamp so Frame 0 is rich & alive!
  // When w1 (猫头鹰) is tapped at 1.62s, owlMorph goes 0 -> 1 over 1.62..3.35s, showing Cat Head + Eagle -> Hedwig!
  const owlMorph = t < 1.62 ? 1.0 : seg(t, 1.62, 3.35);

  const stageState = {
    w1: 1.0,                                    // 猫头鹰: Hedwig perched at 0:00, splits into 猫头 + 鹰 at 1.62s at full scale!
    owlMorph,
    w2: seg(t, 4.08, 4.55),                    // 半夜: Half-moon + 12:00 midnight clock + twinkling stars!
    w3: seg(t, 6.44, 7.60),                    // 飞过: Hedwig spreads wings & flaps across the sky!
    w4: seg(t, 9.06, 9.60),                    // 窗口: Cottage window shutters swing wide open like a mouth (口)!
    w5: seg(t, 11.20, 11.75),                  // 给哈利: Harry Potter pops up in the open candlelit window!
    w6: seg(t, 13.57, 14.15),                  // 送来: Hedwig delivers the envelope to Harry!
    w7: seg(t, 15.59, 16.10),                  // 一封: Crimson Hogwarts 'H' wax seal stamps onto envelope!
    w8: seg(t, 17.92, 18.45),                  // 魔法: Harry raises wand + floating candles + magic star swirl!
    w9: seg(t, 19.95, 20.55),                  // 信: Envelope unfolds into glowing Hogwarts acceptance letter!
    fullGlow: seg(t, FULL_READ.tap, FULL_READ.tap + 0.8),
  };

  // 1. Full-Screen 1080x1920 Living Watercolor World (Background + Midground + Characters + Lower Foreground)
  fullScreenOwlWorld(t, stageState);

  // 2. Active Word Callout Tab (Docked at cy = 770, cx = 468, w = 824 -> x = 56..880, 100% TikTok Safe!)
  let ribbonData = null;
  let ribbonK = 0;
  if (isFullRead) {
    ribbonData = { isFull: true, col: PAL.coral };
    ribbonK = spring(t, FULL_READ.tap, 12, 6);
  } else if (activeKey) {
    const wDef = SENTENCE_WORDS.find(w => w.key === activeKey);
    const st = STEP_TIMINGS[activeStepIdx];
    ribbonData = {
      zh: wDef.zh.replace(/[，。]/g, ''),
      py: wDef.py,
      en: wDef.en,
      lit: wDef.lit || null,
      col: wDef.col
    };
    ribbonK = spring(t, st.tap, 14, 6);
  } else {
    ribbonData = {
      isHook: true,
      col: PAL.teal
    };
    ribbonK = spring(t, 0.08, 14, 6);
  }
  activeWordRibbon(468, 770, 824, 118, ribbonData, ribbonK);

  // 3. Foreground Open Book Spread (cx = 468, cy = 1176, w = 824, h = 656 -> x = 56..880, y = 848..1504!)
  const anchors = openNovelLarge(468, 1176, 824, 656, t, {
    wordProgs,
    activeKey,
    fullSweep: seg(t, FULL_READ.tap, FULL_READ.tap + 0.85),
    tilt: -0.004
  });

  // 4. Compact Painted Tapping Hand gliding already from 0.95s so Tap #1 hits right at 1.62s!
  if (t >= 0.95 && t < FULL_READ.tap) {
    let tx = anchors.w1[0], ty = anchors.w1[1], tapRip = 0;
    if (t < STEP_TIMINGS[0].tap) {
      const m0 = ease(seg(t, 0.95, STEP_TIMINGS[0].tap));
      tx = lerp(180, anchors.w1[0], m0);
      ty = lerp(1460, anchors.w1[1], m0);
    } else {
      for (let i = 0; i < STEP_TIMINGS.length; i++) {
        const cur = STEP_TIMINGS[i];
        const next = STEP_TIMINGS[i + 1];
        const aCur = anchors[cur.key];
        if (!next || t < next.tap - 0.24) {
          tx = aCur[0];
          ty = aCur[1];
          tapRip = seg(t, cur.tap, cur.tap + 0.60);
          break;
        } else if (t < next.tap) {
          const aNext = anchors[next.key];
          const mv = ease(seg(t, next.tap - 0.24, next.tap));
          tx = lerp(aCur[0], aNext[0], mv);
          ty = lerp(aCur[1], aNext[1], mv) - Math.sin(mv * Math.PI) * 24;
          break;
        }
      }
    }
    const handAlpha = seg(t, 0.95, 1.25) * (1 - seg(t, FULL_READ.tap - 0.30, FULL_READ.tap));
    compactTapHand(tx, ty, tapRip, handAlpha);
  }

  camEnd();
});
