// props.js: Authentic procedural papercut components, characters, and kinetic visual metaphors
// Inspired by JohnHeibel/PDoomVideo - Absolutely ZERO static raster images.

// ============================================================================
// 1. PROCEDURAL KANSHU ARTISAN CAT (MASCOT)
// ============================================================================
function drawArtisanCat(x, y, s = 1.0, options = {}) {
  const time = options.time ?? T;
  const kPop = options.pop != null ? backOut(clamp(options.pop)) : 1.0;
  if (kPop <= 0.01) return;

  const tilt = (options.rot || 0) + jit(0.02);
  const sq = wob(time, 1.2, 0) * 0.035 + (options.sq || 0);

  push();
  translate(x, y);
  rotate(tilt);
  scale(s * kPop * (1 + sq), s * kPop * (1 - sq));

  // --- Ground Ambient Drop Shadow ---
  paint(ellPts(0, 10, 110, 24, 22), {
    fill: PAL.ink,
    fillOp: 55,
    bleed: 0.25,
    tex: 0.3,
    ink: null
  });

  // --- Waving Tail (Graceful Calico Tail) ---
  const tailWave = Math.sin(time * 3.8) * 0.35;
  const tailPts = [
    [55, -45],
    [85 + Math.cos(tailWave) * 25, -65 + Math.sin(tailWave) * 15],
    [105 + Math.cos(tailWave * 1.2) * 35, -95 + Math.sin(tailWave * 1.2) * 20]
  ];
  inkLine(tailPts, 2.4, PAL.terracotta, 'ink', 0.6);
  inkLine(tailPts, 1.2, PAL.ink, 'inkfine', 0.6);

  // --- Cat Body (Tear-Drop Rice Paper Base) ---
  const bodyPts = [
    [-65, -165],
    [-75, -120],
    [-85, -45],
    [-70, 0],
    [70, 0],
    [85, -45],
    [75, -120],
    [65, -165]
  ];
  paint(bodyPts, {
    wash: '#FAF4E8',
    washOp: 255,
    fill: PAL.terracottaLt,
    fillOp: 45,
    bleed: 0.1,
    tex: 0.6,
    border: 0.4,
    ink: PAL.ink,
    sw: 1.8,
    curv: 0.7
  });

  // Warm calico ginger patch on flank
  paint(ellPts(48, -70, 32, 45, 16, 2, 0.2), {
    wash: PAL.terracotta,
    washOp: 235,
    fill: PAL.leatherLt,
    fillOp: 80,
    ink: null
  });

  // Cream belly bib
  paint(ellPts(0, -65, 46, 52, 18, 2), {
    wash: '#FFFDF5',
    washOp: 255,
    ink: null
  });

  // --- Paws on Floor ---
  paint(ellPts(-50, 0, 22, 13, 12, 1), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.4 });
  paint(ellPts(50, 0, 22, 13, 12, 1), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.4 });

  // --- Artisan Craftsman Apron (Indigo linen) ---
  if (options.apron !== false) {
    const apronPts = [
      [-42, -105],
      [42, -105],
      [52, -22],
      [-52, -22]
    ];
    paint(apronPts, {
      wash: PAL.indigo,
      washOp: 245,
      fill: PAL.indigoLt,
      fillOp: 65,
      bleed: 0.08,
      tex: 0.7,
      ink: PAL.ink,
      sw: 1.4,
      hatch: { d: 14, a: -Math.PI / 4, b: 'HB', c: PAL.indigoLt, w: 0.8 }
    });

    // Leather tool pocket on apron
    paint(rectPts(-24, -68, 48, 38, 2), {
      wash: PAL.leather,
      washOp: 230,
      ink: PAL.ink,
      sw: 1.2
    });
    // Small cobbler awl/chalk tucked in pocket
    inkLine([[-8, -78], [-4, -65]], 2.5, PAL.goldDk, 'inkfine', 0);
    inkLine([[6, -76], [10, -65]], 2.0, PAL.cream, 'inkfine', 0);

    // Shoulder straps
    inkLine([[-32, -145], [-32, -105]], 2.5, PAL.indigo, 'inkfine', 0);
    inkLine([[32, -145], [32, -105]], 2.5, PAL.indigo, 'inkfine', 0);
  }

  // --- Cat Head ---
  paint(ellPts(0, -175, 78, 65, 24, 2), {
    wash: '#FAF4E8',
    washOp: 255,
    fill: PAL.paperDark,
    fillOp: 35,
    bleed: 0.08,
    tex: 0.65,
    ink: PAL.ink,
    sw: 1.8
  });

  // Calico patch over right eye & forehead
  paint(ellPts(36, -188, 34, 28, 14, 2, 0.2), {
    wash: PAL.terracotta,
    washOp: 240,
    fill: PAL.leatherLt,
    fillOp: 70,
    ink: null
  });

  // --- Triangular Cat Ears ---
  const earL = [[-48, -215], [-72, -275], [-20, -235]];
  paint(earL, { wash: '#FAF4E8', ink: PAL.ink, sw: 1.6, curv: 0.25 });
  paint([[-44, -222], [-62, -265], [-24, -238]], { wash: '#F7BCB6', washOp: 220, ink: null, curv: 0.2 });

  const earR = [[20, -235], [72, -275], [48, -215]];
  paint(earR, { wash: PAL.terracotta, ink: PAL.ink, sw: 1.6, curv: 0.25 });
  paint([[24, -238], [62, -265], [44, -222]], { wash: '#F7BCB6', washOp: 220, ink: null, curv: 0.2 });

  // --- Red Artisan Headband (钵卷 / Hachimaki) ---
  if (options.headband !== false) {
    const hbPts = [
      [-68, -232],
      [68, -232],
      [66, -214],
      [-66, -214]
    ];
    paint(hbPts, {
      wash: PAL.cinnabar,
      washOp: 250,
      fill: PAL.cinnabarDk,
      fillOp: 70,
      ink: PAL.ink,
      sw: 1.4
    });

    // Fluttering headband knot ribbons at the right side
    const knotWav = Math.sin(time * 8.5) * 14;
    paint([
      [66, -225],
      [108 + knotWav, -238],
      [118 + knotWav, -218],
      [66, -217]
    ], { wash: PAL.cinnabar, ink: PAL.ink, sw: 1.2 });
    paint([
      [66, -221],
      [102 - knotWav * 0.7, -205],
      [112 - knotWav * 0.7, -188],
      [66, -213]
    ], { wash: PAL.cinnabar, ink: PAL.ink, sw: 1.2 });

    // Golden Kanji knot symbol on headband center: "工" (Craft)
    letter('工', 0, -223, 16, PAL.goldLt, {
      font: 'bold 16px "Ma Shan Zheng", serif',
      ink: false
    });
  }

  // --- Blushing Cheeks ---
  paint(ellPts(-42, -155, 14, 8, 12), { fill: PAL.cinnabar, fillOp: 75, bleed: 0.25, ink: null });
  paint(ellPts(42, -155, 14, 8, 12), { fill: PAL.cinnabar, fillOp: 75, bleed: 0.25, ink: null });

  // --- Cat Eyes (Blinking & Expression Engine) ---
  const isBlink = options.eyes === 'blink' || ((time % 3.2) < 0.16);
  if (isBlink || options.eyes === 'happy') {
    // Happy closed eye crescents ^ ^
    inkLine([[-36, -168], [-26, -174], [-16, -168]], 2.4, PAL.ink, 'ink', 0.6);
    inkLine([[16, -168], [26, -174], [36, -168]], 2.4, PAL.ink, 'ink', 0.6);
  } else {
    // Big expressive Obsidian Sumi Ink eyes
    for (const ex of [-26, 26]) {
      paint(ellPts(ex, -168, 10, 13, 16), {
        wash: PAL.ink,
        washOp: 255,
        ink: PAL.ink,
        sw: 1.0
      });
      // Sparkling white rice paper catchlight
      paint(ellPts(ex - 3, -171, 3.5, 4.0, 10), {
        wash: PAL.cream,
        washOp: 255,
        ink: null
      });
      paint(ellPts(ex + 3, -164, 1.6, 1.8, 8), {
        wash: PAL.cream,
        washOp: 255,
        ink: null
      });
    }
  }

  // --- Nose & Muzzle ---
  paint([[-5, -158], [5, -158], [0, -152]], { wash: PAL.cinnabarDk, ink: null });
  inkLine([[-12, -148], [-6, -144], [0, -148], [6, -144], [12, -148]], 1.5, PAL.ink, 'inkfine', 0.5);

  // --- Whiskers ---
  for (let w = -1; w <= 1; w++) {
    const wy = -154 + w * 6;
    inkLine([[-36, wy], [-72, wy + w * 4 + jit(1)]], 1.0, PAL.ink, 'inkfine', 0.2);
    inkLine([[36, wy], [72, wy + w * 4 + jit(1)]], 1.0, PAL.ink, 'inkfine', 0.2);
  }

  // --- Animated Arms & Paws ---
  // Left arm
  const aL = options.aL ?? (options.pose === 'waving' ? Math.sin(time * 8) * 0.4 + 0.7 : 0.2);
  push();
  translate(-58, -112);
  rotate(-aL);
  paint(rectPts(-18, -8, 22, 46, 2), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.5, curv: 0.4 });
  paint(ellPts(-8, 38, 14, 14, 12), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.4 });
  pop();

  // Right arm (Holding needle or waving)
  const aR = options.aR ?? (options.pose === 'cheering' ? -1.1 : (options.needleInHand ? -0.4 : -0.2));
  push();
  translate(58, -112);
  rotate(aR);
  paint(rectPts(-4, -8, 22, 46, 2), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.5, curv: 0.4 });
  paint(ellPts(8, 38, 14, 14, 12), { wash: '#FAF4E8', ink: PAL.ink, sw: 1.4 });

  if (options.needleInHand) {
    // Flying bronze cobbler needle gripped in paw
    translate(8, 38);
    rotate(-0.8);
    inkLine([[-28, 0], [36, 0]], 2.8, '#D8E2DC', 'inkfine', 0);
    paint(ellPts(-24, 0, 4, 2.5, 8), { wash: PAL.gold, ink: PAL.ink, sw: 0.8 });
    // Golden thread looping from needle eye
    inkLine([[-24, 0], [-45, -20], [-60, -8], [-80, -35]], 1.6, PAL.gold, 'inkfine', 0.7);
  }
  pop();

  pop();
}

