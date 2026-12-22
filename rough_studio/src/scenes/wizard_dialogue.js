// wizard_dialogue.js: Fast-Paced 4-Scene Multi-Cut Dialogue Video ("You're a Wizard, Harry!")
// Built with Rough.js + Pts.js + Vivus Progressive Ink + Rough Notation Literary Marginalia
// Featuring a Multi-Beat Dynamic Camera Rig (Pan, Dolly Zoom, Dutch Roll, Impact Shake & 3-Layer Parallax)
// so the scene focus NEVER stays static.
//
// Symmetric Safe Frame: x = 180..900 (width = 720, cx = 540), y = 320..1600 (height = 1280, cy = 960)
//   - Upper Cinema Stage Panel: x = 180..900, y = 320..1156 (height = 836)
//   - Lower Compact Open Book Dialogue Strip: x = 180..900, y = 1176..1580 (height = 404, + ribbon to 1600)

const DIALOGUE_SCENES = [
  {
    id: 'scene1',
    t0: 0.0,
    t1: 2.01,
    cutBadge: 'SCENE I · THE HUT ON THE ROCK',
    speaker: 'HAGRID · 海格',
    speakerColor: '#9E2B1B',
    enLine: '“Harry, you’re a wizard!”',
    tokens: [
      { zh: '哈利，', py: 'Hā lì', en: 'Harry,', weight: 2.2, speakAt: 0.18, highlight: false },
      { zh: '你是', py: 'nǐ shì', en: 'you are', weight: 2.0, speakAt: 0.74, highlight: false },
      { zh: '个', py: 'gè', en: 'a', weight: 1.3, speakAt: 0.93, highlight: false },
      {
        zh: '巫师！',
        py: 'wū shī',
        en: 'wizard!',
        weight: 2.5,
        speakAt: 1.15,
        highlight: true,
        notation: 'circle',
        color: '#E04D38',
      },
    ],
    footnote: '巫师 (wū shī) = 巫 (shaman) + 师 (master) → “wizard”',
  },
  {
    id: 'scene2',
    t0: 2.01,
    t1: 4.68,
    cutBadge: 'SCENE II · SHOCK BY THE HEARTH',
    speaker: 'HARRY · 哈利',
    speakerColor: '#008A9E',
    enLine: '“Me? Impossible! You got it wrong.”',
    tokens: [
      { zh: '我？', py: 'wǒ', en: 'Me?', weight: 1.5, speakAt: 0.12, highlight: false },
      {
        zh: '不可能！',
        py: 'bù kě néng',
        en: 'Impossible!',
        weight: 2.8,
        speakAt: 0.60,
        highlight: true,
        notation: 'box',
        color: '#E04D38',
      },
      { zh: '你', py: 'nǐ', en: 'you', weight: 1.3, speakAt: 1.31, highlight: false },
      {
        zh: '搞错了。',
        py: 'gǎo cuò le',
        en: 'got it wrong.',
        weight: 2.8,
        speakAt: 1.50,
        highlight: true,
        notation: 'underline',
        color: '#008A9E',
      },
    ],
    footnote: '不可能 (bù kě néng) = 不 (not) + 可能 (possible) · 搞错了 = “got it wrong”',
  },
  {
    id: 'scene3',
    t0: 4.68,
    t1: 7.57,
    cutBadge: 'SCENE III · THE HOGWARTS LETTER',
    speaker: 'HAGRID · 海格',
    speakerColor: '#9E2B1B',
    enLine: '“Look at this letter! Magic school awaits.”',
    tokens: [
      { zh: '看', py: 'kàn', en: 'Look at', weight: 1.3, speakAt: 0.12, highlight: false },
      {
        zh: '这封信！',
        py: 'zhè fēng xìn',
        en: 'this letter!',
        weight: 2.7,
        speakAt: 0.28,
        highlight: true,
        notation: 'bracket',
        color: '#008A9E',
      },
      {
        zh: '魔法学校',
        py: 'mó fǎ xué xiào',
        en: 'magic school',
        weight: 3.2,
        speakAt: 1.16,
        highlight: true,
        notation: 'circle',
        color: '#E04D38',
      },
      { zh: '在等你。', py: 'zài děng nǐ', en: 'awaits you.', weight: 2.5, speakAt: 1.80, highlight: false },
    ],
    footnote: '这封信 (zhè fēng xìn) = sealed letter · 魔法学校 = “magic school”',
  },
  {
    id: 'scene4',
    t0: 7.57,
    t1: 9.75,
    cutBadge: 'SCENE IV · THE PINK UMBRELLA SPELL',
    speaker: 'HARRY · 哈利',
    speakerColor: '#008A9E',
    enLine: '“That’s so cool! I’m going with you!”',
    tokens: [
      {
        zh: '太酷了！',
        py: 'tài kù le',
        en: 'So cool!',
        weight: 2.8,
        speakAt: 0.12,
        highlight: true,
        notation: 'circle',
        color: '#E04D38',
      },
      { zh: '我', py: 'wǒ', en: 'I', weight: 1.4, speakAt: 0.83, highlight: false },
      {
        zh: '跟你',
        py: 'gēn nǐ',
        en: 'with you',
        weight: 2.2,
        speakAt: 1.04,
        highlight: true,
        notation: 'box',
        color: '#008A9E',
      },
      { zh: '走！', py: 'zǒu', en: 'go!', weight: 1.6, speakAt: 1.40, highlight: false },
    ],
    footnote: '太酷了 (tài kù le) = “so cool!” · 跟你走 (gēn nǐ zǒu) = “go with you!”',
  },
];

// ============================================================================
// MULTI-BEAT DYNAMIC CAMERA TRAJECTORY ENGINE (Pan, Zoom, Roll, Shake, Focus)
// ============================================================================
function getSceneCameraState(sceneIdx, localT, sceneDur, t) {
  // Continuous handheld organic camera breath so the frame never freezes
  const handheldX = Math.sin(t * 2.7) * 4.5 + Math.cos(t * 4.1) * 2.0;
  const handheldY = Math.cos(t * 2.3) * 4.0 + Math.sin(t * 3.7) * 2.0;
  const handheldRoll = Math.sin(t * 1.9) * 0.004;

  // Map localT proportionally onto a normalized 4.2s beat clock so all 3 camera
  // beats per scene execute completely across the tightened scene duration
  const vT = (localT / Math.max(0.1, sceneDur)) * 4.2;

  let panX = 0;
  let panY = 0;
  let zoom = 1.05;
  let roll = 0;
  let shakeX = 0;
  let shakeY = 0;
  let focusLabel = '';

  if (sceneIdx === 0) {
    if (vT < 0.75) {
      const decay = Math.exp(-vT * 6.5);
      shakeX = Math.sin(localT * 68) * 18 * decay;
      shakeY = Math.cos(localT * 82) * 22 * decay;
    }
    const kFace = easeInOutCubic(seg(vT, 0.55, 2.05));
    const kUmb = easeInOutCubic(seg(vT, 2.25, 3.55));

    panX = lerp(0, 28, kFace) + lerp(0, -165, kUmb);
    panY = lerp(-20, 105, kFace) + lerp(0, 15, kUmb);
    zoom = lerp(1.04, 1.28, kFace) + lerp(0, 0.14, kUmb);
    roll = lerp(-0.025, 0.015, kFace) + lerp(0, -0.04, kUmb);
    focusLabel = kUmb > 0.5 ? 'FOCUS · PINK UMBRELLA SPARK' : kFace > 0.3 ? 'FOCUS · RUBEUS HAGRID' : 'WIDE · STORMY DOORWAY';
  } else if (sceneIdx === 1) {
    const kCrash = easeOut(seg(vT, 0.0, 0.95));
    const kHearth = easeInOutCubic(seg(vT, 1.15, 2.25));
    const kScar = easeInOutCubic(seg(vT, 2.40, 3.65));

    panX = lerp(-20, -95, kCrash) + lerp(0, 195, kHearth) + lerp(0, -205, kScar);
    panY = lerp(0, 25, kCrash) + lerp(0, -45, kHearth) + lerp(0, 125, kScar);
    zoom = lerp(1.04, 1.28, kCrash) + lerp(0, -0.10, kHearth) + lerp(0, 0.24, kScar);
    roll = lerp(0.03, -0.022, kHearth) + lerp(0, 0.038, kScar);
    focusLabel = kScar > 0.5 ? 'MACRO · LIGHTNING SCAR' : kHearth > 0.5 ? 'PAN · ROARING HEARTH' : 'CLOSE-UP · SHOCKED HARRY';
  } else if (sceneIdx === 2) {
    const kLetter = easeOut(seg(vT, 0.0, 1.20));
    const kCake = easeInOutCubic(seg(vT, 1.45, 2.55));
    const kPull = easeInOutCubic(seg(vT, 2.85, 3.90));

    panX = lerp(85, 35, kLetter) + lerp(0, -185, kCake) + lerp(0, 145, kPull);
    panY = lerp(75, 35, kLetter) + lerp(0, -155, kCake) + lerp(0, 115, kPull);
    zoom = lerp(1.06, 1.28, kLetter) + lerp(0, 0.08, kCake) + lerp(0, -0.24, kPull);
    roll = lerp(-0.03, 0.028, kCake) + lerp(0, -0.028, kPull);
    focusLabel = kPull > 0.5 ? 'WIDE · ASTROLABE SEAL' : kCake > 0.5 ? 'RACK FOCUS · BIRTHDAY CAKE' : 'CLOSE-UP · HOGWARTS LETTER';
  } else {
    const kTrack = easeInOutCubic(seg(vT, 0.85, 2.45));
    const kHero = easeInOutCubic(seg(vT, 2.55, 3.85));

    panX = lerp(145, -135, kTrack) + lerp(0, 20, kHero);
    panY = lerp(-15, -45, kTrack) + lerp(0, 40, kHero);
    zoom = lerp(1.28, 1.20, kTrack) + lerp(0, 0.16, kHero);
    roll = lerp(-0.032, 0.032, kTrack) + lerp(0, -0.02, kHero);
    focusLabel = kHero > 0.5 ? 'HERO · ACCEPTANCE SCROLL' : kTrack > 0.25 ? 'TRACKING · MAGIC SPELL STREAM' : 'FOCUS · HAGRID UMBRELLA CAST';
  }

  return {
    panX: panX + handheldX + shakeX,
    panY: panY + handheldY + shakeY,
    zoom,
    roll: roll + handheldRoll,
    focusLabel,
  };
}

