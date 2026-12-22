// scenes/storybook.js: 28.0s Master Timeline for Kanshu Zdog 3D Storybook Video
// Sentence: 猫头鹰半夜飞过窗口，给哈利送来一封魔法信。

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

scene(0, 28.0, (t, ctx) => {
  // 1. Compute per-word progression states (w1..w9)
  const st = {};
  let activeWordId = null;
  let activeWordIdx = -1;
  let activeWordEnterK = 0;
  let bookPulse = 0;

  STEP_TIMINGS.forEach((step, idx) => {
    st[step.id] = easeOut(seg(t, step.tap, step.tap + 0.55));
    if (t >= step.tap - 0.08 && t < (idx < 8 ? STEP_TIMINGS[idx + 1].tap - 0.08 : FULL_READ.tap - 0.1)) {
      activeWordId = step.id;
      activeWordIdx = idx;
      activeWordEnterK = easeOut(seg(t, step.tap - 0.05, step.tap + 0.32));
    }
    const dtTap = t - step.tap;
    if (dtTap >= 0 && dtTap < 0.45) {
      bookPulse = Math.max(bookPulse, Math.sin((dtTap / 0.45) * Math.PI));
    }
  });

  // Custom multi-phase 3D animations across full word beats:
  // w1 (猫头鹰): 1.62s..2.80s = 3D Cat Head (猫头) + Eagle (鹰), 2.80s..3.65s = 360° 3D morph into Hedwig!
  st.owlEnter = seg(t, 1.56, 1.92);
  st.owlMorph = seg(t, 1.68, 3.65);
  // w3 (飞过): 6.46s..8.70s = 3D soaring flight across the valley with golden 3D arc trail
  st.w3 = seg(t, 6.46, 8.70);
  // w7 (一封): 15.60s..17.65s = 3D wax-seal stamp plunge & lift
  st.w7 = seg(t, 15.60, 17.65);
  // w9 (信。): 19.95s..21.15s = 3D envelope 360° spin & unfold into Hogwarts acceptance scroll
  st.w9 = seg(t, 19.95, 21.15);

  // Full sentence read-through state (21.58s .. 28.0s)
  st.fullRead = easeOut(seg(t, FULL_READ.tap, FULL_READ.tap + 0.5));
  st.fullReadProg = clamp((t - FULL_READ.start) / (FULL_READ.end - FULL_READ.start));

  // During full read-through, highlight the word currently being spoken by the narrator
  if (t >= FULL_READ.start && t <= FULL_READ.end) {
    const readIdx = Math.min(8, Math.floor(st.fullReadProg * 9));
    activeWordId = STEP_TIMINGS[readIdx].id;
    activeWordIdx = readIdx;
    activeWordEnterK = 1;
  }

  st.activeWordId = activeWordId;
  st.bookPulse = bookPulse;

  // 2. Smooth 3D Camera Orbit Choreography across the 28s Story
  let targetYaw = 0.06;
  let targetPitch = -0.06;
  if (t < 4.0) {
    // Focus toward left streetlamp for 猫头 + 鹰 -> 猫头鹰 3D morph
    targetYaw = 0.12 * easeOut(seg(t, 1.4, 2.5));
  } else if (t < 6.4) {
    // Tilt slightly toward the 3D Moon Clock for 半夜
    targetYaw = 0.09;
    targetPitch = -0.09;
  } else if (t < 9.0) {
    // Pan across the valley as 3D Hedwig flies from streetlamp to Privet Drive window
    const flyP = ease(seg(t, 6.44, 8.8));
    targetYaw = lerp(0.09, -0.11, flyP);
    targetPitch = -0.06;
  } else if (t < 21.5) {
    // Angle toward Privet Drive window, Harry & 3D Magic Letter
    targetYaw = -0.11 + Math.sin((t - 9.0) * 0.6) * 0.04;
    targetPitch = -0.05;
  } else {
    // Majestic full diorama overview during Full Sentence Read-Through
    targetYaw = Math.sin(t * 0.5) * 0.08;
    targetPitch = -0.06;
  }
  st.camYaw = targetYaw;
  st.camPitch = targetPitch;
  st.camZoom = 1.0;

  // 3. Render the Full-Screen Zdog 3D Diorama World (Background + Midground + Desk Ledge)
  fullScreenZdogWorld(ctx, t, st);

  // 4. Intro Hook Banner (0.0s .. 1.55s) in the Active Ribbon Slot before Word 1 is tapped
  if (t < 1.58) {
    const hookIn = easeBack(seg(t, 0.08, 0.55), 1.3);
    const hookOut = 1 - easeIn(seg(t, 1.28, 1.56));
    const hk = hookIn * hookOut;
    if (hk > 0.01) {
      const rx = 180, ry = 832 + (1 - hk) * 22, rw = 720, rh = 138;
      ctx.save();
      ctx.globalAlpha = clamp(hk);
      ctx.fillStyle = 'rgba(10, 16, 36, 0.42)';
      drawRoundedRectPath(ctx, rx + 6, ry + 10, rw, rh, 24);
      ctx.fill();
      ctx.fillStyle = '#D9C3A8';
      drawRoundedRectPath(ctx, rx, ry + 7, rw, rh, 24);
      ctx.fill();
      ctx.fillStyle = PAL.cream;
      drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = PAL.teal;
      drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
      ctx.stroke();

      ctx.font = '800 31px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.textAlign = 'center';
      ctx.fillText('Read Harry Potter in Chinese with me ✨', rx + rw / 2, ry + 52);

      ctx.font = '700 23.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = PAL.coralDk;
      ctx.fillText('Tap each word to bring the 3D story to life →', rx + rw / 2, ry + 96);
      ctx.restore();
    }
  }

  // 5. Active Word 3D Callout Card (1.58s .. 21.50s) OR Full Sentence 3D Ribbon (21.50s .. 28.0s)
  if (t >= FULL_READ.tap - 0.08) {
    const activeObj = activeWordIdx >= 0 ? SENTENCE_WORDS[activeWordIdx] : null;
    fullSentenceRibbon3D(ctx, easeOut(seg(t, FULL_READ.tap - 0.05, FULL_READ.tap + 0.35)), activeObj, t);
  } else if (activeWordIdx >= 0) {
    const wordObj = SENTENCE_WORDS[activeWordIdx];
    activeWordRibbon3D(ctx, wordObj, activeWordEnterK, t);
  }

  // 6. Render the 3D Open Hardcover Novel Symmetrically Centered (x=180..900, y=996..1536)
  const bookEnter = easeBack(seg(t, 0.0, 0.65), 1.15);
  const bookY = lerp(1055, 996, bookEnter);
  const { wordCenters } = openNovel3D(ctx, 180, bookY, 720, 540, t, st);

  // 7. Render the 3D Steaming Kanshu Teal Mug on the Lower-Left Desk (inside x=180..900, y<=1600)
  renderMug3D(ctx, 240, 1580, t);

  // 8. 3D Sculpted Tapping Hand Choreography (gliding from word tile to word tile)
  let handX = 200, handY = 1100, tapRip = 0, handAlpha = 0;

  if (t >= 1.15 && t < FULL_READ.tap + 0.65) {
    handAlpha = clamp(seg(t, 1.15, 1.48)) * (1 - clamp(seg(t, FULL_READ.tap + 0.25, FULL_READ.tap + 0.62)));

    // Find current & next word target for smooth hand trajectory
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

    // Compute tap ripple progress [0..1] right after each tap
    const dt = t - step.tap;
    if (dt >= 0 && dt < 0.75) {
      tapRip = dt / 0.75;
    }
  }

  renderTapHand3D(ctx, handX, handY, tapRip, handAlpha);
});