// ============================================================================
// 2. PROCEDURAL COBBLER HANDS & SHOE STITCHING (帮 METAPHOR)
// ============================================================================
function drawCobblerHands(x, y, s = 1.0, time = 0) {
  const cycDur = 1.2;
  const cyc = frac(time / cycDur);

  push();
  translate(x, y);
  scale(s);

  // --- Ground Drop Shadow Under Shoe ---
  paint(ellPts(0, 130, 360, 45, 24), {
    fill: PAL.ink,
    fillOp: 65,
    bleed: 0.28,
    tex: 0.35,
    ink: null
  });

  // --- The Ancient Leather Shoe Sole (履底) ---
  const solePoints = [
    [-240, 60],
    [-170, 95],
    [-40, 110],
    [110, 105],
    [210, 80],
    [270, 40],
    [280, 5],
    [220, 25],
    [100, 32],
    [-50, 30],
    [-180, 20],
    [-250, 25]
  ];
  paint(solePoints, {
    wash: PAL.leather,
    washOp: 255,
    fill: '#5A2608',
    fillOp: 90,
    bleed: 0.08,
    tex: 0.85,
    border: 0.6,
    ink: PAL.ink,
    sw: 2.0,
    curv: 0.5
  });

  // Layered leather sole stitching edge bevel
  inkLine([
    [-235, 62],
    [-165, 93],
    [-35, 107],
    [105, 102],
    [205, 78],
    [265, 38]
  ], 1.4, PAL.leatherLt, 'inkfine', 0.5);

  // --- Shoe Upper (鞋面) — Ancient Terracotta Hemp/Leather ---
  const upperPoints = [
    [-240, 35],
    [-200, -55],
    [-120, -115],
    [20, -125],
    [140, -85],
    [220, -15],
    [270, 20],
    [200, 25],
    [80, 30],
    [-60, 28],
    [-180, 20]
  ];
  paint(upperPoints, {
    wash: PAL.terracotta,
    washOp: 245,
    fill: PAL.leatherLt,
    fillOp: 75,
    bleed: 0.1,
    tex: 0.8,
    border: 0.5,
    ink: PAL.ink,
    sw: 1.8,
    curv: 0.5
  });

  // Leather fold creases
  inkLine([[-110, -75], [-60, -20], [0, 0]], 1.2, PAL.leather, 'dry', 0.4);
  inkLine([[10, -80], [60, -30]], 1.2, PAL.leather, 'dry', 0.4);

  // --- THE CRITICAL ETYMOLOGICAL PROP: Reinforcing Woven Cloth Border (鞋帮 / 巾) ---
  // A tough woven linen strip wrapped along the perimeter to prevent tearing
  const clothBorderPts = [
    [-245, 40],
    [-205, -50],
    [-125, -108],
    [15, -118],
    [135, -80],
    [215, -10],
    [265, 24],
    [255, 42],
    [205, 8],
    [125, -60],
    [5, -98],
    [-115, -90],
    [-195, -35],
    [-235, 55]
  ];
  paint(clothBorderPts, {
    wash: '#EFE2C8',
    washOp: 255,
    fill: PAL.indigoLt,
    fillOp: 60,
    bleed: 0.08,
    tex: 0.85,
    border: 0.5,
    ink: PAL.indigo,
    sw: 1.6,
    curv: 0.4,
    hatch: { d: 10, a: Math.PI / 4, b: 'HB', c: PAL.indigo, w: 0.7 }
  });

  // Frayed textile threads along the cloth border (巾)
  for (let f = 0; f < 10; f++) {
    const fx = lerp(-200, 200, f / 10);
    const fy = lerp(-40, -10, f / 10) + Math.sin(f * 1.5) * 20;
    inkLine([[fx, fy], [fx + jit(6), fy - 12 + jit(3)]], 1.0, PAL.indigo, 'dry', 0.2);
  }

  // Finished Golden Saddlestitches along the cloth strip
  const stitchCount = 14;
  for (let i = 0; i <= stitchCount; i++) {
    const k = i / stitchCount;
    // Follow the shoe rim curve
    const sx = lerp(-210, 230, k);
    const sy = -110 * Math.sin(k * Math.PI) + 15 + Math.cos(k * 2) * 10;
    // Cross-stitch pairs
    inkLine([[sx - 6, sy - 8], [sx + 6, sy + 8]], 1.8, PAL.gold, 'inkfine', 0);
    inkLine([[sx + 6, sy - 8], [sx - 6, sy + 8]], 1.8, PAL.gold, 'inkfine', 0);
    // Needle puncture eyelet hole
    paint(ellPts(sx, sy, 2.5, 2.5, 8), { wash: PAL.ink, ink: null });
  }

  // --- LEFT HAND (Bracing & Gripping the Leather Sole) ---
  push();
  translate(-170, -20);
  rotate(0.35);
  // Forearm & wrist sleeve (indigo linen)
  paint(rectPts(-120, -35, 90, 70, 3), {
    wash: PAL.indigo,
    washOp: 250,
    ink: PAL.ink,
    sw: 1.6
  });
  // Artisan hand palm & fingers gripping the leather rim
  paint(ellPts(0, 0, 42, 34, 18), {
    wash: '#E8B991',
    washOp: 255,
    fill: '#C78A58',
    fillOp: 60,
    ink: PAL.ink,
    sw: 1.6
  });
  // Curved gripping fingers
  for (let fi = 0; fi < 3; fi++) {
    const fy = -18 + fi * 16;
    paint(rectPts(25, fy, 32, 14, 2), {
      wash: '#E8B991',
      washOp: 255,
      ink: PAL.ink,
      sw: 1.4,
      curv: 0.3
    });
  }
  // Strong pressing thumb
  paint(rectPts(-5, -28, 38, 16, 2), {
    wash: '#E8B991',
    washOp: 255,
    ink: PAL.ink,
    sw: 1.5,
    curv: 0.4
  });
  pop();

  // --- DYNAMIC NEEDLE & STITCHING MOTION (DRIVEN BY VEO MOTION REFERENCE) ---
  // Motion path from reference: Needle punches down into leather, pulls through, stretches thread back
  let needleX, needleY, needleAng, tension;
  if (cyc < 0.35) {
    // Phase 1: Approaching puncture point
    const p1 = cyc / 0.35;
    needleX = lerp(120, 70, easeOut(p1));
    needleY = lerp(-140, -85, easeIn(p1));
    needleAng = lerp(0.8, 1.45, p1);
    tension = lerp(0.2, 0.5, p1);
  } else if (cyc < 0.65) {
    // Phase 2: Piercing through leather rim (impact jitter)
    const p2 = (cyc - 0.35) / 0.3;
    needleX = 70 + jit(2.5);
    needleY = -85 + p2 * 35;
    needleAng = 1.45;
    tension = 0.8;
  } else {
    // Phase 3: Pulling needle out and drawing golden twine taut
    const p3 = (cyc - 0.65) / 0.35;
    needleX = lerp(70, 240, easeOut(p3));
    needleY = lerp(-50, -180, easeOut(p3));
    needleAng = lerp(1.45, 0.4, p3);
    tension = lerp(0.8, 1.0, p3);
  }

  // --- RIGHT HAND & FOREARM (Driving the Needle with Dynamic Grip) ---
  // Forearm entering smoothly from upper-right sleeve
  const armOriginX = Math.max(needleX + 90, 220);
  const armOriginY = needleY - 100;
  paint([
    [armOriginX + 40, armOriginY - 20],
    [armOriginX + 75, armOriginY + 25],
    [needleX + 38, needleY + 18],
    [needleX + 20, needleY - 18]
  ], {
    wash: PAL.indigo,
    washOp: 250,
    fill: PAL.indigoLt,
    fillOp: 50,
    ink: PAL.ink,
    sw: 1.6,
    curv: 0.3
  });

  push();
  translate(needleX, needleY);
  rotate(needleAng);

  // Artisan hand gripping needle eye
  paint(ellPts(25, 0, 28, 22, 16), {
    wash: '#E8B991',
    washOp: 255,
    ink: PAL.ink,
    sw: 1.5
  });
  // Pinched index finger & thumb holding the needle
  paint(rectPts(8, -8, 22, 12, 2), { wash: '#E8B991', ink: PAL.ink, sw: 1.3, curv: 0.3 });
  paint(rectPts(8, 2, 22, 12, 2), { wash: '#E8B991', ink: PAL.ink, sw: 1.3, curv: 0.3 });

  // Polished Steel Cobbler Needle
  inkLine([[-38, 0], [28, 0]], 3.2, '#DDE5E8', 'inkfine', 0);
  // Needle eye
  paint(ellPts(22, 0, 4.5, 2.5, 8), { wash: PAL.gold, ink: PAL.ink, sw: 0.8 });

  pop();

  // --- GOLDEN TWINE (DYNAMIC TENSION CATENARY ARC) ---
  // Connects from last puncture hole [70, -85] through needle eye to trailing spool
  const eyeX = needleX + Math.cos(needleAng) * 22;
  const eyeY = needleY + Math.sin(needleAng) * 22;
  const sag = (1 - tension) * 45;
  const twinePath = [
    [40, -70],
    [lerp(40, eyeX, 0.5) + jit(2), lerp(-70, eyeY, 0.5) + sag + jit(2)],
    [eyeX, eyeY],
    [eyeX + Math.cos(needleAng) * 60 + jit(3), eyeY + Math.sin(needleAng) * 60 - sag]
  ];
  inkLine(twinePath, 2.2, PAL.gold, 'inkfine', 0.7);

  // Gleaming gold sparkle stars on taut thread
  if (tension > 0.7) {
    for (let st = 0; st < 3; st++) {
      const spkK = (st + 1) / 4;
      const spkX = lerp(40, eyeX, spkK);
      const spkY = lerp(-70, eyeY, spkK);
      paint(starPts(spkX, spkY, 10, 0.4, 4), { wash: PAL.goldLt, ink: null });
    }
  }

  pop();
}