// Helper to apply parallax layer offset inside the camera transform
function withParallax(ctx, cam, factor, fn) {
  ctx.save();
  ctx.translate(cam.panX * (factor - 1.0), cam.panY * (factor - 1.0));
  fn();
  ctx.restore();
}

// ============================================================================
// HAND-SKETCHED STARBURST & 4-POINT SPARKLE HELPER (Genuine Rough.js Rays)
// ============================================================================
function drawRoughStarburst(ctx, gen, cx, cy, rInner, rOuter, rays, color, seed, rotOffset = 0) {
  drawGlow(ctx, cx, cy, rOuter * 1.35, 'rgba(250, 204, 21, 0.78)', 'rgba(250, 204, 21, 0)');
  const starPts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + rotOffset;
    const r = i % 2 === 0 ? rOuter * 0.72 : rInner * 0.55;
    starPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(starPts, opts),
    1.0,
    '#FEF08A',
    {
      fill: color,
      fillStyle: 'solid',
      stroke: PAL.ink,
      strokeWidth: 2.2,
      roughness: 0.85,
      seed: seed,
    }
  );
  for (let i = 0; i < rays; i++) {
    const a = (i * TAU) / rays + 0.25 + rotOffset;
    const r0 = rInner * 0.95;
    const r1 = rOuter * (i % 2 === 0 ? 1.15 : 0.82);
    const rayD = gen.line(
      cx + Math.cos(a) * r0,
      cy + Math.sin(a) * r0,
      cx + Math.cos(a) * r1,
      cy + Math.sin(a) * r1,
      {
        stroke: i % 2 === 0 ? '#FEF08A' : color,
        strokeWidth: 2.8,
        roughness: 0.9,
        seed: seed + 10 + i,
      }
    );
    drawRoughProgressive(ctx, rayD, 1.0);
  }
}

// ============================================================================
// REUSABLE DETAILED HAGRID HEAD & BEARD (With Animated Speech & Brow Acting!)
// ============================================================================
function drawDetailedHagridHead(ctx, gen, hx, hy, scale, wink, talkOpen, browLift, bSeed) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(scale, scale);

  // 1. Wild Tangled Outer Hair Mane
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(0, -18, 256, 215, opts),
    1.0,
    '#2B1C16',
    {
      fill: '#130C09',
      fillStyle: 'cross-hatch',
      fillWeight: 2.4,
      hachureAngle: 28,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 3.6,
      roughness: 1.4,
      seed: bSeed + 1,
    }
  );

  for (const side of [-1, 1]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(side * 98, -10, 62, 135, opts),
      1.0,
      '#241611',
      {
        fill: '#120B08',
        fillStyle: 'cross-hatch',
        fillWeight: 2.2,
        hachureAngle: side * 35,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 3.2,
        roughness: 1.35,
        seed: bSeed + 2 + side,
      }
    );
  }

  // 2. Warm Upper Face & Rosy Cheeks
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(0, -40, 128, 92, opts),
    1.0,
    '#F5CBA7',
    {
      fill: '#DC9E79',
      fillStyle: 'hachure',
      fillWeight: 1.1,
      hachureAngle: -20,
      hachureGap: 12,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 5,
    }
  );

  for (const side of [-1, 1]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(side * 42, -26, 26, 16, opts),
      1.0,
      'rgba(239, 68, 68, 0.35)',
      { fill: '#F87171', fillStyle: 'solid', stroke: 'none', seed: bSeed + 6 + side }
    );
  }

  // 3. Giant Bushy Lower Beard
  const beardPts = [
    [-112, -20],
    [112, -20],
    [128, 82],
    [78, 148 + talkOpen * 8],
    [0, 168 + talkOpen * 10],
    [-78, 148 + talkOpen * 8],
    [-128, 82],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(beardPts, opts),
    1.0,
    '#322119',
    {
      fill: '#150D0A',
      fillStyle: 'cross-hatch',
      fillWeight: 2.5,
      hachureAngle: -40,
      hachureGap: 6.5,
      stroke: PAL.ink,
      strokeWidth: 3.6,
      roughness: 1.45,
      seed: bSeed + 8,
    }
  );

  // 4. Broad Nose + Mustache + Animated Talking/Smiling Mouth
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(0, -30, 26, 20, opts),
    1.0,
    '#E59866',
    { fill: '#CA6F1E', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.6, seed: bSeed + 9 }
  );

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [-56, -6],
          [0, -18],
          [56, -6],
          [44, 12],
          [0, 4],
          [-44, 12],
        ],
        opts
      ),
    1.0,
    '#3E2723',
    { fill: '#1B0F0D', fillStyle: 'hachure', hachureGap: 5, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 10 }
  );

  const mouthH = 24 + talkOpen * 18;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.arc(0, 8, 44, mouthH, 0.12, Math.PI - 0.12, true, opts),
    1.0,
    '#991B1B',
    { fill: '#F87171', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 11 }
  );

  // 5. Eyes & Animated Bushy Eyebrows
  for (const side of [-1, 1]) {
    const ex = side * 30;
    const ey = -46;
    if (wink && side === -1) {
      const winkD = gen.arc(ex, ey + 2, 22, 14, Math.PI, TAU, false, {
        stroke: PAL.ink,
        strokeWidth: 3.8,
        seed: bSeed + 12,
      });
      drawRoughProgressive(ctx, winkD, 1.0);
    } else {
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(ex, ey, 8.0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 2.5, ey - 2.5, 3.0, 0, TAU);
      ctx.fill();
    }

    const browD = gen.line(
      ex - 19,
      ey - 17 - browLift * 6,
      ex + 19,
      ey - 14 - side * 2 - browLift * 6,
      {
        stroke: PAL.ink,
        strokeWidth: 5.5,
        roughness: 1.1,
        seed: bSeed + 14 + side,
      }
    );
    drawRoughProgressive(ctx, browD, 1.0);
  }

  ctx.restore();
}

// ============================================================================
// AMBIENT OUTER CANVAS BACKDROP (Outside x=180..900, y=320..1600)
// ============================================================================
function drawOuterDeskAndAtmosphericBackdrop(ctx, gen, t) {
  const bSeed = boilSeed(5000, t, 6);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#091020');
  skyGrad.addColorStop(0.58, '#132240');
  skyGrad.addColorStop(1, '#1A120E');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  const skyHatch = gen.rectangle(-20, -20, W + 40, 1220, {
    fill: 'rgba(56, 86, 143, 0.16)',
    fillStyle: 'hachure',
    fillWeight: 1.1,
    hachureAngle: -38,
    hachureGap: 26,
    stroke: 'none',
    roughness: 0.7,
    seed: 5001,
  });
  drawRoughProgressive(ctx, skyHatch, 1.0);

  const deskY = 1140;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(-20, deskY, W + 40, H - deskY + 20, opts),
    1.0,
    '#241610',
    {
      fill: '#3F291F',
      fillStyle: 'hachure',
      fillWeight: 1.6,
      hachureAngle: -8,
      hachureGap: 16,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 0.9,
      seed: bSeed + 10,
    }
  );
}

