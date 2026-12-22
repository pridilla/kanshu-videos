// scenes/storybook.js: 28.0s Master Timeline for Concept #10
// (Rough.js + Pts.js + Vivus Progressive Fountain-Pen Ink + Rough Notation)

const STEP_TIMINGS = [
  { id: 'w1', tap: 1.62, start: 1.70, end: 3.98 }, // 猫头鹰
  { id: 'w2', tap: 4.08, start: 4.16, end: 6.34 }, // 半夜
  { id: 'w3', tap: 6.44, start: 6.52, end: 8.96 }, // 飞过
  { id: 'w4', tap: 9.06, start: 9.14, end: 11.10 }, // 窗口，
  { id: 'w5', tap: 11.20, start: 11.28, end: 13.47 }, // 给哈利
  { id: 'w6', tap: 13.57, start: 13.65, end: 15.49 }, // 送来
  { id: 'w7', tap: 15.59, start: 15.67, end: 17.82 }, // 一封
  { id: 'w8', tap: 17.92, start: 18.00, end: 19.85 }, // 魔法
  { id: 'w9', tap: 19.95, start: 20.03, end: 21.38 }, // 信。
];

const FULL_READ = { tap: 21.58, start: 21.66, end: 27.85 };

scene(0, 28.0, (t, ctx, rc, gen) => {
  const st = {};
  let activeWordId = null;
  let activeWordIdx = -1;
  let activeWordEnterK = 0;

  STEP_TIMINGS.forEach((step, idx) => {
    st[step.id] = easeOut(seg(t, step.tap, step.tap + 1.45));
    if (
      t >= step.tap - 0.08 &&
      t < (idx < 8 ? STEP_TIMINGS[idx + 1].tap - 0.08 : FULL_READ.tap - 0.1)
    ) {
      activeWordId = step.id;
      activeWordIdx = idx;
      activeWordEnterK = easeOut(seg(t, step.tap - 0.05, step.tap + 0.42));
    }
  });

  // Multi-phase progressive self-drawing & animation curves
  st.owlEnter = seg(t, 1.58, 2.55);
  st.owlMorph = seg(t, 1.68, 3.65);
  st.w3 = seg(t, 6.46, 8.70);
  st.w7 = seg(t, 15.60, 17.65);
  st.w9 = seg(t, 19.95, 21.35);

  st.fullRead = easeOut(seg(t, FULL_READ.tap, FULL_READ.tap + 0.5));
  st.fullReadProg = clamp((t - FULL_READ.start) / (FULL_READ.end - FULL_READ.start));

  if (t >= FULL_READ.start && t <= FULL_READ.end) {
    const readIdx = Math.min(8, Math.floor(st.fullReadProg * 9));
    activeWordId = STEP_TIMINGS[readIdx].id;
    activeWordIdx = readIdx;
    activeWordEnterK = 1;
  }

  st.activeWordId = activeWordId;

  // Active fountain pen nib tracker (populated by drawRoughProgressive whenever a shape is actively sketching)
  const penTracker = { active: false, x: 0, y: 0 };

  // 1. Render the Full-Screen Rough.js + Pts.js Sketchbook World
  fullScreenRoughWorld(ctx, gen, t, st, penTracker);

  // 2. Render the Self-Drawing Brass & Mahogany Fountain Pen Nib on active upper-stage sketches
  drawFountainPenNib(ctx, gen, penTracker, t);

  // 3. Intro Hook Marginalia Banner (0.0s .. 1.56s) before Word 1 is tapped
  if (t < 1.58) {
    const hookIn = easeBack(seg(t, 0.08, 0.55), 1.25);
    const hookOut = 1 - easeIn(seg(t, 1.28, 1.56));
    const hk = hookIn * hookOut;
    if (hk > 0.01) {
      const bSeed = boilSeed(1500, t, 8);
      const rx = 180, ry = 832 + (1 - hk) * 22, rw = 720, rh = 138;
      ctx.save();
      ctx.globalAlpha = clamp(hk);

      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(rx, ry, rw, rh, opts),
        1.0,
        '#FFFDF7',
        {
          fill: '#EDE0CE',
          fillStyle: 'hachure',
          fillWeight: 1.0,
          hachureAngle: -25,
          hachureGap: 18,
          stroke: PAL.ink,
          strokeWidth: 3.2,
          roughness: 1.0,
          seed: bSeed + 1,
        }
      );

      drawRoughNotation(ctx, gen, 'bracket', rx + 14, ry + 14, rw - 28, rh - 28, hookIn, {
        color: PAL.teal,
        strokeWidth: 3.2,
        bracketWidth: 16,
        seed: bSeed + 2,
      });

      ctx.font = '800 31px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'center';
      ctx.fillText('Read Harry Potter in Chinese with me ✒️', rx + rw / 2, ry + 52);

      ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = PAL.coral;
      ctx.fillText('Tap each word to sketch the story & marginalia →', rx + rw / 2, ry + 96);
      ctx.restore();
    }
  }

  // 4. Active Word Marginalia Note Card (1.58s .. 21.50s) OR Full Sentence Marginalia Card (21.50s .. 28.0s)
  if (t >= FULL_READ.tap - 0.08) {
    const activeObj = activeWordIdx >= 0 ? SENTENCE_WORDS[activeWordIdx] : null;
    fullSentenceMarginaliaCard(
      ctx,
      gen,
      easeOut(seg(t, FULL_READ.tap - 0.05, FULL_READ.tap + 0.35)),
      activeObj,
      t
    );
  } else if (activeWordIdx >= 0) {
    const wordObj = SENTENCE_WORDS[activeWordIdx];
    marginaliaNoteCard(ctx, gen, wordObj, activeWordEnterK, t);
  }

  // 5. Render the Open Sketchbook Novel Symmetrically Centered (x=180..900, y=996..1536)
  const bookEnter = easeBack(seg(t, 0.0, 0.65), 1.15);
  const bookY = lerp(1055, 996, bookEnter);
  const { wordCenters } = openSketchbookNovel(ctx, gen, 180, bookY, 720, 540, t, st, null);

  // 6. Render the Hand-Sketched Kanshu Teal Mug on the Lower-Left Desk (inside x=180..900, y<=1600)
  sketchTealMug(ctx, gen, 240, 1580, t);

  // 7. Hand-Sketched Reader's Tapping Hand Choreography
  let handX = 200, handY = 1100, tapRip = 0, handAlpha = 0;

  if (t >= 1.15 && t < FULL_READ.tap + 0.65) {
    handAlpha =
      clamp(seg(t, 1.15, 1.48)) *
      (1 - clamp(seg(t, FULL_READ.tap + 0.25, FULL_READ.tap + 0.62)));

    let currIdx = 0;
    for (let i = 0; i < STEP_TIMINGS.length; i++) {
      if (t >= STEP_TIMINGS[i].tap - 0.38) currIdx = i;
    }

    const step = STEP_TIMINGS[currIdx];
    const targetPos = wordCenters[step.id] || { x: 220, y: 1050 };

    if (currIdx === 0 && t < step.tap) {
      const p = easeOut(seg(t, 1.15, step.tap));
      handX = lerp(140, targetPos.x, p);
      handY = lerp(1320, targetPos.y, p);
    } else if (currIdx > 0 && t < step.tap) {
      const prevStep = STEP_TIMINGS[currIdx - 1];
      const prevPos = wordCenters[prevStep.id] || targetPos;
      const moveP = ease(seg(t, step.tap - 0.38, step.tap));
      handX = lerp(prevPos.x, targetPos.x, moveP);
      handY = lerp(prevPos.y, targetPos.y, moveP) - Math.sin(moveP * Math.PI) * 28;
    } else {
      handX = targetPos.x + Math.sin((t - step.tap) * 2.0) * 4;
      handY = targetPos.y + Math.cos((t - step.tap) * 1.6) * 3;
    }

    const dt = t - step.tap;
    if (dt >= 0 && dt < 0.75) {
      tapRip = dt / 0.75;
    }
  }

  sketchReaderHand(ctx, gen, handX, handY, tapRip, handAlpha, t);
});