// ============================================================================
// 3. PROCEDURAL COLLABORATIVE ALTAR LIFT (助 METAPHOR)
// ============================================================================
function drawAltarLift(x, y, s = 1.0, time = 0) {
  const heaveCycle = 1.8;
  const p = frac(time / heaveCycle);

  // Strain curve: anticipation squat -> explosive heave -> tremble -> hold -> settle
  let heaveY = 0, squat = 1.0, shakeAmt = 0;
  if (p < 0.25) {
    // Anticipation squat down
    const k1 = p / 0.25;
    heaveY = lerp(0, 15, easeIn(k1));
    squat = lerp(1.0, 1.15, k1);
    shakeAmt = 0;
  } else if (p < 0.65) {
    // Explosive upward heave!
    const k2 = (p - 0.25) / 0.4;
    heaveY = lerp(15, -85, easeOut(k2));
    squat = lerp(1.15, 0.88, k2);
    shakeAmt = lerp(14, 4, k2);
  } else if (p < 0.85) {
    // Trembling hold in air
    heaveY = -85 + wob(time, 15, 0) * 3;
    squat = 0.90;
    shakeAmt = 3;
  } else {
    // Settle back down
    const k3 = (p - 0.85) / 0.15;
    heaveY = lerp(-85, 0, ease(k3));
    squat = lerp(0.90, 1.0, k3);
    shakeAmt = 1;
  }

  const shakeOffset = shakeAmt > 0 ? shakeXY(time, shakeAmt) : [0, 0];

  push();
  translate(x + shakeOffset[0], y + shakeOffset[1]);
  scale(s);

  // --- Ground Bed & Drop Shadow ---
  // Shadow shrinks and diffuses as the altar lifts off the ground
  const shadowSpread = lerp(1.0, 0.7, clamp(-heaveY / 85));
  const shadowOp = lerp(85, 30, clamp(-heaveY / 85));
  paint(ellPts(0, 140, 420 * shadowSpread, 55 * shadowSpread, 26), {
    fill: PAL.ink,
    fillOp: shadowOp,
    bleed: 0.35,
    tex: 0.4,
    ink: null
  });

  // --- BILLOWING GROUND DUST & DEBRIS (When Altar Breaks Ground) ---
  if (p >= 0.25 && p <= 0.85) {
    const dustAge = (p - 0.25) / 0.6;
    for (let d = 0; d < 10; d++) {
      const side = d % 2 === 0 ? -1 : 1;
      const dustX = side * (160 + d * 22 + dustAge * 80);
      const dustY = 135 - dustAge * 45 + jit(8);
      const dustR = (25 + d * 6) * (1 + dustAge * 0.8);
      paint(ellPts(dustX, dustY, dustR, dustR * 0.65, 14, 3), {
        wash: PAL.paperDark,
        washOp: clamp((1 - dustAge) * 160),
        fill: PAL.stoneLt,
        fillOp: clamp((1 - dustAge) * 60),
        bleed: 0.15,
        tex: 0.7,
        ink: null
      });
    }
  }

  // --- THE COLOSSAL STONE PEDESTAL (且 - zhǔ) ---
  // The monolithic sacrificial stone altar
  push();
  translate(0, heaveY);

  // 1. Lower Stepped Plinth (Base Foundation)
  paint(rectPts(-260, 80, 520, 60, 4), {
    wash: PAL.stone,
    washOp: 255,
    fill: '#2B2625',
    fillOp: 95,
    bleed: 0.08,
    tex: 0.85,
    border: 0.6,
    ink: PAL.ink,
    sw: 2.2,
    hatch: { d: 18, a: Math.PI / 4, b: 'charcoal', c: PAL.stoneLt, w: 1.0 }
  });

  // 2. Middle Monolithic Block Pillar (Carved with Archaic Shang Taotie Motifs)
  paint(rectPts(-190, -110, 380, 190, 5), {
    wash: PAL.stone,
    washOp: 250,
    fill: PAL.ink,
    fillOp: 85,
    bleed: 0.08,
    tex: 0.9,
    border: 0.5,
    ink: PAL.ink,
    sw: 2.2,
    hatch: { d: 24, a: -Math.PI / 4, b: 'charcoal', c: PAL.stoneLt, w: 1.2 }
  });

  // Taotie archaic bronze relief engravings on the altar face (且)
  // Left glyph relief
  inkLine([[-140, -70], [-70, -70], [-70, 20], [-140, 20], [-140, -70]], 1.5, PAL.gold, 'inkfine', 0);
  inkLine([[-120, -45], [-90, -45]], 1.2, PAL.gold, 'inkfine', 0);
  // Right glyph relief
  inkLine([[70, -70], [140, -70], [140, 20], [70, 20], [70, -70]], 1.5, PAL.gold, 'inkfine', 0);
  inkLine([[90, -45], [120, -45]], 1.2, PAL.gold, 'inkfine', 0);
  // Center sacred eye glyph
  paint(ellPts(0, -30, 28, 16, 14), { wash: PAL.cinnabar, ink: PAL.gold, sw: 1.4 });

  // 3. Top Altar Stepped Sacrificial Slab
  paint(rectPts(-240, -165, 480, 55, 4), {
    wash: PAL.stoneLt,
    washOp: 255,
    fill: PAL.stone,
    fillOp: 80,
    bleed: 0.08,
    tex: 0.8,
    border: 0.5,
    ink: PAL.ink,
    sw: 2.0
  });

  // Incense burner / sacrificial bronze vessel handles
  paint(ellPts(-180, -175, 18, 18, 12), { wash: PAL.goldDk, ink: PAL.ink, sw: 1.4 });
  paint(ellPts(180, -175, 18, 18, 12), { wash: PAL.goldDk, ink: PAL.ink, sw: 1.4 });

  pop(); // End Altar push

  // --- MULTIPLE HEAVING PAPERCUT FIGURES (TEAMWORK & EXERTION) ---

  // Helper: Draw a straining worker figure
  const drawLifter = (lx, ly, facing, armType) => {
    push();
    translate(lx, ly);
    scale(facing, 1);

    // Body strain squash
    const figSquat = squat;

    // Muscular Legs in deep wide lunge
    paint([
      [-35, 130],
      [-55, 80 * figSquat],
      [-20, 40 * figSquat],
      [15, 40 * figSquat],
      [45, 85 * figSquat],
      [35, 130]
    ], {
      wash: PAL.indigo,
      washOp: 255,
      ink: PAL.ink,
      sw: 1.8,
      curv: 0.4
    });

    // Straining Back & Torso arched upward
    const backAngle = -0.35 + (heaveY / 85) * 0.2;
    push();
    translate(0, 40 * figSquat);
    rotate(backAngle);

    paint(rectPts(-26, -65, 52, 65, 3), {
      wash: '#E8B991',
      washOp: 255,
      fill: PAL.terracotta,
      fillOp: 75,
      ink: PAL.ink,
      sw: 1.8,
      curv: 0.3
    });

    // Worker's Head with Flying Red Headband
    paint(ellPts(15, -82, 22, 24, 18), {
      wash: '#E8B991',
      washOp: 255,
      ink: PAL.ink,
      sw: 1.6
    });

    // Red Headband (力 / Strength symbol)
    paint(rectPts(2, -92, 28, 10, 2), { wash: PAL.cinnabar, ink: PAL.ink, sw: 1.2 });
    const hbWave = Math.sin(time * 12) * 12;
    inkLine([[-2, -88], [-28 + hbWave, -95], [-35 + hbWave, -85]], 2.2, PAL.cinnabar, 'ink', 0.4);

    // Dynamic Arms Heaving
    if (armType === 'shoulder') {
      // Bracing shoulder directly under the stone ledge
      paint(rectPts(12, -72, 45, 20, 2), { wash: '#E8B991', ink: PAL.ink, sw: 1.6, curv: 0.4 });
      paint(ellPts(48, -75, 14, 14, 10), { wash: '#E8B991', ink: PAL.ink, sw: 1.4 });
    } else {
      // Dual arms thrusting straight up into the plinth
      paint(rectPts(8, -80, 22, 55, 2), { wash: '#E8B991', ink: PAL.ink, sw: 1.6, curv: 0.3 });
      paint(ellPts(22, -85, 14, 14, 10), { wash: '#E8B991', ink: PAL.ink, sw: 1.4 });
    }

    pop(); // Torso pop

    // Sweat droplets bursting from strain
    if (shakeAmt > 2) {
      for (let sw = 0; sw < 3; sw++) {
        const swa = time * 8 + sw * 2.1;
        const swx = 10 + Math.cos(swa) * 35;
        const swy = -20 + Math.sin(swa) * 25;
        paint(ellPts(swx, swy, 4, 7, 8, 0, 0.4), { wash: PAL.sky, ink: null });
      }
    }

    pop();
  };

  // Figure 1: Left Lifter (Grasping corner plinth)
  drawLifter(-220, 20, 1, 'up');

  // Figure 2: Right Lifter (Shoulder wedged under right corner)
  drawLifter(220, 20, -1, 'shoulder');

  // Center Mechanism: Heavy Wooden Lever Baulk (杠杆) with Center Figure
  push();
  const fulcrumY = 110;
  const leverTilt = -0.12 - (heaveY / 85) * 0.15;
  translate(0, fulcrumY);
  rotate(leverTilt);
  // Heavy timber log lever
  paint(rectPts(-290, -14, 580, 28, 3), {
    wash: PAL.leather,
    washOp: 255,
    fill: '#4A230D',
    fillOp: 85,
    ink: PAL.ink,
    sw: 1.8,
    hatch: { d: 12, a: 0, b: 'HB', c: PAL.leatherLt, w: 0.8 }
  });
  pop();

  // Figure 3: Center Lifter pushing up on the timber lever
  drawLifter(0, 35, 1, 'up');

  pop();
}