// ============================================================================
// SCENE 1 (0.0s - 4.2s): LOW-ANGLE WIDE — HAGRID CRASHES INTO THE STORMY HUT
// ============================================================================
function drawScene1HagridDoorway(ctx, gen, sx, sy, sw, sh, localT, t, cam, penTracker) {
  const bSeed = boilSeed(6100, t, 8);
  const cx = sx + sw / 2;
  const floorY = sy + sh - 155;
  const doorW = 420;
  const doorH = floorY - (sy + 52);
  const doorX = cx - doorW / 2;
  const doorY = sy + 52;

  // PARALLAX LAYER 0 (0.45x): Stormy Midnight Sky, Clouds, Lightning & Hut Walls
  withParallax(ctx, cam, 0.45, () => {
    //Oversized background rect so camera pans never expose edges
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, sy - 200, sw + 480, sh + 400, opts),
      1.0,
      '#2B1D16',
      {
        fill: '#473125',
        fillStyle: 'hachure',
        fillWeight: 1.8,
        hachureAngle: 2,
        hachureGap: 18,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.1,
        seed: bSeed + 1,
      }
    );

    for (let py = sy - 80; py < sy + sh + 80; py += 85) {
      const plankD = gen.line(sx - 220, py, sx + sw + 220, py, {
        stroke: '#1B110C',
        strokeWidth: 2.2,
        roughness: 1.2,
        seed: bSeed + py,
      });
      drawRoughProgressive(ctx, plankD, 1.0);
    }

    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, floorY, sw + 480, 320, opts),
      1.0,
      '#333942',
      {
        fill: '#4B5563',
        fillStyle: 'cross-hatch',
        fillWeight: 1.5,
        hachureAngle: 35,
        hachureGap: 14,
        stroke: PAL.ink,
        strokeWidth: 3.2,
        roughness: 1.1,
        seed: bSeed + 2,
      }
    );

    // Doorframe & Storm Sky
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(doorX - 24, doorY - 22, doorW + 48, doorH + 24, opts),
      1.0,
      '#5C3A28',
      {
        fill: '#3A2216',
        fillStyle: 'hachure',
        fillWeight: 2.0,
        hachureAngle: 85,
        hachureGap: 10,
        stroke: PAL.ink,
        strokeWidth: 3.5,
        roughness: 1.1,
        seed: bSeed + 3,
      }
    );

    // Lightning flash pulse in sky
    const flash = Math.max(0, Math.sin(localT * 7.5) * Math.exp(-((localT % 1.4) * 2.5)));
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(doorX, doorY, doorW, doorH, opts),
      1.0,
      flash > 0.35 ? '#1E3A6D' : '#0E1A38',
      {
        fill: '#233D75',
        fillStyle: 'hachure',
        fillWeight: 1.4,
        hachureAngle: -55,
        hachureGap: 13,
        stroke: PAL.ink,
        strokeWidth: 3.2,
        roughness: 0.9,
        seed: bSeed + 4,
      }
    );

    drawGlow(ctx, cx, doorY + 210, 310, `rgba(250, 204, 21, ${0.38 + flash * 0.35})`, 'rgba(56, 189, 248, 0)');

    // Drifting Storm Clouds
    const cloudDrift = Math.sin(t * 0.8) * 18;
    for (const [clx, cly, clw, clh] of [
      [doorX + 95 + cloudDrift, doorY + 55, 170, 58],
      [doorX + 315 - cloudDrift, doorY + 62, 180, 62],
    ]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.ellipse(clx, cly, clw, clh, opts),
        1.0,
        '#1E293B',
        {
          fill: '#64748B',
          fillStyle: 'dots',
          fillWeight: 2.0,
          hachureGap: 11,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          roughness: 1.1,
          seed: bSeed + Math.round(clx),
        }
      );
    }

    // Animated Forked Golden Lightning Bolts & Driving Diagonal Rain
    ctx.save();
    const boltPts = [
      [doorX + 82, doorY + 18],
      [doorX + 125, doorY + 98],
      [doorX + 94, doorY + 118],
      [doorX + 148, doorY + 215],
    ];
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 5.5 + flash * 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    boltPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();

    const boltPts2 = [
      [doorX + 342, doorY + 24],
      [doorX + 306, doorY + 104],
      [doorX + 334, doorY + 122],
      [doorX + 288, doorY + 220],
    ];
    ctx.lineWidth = 4.2 + flash * 2.5;
    ctx.beginPath();
    boltPts2.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.62)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 30; i++) {
      const rx = doorX + 18 + ((i * 53 + Math.floor(t * 260)) % (doorW - 36));
      const ry = doorY + 20 + ((i * 79 + Math.floor(t * 420)) % (doorH - 80));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 15, ry + 36);
      ctx.stroke();
    }
    ctx.restore();
  });

  // PARALLAX LAYER 1 (1.0x): Hero Midground — Crashed Door & Giant Animated Hagrid
  const doorSlamK = easeOut(seg(localT, 0.0, 0.42));
  const doorTopY = lerp(floorY - 40, floorY + 24, doorSlamK);
  const fallenDoorPts = [
    [cx - 195, doorTopY],
    [cx + 195, doorTopY],
    [cx + 265, floorY + 128],
    [cx - 265, floorY + 128],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(fallenDoorPts, opts),
    1.0,
    '#6B422B',
    {
      fill: '#3E2315',
      fillStyle: 'hachure',
      fillWeight: 2.0,
      hachureAngle: 12,
      hachureGap: 10,
      stroke: PAL.ink,
      strokeWidth: 3.4,
      roughness: 1.1,
      seed: bSeed + 9,
    }
  );

  // Expanding dust puffs when door crashes
  const dustExpand = easeOut(seg(localT, 0.1, 1.4));
  for (const [side, dx] of [[-1, cx - 235 - dustExpand * 28], [1, cx + 235 + dustExpand * 28]]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(dx, floorY + 78, 72 + dustExpand * 24, 42 + dustExpand * 10, opts),
      1.0,
      'rgba(226, 214, 195, 0.78)',
      {
        fill: '#94A3B8',
        fillStyle: 'dots',
        fillWeight: 2.0,
        hachureGap: 9,
        stroke: PAL.inkSoft,
        strokeWidth: 2.0,
        roughness: 1.2,
        seed: bSeed + 50 + side,
      }
    );
  }

  // RUBEUS HAGRID with Breathing, Speaking Cadence & Pointing Arm Motion
  const breathY = Math.sin(t * 3.2) * 5;
  const hx = cx;
  const hy = doorY + 375 + breathY;
  const talkOpen = localT > 0.18 && localT < 1.85 ? 0.5 + 0.5 * Math.sin(t * 18) : 0.08;
  const browLift = localT > 1.8 ? 1.0 : 0.3 + 0.3 * Math.sin(t * 5);

  for (const bx of [hx - 76, hx + 76]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(bx - 42, floorY - 32, 84, 72, opts),
      1.0,
      '#231917',
      {
        fill: '#4A3733',
        fillStyle: 'cross-hatch',
        fillWeight: 2.2,
        hachureAngle: 45,
        hachureGap: 8,
        stroke: PAL.ink,
        strokeWidth: 3.2,
        roughness: 1.0,
        seed: bSeed + Math.round(bx),
      }
    );
  }

  const coatPts = [
    [hx - 155, hy - 115],
    [hx + 155, hy - 115],
    [hx + 185, floorY - 18],
    [hx - 185, floorY - 18],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(coatPts, opts),
    1.0,
    '#7C4D34',
    {
      fill: '#472818',
      fillStyle: 'cross-hatch',
      fillWeight: 1.9,
      hachureAngle: -32,
      hachureGap: 10,
      stroke: PAL.ink,
      strokeWidth: 3.8,
      roughness: 1.15,
      seed: bSeed + 20,
    }
  );

  for (const side of [-1, 1]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(hx + side * 95 - 38, hy + 58, 76, 68, opts),
      1.0,
      '#693E28',
      { fill: '#3A2012', fillStyle: 'hachure', hachureGap: 8, stroke: PAL.ink, strokeWidth: 2.6, seed: bSeed + 70 + side }
    );
  }
  const seamD = gen.line(hx, hy - 65, hx, floorY - 20, {
    stroke: PAL.ink,
    strokeWidth: 3.2,
    roughness: 0.9,
    seed: bSeed + 21,
  });
  drawRoughProgressive(ctx, seamD, 1.0);
  for (const by of [hy + 25, hy + 80, hy + 135]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(hx - 18, by, 14, opts),
      1.0,
      PAL.goldBright,
      { fill: '#B45309', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + by }
    );
  }

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(hx - 168, hy + 155, 336, 34, opts),
    1.0,
    '#291912',
    { fill: '#140C08', fillStyle: 'hachure', hachureGap: 8, stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 22 }
  );
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(hx - 28, hy + 149, 56, 46, opts),
    1.0,
    PAL.goldBright,
    { fill: '#D97706', fillStyle: 'hachure', hachureGap: 7, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 23 }
  );

  drawDetailedHagridHead(ctx, gen, hx, hy - 155, 1.0, false, talkOpen, browLift, bSeed + 24);

  // Left Arm: Giant Hand Pointing Dynamically at Harry ("你是个巫师！")
  const pointLift = Math.sin(localT * 4.5) * 14;
  const leftArmPts = [
    [hx - 145, hy - 95],
    [hx - 238, hy - 28 - pointLift],
    [hx - 208, hy + 25 - pointLift],
    [hx - 125, hy - 35],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(leftArmPts, opts),
    1.0,
    '#7C4D34',
    { fill: '#472818', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + 30 }
  );
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.circle(hx - 230, hy - pointLift, 44, opts),
    1.0,
    '#F5CBA7',
    { fill: '#D99B78', fillStyle: 'hachure', hachureGap: 10, stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 31 }
  );

  // Right Arm Holding Iconic Pink Umbrella with Spinning Starburst Spell Spark
  const umbWave = Math.sin(localT * 5.0) * 10;
  const rightArmPts = [
    [hx + 145, hy - 95],
    [hx + 225, hy - 45 + umbWave * 0.5],
    [hx + 205, hy + 15 + umbWave * 0.5],
    [hx + 125, hy - 35],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(rightArmPts, opts),
    1.0,
    '#7C4D34',
    { fill: '#472818', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + 32 }
  );

  const umbX = hx + 215;
  const umbY = hy - 25 + umbWave * 0.5;
  const tipX = hx + 272 + umbWave;
  const tipY = hy - 230 - Math.abs(umbWave);
  const umbCanopyPts = [
    [tipX, tipY],
    [umbX + 75, umbY - 35],
    [umbX + 18, umbY - 12],
    [umbX - 35, umbY - 48],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(umbCanopyPts, opts),
    1.0,
    '#F472B6',
    {
      fill: '#BE185D',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureAngle: 25,
      hachureGap: 8,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 1.0,
      seed: bSeed + 33,
    }
  );
  const shaftD = gen.line(umbX - 8, umbY + 25, tipX + 6, tipY - 14, {
    stroke: PAL.ink,
    strokeWidth: 4.0,
    roughness: 0.8,
    seed: bSeed + 34,
  });
  drawRoughProgressive(ctx, shaftD, 1.0);
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.circle(umbX, umbY - 5, 38, opts),
    1.0,
    '#F5CBA7',
    { fill: '#D99B78', fillStyle: 'hachure', hachureGap: 10, stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 35 }
  );

  // Rotating Starburst at Umbrella Tip + Orbiting Fountain Pen Nib
  const sparkScale = 1.0 + 0.25 * Math.sin(t * 10);
  drawRoughStarburst(
    ctx,
    gen,
    tipX + 6,
    tipY - 14,
    15 * sparkScale,
    44 * sparkScale,
    8,
    PAL.goldBright,
    bSeed + 36,
    t * 2.4
  );
  if (penTracker) {
    penTracker.x = tipX + 6 + Math.cos(t * 8) * 18;
    penTracker.y = tipY - 14 + Math.sin(t * 8) * 18;
    penTracker.active = true;
  }
}