// ============================================================================
// 4. PROCEDURAL BRUSH-STROKE HANZI (TEAR, SPLIT, & CLIMACTIC FUSE)
// ============================================================================
function drawHanziRadical(char, x, y, s = 1.0, options = {}) {
  const kPop = options.pop != null ? backOut(clamp(options.pop)) : 1.0;
  if (kPop <= 0.01) return;

  const splitK = clamp(options.splitK || 0);
  const fuseK = clamp(options.fuseK || 0);
  const rot = (options.rot || 0) + jit(0.02);

  push();
  translate(x, y);
  rotate(rot);
  scale(s * kPop);

  if (char === '帮') {
    // Splits vertically into 邦 (top) and 巾 (bottom)
    const topY = lerp(-60, -150, splitK);
    const btmY = lerp(60, 150, splitK);

    // Deep papercut drop shadow
    paint(ellPts(0, 20, 140, 160, 24), { fill: PAL.ink, fillOp: 50, bleed: 0.3, ink: null });

    // Top Component: 邦 (Territory / Border Wall)
    letter('邦', 0, topY, 160, PAL.terracotta, {
      font: 'bold 160px "Ma Shan Zheng", serif',
      stroke: PAL.cream,
      strokeWidthMul: 0.12
    });

    // Bottom Component: 巾 (Woven Linen Fabric Tape)
    letter('巾', 0, btmY, 160, PAL.indigo, {
      font: 'bold 160px "Ma Shan Zheng", serif',
      stroke: PAL.cream,
      strokeWidthMul: 0.12
    });

    // Tearing paper fibers along the seam when split begins
    if (splitK > 0.08 && splitK < 0.85) {
      for (let t = -4; t <= 4; t++) {
        const tx = t * 35;
        inkLine([[tx, topY + 70], [tx + jit(8), btmY - 70]], 1.5, PAL.cinnabar, 'dry', 0.2);
      }
    }
  } else if (char === '助') {
    // Splits horizontally into 且 (left) and 力 (right)
    const leftX = lerp(-65, -160, splitK);
    const rightX = lerp(65, 160, splitK);

    paint(ellPts(0, 20, 180, 130, 24), { fill: PAL.ink, fillOp: 50, bleed: 0.3, ink: null });

    // Left Component: 且 (Sacrificial Stone Altar)
    letter('且', leftX, 0, 170, PAL.stone, {
      font: 'bold 170px "Ma Shan Zheng", serif',
      stroke: PAL.cream,
      strokeWidthMul: 0.12
    });

    // Right Component: 力 (Muscle Power / Flexed Arm)
    letter('力', rightX, 0, 170, PAL.cinnabar, {
      font: 'bold 170px "Ma Shan Zheng", serif',
      stroke: PAL.cream,
      strokeWidthMul: 0.12
    });

    if (splitK > 0.08 && splitK < 0.85) {
      for (let t = -3; t <= 3; t++) {
        const ty = t * 40;
        inkLine([[leftX + 75, ty], [rightX - 75, ty + jit(8)]], 1.5, PAL.goldDk, 'dry', 0.2);
      }
    }
  } else {
    // Single Radical Render (邦, 巾, 且, 力, etc.)
    const col = options.color || (
      char === '邦' ? PAL.terracotta :
      char === '巾' ? PAL.indigo :
      char === '且' ? PAL.stone :
      char === '力' ? PAL.cinnabar : PAL.ink
    );

    // Concentric papercut medal backdrop
    if (options.deckled) {
      paint(ellPts(0, 0, 110, 110, 24, 3), {
        wash: PAL.cream,
        washOp: 255,
        fill: PAL.paperDark,
        fillOp: 50,
        bleed: 0.1,
        tex: 0.7,
        border: 0.5,
        ink: col,
        sw: 1.6
      });
    }

    letter(char, 0, 0, 180, col, {
      font: 'bold 180px "Ma Shan Zheng", serif',
      stroke: PAL.cream,
      strokeWidthMul: 0.12
    });
  }

  // --- CLIMACTIC FUSION SHOCKWAVE (When fuseK reaches 1.0) ---
  if (fuseK >= 0.85) {
    const shockK = (fuseK - 0.85) / 0.15;
    for (let r = 1; r <= 3; r++) {
      const ringR = (shockK * 320 + r * 50) % 550;
      paint(ellPts(0, 0, ringR, ringR, 28, 4), {
        wash: null,
        ink: PAL.gold,
        sw: Math.max(0.6, 3.5 - ringR / 150),
        br: 'inkfine'
      });
    }
    inkSplatters(0, 0, 16, 240, PAL.cinnabar);
  }

  pop();
}