// ============================================================================
// SCENE 2 (4.2s - 8.2s): TIGHT CLOSE-UP REVERSE-SHOT — SHOCKED HARRY BY HEARTH
// ============================================================================
function drawScene2ShockedHarry(ctx, gen, sx, sy, sw, sh, localT, t, cam, penTracker) {
  const bSeed = boilSeed(6200, t, 8);

  // PARALLAX LAYER 0 (0.45x): Hut Wall & Brick Fireplace Hearth
  withParallax(ctx, cam, 0.45, () => {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, sy - 200, sw + 480, sh + 400, opts),
      1.0,
      '#332219',
      {
        fill: '#523628',
        fillStyle: 'hachure',
        fillWeight: 1.6,
        hachureAngle: -15,
        hachureGap: 16,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.0,
        seed: bSeed + 1,
      }
    );

    const fpX = sx + 16;
    const fpY = sy + 180;
    const fpW = 215;
    const fpH = sh - 100;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(fpX, fpY, fpW, fpH, opts),
      1.0,
      '#7F2F1D',
      {
        fill: '#451A10',
        fillStyle: 'cross-hatch',
        fillWeight: 1.9,
        hachureAngle: 45,
        hachureGap: 12,
        stroke: PAL.ink,
        strokeWidth: 3.4,
        roughness: 1.1,
        seed: bSeed + 2,
      }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(fpX - 10, fpY - 26, fpW + 32, 34, opts),
      1.0,
      '#5C3A28',
      { fill: '#2B1810', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 3 }
    );

    const boxX = fpX + 24;
    const boxY = fpY + 145;
    const boxW = fpW - 48;
    const boxH = fpH - 145;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(boxX, boxY, boxW, boxH, opts),
      1.0,
      '#140C08',
      { fill: '#090504', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 4 }
    );

    // Dynamic roaring flame height that surges during Beat 2B ("不可能！")
    const flameSurge = Math.sin(t * 11) * 18 + (localT > 1.0 && localT < 2.5 ? 36 : 0);
    drawGlow(ctx, boxX + boxW / 2 + 40, boxY + 140, 390 + flameSurge, 'rgba(251, 146, 60, 0.48)', 'rgba(251, 146, 60, 0)');

    const flameOuter = [
      [boxX + 18, boxY + boxH - 10],
      [boxX + 35, boxY + 95 - flameSurge],
      [boxX + 72, boxY + 145 - flameSurge * 0.5],
      [boxX + 95, boxY + 48 - flameSurge * 1.2],
      [boxX + 128, boxY + 135 - flameSurge * 0.6],
      [boxX + 150, boxY + 85 - flameSurge],
      [boxX + boxW - 14, boxY + boxH - 10],
    ];
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(flameOuter, opts),
      1.0,
      '#F97316',
      { fill: '#DC2626', fillStyle: 'hachure', fillWeight: 2.0, hachureGap: 8, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 5 }
    );
    const flameInner = [
      [boxX + 42, boxY + boxH - 10],
      [boxX + 68, boxY + 145 - flameSurge * 0.6],
      [boxX + 95, boxY + 95 - flameSurge],
      [boxX + 120, boxY + 155 - flameSurge * 0.5],
      [boxX + boxW - 35, boxY + boxH - 10],
    ];
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(flameInner, opts),
      1.0,
      '#FEF08A',
      { fill: '#FACC15', fillStyle: 'hachure', fillWeight: 1.8, hachureGap: 7, stroke: PAL.ink, strokeWidth: 2.4, seed: bSeed + 6 }
    );
  });

  // PARALLAX LAYER 1 (1.0x): Expressive Animated Harry Potter
  const breathY = Math.sin(t * 3.8) * 5;
  const hx = sx + 455;
  const hy = sy + 485 + breathY;

  // Animated Pulsing Shock Radial Lines behind Harry's head
  for (let i = 0; i < 11; i++) {
    const ang = -Math.PI * 0.88 + (i / 10) * Math.PI * 0.76;
    const pulse = Math.sin(t * 14 + i) * 12;
    const r0 = 156 + pulse * 0.4;
    const r1 = 198 + (i % 2) * 26 + pulse;
    const lineD = gen.line(
      hx + Math.cos(ang) * r0,
      hy - 45 + Math.sin(ang) * r0,
      hx + Math.cos(ang) * r1,
      hy - 45 + Math.sin(ang) * r1,
      { stroke: PAL.goldBright, strokeWidth: 3.6, roughness: 1.1, seed: bSeed + 40 + i }
    );
    drawRoughProgressive(ctx, lineD, 1.0);
  }

  // Oversized Baggy Sweater
  const sweaterPts = [
    [hx - 145, hy + 88],
    [hx + 145, hy + 88],
    [hx + 185, sy + sh + 140],
    [hx - 185, sy + sh + 140],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(sweaterPts, opts),
    1.0,
    '#3B4254',
    {
      fill: '#1E2433',
      fillStyle: 'cross-hatch',
      fillWeight: 1.9,
      hachureAngle: 35,
      hachureGap: 10,
      stroke: PAL.ink,
      strokeWidth: 3.6,
      roughness: 1.1,
      seed: bSeed + 10,
    }
  );

  const collarPts = [
    [hx - 64, hy + 84],
    [hx + 64, hy + 84],
    [hx, hy + 150],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(collarPts, opts),
    1.0,
    '#9E2B1B',
    { fill: '#FACC15', fillStyle: 'hachure', fillWeight: 2.2, hachureGap: 8, stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 11 }
  );

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(hx - 28, hy + 45, 56, 52, opts),
    1.0,
    '#FDE6C4',
    { fill: '#E8C39E', fillStyle: 'hachure', hachureGap: 10, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 12 }
  );

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(hx, hy - 25, 196, 206, opts),
    1.0,
    '#FFF1DB',
    {
      fill: '#ECC8A3',
      fillStyle: 'hachure',
      fillWeight: 1.2,
      hachureAngle: -25,
      hachureGap: 14,
      stroke: PAL.ink,
      strokeWidth: 3.5,
      roughness: 1.0,
      seed: bSeed + 13,
    }
  );

  const hairPts = [
    [hx - 106, hy - 35],
    [hx - 118, hy - 95],
    [hx - 78, hy - 142],
    [hx - 18, hy - 155],
    [hx + 45, hy - 148],
    [hx + 98, hy - 122],
    [hx + 115, hy - 55],
    [hx + 92, hy - 28],
    [hx + 58, hy - 86],
    [hx + 14, hy - 108],
    [hx - 32, hy - 82],
    [hx - 78, hy - 52],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(hairPts, opts),
    1.0,
    '#1C1917',
    {
      fill: '#0C0A09',
      fillStyle: 'cross-hatch',
      fillWeight: 2.4,
      hachureAngle: 40,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 3.4,
      roughness: 1.2,
      seed: bSeed + 14,
    }
  );

  // Iconic Lightning Bolt Scar on Forehead + Rotating Starburst Glint
  const scarX = hx + 18;
  const scarY = hy - 86;
  const scarPulse = 1.0 + 0.3 * Math.sin(t * 12);
  drawRoughStarburst(ctx, gen, scarX, scarY, 8 * scarPulse, 26 * scarPulse, 6, PAL.goldBright, bSeed + 15, -t * 2.5);

  ctx.save();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(scarX - 6, scarY - 18);
  ctx.lineTo(scarX + 6, scarY - 3);
  ctx.lineTo(scarX - 4, scarY + 1);
  ctx.lineTo(scarX + 7, scarY + 18);
  ctx.stroke();
  ctx.restore();

  if (penTracker) {
    penTracker.x = scarX + 8 + Math.cos(t * 9) * 10;
    penTracker.y = scarY + 8 + Math.sin(t * 9) * 10;
    penTracker.active = true;
  }

  // Round Wire-Rimmed Glasses (Dynamically slipping & tilting in shock!)
  const glassTilt = -0.02 - 0.065 * easeOut(seg(localT, 0.1, 1.2)) + Math.sin(t * 6) * 0.012;
  const pupilShiftX = localT > 1.1 && localT < 2.4 ? -5 : 0; // Looks toward the roaring fireplace during Beat 2B!
  ctx.save();
  ctx.translate(hx, hy - 26);
  ctx.rotate(glassTilt);
  for (const lx of [-44, 44]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(lx, 0, 66, opts),
      1.0,
      'rgba(255, 255, 255, 0.42)',
      {
        fill: '#BAE6FD',
        fillStyle: 'hachure',
        fillWeight: 1.1,
        hachureAngle: -45,
        hachureGap: 16,
        stroke: PAL.ink,
        strokeWidth: 4.0,
        roughness: 0.85,
        seed: bSeed + 16 + lx,
      }
    );
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(lx + pupilShiftX, 2, 14, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(lx + pupilShiftX, 2, 7.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(lx + pupilShiftX - 4, -2, 3.8, 0, TAU);
    ctx.fill();
  }
  const bridgeD = gen.line(-11, 0, 11, 0, { stroke: PAL.ink, strokeWidth: 4.0, seed: bSeed + 18 });
  drawRoughProgressive(ctx, bridgeD, 1.0);
  ctx.restore();

  // Animated Eyebrows & Talking Shocked Mouth
  const browJump = Math.sin(t * 9) * 5;
  const browL = gen.line(hx - 72, hy - 68 - browJump, hx - 22, hy - 78 - browJump, {
    stroke: PAL.ink,
    strokeWidth: 4.2,
    seed: bSeed + 19,
  });
  const browR = gen.line(hx + 22, hy - 80 - browJump, hx + 72, hy - 66 - browJump, {
    stroke: PAL.ink,
    strokeWidth: 4.2,
    seed: bSeed + 20,
  });
  drawRoughProgressive(ctx, browL, 1.0);
  drawRoughProgressive(ctx, browR, 1.0);

  const mouthOpenH = localT > 0.12 && localT < 2.52 ? 18 + 16 * Math.abs(Math.sin(t * 17)) : 12;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(hx, hy + 42, 34, mouthOpenH, opts),
    1.0,
    '#991B1B',
    { fill: '#FCA5A5', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 21 }
  );

  // Expressive Raised Forearms & Open Hands Framing His Shocked Face
  const handBob = Math.sin(t * 7) * 10;
  for (const side of [-1, 1]) {
    const armPts = [
      [hx + side * 125, sy + sh + 120],
      [hx + side * 168, sy + sh + 120],
      [hx + side * 118, hy + 112 + handBob],
      [hx + side * 74, hy + 124 + handBob],
    ];
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(armPts, opts),
      1.0,
      '#475066',
      { fill: '#1E2433', fillStyle: 'cross-hatch', hachureGap: 8, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 22 + side }
    );
    const handX = hx + side * 88;
    const handY = hy + 104 + handBob;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(handX, handY, 44, 36, opts),
      1.0,
      '#FFF1DB',
      { fill: '#ECC8A3', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 25 + side }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) =>
        g.polygon(
          [
            [handX - side * 12, handY - 12],
            [handX - side * 42, handY - 18],
            [handX - side * 40, handY - 4],
            [handX - side * 10, handY + 4],
          ],
          opts
        ),
      1.0,
      '#FFF1DB',
      { fill: '#ECC8A3', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.5, seed: bSeed + 28 + side }
    );
  }

  // PARALLAX LAYER 2 (1.5x Foreground): Rising Glowing Fireplace Embers Floating Across the Lens!
  withParallax(ctx, cam, 1.5, () => {
    for (let i = 0; i < 18; i++) {
      const ex = sx + 50 + ((i * 67 + Math.floor(t * 65)) % (sw - 80));
      const ey = sy + sh - 30 - ((i * 89 + Math.floor(t * 110)) % (sh - 60));
      const r = 4.0 + (i % 3) * 2.2;
      drawGlow(ctx, ex, ey, r * 4.8, 'rgba(250, 204, 21, 0.80)', 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, TAU);
      ctx.fill();
    }
  });
}

// ============================================================================
// SCENE 3 (8.2s - 12.6s): OVER-THE-SHOULDER CLOSE-UP — HOGWARTS LETTER & CAKE
// ============================================================================
function drawScene3HogwartsLetterAndCake(ctx, gen, sx, sy, sw, sh, localT, t, cam, penTracker) {
  const bSeed = boilSeed(6300, t, 8);
  const tblY = sy + 490;

  // PARALLAX LAYER 0 (0.45x): Deep Indigo Hut Wall
  withParallax(ctx, cam, 0.45, () => {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, sy - 200, sw + 480, sh + 400, opts),
      1.0,
      '#1B253B',
      {
        fill: '#2E3F63',
        fillStyle: 'hachure',
        fillWeight: 1.5,
        hachureAngle: -35,
        hachureGap: 16,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.0,
        seed: bSeed + 1,
      }
    );
  });

  // PARALLAX LAYER 0.8 (0.8x): Wooden Table & Squashed Pink Birthday Cake (Spotlight in Beat 3B!)
  withParallax(ctx, cam, 0.82, () => {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, tblY, sw + 480, sh - 290, opts),
      1.0,
      '#523526',
      {
        fill: '#331E14',
        fillStyle: 'hachure',
        fillWeight: 1.8,
        hachureAngle: 8,
        hachureGap: 13,
        stroke: PAL.ink,
        strokeWidth: 3.4,
        roughness: 1.1,
        seed: bSeed + 2,
      }
    );

    const cakeX = sx + 535;
    const cakeY = tblY + 135;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) =>
        g.polygon(
          [
            [cakeX - 125, cakeY - 30],
            [cakeX + 125, cakeY - 30],
            [cakeX + 142, cakeY + 75],
            [cakeX - 142, cakeY + 75],
          ],
          opts
        ),
      1.0,
      '#E5D5C0',
      { fill: '#C2AC90', fillStyle: 'hachure', hachureGap: 11, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 3 }
    );

    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(cakeX, cakeY + 6, 224, 112, opts),
      1.0,
      '#F472B6',
      {
        fill: '#DB2777',
        fillStyle: 'cross-hatch',
        fillWeight: 1.6,
        hachureAngle: -25,
        hachureGap: 10,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.1,
        seed: bSeed + 4,
      }
    );

    ctx.save();
    ctx.font = '800 17px "Finger Paint", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4.0;
    ctx.strokeStyle = '#1E1B18';
    ctx.fillStyle = '#86EFAC';
    ctx.strokeText('HAPPEE BIRTHDAE', cakeX, cakeY - 2);
    ctx.fillText('HAPPEE BIRTHDAE', cakeX, cakeY - 2);
    ctx.strokeText('HARRY', cakeX, cakeY + 22);
    ctx.fillText('HARRY', cakeX, cakeY + 22);
    ctx.restore();

    // Flickering Birthday Candle on Cake
    const candleFlicker = Math.sin(t * 16) * 4;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(cakeX - 6, cakeY - 68, 12, 42, opts),
      1.0,
      '#FFFBEB',
      { fill: '#FDE68A', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 5 }
    );
    drawGlow(ctx, cakeX + candleFlicker * 0.4, cakeY - 78, 44, 'rgba(250, 204, 21, 0.88)', 'rgba(250, 204, 21, 0)');
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(cakeX + candleFlicker * 0.4, cakeY - 78, 15, 26, opts),
      1.0,
      '#FEF08A',
      { fill: '#F97316', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.0, seed: bSeed + 6 }
    );
  });

  // PARALLAX LAYER 1.25 (Foreground 3D Thrust): Hagrid's Hand Thrusting the Hogwarts Letter!
  withParallax(ctx, cam, 1.25, () => {
    const thrustK = easeBack(seg(localT, 0.0, 0.85), 1.25);
    const envX = sx + lerp(240, 320, thrustK) + Math.sin(t * 2.5) * 6;
    const envY = sy + lerp(280, 355, thrustK) + Math.cos(t * 3.1) * 6;
    const envScale = lerp(0.76, 1.0, thrustK);
    const envRot = lerp(-0.28, -0.11, thrustK) + Math.sin(t * 2.2) * 0.025;

    drawGlow(ctx, envX, envY, 275 * envScale, 'rgba(250, 204, 21, 0.52)', 'rgba(16, 185, 129, 0)');

    // Counter-Rotating Sacred Geometric Astrolabe & Hexagram Rune Wheel
    ctx.save();
    ctx.translate(envX, envY);
    ctx.scale(envScale, envScale);
    const outerR = 225;
    const innerR = 178;

    const ringD1 = gen.circle(0, 0, outerR * 2, {
      stroke: PAL.goldBright,
      strokeWidth: 3.0,
      roughness: 0.9,
      seed: bSeed + 10,
    });
    const ringD2 = gen.circle(0, 0, innerR * 2, {
      stroke: '#34D399',
      strokeWidth: 2.4,
      roughness: 0.9,
      seed: bSeed + 11,
    });
    drawRoughProgressive(ctx, ringD1, 1.0);
    drawRoughProgressive(ctx, ringD2, 1.0);

    for (let s = 0; s < 2; s++) {
      const rot = t * 0.85 * (s === 0 ? 1 : -1) + (s * Math.PI) / 3;
      const triPts = [];
      for (let k = 0; k < 3; k++) {
        const a = rot + (k * TAU) / 3;
        triPts.push([Math.cos(a) * outerR, Math.sin(a) * outerR]);
      }
      const triD = gen.polygon(triPts, {
        stroke: s === 0 ? PAL.goldBright : '#F87171',
        strokeWidth: 2.8,
        roughness: 0.9,
        seed: bSeed + 12 + s,
      });
      drawRoughProgressive(ctx, triD, 1.0);
    }
    ctx.restore();

    // Hagrid's Giant Moleskin Coat Sleeve & Hand
    const sleevePts = [
      [sx - 180, sy + 25],
      [envX - 105 * envScale, envY - 125 * envScale],
      [envX - 155 * envScale, envY - 45 * envScale],
      [sx - 180, sy + 195],
    ];
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(sleevePts, opts),
      1.0,
      '#7C4D34',
      { fill: '#472818', fillStyle: 'cross-hatch', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.6, seed: bSeed + 15 }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(envX - 135 * envScale, envY - 82 * envScale, 68 * envScale, opts),
      1.0,
      '#F5CBA7',
      { fill: '#D99B78', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 16 }
    );

    // Heavy Parchment Hogwarts Envelope
    ctx.save();
    ctx.translate(envX, envY);
    ctx.rotate(envRot);
    ctx.scale(envScale, envScale);
    const ew = 370;
    const eh = 246;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    drawRoundedRectPath(ctx, -ew / 2 + 10, -eh / 2 + 14, ew, eh, 10);
    ctx.fill();

    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(-ew / 2, -eh / 2, ew, eh, opts),
      1.0,
      '#FFFBEB',
      {
        fill: '#FDE68A',
        fillStyle: 'hachure',
        fillWeight: 1.5,
        hachureAngle: -32,
        hachureGap: 11,
        stroke: PAL.ink,
        strokeWidth: 3.8,
        roughness: 1.0,
        seed: bSeed + 17,
      }
    );

    const bottomFlapD = gen.linearPath(
      [[-ew / 2, eh / 2], [0, -14], [ew / 2, eh / 2]],
      { stroke: PAL.inkSoft, strokeWidth: 2.6, roughness: 0.9, seed: bSeed + 18 }
    );
    drawRoughProgressive(ctx, bottomFlapD, 1.0);

    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon([[-ew / 2, -eh / 2], [ew / 2, -eh / 2], [0, 24]], opts),
      1.0,
      '#FEF3C7',
      {
        fill: '#F59E0B',
        fillStyle: 'hachure',
        fillWeight: 1.5,
        hachureAngle: 32,
        hachureGap: 11,
        stroke: PAL.ink,
        strokeWidth: 3.6,
        roughness: 1.0,
        seed: bSeed + 19,
      }
    );

    ctx.font = 'italic 700 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#047857';
    ctx.textAlign = 'center';
    ctx.fillText('Mr. H. Potter', 0, eh / 2 - 42);
    ctx.font = 'italic 600 17px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('The Hut-on-the-Rock · The Sea', 0, eh / 2 - 18);

    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(0, 12, 74, opts),
      1.0,
      '#DC2626',
      {
        fill: '#7F1D1D',
        fillStyle: 'cross-hatch',
        fillWeight: 2.2,
        hachureAngle: 45,
        hachureGap: 6,
        stroke: PAL.ink,
        strokeWidth: 3.5,
        roughness: 1.1,
        seed: bSeed + 20,
      }
    );
    ctx.fillStyle = '#FEF08A';
    ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 0, 14);
    ctx.restore();

    if (penTracker) {
      // Pen nib moves from wax seal to the birthday cake during Beat 3B!
      const toCakeK = easeInOutCubic(seg(localT, 1.4, 2.3)) * (1 - easeInOutCubic(seg(localT, 2.8, 3.6)));
      penTracker.x = lerp(envX + 24, sx + 535, toCakeK);
      penTracker.y = lerp(envY + 10, tblY + 115, toCakeK);
      penTracker.active = true;
    }
  });
}