// ============================================================================
// 5. TACTILE PAPERCUT RADICAL BADGE
// ============================================================================
function paperBadge(cx, cy, r, radicalChar, pinyin, meaning, o = {}) {
  const kPop = o.pop != null ? backOut(o.pop) : 1;
  if (kPop <= 0.01) return;

  const tilt = (o.rot || 0) + jit(0.04);
  const col = o.col || PAL.cream;
  const inkCol = o.inkCol || PAL.ink;
  const accent = o.accent || PAL.cinnabar;

  push();
  translate(cx, cy);
  rotate(tilt);
  scale(kPop * (o.scale || 1));

  // Ambient occlusion drop shadow
  paint(ellPts(8, 14, r * 1.05, r * 1.02, 22), {
    fill: PAL.ink,
    fillOp: 50,
    bleed: 0.25,
    tex: 0.3,
    ink: null
  });

  // Paper badge base with deckled boiling edge
  paint(ellPts(0, 0, r, r, 24, 3), {
    wash: col,
    washOp: 255,
    fill: PAL.paperDark,
    fillOp: 40,
    bleed: 0.1,
    tex: 0.6,
    border: 0.4,
    ink: inkCol,
    sw: 1.4,
    br: 'ink'
  });

  // Decorative inner concentric ring
  paint(ellPts(0, 0, r * 0.84, r * 0.84, 20, 2), {
    wash: null,
    ink: accent,
    sw: 0.9,
    br: 'inkfine'
  });

  pop();

  // Typography rendered via lettering system
  const s = kPop * (o.scale || 1);
  letter(radicalChar, cx, cy - r * 0.15 * s, r * 0.88 * s, accent, {
    font: `bold ${r * 0.88 * s}px "Ma Shan Zheng", "Noto Serif SC", serif`,
    stroke: PAL.cream,
    strokeWidthMul: 0.12,
    rot: tilt
  });

  letter(pinyin, cx, cy + r * 0.38 * s, r * 0.28 * s, PAL.ink, {
    font: `800 ${r * 0.28 * s}px "Shantell Sans", sans-serif`,
    stroke: PAL.cream,
    rot: tilt
  });

  if (meaning) {
    letter(meaning, cx, cy + r * 0.68 * s, r * 0.22 * s, PAL.inkSoft, {
      font: `700 ${r * 0.22 * s}px "Shantell Sans", sans-serif`,
      stroke: PAL.cream,
      rot: tilt
    });
  }
}