// ============================================================================
// SCENE 4 (12.6s - 17.0s): TWO-SHOT FINALE — PINK UMBRELLA SPELL & SMILING HARRY
// ============================================================================
function drawScene4UmbrellaSpellFinale(ctx, gen, sx, sy, sw, sh, localT, t, cam, penTracker) {
  const bSeed = boilSeed(6400, t, 8);

  // PARALLAX LAYER 0 (0.45x): Hut Wall & Starry Window with Flapping Hedwig
  withParallax(ctx, cam, 0.45, () => {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(sx - 240, sy - 200, sw + 480, sh + 400, opts),
      1.0,
      '#241A16',
      {
        fill: '#3D2B22',
        fillStyle: 'hachure',
        fillWeight: 1.5,
        hachureAngle: -25,
        hachureGap: 16,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.0,
        seed: bSeed + 1,
      }
    );

    const winX = sx + 465;
    const winY = sy + 52;
    const winW = 195;
    const winH = 215;
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(winX, winY, winW, winH, opts),
      1.0,
      '#0F1E3D',
      { fill: '#1E3A6D', fillStyle: 'hachure', hachureGap: 12, stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + 2 }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(winX + 48, winY + 52, 42, opts),
      1.0,
      '#FEF08A',
      { fill: '#F59E0B', fillStyle: 'cross-hatch', hachureGap: 7, stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 3 }
    );

    const ox = winX + 125;
    const oy = winY + 150 + Math.sin(t * 6) * 4;
    const wingFlap = Math.sin(t * 14) * 18;
    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) =>
          g.polygon(
            [
              [ox + side * 18, oy - 4],
              [ox + side * 52, oy - 18 + wingFlap],
              [ox + side * 38, oy + 18],
            ],
            opts
          ),
        1.0,
        '#FFFDF9',
        { fill: '#94A3B8', fillStyle: 'hachure', hachureGap: 6, stroke: PAL.ink, strokeWidth: 2.4, seed: bSeed + 85 + side }
      );
    }
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(ox, oy + 8, 52, 64, opts),
      1.0,
      '#FFFDF9',
      { fill: '#7A8FA8', fillStyle: 'cross-hatch', hachureGap: 7, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 90 }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(ox, oy - 22, 46, 40, opts),
      1.0,
      '#FFFDF9',
      { fill: '#CBD5E1', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 91 }
    );
    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.circle(ox + side * 10, oy - 24, 15, opts),
        1.0,
        '#F59E0B',
        { fill: '#D97706', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 92 + side }
      );
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(ox + side * 10, oy - 24, 3.8, 0, TAU);
      ctx.fill();
    }
  });

  // PARALLAX LAYER 1 (1.0x): Winking Hagrid Casting Spell + Travelling Corkscrew + Grinning Harry
  const hagX = sx + 152;
  const hagY = sy + 525 + Math.sin(t * 3.5) * 5;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [hagX - 125, hagY - 75],
          [hagX + 125, hagY - 75],
          [hagX + 155, sy + sh + 120],
          [hagX - 145, sy + sh + 120],
        ],
        opts
      ),
    1.0,
    '#7C4D34',
    { fill: '#472818', fillStyle: 'cross-hatch', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.5, seed: bSeed + 4 }
  );

  drawDetailedHagridHead(ctx, gen, hagX, hagY - 120, 0.86, true, 0.12, 0.8, bSeed + 5);

  const umbSwing = Math.sin(localT * 4.5) * 12;
  const umbBaseX = hagX + 95;
  const umbBaseY = hagY - 35;
  const umbTipX = sx + 355;
  const umbTipY = sy + 395 + umbSwing;
  const shaftD = gen.line(umbBaseX - 15, umbBaseY + 20, umbTipX + 8, umbTipY - 8, {
    stroke: PAL.ink,
    strokeWidth: 4.2,
    seed: bSeed + 7,
  });
  drawRoughProgressive(ctx, shaftD, 1.0);

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [umbTipX, umbTipY],
          [umbBaseX + 25, umbBaseY - 75],
          [umbBaseX + 6, umbBaseY - 6],
          [umbBaseX + 75, umbBaseY + 18],
        ],
        opts
      ),
    1.0,
    '#F472B6',
    { fill: '#BE185D', fillStyle: 'cross-hatch', hachureGap: 8, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 8 }
  );
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.circle(umbBaseX - 4, umbBaseY + 12, 36, opts),
    1.0,
    '#F5CBA7',
    { fill: '#D99B78', fillStyle: 'hachure', hachureGap: 9, stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 9 }
  );

  // Progressive Travelling Magic Corkscrew Spiral Across the Room!
  const spellProg = clamp(seg(localT, 0.12, 1.35), 0.15, 1.0);
  drawGlow(ctx, sx + 415, sy + 430, 260, 'rgba(250, 204, 21, 0.58)', 'rgba(244, 114, 182, 0)');
  const spiralPts1 = [];
  const spiralPts2 = [];
  const steps = Math.max(4, Math.round(14 * spellProg));
  for (let i = 0; i <= steps; i++) {
    const u = (i / 14);
    const px = lerp(umbTipX + 4, sx + 555, u);
    const py1 = lerp(umbTipY - 4, sy + 505, u) + Math.sin(u * Math.PI * 4.0 - t * 8) * (42 * Math.sin(u * Math.PI));
    const py2 = lerp(umbTipY - 4, sy + 505, u) - Math.sin(u * Math.PI * 4.0 - t * 8) * (34 * Math.sin(u * Math.PI));
    spiralPts1.push([px, py1]);
    spiralPts2.push([px, py2]);
  }
  const curveGold = gen.curve(spiralPts1, {
    stroke: '#FEF08A',
    strokeWidth: 5.2,
    roughness: 0.9,
    seed: bSeed + 12,
  });
  const curvePink = gen.curve(spiralPts2, {
    stroke: '#F472B6',
    strokeWidth: 3.6,
    roughness: 1.0,
    seed: bSeed + 13,
  });
  drawRoughProgressive(ctx, curveGold, 1.0);
  drawRoughProgressive(ctx, curvePink, 1.0);

  const headPt = spiralPts1[spiralPts1.length - 1];
  drawRoughStarburst(ctx, gen, umbTipX + 12, umbTipY - 8, 12, 34, 8, PAL.goldBright, bSeed + 14, t * 3);
  drawRoughStarburst(ctx, gen, headPt[0], headPt[1], 15, 44, 8, '#F472B6', bSeed + 15, -t * 3.5);
  if (spellProg > 0.7) {
    drawRoughStarburst(ctx, gen, sx + 440, sy + 415, 12, 34, 6, PAL.goldBright, bSeed + 16, t * 2);
  }

  // Right Foreground: Smiling Harry Raising the Unfolded Hogwarts Acceptance Scroll!
  const harBounce = Math.sin(t * 5.5) * 6;
  const harX = sx + 538;
  const harY = sy + 595 + harBounce;

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [harX - 105, harY + 45],
          [harX + 105, harY + 45],
          [harX + 135, sy + sh + 120],
          [harX - 135, sy + sh + 120],
        ],
        opts
      ),
    1.0,
    '#1E293B',
    { fill: '#0F172A', fillStyle: 'cross-hatch', hachureGap: 9, stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + 20 }
  );
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(harX - 68, harY + 34, 136, 32, opts),
    1.0,
    '#9E2B1B',
    { fill: '#FACC15', fillStyle: 'hachure', fillWeight: 3.2, hachureAngle: 85, hachureGap: 11, stroke: PAL.ink, strokeWidth: 3.0, seed: bSeed + 21 }
  );

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(harX, harY - 30, 146, 152, opts),
    1.0,
    '#FFF1DB',
    { fill: '#ECC8A3', fillStyle: 'hachure', hachureGap: 13, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 22 }
  );
  const hHairPts = [
    [harX - 78, harY - 40],
    [harX - 84, harY - 88],
    [harX - 42, harY - 118],
    [harX + 18, harY - 122],
    [harX + 72, harY - 98],
    [harX + 82, harY - 42],
    [harX + 42, harY - 76],
    [harX + 10, harY - 92],
    [harX - 24, harY - 68],
  ];
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.polygon(hHairPts, opts),
    1.0,
    '#1C1917',
    { fill: '#0C0A09', fillStyle: 'cross-hatch', hachureGap: 7, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 23 }
  );
  ctx.save();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(harX + 10, harY - 88);
  ctx.lineTo(harX + 18, harY - 76);
  ctx.lineTo(harX + 11, harY - 73);
  ctx.lineTo(harX + 19, harY - 62);
  ctx.stroke();
  ctx.restore();

  for (const lx of [harX - 30, harX + 30]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(lx, harY - 32, 46, opts),
      1.0,
      'rgba(255,255,255,0.45)',
      { fill: '#BAE6FD', fillStyle: 'hachure', hachureGap: 14, stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + Math.round(lx) }
    );
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(lx, harY - 32, 10.0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(lx, harY - 32, 5.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(lx - 2.5, harY - 34.5, 2.5, 0, TAU);
    ctx.fill();
  }
  const hBridgeD = gen.line(harX - 7, harY - 32, harX + 7, harY - 32, { stroke: PAL.ink, strokeWidth: 3.4, seed: bSeed + 24 });
  drawRoughProgressive(ctx, hBridgeD, 1.0);

  const grinH = localT > 0.32 && localT < 2.32 ? 22 + 16 * Math.abs(Math.sin(t * 15)) : 26;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.arc(harX, harY + 8, 42, grinH, 0.1, Math.PI - 0.1, true, opts),
    1.0,
    '#DC2626',
    { fill: '#FCA5A5', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.8, seed: bSeed + 25 }
  );

  // Unfolded Hogwarts Acceptance Scroll Held Up Dynamically
  const scrollLift = easeOut(seg(localT, 0.3, 1.8)) * 18;
  const scX = harX - 118;
  const scY = harY + 108 - scrollLift;
  const scW = 156;
  const scH = 136;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(scX - scW / 2, scY - scH / 2, scW, scH, opts),
    1.0,
    '#FFFBEB',
    { fill: '#FDE68A', fillStyle: 'hachure', hachureGap: 10, stroke: PAL.ink, strokeWidth: 3.2, seed: bSeed + 26 }
  );
  for (const dy of [-scH / 2 - 6, scH / 2 - 6]) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(scX - scW / 2 - 10, scY + dy, scW + 20, 12, opts),
      1.0,
      '#92400E',
      { fill: '#451A03', fillStyle: 'hachure', hachureGap: 6, stroke: PAL.ink, strokeWidth: 2.4, seed: bSeed + 28 + dy }
    );
  }
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.circle(scX, scY - 32, 28, opts),
    1.0,
    '#DC2626',
    { fill: '#7F1D1D', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 27 }
  );
  ctx.fillStyle = '#FEF08A';
  ctx.font = '700 16px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText('H', scX, scY - 26);

  for (const ly of [-4, 14, 32, 48]) {
    const lineD = gen.line(scX - 48, scY + ly, scX + 48, scY + ly, {
      stroke: ly === -4 ? '#047857' : PAL.inkSoft,
      strokeWidth: 2.6,
      seed: bSeed + 35 + ly,
    });
    drawRoughProgressive(ctx, lineD, 1.0);
  }

  if (penTracker) {
    penTracker.x = headPt[0];
    penTracker.y = headPt[1];
    penTracker.active = true;
  }
}

// ============================================================================
// FAST-PACED ROUGH.JS + PTS.JS CAMERA TRANSITION OVERLAYS (0.28s Whip-Pan / Slash)
// ============================================================================
function drawFastSceneTransition(ctx, gen, sx, sy, sw, sh, transProgress, type, t) {
  if (transProgress <= 0.01 || transProgress >= 0.99) return;
  const bSeed = boilSeed(7500, t, 24);
  const intensity = Math.sin(transProgress * Math.PI);

  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();

  if (type === 'whip') {
    for (let i = 0; i < 20; i++) {
      const y = sy + 24 + (i / 19) * (sh - 48);
      const x0 = sx + (1 - transProgress) * sw - 220 + (i % 3) * 45;
      const x1 = x0 + 320 + intensity * 260;
      const d = gen.line(x0, y, x1, y, {
        stroke: i % 3 === 0 ? PAL.goldBright : PAL.ink,
        strokeWidth: 5.0 + (i % 3) * 2.5,
        roughness: 1.3,
        seed: bSeed + i,
      });
      drawRoughProgressive(ctx, d, 1.0);
    }
  } else if (type === 'slash') {
    const bandW = 260 * intensity;
    const diagX = lerp(sx - 200, sx + sw + 200, transProgress);
    const poly = [
      [diagX - bandW, sy],
      [diagX + bandW, sy],
      [diagX - 120 + bandW, sy + sh],
      [diagX - 120 - bandW, sy + sh],
    ];
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(poly, opts),
      1.0,
      '#FFFDF7',
      { fill: PAL.coral, fillStyle: 'cross-hatch', hachureGap: 10, stroke: PAL.ink, strokeWidth: 4.0, seed: bSeed + 30 }
    );
  }
  ctx.restore();
}

// ============================================================================
// LOWER COMPACT OPEN BOOK DIALOGUE STRIP (x = 180..900, y = 1176..1580)
// With Progressive Token Pop-Ins, Progressive Rough Notation & Page-Turn Wipe!
// ============================================================================
function drawCompactDialogueBook(ctx, gen, sceneObj, localT, sceneDur, t) {
  const bSeed = boilSeed(8000, t, 8);
  const bx = 180;
  const by = 1176;
  const bw = 720;
  const bh = 404;

  ctx.save();

  // 1. Leather Hardcover Binding & Drop Shadow
  ctx.fillStyle = 'rgba(10, 6, 4, 0.55)';
  drawRoundedRectPath(ctx, bx - 6, by + 12, bw + 24, bh + 18, 16);
  ctx.fill();

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(bx - 10, by - 8, bw + 20, bh + 16, opts),
    1.0,
    '#5C2318',
    {
      fill: '#2E100A',
      fillStyle: 'cross-hatch',
      fillWeight: 1.6,
      hachureAngle: 45,
      hachureGap: 12,
      stroke: PAL.ink,
      strokeWidth: 3.6,
      roughness: 1.0,
      seed: bSeed + 1,
    }
  );

  const ribX = bx + bw / 2;
  const ribY = by + bh + 4;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [ribX - 12, ribY - 8],
          [ribX + 12, ribY - 8],
          [ribX + 15, 1600],
          [ribX, 1589],
          [ribX - 15, 1600],
        ],
        opts
      ),
    1.0,
    PAL.coral,
    { fill: '#8F2416', fillStyle: 'hachure', hachureGap: 6, stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 2 }
  );

  // 2. Open Cream Cotton-Rag Book Pages
  const px = bx + 4;
  const py = by + 4;
  const pw = bw - 8;
  const ph = bh - 8;

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(px, py, pw, ph, opts),
    1.0,
    '#FCF7EC',
    {
      fill: '#E7DAC6',
      fillStyle: 'hachure',
      fillWeight: 0.85,
      hachureAngle: -28,
      hachureGap: 18,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.85,
      seed: bSeed + 3,
    }
  );

  const spineX = px + pw / 2;
  const spineGrad = ctx.createLinearGradient(spineX - 24, 0, spineX + 24, 0);
  spineGrad.addColorStop(0, 'rgba(92, 68, 56, 0)');
  spineGrad.addColorStop(0.5, 'rgba(92, 68, 56, 0.14)');
  spineGrad.addColorStop(1, 'rgba(92, 68, 56, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(spineX - 24, py + 4, 48, ph - 8);

  const innerFrame = gen.rectangle(px + 14, py + 12, pw - 28, ph - 24, {
    stroke: '#C8B496',
    strokeWidth: 1.6,
    roughness: 0.75,
    seed: bSeed + 4,
  });
  drawRoughProgressive(ctx, innerFrame, 1.0);

  // 3. SYMMETRIC INNER CONTENT AREA (padX = 60px -> x = 240..840, width = 600px)
  const contentX = bx + 60;
  const contentW = bw - 120; // 600px

  // 3A. Top Running Header
  const headerY = py + 42;
  ctx.font = '800 17px "Plus Jakarta Sans", -apple-system, sans-serif';
  const badgeW = ctx.measureText(sceneObj.speaker).width + 26;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(contentX, headerY - 17, badgeW, 34, opts),
    1.0,
    sceneObj.speakerColor,
    { fill: PAL.ink, fillStyle: 'hachure', hachureGap: 10, stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 5 }
  );
  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sceneObj.speaker, contentX + badgeW / 2, headerY);

  const maxEnW = contentW - badgeW - 22;
  let enFontSize = 22;
  ctx.font = `italic 700 ${enFontSize}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(sceneObj.enLine).width > maxEnW && enFontSize > 16) {
    enFontSize -= 0.5;
    ctx.font = `italic 700 ${enFontSize}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'right';
  ctx.fillText(sceneObj.enLine, contentX + contentW, headerY);

  const ruleY = py + 70;
  const ruleD = gen.line(contentX, ruleY, contentX + contentW, ruleY, {
    stroke: '#B59E7D',
    strokeWidth: 1.8,
    roughness: 0.85,
    seed: bSeed + 6,
  });
  drawRoughProgressive(ctx, ruleD, 1.0);

  // 3B. Center Tokenized Dialogue Row with Progressive Speak Bounce & Progressive Rough Notation!
  const tokens = sceneObj.tokens;
  const totalWeight = tokens.reduce((acc, tk) => acc + (tk.weight || Math.max(1.5, tk.zh.length)), 0);
  const tokenCenterY = ruleY + 98;
  let firstHighlightCenterX = null;
  let firstHighlightBottomY = null;
  let firstHighlightProgress = 0;

  let curLeftX = contentX;
  tokens.forEach((tk, idx) => {
    const wWeight = tk.weight || Math.max(1.5, tk.zh.length);
    const colW = (wWeight / totalWeight) * contentW;
    const tcx = curLeftX + colW / 2;
    curLeftX += colW;

    const speakK = seg(localT, (tk.speakAt || 0) - 0.15, (tk.speakAt || 0) + 0.45);
    const bounce = speakK > 0 && speakK < 1 ? Math.sin(speakK * Math.PI) * 0.10 : 0;

    const boxW = colW - 14;
    const boxH = 132;
    const boxX = tcx - boxW / 2;
    const boxY = tokenCenterY - boxH / 2;

    if (tk.highlight && speakK > 0.02) {
      drawRoughNotation(ctx, gen, 'highlight', boxX + 6, boxY + 16, boxW - 12, boxH - 32, speakK, {
        color: tk.color === '#E04D38' ? '#FDE047' : '#BAE6FD',
        alpha: 0.42,
        seed: bSeed + 20 + idx,
      });
    }

    ctx.save();
    ctx.translate(tcx, tokenCenterY);
    ctx.scale(1 + bounce, 1 + bounce);
    ctx.translate(-tcx, -tokenCenterY);

    ctx.font = '800 20.5px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = tk.highlight && speakK > 0.2 ? tk.color : PAL.teal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tk.py, tcx, tokenCenterY - 39);

    const zhSize = tk.zh.length >= 4 ? 38 : 44;
    ctx.font = `900 ${zhSize}px "Noto Serif SC", "Songti SC", serif`;
    ctx.fillStyle = tk.highlight && speakK > 0.2 ? '#8B1E0F' : PAL.ink;
    ctx.fillText(tk.zh, tcx, tokenCenterY + 3);

    ctx.font = '700 18px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(tk.en, tcx, tokenCenterY + 43);
    ctx.restore();

    if (tk.highlight && speakK > 0.02) {
      drawRoughNotation(ctx, gen, tk.notation || 'circle', boxX + 3, boxY + 3, boxW - 6, boxH - 6, speakK, {
        color: tk.color,
        strokeWidth: 3.4,
        seed: bSeed + 30 + idx,
      });
      if (firstHighlightCenterX === null) {
        firstHighlightCenterX = tcx;
        firstHighlightBottomY = boxY + boxH + 1;
        firstHighlightProgress = speakK;
      }
    }
  });

  // 3C. Bottom Literary Marginalia Footnote Strip
  const footY = py + 286;
  const footH = 74;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(contentX, footY, contentW, footH, opts),
    1.0,
    '#FFFDF8',
    {
      fill: '#EDE0CE',
      fillStyle: 'hachure',
      fillWeight: 1.0,
      hachureAngle: -20,
      hachureGap: 16,
      stroke: PAL.inkSoft,
      strokeWidth: 2.4,
      roughness: 0.95,
      seed: bSeed + 50,
    }
  );

  drawRoughNotation(ctx, gen, 'bracket', contentX + 10, footY + 8, contentW - 20, footH - 16, 1.0, {
    color: PAL.coral,
    strokeWidth: 2.6,
    bracketWidth: 12,
    seed: bSeed + 51,
  });

  if (firstHighlightCenterX !== null && firstHighlightProgress > 0.05) {
    drawRoughNotation(
      ctx,
      gen,
      'arrow',
      firstHighlightCenterX,
      firstHighlightBottomY,
      clamp(firstHighlightCenterX, contentX + 80, contentX + contentW - 80),
      footY + 4,
      firstHighlightProgress,
      {
        color: PAL.coral,
        strokeWidth: 2.6,
        arcHeight: 14,
        seed: bSeed + 52,
      }
    );
  }

  const footText = `✎  ${sceneObj.footnote}`;
  const maxFootW = contentW - 56;
  let footFontSize = 19.5;
  ctx.font = `700 ${footFontSize}px "Plus Jakarta Sans", "Noto Serif SC", sans-serif`;
  while (ctx.measureText(footText).width > maxFootW && footFontSize > 14.5) {
    footFontSize -= 0.5;
    ctx.font = `700 ${footFontSize}px "Plus Jakarta Sans", "Noto Serif SC", sans-serif`;
  }
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footText, contentX + contentW / 2, footY + footH / 2);

  // 3D. Sketchbook Page-Flip Curl Wipe at Scene Boundaries!
  if (localT < 0.24 && sceneObj.t0 > 0.1) {
    const flipK = seg(localT, 0.0, 0.24);
    const curlX = lerp(px + pw, px, easeOut(flipK));
    const curlW = Math.min(85, (curlX - px) * 0.45);
    if (curlW > 4) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(curlX, py + 4, curlW, ph - 8, opts),
        1.0,
        '#EFE2CC',
        { fill: '#C8B496', fillStyle: 'hachure', hachureGap: 8, stroke: PAL.ink, strokeWidth: 2.6, seed: bSeed + 88 }
      );
    }
  }

  ctx.restore();
}