// ============================================================================
// 6. TRADITIONAL CINNABAR SEAL CHOP (玺印)
// ============================================================================
function sealChop(cx, cy, size, text, o = {}) {
  const kPop = o.pop != null ? backOut(o.pop, 2.2) : 1;
  if (kPop <= 0.01) return;

  const rot = (o.rot || -0.05) + jit(0.03);
  const hs = size / 2;

  push();
  translate(cx, cy);
  rotate(rot);
  scale(kPop);

  // Soft cinnabar stain shadow
  paint(ellPts(4, 6, hs * 1.08, hs * 1.08, 16), {
    fill: PAL.cinnabarDk,
    fillOp: 45,
    bleed: 0.2,
    ink: null
  });

  // Square seal body with worn deckled corners
  const chopPts = rrPts(-hs, -hs, size, size, hs * 0.22, 3);
  paint(chopPts, {
    wash: PAL.cinnabar,
    washOp: 245,
    fill: PAL.cinnabarDk,
    fillOp: 80,
    bleed: 0.08,
    tex: 0.8,
    border: 0.6,
    ink: PAL.cinnabarDk,
    sw: 1.4,
    br: 'dry'
  });

  // Inner carved line border
  const innerPts = rrPts(-hs * 0.82, -hs * 0.82, size * 0.82, size * 0.82, hs * 0.14, 2);
  paint(innerPts, {
    wash: null,
    ink: PAL.cream,
    sw: 1.2,
    br: 'inkfine'
  });

  pop();

  // Carved seal text (white relief on red)
  letter(text, cx, cy, size * 0.42 * kPop, PAL.cream, {
    font: `bold ${size * 0.42 * kPop}px "Ma Shan Zheng", "Noto Serif SC", serif`,
    ink: false,
    stroke: PAL.cinnabarDk,
    strokeWidthMul: 0.08,
    rot: rot
  });
}

// ============================================================================
// 7. INK SPLATTERS ON IMPACT HITS
// ============================================================================
function inkSplatters(cx, cy, count = 12, maxDist = 180, col = PAL.ink) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + jit(0.4);
    const d = 40 + hash(i * 19.3) * maxDist;
    const px = cx + Math.cos(a) * d;
    const py = cy + Math.sin(a) * d;
    const r = 3 + hash(i * 37.1) * 9;
    paint(ellPts(px, py, r, r * (0.8 + hash(i * 7) * 0.4), 10, 2), {
      wash: col,
      washOp: 220,
      fill: col,
      fillOp: 80,
      bleed: 0.15,
      ink: null
    });
  }
}