// ============================================================================
// MASTER 4-SCENE DIALOGUE RENDERER (Registered as LOOPS.dialogue)
// ============================================================================
function renderWizardDialogue(t, ctx, rc, gen, out) {
  const bSeed = boilSeed(9000, t, 8);

  // 1. Ambient Outer Backdrop & Desk
  drawOuterDeskAndAtmosphericBackdrop(ctx, gen, t);

  let activeIdx = 0;
  for (let i = 0; i < DIALOGUE_SCENES.length; i++) {
    if (t >= DIALOGUE_SCENES[i].t0 && t <= DIALOGUE_SCENES[i].t1 + 0.01) {
      activeIdx = i;
      break;
    }
  }
  const sc = DIALOGUE_SCENES[activeIdx];
  const localT = Math.max(0, t - sc.t0);
  const sceneDur = sc.t1 - sc.t0;

  // 2. Upper Cinema Stage Frame (x = 180..900, y = 320..1156, width = 720, height = 836)
  const sx = 180;
  const sy = 320;
  const sw = 720;
  const sh = 836;

  ctx.fillStyle = 'rgba(8, 12, 24, 0.55)';
  drawRoundedRectPath(ctx, sx + 6, sy + 10, sw, sh, 16);
  ctx.fill();

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(sx, sy, sw, sh, opts),
    1.0,
    '#FAF3E3',
    {
      fill: '#E2D3BC',
      fillStyle: 'hachure',
      fillWeight: 1.0,
      hachureAngle: 45,
      hachureGap: 18,
      stroke: PAL.ink,
      strokeWidth: 4.0,
      roughness: 1.0,
      seed: bSeed + 1,
    }
  );

  const innerX = sx + 12;
  const innerY = sy + 12;
  const innerW = sw - 24;
  const innerH = sh - 24;
  const stageCX = innerX + innerW / 2;
  const stageCY = innerY + innerH / 2;

  const cam = getSceneCameraState(activeIdx, localT, sceneDur, t);
  const penTracker = { x: 0, y: 0, active: false };

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX, innerY, innerW, innerH);
  ctx.clip();

  // Apply Multi-Beat Dynamic Camera Transform (Dolly Zoom, Dutch Roll, Pan & Impact Shake)
  ctx.translate(stageCX, stageCY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.rotate(cam.roll);
  ctx.translate(cam.panX - stageCX, cam.panY - stageCY);

  if (activeIdx === 0) {
    drawScene1HagridDoorway(ctx, gen, innerX, innerY, innerW, innerH, localT, t, cam, penTracker);
  } else if (activeIdx === 1) {
    drawScene2ShockedHarry(ctx, gen, innerX, innerY, innerW, innerH, localT, t, cam, penTracker);
  } else if (activeIdx === 2) {
    drawScene3HogwartsLetterAndCake(ctx, gen, innerX, innerY, innerW, innerH, localT, t, cam, penTracker);
  } else {
    drawScene4UmbrellaSpellFinale(ctx, gen, innerX, innerY, innerW, innerH, localT, t, cam, penTracker);
  }

  // Moving Vivus Brass Fountain Pen Nib Accent inside the World Camera Space
  if (penTracker.active) {
    drawFountainPenNib(ctx, gen, penTracker, t);
  }
  ctx.restore();

  // Subtle Dynamic Camera Vignette inside the Cinema Panel
  ctx.save();
  const vig = ctx.createRadialGradient(stageCX, stageCY, innerW * 0.28, stageCX, stageCY, innerW * 0.72);
  vig.addColorStop(0, 'rgba(10, 15, 28, 0)');
  vig.addColorStop(1, 'rgba(10, 15, 28, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(innerX, innerY, innerW, innerH);
  ctx.restore();

  // Fast Transition Whip-Pan / Ink-Slash at scene boundaries
  const timeToEnd = sc.t1 - t;
  if (timeToEnd < 0.16 && activeIdx < 3) {
    const p = seg(timeToEnd, 0.16, 0.0) * 0.5;
    drawFastSceneTransition(ctx, gen, innerX, innerY, innerW, innerH, p, activeIdx % 2 === 0 ? 'whip' : 'slash', t);
  } else if (localT < 0.16 && activeIdx > 0) {
    const p = 0.5 + seg(localT, 0.0, 0.16) * 0.5;
    drawFastSceneTransition(ctx, gen, innerX, innerY, innerW, innerH, p, (activeIdx - 1) % 2 === 0 ? 'whip' : 'slash', t);
  }

  const clipBorder = gen.rectangle(innerX, innerY, innerW, innerH, {
    stroke: PAL.ink,
    strokeWidth: 3.2,
    roughness: 0.9,
    seed: bSeed + 2,
  });
  drawRoughProgressive(ctx, clipBorder, 1.0);

  // Top-Left Scene Cut Badge Pill on the Cinema Frame
  ctx.save();
  ctx.font = '800 16.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  const cbW = ctx.measureText(sc.cutBadge).width + 30;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(innerX + 16, innerY + 14, cbW, 36, opts),
    1.0,
    '#FFFDF7',
    { fill: '#EDE0CE', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.6, seed: bSeed + 3 }
  );
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sc.cutBadge, innerX + 16 + cbW / 2, innerY + 32);
  ctx.restore();

  // 3. Lower Compact Open Book Dialogue Strip (x = 180..900, y = 1176..1580)
  drawCompactDialogueBook(ctx, gen, sc, localT, sceneDur, t);
}

window.LOOPS = window.LOOPS || {};
window.LOOPS.dialogue = { fn: renderWizardDialogue, len: 9.75 };
