// cast.js: Hand-painted character rigs with multi-pass flushBrush() depth layering
// so foreground shapes (face, glasses, bangs, sleeves, hats) cleanly occlude background linework.

const EMOTE_PRESETS = {
  reading:    { eyes: 'reading', brows: 'neutral', mouth: 'smile' },
  curious:    { eyes: 'wide',    brows: 'curious', mouth: 'O' },
  confused:   { eyes: 'wide',    brows: 'worried', mouth: 'wavy' },
  aha:        { eyes: 'spark',   brows: 'up',      mouth: 'grin' },
  starstruck: { eyes: 'star',    brows: 'up',      mouth: 'grin' },
  happy:      { eyes: 'happy',   brows: 'up',      mouth: 'smile' },
  cozy:       { eyes: 'happy',   brows: 'neutral', mouth: 'smile' },
};

function emotions(t, script) {
  let cur = script[0], prev = null;
  for (const s of script) { if (t >= s[0]) { prev = cur; cur = s; } }
  const [t0, name, em] = cur;
  const p = { ...(EMOTE_PRESETS[name] || EMOTE_PRESETS.reading) };
  if (prev && prev !== cur) {
    const dt = t - t0;
    const tk = take(t, t0, 0.9);
    p.dy = tk.dy; p.sq = tk.sq; p.rot = tk.rot;
    if (dt >= 0 && dt < 0.13) p.eyes = 'squint';
  }
  if (em) {
    const dt = t - t0;
    if (dt >= 0.04 && dt < 2.2) {
      p.emote = em;
      p.emoteK = spring(dt, 0.04, 15, 6) * (1 - ease(seg(dt, 1.8, 2.2)));
    }
  }
  return p;
}

function emote(kind, x, y, s = 24, k = 1) {
  if (!kind || k <= 0.02) return;
  flushBrush();
  boilSeed(71);
  push();
  translate(x, y - (1 - k) * 16);
  scale(k * (s / 22));
  // Soft cream watercolor badge behind the emote so it pops cleanly against any background
  paint(ellPts(0, -8, 30, 30, 16), { wash: PAL.cream, washOp: 245, fill: PAL.coralLt, fillOp: 95, bleed: 0.15, ink: PAL.ink, sw: 1.0 });
  flushBrush();

  if (kind === '?') {
    inkLine(through([[-10, -22], [-2, -32], [11, -24], [7, -11], [0, -3], [0, 3]]), 3.0, PAL.coral, 'charcoal', 0.4);
    paint(ellPts(0, 13, 4.2, 4.2, 8), { wash: PAL.coral, washOp: 255, ink: PAL.ink, sw: 0.9 });
  } else if (kind === '!') {
    paint(ribbon([[0, -28], [0, 2]], 10, 5), { wash: PAL.coral, washOp: 255, ink: PAL.ink, sw: 1.1 });
    paint(ellPts(0, 13, 4.5, 4.5, 8), { wash: PAL.coral, washOp: 255, ink: PAL.ink, sw: 0.9 });
  } else if (kind === 'heart') {
    const hp = [
      [0, 14], [-19, -4], [-21, -16], [-10, -23], [0, -12],
      [10, -23], [21, -16], [19, -4]
    ];
    paint(hp, { wash: PAL.coral, washOp: 250, fill: PAL.coralDk, fillOp: 120, bleed: 0.14, ink: PAL.ink, sw: 1.15, curv: 0.45 });
  } else if (kind === 'spark') {
    paint(starPts(-2, -8, 20, 0.4, 4, T * 1.2), { wash: PAL.ochre, washOp: 250, fill: PAL.coral, fillOp: 110, ink: PAL.ink, sw: 1.0 });
  } else if (kind === 'sweat') {
    const sp = [[0, -22], [10, 0], [7, 11], [0, 15], [-7, 11], [-10, 0]];
    paint(sp, { wash: PAL.tealLt, washOp: 250, fill: PAL.teal, fillOp: 150, bleed: 0.1, ink: PAL.ink, sw: 1.1, curv: 0.45 });
  }
  flushBrush();
  pop();
}

// ---------- LIN: 28yo Book Lover in Kanshu Coral Knit Cardigan & Round Gold Glasses ----------
function lin(x, y, s = 25, o = {}) {
  flushBrush();
  boilSeed(o.seed || 19);
  const {
    eyes = 'reading', brows = 'neutral', mouth = 'smile',
    lookX = 0, lookY = 0.25, headTilt = 0,
    dy = 0, sq = 0, rot = 0,
    aL = 0.35, aR = -0.35,
    sip = 0,
    emote: em = null, emoteK = 1
  } = o;

  const breathe = Math.sin(T * 2.4) * 0.012;
  push();
  translate(x, y + dy);
  rotate(rot);
  scale(1 + sq * 0.42 + breathe, 1 - sq * 0.50 - breathe);

  // PASS 1: Flowing Wavy Back Hair + Half-Bun + Coral Claw Clip
  const hairWave = Math.sin(T * 2.0) * 3.5;
  paint(ellPts(0, -14.8 * s, 2.3 * s, 1.8 * s, 16), {
    wash: '#3E2A26', washOp: 252, fill: '#281A17', fillOp: 165, bleed: 0.12, ink: PAL.inkDk, sw: 1.3
  });
  // Kanshu Coral Claw Clip at base of half-bun
  paint(rrPts(-1.55 * s, -13.6 * s, 3.1 * s, 0.72 * s, 0.28 * s), {
    wash: PAL.coral, washOp: 250, fill: PAL.ochre, fillOp: 95, ink: PAL.ink, sw: 1.0
  });
  // Cascading wavy shoulder hair silhouette
  const backHair = [
    [-4.1 * s, -12.2 * s], [0, -13.5 * s], [4.1 * s, -12.2 * s],
    [5.3 * s + hairWave * 0.3, -8.2 * s], [5.7 * s + hairWave, -3.0 * s],
    [4.0 * s + hairWave, -1.6 * s], [2.4 * s, -2.5 * s],
    [-2.4 * s, -2.5 * s], [-4.0 * s - hairWave * 0.5, -1.6 * s],
    [-5.6 * s - hairWave * 0.4, -3.2 * s], [-5.2 * s, -8.2 * s]
  ];
  paint(backHair, {
    wash: '#432E29', washOp: 252, fill: '#2A1B18', fillOp: 160, bleed: 0.14, tex: 0.5,
    ink: PAL.inkDk, sw: 1.4, curv: 0.45
  });
  flushBrush();

  // PASS 2: Cozy Oversized Kanshu Coral Knit Cardigan (#FF6F59) + Cream Top + Neck
  const torsoPts = [
    [-4.9 * s, -5.1 * s], [-2.1 * s, -6.0 * s], [2.1 * s, -6.0 * s], [4.9 * s, -5.1 * s],
    [6.2 * s, -0.3 * s], [5.5 * s, 2.3 * s], [-5.5 * s, 2.3 * s], [-6.2 * s, -0.3 * s]
  ];
  paint(torsoPts, {
    wash: PAL.coral, washOp: 250, fill: PAL.coralDk, fillOp: 115, bleed: 0.15, tex: 0.5,
    hatch: 9, hatchAngle: 35, hatchCol: PAL.coralDk,
    ink: PAL.ink, sw: 1.45, curv: 0.35
  });
  // Cream linen inner scoop top
  paint([
    [-1.95 * s, -5.95 * s], [1.95 * s, -5.95 * s],
    [1.35 * s, -2.3 * s], [0, -1.6 * s], [-1.35 * s, -2.3 * s]
  ], { wash: PAL.cream, washOp: 252, fill: PAL.pageDk, fillOp: 85, ink: PAL.ink, sw: 1.1, curv: 0.25 });

  // Cardigan ribbed placket lines & buttons
  inkLine([[-1.95 * s, -5.85 * s], [-0.42 * s, -1.6 * s], [-0.42 * s, 2.1 * s]], 1.25, PAL.ink, 'ink', 0.2);
  inkLine([[1.95 * s, -5.85 * s], [0.42 * s, -1.6 * s], [0.42 * s, 2.1 * s]], 1.25, PAL.ink, 'ink', 0.2);
  for (const by of [-0.45 * s, 0.95 * s]) {
    paint(ellPts(0, by, 0.26 * s, 0.26 * s, 8), { wash: PAL.woodDk, washOp: 250, ink: PAL.ink, sw: 0.85 });
  }

  // Slender neck
  paint(rrPts(-1.02 * s, -7.5 * s, 2.04 * s, 2.1 * s, 0.6 * s), {
    wash: '#FDE9DC', washOp: 252, fill: '#F0C1AC', fillOp: 110, bleed: 0.1, ink: PAL.ink, sw: 1.1
  });
  flushBrush();

  // PASS 3: Head & Expressive Storybook Face
  push();
  translate(0, -7.2 * s);
  rotate(headTilt + Math.sin(T * 1.7) * 0.015);

  // Ears & Gold Hoop Earrings
  for (const side of [-1, 1]) {
    paint(ellPts(side * 3.7 * s, -2.7 * s, 0.58 * s, 0.82 * s, 10), {
      wash: '#FDE9DC', washOp: 252, fill: '#F0C1AC', fillOp: 110, ink: PAL.ink, sw: 1.0
    });
    inkLine(ellPts(side * 3.8 * s, -1.78 * s, 0.36 * s, 0.46 * s, 10), 1.35, PAL.ochre, 'ink', 0.4);
  }

  // Soft feminine oval face contour (opaque warm ivory-peach wash covers neck seam)
  const facePts = [
    [-3.55 * s, -4.9 * s], [0, -6.1 * s], [3.55 * s, -4.9 * s],
    [3.65 * s, -2.3 * s], [2.75 * s, -0.35 * s], [0, 0.48 * s],
    [-2.75 * s, -0.35 * s], [-3.65 * s, -2.3 * s]
  ];
  paint(facePts, {
    wash: '#FDEBE0', washOp: 254, fill: '#F5C7B2', fillOp: 95, bleed: 0.14, tex: 0.38,
    ink: PAL.ink, sw: 1.35, curv: 0.46
  });
  flushBrush();

  // PASS 4: Facial Features (Blush, Eyes, Brows, Mouth, Round Gold Glasses)
  for (const side of [-1, 1]) {
    paint(ellPts(side * 2.2 * s, -1.75 * s, 0.92 * s, 0.54 * s, 12), {
      wash: PAL.rose, washOp: 145, fill: PAL.coralLt, fillOp: 90, bleed: 0.24, ink: null
    });
  }

  // Delicate button nose
  const nx = lookX * 0.22 * s, ny = -2.15 * s + lookY * 0.16 * s;
  inkLine([[nx - 0.06 * s, ny - 0.48 * s], [nx - 0.20 * s, ny + 0.10 * s], [nx + 0.12 * s, ny + 0.16 * s]], 1.05, PAL.ink, 'inkfine', 0.35);

  // Expressive Eyes
  const eyeY = -2.85 * s + lookY * 0.22 * s;
  const pxOff = lookX * 0.28 * s, pyOff = lookY * 0.18 * s;
  for (const side of [-1, 1]) {
    const ex = side * 1.55 * s + lookX * 0.15 * s;
    if (eyes === 'squint') {
      inkLine([[ex - 0.55 * s, eyeY - 0.22 * s], [ex + side * 0.15 * s, eyeY], [ex - 0.55 * s, eyeY + 0.22 * s]], 1.45, PAL.inkDk, 'ink', 0.2);
    } else if (eyes === 'happy') {
      inkLine(through([[ex - 0.65 * s, eyeY + 0.12 * s], [ex, eyeY - 0.36 * s], [ex + 0.65 * s, eyeY + 0.12 * s]]), 1.65, PAL.inkDk, 'ink', 0.45);
      inkLine([[ex + side * 0.58 * s, eyeY - 0.02 * s], [ex + side * 0.85 * s, eyeY - 0.22 * s]], 1.15, PAL.inkDk, 'inkfine', 0.2);
    } else {
      const erx = 0.66 * s, ery = (eyes === 'wide' ? 0.68 : eyes === 'reading' ? 0.52 : 0.60) * s;
      paint(ellPts(ex, eyeY, erx, ery, 14), { wash: PAL.cream, washOp: 252, ink: PAL.inkDk, sw: 1.1 });
      const pr = (eyes === 'wide' ? 0.32 : 0.40) * s;
      paint(ellPts(ex + pxOff, eyeY + pyOff, pr, pr * 1.06, 12), { wash: PAL.inkDk, washOp: 255, ink: null });
      if (eyes === 'spark' || eyes === 'star') {
        paint(starPts(ex + pxOff - 0.08 * s, eyeY + pyOff - 0.08 * s, 0.32 * s, 0.38, 4), { wash: PAL.ochre, washOp: 255, ink: null });
      }
      // Bright white eye catchlight
      paint(ellPts(ex + pxOff - 0.15 * s, eyeY + pyOff - 0.15 * s, 0.15 * s, 0.15 * s, 8), { wash: PAL.cream, washOp: 255, ink: null });
      // Soft winged upper eyelash
      inkLine(through([[ex - 0.72 * s, eyeY - 0.08 * s], [ex, eyeY - ery - 0.06 * s], [ex + 0.72 * s, eyeY - 0.04 * s]]), 1.6, PAL.inkDk, 'ink', 0.4);
    }

    // High, expressive eyebrows above the glasses rim
    const by = eyeY - 1.15 * s;
    const bTilt = brows === 'worried' ? -side * 0.24 * s : brows === 'curious' ? (side > 0 ? -0.22 * s : 0.10 * s) : brows === 'up' ? -0.16 * s : 0;
    inkLine(through([
      [ex - 0.62 * s, by + bTilt * 0.5],
      [ex, by - 0.16 * s - Math.abs(bTilt) * 0.25],
      [ex + 0.62 * s, by - bTilt * 0.5]
    ]), 1.35, '#3E2A26', 'ink', 0.4);
  }

  // Mouth
  const my = -0.82 * s + lookY * 0.10 * s;
  if (mouth === 'O') {
    paint(ellPts(lookX * 0.14 * s, my, 0.32 * s, 0.38 * s, 10), { wash: PAL.coralDk, washOp: 245, ink: PAL.ink, sw: 1.05 });
  } else if (mouth === 'wavy') {
    inkLine(through([[-0.50 * s, my + 0.05 * s], [-0.16 * s, my - 0.09 * s], [0.16 * s, my + 0.09 * s], [0.50 * s, my - 0.04 * s]]), 1.3, PAL.ink, 'ink', 0.45);
  } else if (mouth === 'grin') {
    paint([
      [-0.66 * s, my - 0.06 * s], [0, my], [0.66 * s, my - 0.06 * s],
      [0.46 * s, my + 0.42 * s], [0, my + 0.50 * s], [-0.46 * s, my + 0.42 * s]
    ], { wash: PAL.coral, washOp: 245, fill: PAL.coralDk, fillOp: 120, ink: PAL.ink, sw: 1.1, curv: 0.4 });
  } else {
    paint(ellPts(0, my + 0.10 * s, 0.36 * s, 0.16 * s, 8), { wash: PAL.rose, washOp: 160, ink: null });
    inkLine(through([[-0.56 * s, my - 0.04 * s], [0, my + 0.22 * s], [0.56 * s, my - 0.04 * s]]), 1.3, PAL.ink, 'ink', 0.45);
  }
  flushBrush();

  // PASS 5: Thin Round Gold/Espresso Reading Glasses + Sweeping Curtain Bangs (high above eyes!)
  const gy = eyeY + 0.05 * s;
  for (const side of [-1, 1]) {
    const gx = side * 1.56 * s + lookX * 0.12 * s;
    inkLine(ellPts(gx, gy, 1.14 * s, 1.04 * s, 20), 1.25, PAL.ink, 'inkfine', 0.35);
    inkLine(ellPts(gx, gy, 1.10 * s, 1.00 * s, 18), 0.75, PAL.ochre, 'inkfine', 0.35);
    inkLine([[gx - 0.58 * s, gy - 0.54 * s], [gx - 0.26 * s, gy - 0.24 * s]], 1.0, PAL.cream, 'inkfine', 0);
  }
  inkLine([[-0.40 * s + lookX * 0.12 * s, gy - 0.10 * s], [lookX * 0.12 * s, gy - 0.26 * s], [0.40 * s + lookX * 0.12 * s, gy - 0.10 * s]], 1.15, PAL.ink, 'inkfine', 0.4);

  // Soft side-swept curtain bangs framing the top of the forehead & outer temples (never covering brows/eyes!)
  const crownArch = [
    [-3.75 * s, -2.2 * s], [-3.85 * s, -4.6 * s], [-2.2 * s, -6.2 * s],
    [0, -6.5 * s], [2.2 * s, -6.2 * s], [3.85 * s, -4.6 * s], [3.75 * s, -2.2 * s],
    [3.15 * s, -2.8 * s], [2.85 * s, -4.4 * s], [1.4 * s, -5.2 * s],
    [-0.3 * s, -5.4 * s], [-1.8 * s, -5.0 * s], [-2.95 * s, -4.3 * s], [-3.15 * s, -2.8 * s]
  ];
  paint(crownArch, {
    wash: '#432E29', washOp: 254, fill: '#2A1B18', fillOp: 165, bleed: 0.1,
    ink: PAL.inkDk, sw: 1.3, curv: 0.45
  });
  flushBrush();
  pop(); // end head

  // PASS 6: Foreground Arms (e.g. when sipping her teal ceramic latte mug in Shot 6!)
  if (sip > 0.05) {
    const rHandX = lerp(3.6 * s, 1.3 * s, ease(sip));
    const rHandY = lerp(0.8 * s, -6.2 * s, ease(sip));
    const rArm = ribbon([[4.5 * s, -4.6 * s], [5.2 * s, -2.4 * s], [rHandX, rHandY]], 2.0 * s, 1.4 * s);
    paint(rArm, { wash: PAL.coral, washOp: 250, fill: PAL.coralDk, fillOp: 115, hatch: 9, hatchAngle: 35, ink: PAL.ink, sw: 1.35 });
    paint(ellPts(rHandX - 0.3 * s, rHandY + 0.1 * s, 0.72 * s, 0.56 * s, 10), { wash: '#FDE9DC', washOp: 252, ink: PAL.ink, sw: 1.0 });
    push();
    translate(rHandX - 0.65 * s, rHandY - 0.25 * s);
    rotate(-0.26 * ease(sip));
    paint(rrPts(-0.95 * s, -1.15 * s, 1.9 * s, 2.2 * s, 0.32 * s), { wash: PAL.teal, washOp: 252, fill: PAL.tealDk, fillOp: 120, ink: PAL.ink, sw: 1.15 });
    inkLine([[0.95 * s, -0.6 * s], [1.45 * s, -0.4 * s], [1.45 * s, 0.4 * s], [0.95 * s, 0.6 * s]], 1.25, PAL.ink, 'ink', 0.4);
    pop();
    flushBrush();
  }

  if (em) emote(em, 4.6 * s, -12.8 * s, s * 1.05, emoteK);
  pop(); // end lin
}

// ---------- CLOSE-UP REACHING HAND IN KANSHU CORAL KNIT CUFF ----------
function reachingHand(x0, y0, tx, ty, s = 1, tapK = 0) {
  flushOverlays();
  flushBrush();
  boilSeed(43);

  if (tapK > 0.01 && tapK < 0.99) {
    const r1 = lerp(14, 72, easeOut(tapK));
    const r2 = lerp(8, 44, easeOut(clamp((tapK - 0.12) / 0.88)));
    inkLine(ellPts(tx, ty, r1, r1 * 0.55, 18), (1 - tapK) * 2.2, PAL.coral, 'ink', 0.4);
    if (tapK > 0.12) inkLine(ellPts(tx, ty, r2, r2 * 0.55, 14), (1 - tapK) * 1.6, PAL.teal, 'inkfine', 0.4);
    flushBrush();
  }

  const dx = tx - x0, dy = ty - y0, ang = Math.atan2(dy, dx);
  const press = tapK > 0 && tapK < 0.45 ? Math.sin((tapK / 0.45) * Math.PI) * 8 : 0;
  push();
  translate(tx, ty + press);
  rotate(ang + HALF_PI);
  scale(s);

  const handPts = [
    [-9, 4], [0, -4], [9, 4], [11, 48],
    [26, 44], [38, 56], [44, 92], [32, 138],
    [-28, 138], [-42, 96], [-32, 66], [-12, 54]
  ];
  paint(handPts, { wash: '#FDE9DC', washOp: 254, fill: '#F0C1AC', fillOp: 110, bleed: 0.1, ink: PAL.ink, sw: 1.35, curv: 0.38 });
  paint(rrPts(-5, 0, 10, 11, 4), { wash: PAL.coralLt, washOp: 250, ink: PAL.ink, sw: 0.75 });
  inkLine([[11, 48], [11, 74]], 1.0, PAL.ink, 'inkfine', 0.2);
  inkLine([[25, 52], [24, 78]], 1.0, PAL.ink, 'inkfine', 0.2);
  flushBrush();

  const cuffPts = [[-36, 128], [38, 128], [44, 165], [-42, 165]];
  paint(cuffPts, { wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 130, ink: PAL.ink, sw: 1.4, curv: 0.2 });
  for (let rx = -26; rx <= 26; rx += 13) {
    inkLine([[rx, 131], [rx - 2, 162]], 1.0, PAL.coralDk, 'inkfine', 0.1);
  }
  const sleevePts = [[-40, 162], [42, 162], [68, 420], [-66, 420]];
  paint(sleevePts, {
    wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 115, bleed: 0.14,
    hatch: 10, hatchAngle: 35, hatchCol: PAL.coralDk,
    ink: PAL.ink, sw: 1.45, curv: 0.2
  });
  flushBrush();
  pop();
}

// ---------- LITERAL DAYDREAM CAST (马上 Horse, 麻瓜 Melon, 东西 Weathervane) ----------
function daydreamHorse(x, y, s = 1, t = 0) {
  flushBrush();
  boilSeed(53);
  const gallop = Math.sin(t * 9);
  push();
  translate(x, y + Math.abs(gallop) * -12 * s);
  rotate(-0.12 + gallop * 0.06);
  scale(s);

  // Tail & Back legs
  paint([
    [-85, -10], [-135, -35 + gallop * 12], [-160, 10 + gallop * 18], [-120, 26], [-80, 12]
  ], { wash: '#4A3026', washOp: 250, fill: PAL.inkDk, fillOp: 140, ink: PAL.ink, sw: 1.2, curv: 0.5 });

  const leg = (lx, ly, a, col) => {
    const kx = lx + Math.sin(a) * 42, ky = ly + Math.cos(a) * 44;
    const fx = kx + Math.sin(a - 0.3) * 38, fy = ky + Math.cos(a - 0.3) * 38;
    paint(ribbon([[lx, ly], [kx, ky], [fx, fy]], 22, 13), { wash: col, washOp: 252, ink: PAL.ink, sw: 1.2 });
    paint(rrPts(fx - 9, fy - 4, 18, 12, 3), { wash: PAL.inkDk, washOp: 255, ink: PAL.ink, sw: 1.0 });
  };
  leg(-58, 25, -0.45 - gallop * 0.35, '#A86034');
  leg(52, 18, 0.55 + gallop * 0.35, '#A86034');
  flushBrush();

  // Horse body & neck
  const bodyPts = [
    [-82, -18], [-20, -28], [45, -26], [78, -78], [108, -82],
    [95, -18], [76, 26], [-10, 34], [-78, 26]
  ];
  paint(bodyPts, {
    wash: '#CC7E4B', washOp: 252, fill: '#995226', fillOp: 125, bleed: 0.16, tex: 0.5,
    ink: PAL.ink, sw: 1.4, curv: 0.42
  });
  leg(-42, 28, -0.15 + gallop * 0.35, '#CC7E4B');
  leg(68, 14, 0.85 - gallop * 0.35, '#CC7E4B');
  flushBrush();

  // Saddle blanket & Horse Head
  paint([[-34, -29], [28, -28], [22, 12], [-30, 12]], {
    wash: PAL.teal, washOp: 250, fill: PAL.tealDk, fillOp: 120, hatch: 7, hatchAngle: 45, hatchCol: PAL.cream,
    ink: PAL.ink, sw: 1.15, curv: 0.2
  });
  paint([[52, -42], [72, -88], [94, -108], [78, -50]], { wash: '#4A3026', washOp: 250, ink: PAL.ink, sw: 1.1, curv: 0.4 });
  const headPts = [[72, -74], [98, -112], [146, -82], [142, -56], [96, -52]];
  paint(headPts, { wash: '#CC7E4B', washOp: 252, fill: '#995226', fillOp: 115, ink: PAL.ink, sw: 1.35, curv: 0.35 });
  flushBrush();
  paint(ellPts(106, -84, 9, 10, 10), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.0 });
  paint(ellPts(108, -84, 4.5, 4.5, 8), { wash: PAL.inkDk, washOp: 255, ink: null });
  flushBrush();
  pop();
}

function daydreamMelon(x, y, s = 1, t = 0, o = {}) {
  flushBrush();
  boilSeed(61);
  const tk = o.takeTime ? take(t, o.takeTime, 1.15) : { dy: 0, sq: 0, rot: 0 };
  const bob = Math.sin(t * 9 + 0.5) * 8;
  push();
  translate(x, y + bob * s + tk.dy);
  rotate(tk.rot + Math.sin(t * 4.5) * 0.05);
  scale(s * (1 + tk.sq * 0.5), s * (1 - tk.sq * 0.5));

  // Plump striped watermelon body (麻瓜 = "hemp melon")
  paint(ellPts(0, 0, 56, 64, 22), {
    wash: PAL.sage, washOp: 252, fill: PAL.sageDk, fillOp: 130, bleed: 0.15, tex: 0.5,
    ink: PAL.ink, sw: 1.45
  });
  for (const sx of [-32, -11, 11, 32]) {
    inkLine(through([[sx * 0.7, -56], [sx + jit(2.5), 0], [sx * 0.7, 56]]), 3.0, PAL.sageDk, 'charcoal', 0.45);
  }
  paint(rrPts(-55, 8, 110, 14, 5), { wash: PAL.ochre, washOp: 250, hatch: 6, hatchAngle: 35, hatchCol: PAL.woodDk, ink: PAL.ink, sw: 1.0 });
  flushBrush();

  // Monocle, eyes & mustache
  for (const side of [-1, 1]) {
    paint(ellPts(side * 18, -14, 10, 11, 12), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.1 });
    paint(ellPts(side * 18, -14, 4.5, 5, 8), { wash: PAL.inkDk, washOp: 255, ink: null });
  }
  inkLine(ellPts(18, -14, 15, 15, 16), 1.6, PAL.ochre, 'ink', 0.4);
  inkLine([[32, -8], [38, 14], [26, 28]], 1.0, PAL.ochre, 'inkfine', 0.4);
  paint([[-22, 2], [-6, -5], [0, -1], [6, -5], [22, 2], [10, 7], [0, 3], [-10, 7]], {
    wash: '#56423E', washOp: 252, ink: PAL.inkDk, sw: 1.0, curv: 0.4
  });
  flushBrush();

  // British Bowler Hat perched on top
  paint(ellPts(0, -56, 64, 12, 16), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.3 });
  paint([
    [-42, -56], [-38, -94], [0, -104], [38, -94], [42, -56]
  ], { wash: PAL.ink, washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.inkDk, sw: 1.3, curv: 0.45 });
  paint(rrPts(-41, -66, 82, 10, 3), { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 0.9 });
  flushBrush();
  pop();
}

function daydreamCompass(x, y, s = 1, t = 0) {
  flushBrush();
  boilSeed(67);
  const spin = Math.sin(t * 5.5);
  push();
  translate(x, y);
  scale(s);

  paint(rrPts(-4, -95, 8, 125, 3), { wash: PAL.ochre, washOp: 250, fill: PAL.woodDk, fillOp: 110, ink: PAL.ink, sw: 1.1 });
  paint(ellPts(0, -102, 10, 10, 10), { wash: PAL.ochre, washOp: 252, ink: PAL.ink, sw: 1.1 });
  flushBrush();

  const wSpan = 78 * Math.max(0.45, Math.abs(spin));
  paint([
    [0, -68], [-wSpan, -68], [-wSpan - 18, -54], [-wSpan, -40], [0, -40]
  ], { wash: PAL.coral, washOp: 252, fill: PAL.coralDk, fillOp: 120, ink: PAL.ink, sw: 1.2, curv: 0.15 });
  paint([
    [0, -68], [wSpan, -68], [wSpan + 18, -54], [wSpan, -40], [0, -40]
  ], { wash: PAL.teal, washOp: 252, fill: PAL.tealDk, fillOp: 120, ink: PAL.ink, sw: 1.2, curv: 0.15 });
  flushBrush();

  worldOverlay(ctx => {
    ctx.font = '700 22px "Noto Serif SC", serif';
    ctx.fillStyle = PAL.cream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('东', -wSpan * 0.55, -54);
    ctx.fillText('西', wSpan * 0.55, -54);
  });
  flushOverlays();
  pop();
}

// ---------- MR. DURSLEY (True Contextual Scene: Muggle hurrying with parcels) ----------
function mrDursley(x, y, s = 1, t = 0, o = {}) {
  flushBrush();
  boilSeed(79);
  const { speed = 0, parcels = 0, popK = 1 } = o;
  const stride = Math.sin(t * (6 + speed * 5)) * (0.25 + speed * 0.35);
  const bob = Math.abs(Math.cos(t * (6 + speed * 5))) * 10;

  push();
  translate(x, y - bob * s);
  rotate(speed * 0.08);
  scale(s * popK);

  if (speed > 0.05) {
    for (let i = 0; i < 3; i++) {
      const wy = -96 + i * 32, lx = -54 - ((t * 140 + i * 14) % 22);
      inkLine([[lx - 28 * speed, wy], [lx, wy]], 1.5 * speed, i % 2 ? PAL.tealDk : PAL.ochre, 'inkfine', 0);
    }
    const wx = 82, wy = -138 + Math.sin(t * 7) * 5;
    paint(ellPts(wx, wy, 24 * speed, 24 * speed, 14), { wash: PAL.ochre, washOp: 252, fill: PAL.cream, fillOp: 160, ink: PAL.ink, sw: 1.2 });
    inkLine([[wx, wy], [wx, wy - 14 * speed]], 1.3, PAL.inkDk, 'ink', 0);
    inkLine([[wx, wy], [wx + 11 * speed, wy + 4 * speed]], 1.3, PAL.coral, 'ink', 0);
    flushBrush();
  }

  for (const side of [-1, 1]) {
    const a = side * stride;
    const fx = side * 18 + Math.sin(a) * 34, fy = 55 + Math.cos(a) * 28;
    paint(ribbon([[side * 18, 12], [fx, fy]], 24, 16), { wash: '#463A38', washOp: 252, ink: PAL.ink, sw: 1.25 });
    paint(ellPts(fx + 8, fy + 4, 16, 8, 10), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.1 });
  }
  flushBrush();

  // Portly British Tweed Coat + Coral Tie
  paint(ellPts(0, -28, 62, 58, 20), {
    wash: '#A18777', washOp: 254, fill: '#6E584B', fillOp: 120, bleed: 0.14,
    hatch: 8, hatchAngle: 35, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.45
  });
  paint([[-16, -78], [16, -78], [0, -32]], { wash: PAL.cream, washOp: 254, ink: PAL.ink, sw: 1.0 });
  paint([[-5, -72], [5, -72], [9, -32], [0, -22], [-9, -32]], { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 0.9 });
  flushBrush();

  // Head, rosy cheeks, bushy mustache & Bowler Hat
  paint(ellPts(0, -104, 38, 36, 16), { wash: '#FDE4D4', washOp: 254, fill: '#EBB69E', fillOp: 110, ink: PAL.ink, sw: 1.35 });
  flushBrush();
  for (const side of [-1, 1]) {
    paint(ellPts(side * 22, -100, 9, 6, 8), { wash: PAL.rose, washOp: 175, ink: null });
    paint(ellPts(side * 13 + 4, -110, 6.5, 7.5, 10), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.0 });
    paint(ellPts(side * 13 + 6, -110, 3.2, 3.5, 8), { wash: PAL.inkDk, washOp: 255, ink: null });
  }
  paint([[-26, -92], [-8, -99], [0, -94], [8, -99], [26, -92], [14, -84], [0, -89], [-14, -84]], {
    wash: '#5C4438', washOp: 254, ink: PAL.inkDk, sw: 1.1, curv: 0.4
  });
  paint(ellPts(0, -134, 48, 9, 14), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.2 });
  paint([[-32, -134], [-28, -166], [0, -174], [28, -166], [32, -134]], {
    wash: PAL.ink, washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.inkDk, sw: 1.2, curv: 0.4
  });
  paint(rrPts(-31, -142, 62, 8, 2), { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 0.8 });
  flushBrush();

  if (parcels > 0.05) {
    push();
    translate(42, -32);
    scale(easeBack(parcels));
    paint(ellPts(-6, -48, 8, 16, 10), { wash: PAL.sage, washOp: 252, ink: PAL.ink, sw: 1.0 });
    paint(rrPts(4, -54, 14, 24, 6), { wash: PAL.ochre, washOp: 252, ink: PAL.ink, sw: 1.0 });
    paint(rrPts(-22, -38, 46, 54, 5), { wash: '#E0BB8E', washOp: 254, fill: '#B58856', fillOp: 120, ink: PAL.ink, sw: 1.25 });
    inkLine([[-22, -12], [24, -12]], 1.4, PAL.coral, 'ink', 0.1);
    inkLine([[1, -38], [1, 16]], 1.4, PAL.coral, 'ink', 0.1);
    flushBrush();
    pop();
  }
  paint(ribbon([[34, -52], [56, -24], [38, -8]], 20, 14), { wash: '#A18777', washOp: 254, ink: PAL.ink, sw: 1.2 });
  flushBrush();
  pop();
}

// ============================================================================
// PROGRESSIVE SENTENCE CAST:
// 1. auntPetunia (w1: 佩妮姨妈, w2: 常说 talking mouth + speech waves, w7: 不能让 shushing)
// 2. mrDursleyProgressive (w3: 德思礼先生, w4: 马上 horse->watch+walk, w5: 要去买 coin, w6: 东西 parcels, w7: secretive)
// 3. muggleNeighbors (w8: 那些麻瓜 melons->Muggles behind hedge, w9: 看见 peeking eyes + sight-beams)
// ============================================================================

function auntPetunia(x, y, s = 1, t = 0, o = {}) {
  const { popK = 1, talking = 0, shushing = 0, takeTime = null } = o;
  if (popK <= 0.02) return;
  flushBrush();
  boilSeed(83);
  const tk = takeTime ? take(t, takeTime, 1.0) : { dy: 0, sq: 0, rot: 0 };
  const talkBob = talking > 0.05 ? Math.sin(t * 11) * 5 * talking : Math.sin(t * 2.5) * 2;
  const talkTilt = talking > 0.05 ? Math.sin(t * 7.5) * 0.055 * talking : 0;

  push();
  translate(x, y + tk.dy + talkBob * s);
  rotate(tk.rot + talkTilt);
  scale(s * popK * (1 + tk.sq * 0.4), s * popK * (1 - tk.sq * 0.4));

  // Back sculpted honey-blonde hair bob
  paint([
    [-58, -118], [-64, -168], [-32, -198], [0, -204], [34, -198], [64, -168], [58, -118],
    [66, -78], [44, -64], [-44, -64], [-66, -78]
  ], {
    wash: '#E2B45A', washOp: 254, fill: '#B5832E', fillOp: 135, bleed: 0.14, tex: 0.45,
    hatch: 9, hatchAngle: 15, hatchCol: '#8F631B',
    ink: PAL.ink, sw: 1.4, curv: 0.4
  });
  flushBrush();

  // Prim sage-green & lavender-taupe cardigan + ruffled collar
  paint([
    [-74, 24], [-62, -44], [-26, -56], [26, -56], [62, -44], [74, 24]
  ], {
    wash: PAL.sage, washOp: 254, fill: PAL.sageDk, fillOp: 120, bleed: 0.14,
    hatch: 9, hatchAngle: -30, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.4, curv: 0.25
  });
  paint([[-26, -56], [0, -14], [26, -56], [14, 24], [-14, 24]], {
    wash: PAL.cream, washOp: 254, ink: PAL.ink, sw: 1.05
  });

  // Iconic elongated swan neck + pearl necklace
  paint(rrPts(-13, -98, 26, 48, 8), { wash: '#FDE6D6', washOp: 254, fill: '#EDC0A8', fillOp: 95, ink: PAL.ink, sw: 1.2 });
  for (let p = -2; p <= 2; p++) {
    paint(ellPts(p * 7.5, -54 + Math.abs(p) * 1.5, 4.2, 4.2, 8), {
      wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 0.75
    });
  }
  flushBrush();

  // Head & rosy cheeks
  paint(ellPts(0, -132, 44, 48, 20), {
    wash: '#FDE6D6', washOp: 255, fill: '#F0C4AC', fillOp: 105, bleed: 0.1, ink: PAL.ink, sw: 1.35
  });
  // Sculpted blonde bangs + coral ribbon headband
  paint([
    [-46, -142], [-38, -182], [0, -192], [38, -182], [46, -142],
    [32, -154], [6, -166], [-18, -158]
  ], {
    wash: '#E2B45A', washOp: 254, fill: '#B5832E', fillOp: 120, ink: PAL.ink, sw: 1.3, curv: 0.35
  });
  flushBrush();

  // Prim arched eyebrows & expressive eyes
  for (const side of [-1, 1]) {
    paint(ellPts(side * 24, -122, 10, 6.5, 10), { wash: PAL.rose, washOp: 180, ink: null });
    const browLift = (talking > 0.05 ? Math.sin(t * 14) * 3 : 0) + (shushing > 0.05 ? 5 : 0);
    inkLine([
      [side * 8, -148 - browLift],
      [side * 19, -156 - browLift],
      [side * 30, -149 - browLift]
    ], 1.6, PAL.inkDk, 'ink', 0.4);

    paint(ellPts(side * 18, -134, 8.5, 9.5, 12), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.15 });
    const px = side * 18 + (talking > 0.05 ? 2.5 : 1.5);
    paint(ellPts(px, -134, 4.5, 5.0, 10), { wash: PAL.inkDk, washOp: 255, ink: null });
    paint(ellPts(px - 1.5, -136, 1.8, 1.8, 6), { wash: PAL.cream, washOp: 255, ink: null });
  }
  // Slender pointed nose
  inkLine([[0, -136], [5, -124], [-1, -121]], 1.15, PAL.ink, 'inkfine', 0.25);
  flushBrush();

  // MOUTH:
  // - When shushing (w7 不能让): tight 'O' mouth with shushing finger in front
  // - When talking (w2 常说): lively oscillating wide-open gossiping mouth + tongue!
  // - Default (w1 佩妮姨妈): prim little smile
  if (shushing > 0.1) {
    paint(ellPts(0, -108, 6.5, 7.5, 10), { wash: PAL.coralDk, washOp: 254, ink: PAL.inkDk, sw: 1.2 });
  } else if (talking > 0.05) {
    const openAmt = (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 15.5), 1.2)) * talking;
    const mw = lerp(8, 17, openAmt), mh = lerp(4, 14, openAmt);
    paint(ellPts(0, -107, mw, mh, 14), {
      wash: '#7A2822', washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.inkDk, sw: 1.3
    });
    if (openAmt > 0.35) {
      paint(ellPts(0, -107 + mh * 0.42, mw * 0.65, mh * 0.45, 10), {
        wash: PAL.coral, washOp: 254, ink: null
      });
    }
  } else {
    inkLine([[-9, -109], [0, -105], [9, -109]], 1.4, PAL.inkDk, 'ink', 0.4);
  }
  flushBrush();

  // Gesture hand:
  // - When shushing (w7): index finger raised vertically right in front of lips!
  // - When talking (w2): expressive lecturing hand with animated waves & quote marks!
  if (shushing > 0.05) {
    const sk = easeBack(clamp(shushing));
    push();
    translate(4, lerp(-40, -94, sk));
    paint(ribbon([[-12, 48], [-4, 18]], 16, 13), { wash: PAL.sage, washOp: 254, ink: PAL.ink, sw: 1.15 });
    paint(ellPts(0, 8, 11, 10, 10), { wash: '#FDE6D6', washOp: 254, ink: PAL.ink, sw: 1.1 });
    paint(rrPts(-3.5, -16, 7, 22, 3.5), { wash: '#FDE6D6', washOp: 255, ink: PAL.ink, sw: 1.1 });
    flushBrush();
    pop();
  } else if (talking > 0.05) {
    const gk = easeBack(clamp(talking));
    const wave = Math.sin(t * 11) * 0.16;
    push();
    translate(48, -62);
    rotate(-0.25 + wave);
    scale(gk);
    paint(ribbon([[-16, 28], [6, 0]], 16, 13), { wash: PAL.sage, washOp: 254, ink: PAL.ink, sw: 1.15 });
    paint(ellPts(12, -8, 10, 9, 10), { wash: '#FDE6D6', washOp: 254, ink: PAL.ink, sw: 1.1 });
    paint(rrPts(12, -24, 16, 7, 3.5), { wash: '#FDE6D6', washOp: 254, ink: PAL.ink, sw: 1.05 });
    flushBrush();
    pop();

    // Animated coral watercolor speech waves + floating speech quote bubble!
    for (let w = 0; w < 3; w++) {
      const ph = ((t * 2.2 + w * 0.33) % 1);
      const rad = 28 + ph * 56;
      const a0 = -0.55, a1 = 0.45;
      const arcPts = [];
      for (let k = 0; k <= 6; k++) {
        const a = lerp(a0, a1, k / 6);
        arcPts.push([46 + Math.cos(a) * rad, -110 + Math.sin(a) * rad]);
      }
      inkLine(arcPts, 2.3 * (1 - ph * 0.65) * talking, w % 2 ? PAL.coral : PAL.teal, 'ink', 0.3);
    }
    const bx = 114, by = -158 + Math.sin(t * 6) * 5;
    paint(rrPts(bx - 56, by - 27, 112, 54, 20), {
      wash: PAL.cream, washOp: 254, fill: PAL.coralLt, fillOp: 150, ink: PAL.coralDk, sw: 1.3
    });
    flushBrush();
    worldOverlay(ctx => {
      ctx.font = '700 28px "Noto Serif SC", serif';
      ctx.fillStyle = PAL.coralDk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('常说…', bx, by + 1);
    });
  }

  pop();
}

function mrDursleyProgressive(x, y, s = 1, t = 0, o = {}) {
  const {
    popK = 1,
    horseMorph = 0, // 0..1 when w4 (马上) is tapped
    speed = 0,      // 0..1 brisk walking + watch
    buying = 0,     // 0..1 shop awning + gold coin (w5 要去买)
    compassMorph = 0,
    parcels = 0,    // 0..1 grocery parcels (w6 东西)
    secretive = 0,  // 0..1 shush shield (w7 不能让)
    spotted = 0     // 0..1 startled sweat drop when Muggles see him (w9 看见)
  } = o;
  if (popK <= 0.02) return;
  flushBrush();
  boilSeed(79);

  // Rearing chestnut horse in the open sky to Mr. Dursley's upper-left when 马上 (lit. "on horseback") is tapped!
  if (horseMorph > 0.02 && horseMorph < 0.98) {
    const hk = Math.sin(horseMorph * Math.PI);
    daydreamHorse(x - 135, y - 165, 0.68 * hk, t);
  }

  const stride = Math.sin(t * (5 + speed * 6.5)) * (0.12 + speed * 0.48);
  const bob = Math.abs(Math.cos(t * (5 + speed * 6.5))) * (3 + speed * 9);

  push();
  translate(x, y - bob * s);
  rotate(speed * 0.07 - secretive * 0.05);
  scale(s * popK);

  // w4 (马上): Ticking pocket watch & crisp wind-speed lines
  if (speed > 0.05) {
    for (let i = 0; i < 3; i++) {
      const wy = -88 + i * 30, lx = -58 - ((t * 150 + i * 16) % 24);
      inkLine([[lx - 30 * speed, wy], [lx, wy]], 1.8 * speed, i % 2 ? PAL.tealDk : PAL.ochre, 'inkfine', 0);
    }
    const wx = -78, wy = -148 + Math.sin(t * 7) * 4;
    paint(ellPts(wx, wy, 23 * speed, 23 * speed, 14), {
      wash: PAL.ochre, washOp: 254, fill: PAL.cream, fillOp: 175, ink: PAL.ink, sw: 1.2
    });
    inkLine([[wx, wy], [wx, wy - 13 * speed]], 1.4, PAL.inkDk, 'ink', 0);
    inkLine([[wx, wy], [wx + 10 * speed, wy + (t * 8 % 6) * speed]], 1.4, PAL.coral, 'ink', 0);
    flushBrush();
  }

  // Striding legs
  for (const side of [-1, 1]) {
    const a = side * stride;
    const fx = side * 18 + Math.sin(a) * 34, fy = 55 + Math.cos(a) * 28;
    paint(ribbon([[side * 18, 12], [fx, fy]], 24, 16), { wash: '#463A38', washOp: 252, ink: PAL.ink, sw: 1.25 });
    paint(ellPts(fx + 8, fy + 4, 16, 8, 10), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.1 });
  }
  flushBrush();

  // Portly British Tweed Coat + Coral Tie
  paint(ellPts(0, -28, 62, 58, 20), {
    wash: '#A18777', washOp: 254, fill: '#6E584B', fillOp: 120, bleed: 0.14,
    hatch: 8, hatchAngle: 35, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.45
  });
  paint([[-16, -78], [16, -78], [0, -32]], { wash: PAL.cream, washOp: 254, ink: PAL.ink, sw: 1.0 });
  paint([[-5, -72], [5, -72], [9, -32], [0, -22], [-9, -32]], { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 0.9 });
  flushBrush();

  // Head, rosy cheeks, bushy mustache & Bowler Hat
  paint(ellPts(0, -104, 38, 36, 16), { wash: '#FDE4D4', washOp: 254, fill: '#EBB69E', fillOp: 110, ink: PAL.ink, sw: 1.35 });
  flushBrush();
  const lookDir = secretive > 0.1 ? 6 : 4;
  for (const side of [-1, 1]) {
    paint(ellPts(side * 22, -100, 9, 6, 8), { wash: PAL.rose, washOp: 175, ink: null });
    paint(ellPts(side * 13 + 4, -110, 6.5, 7.5 + spotted * 2, 10), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.0 });
    paint(ellPts(side * 13 + lookDir, -110, 3.2, 3.5, 8), { wash: PAL.inkDk, washOp: 255, ink: null });
  }
  paint([[-26, -92], [-8, -99], [0, -94], [8, -99], [26, -92], [14, -84], [0, -89], [-14, -84]], {
    wash: '#5C4438', washOp: 254, ink: PAL.inkDk, sw: 1.1, curv: 0.4
  });
  paint(ellPts(0, -134, 48, 9, 14), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.2 });
  paint([[-32, -134], [-28, -166], [0, -174], [28, -166], [32, -134]], {
    wash: PAL.ink, washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.inkDk, sw: 1.2, curv: 0.4
  });
  paint(rrPts(-31, -142, 62, 8, 2), { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 0.8 });
  flushBrush();

  // w5 (要去买 — going to buy): Holds out a glinting gold coin before parcels arrive!
  if (buying > 0.05 && parcels < 0.85) {
    const ck = easeBack(clamp(buying)) * (1 - clamp((parcels - 0.2) * 1.5));
    if (ck > 0.05) {
      push();
      translate(68, -72 + Math.sin(t * 8) * 4);
      scale(ck);
      paint(ellPts(0, 0, 20, 20, 14), { wash: PAL.ochre, washOp: 255, fill: PAL.ochreLt, fillOp: 180, ink: PAL.ink, sw: 1.2 });
      paint(rrPts(-6, -6, 12, 12, 2), { wash: PAL.cream, washOp: 220, ink: PAL.ink, sw: 0.9 });
      for (let r = 0; r < 4; r++) {
        const a = (r / 4) * Math.PI + t * 2;
        inkLine([[Math.cos(a) * 25, Math.sin(a) * 25], [Math.cos(a) * 32, Math.sin(a) * 32]], 1.2, PAL.ochre, 'inkfine', 0);
      }
      flushBrush();
      pop();
    }
  }

  // w6 (东西 — things / groceries): Brief East-West compass morph -> stacked grocery parcels!
  if (compassMorph > 0.02 && compassMorph < 0.98) {
    const cmk = Math.sin(compassMorph * Math.PI);
    daydreamCompass(64, -95, 0.58 * cmk, t);
  }
  if (parcels > 0.05) {
    push();
    translate(44, -34 - secretive * 10);
    scale(easeBack(clamp(parcels)));
    paint(ellPts(-8, -50, 9, 18, 10), { wash: PAL.sage, washOp: 252, ink: PAL.ink, sw: 1.0 });
    paint(rrPts(4, -58, 15, 28, 6), { wash: PAL.ochre, washOp: 252, ink: PAL.ink, sw: 1.0 });
    paint(rrPts(-24, -38, 50, 56, 5), { wash: '#E0BB8E', washOp: 254, fill: '#B58856', fillOp: 120, ink: PAL.ink, sw: 1.25 });
    inkLine([[-24, -12], [26, -12]], 1.5, PAL.coral, 'ink', 0.1);
    inkLine([[1, -38], [1, 18]], 1.5, PAL.coral, 'ink', 0.1);
    flushBrush();
    pop();
  }

  paint(ribbon([[34, -52], [56, -24], [38, -8]], 20, 14), { wash: '#A18777', washOp: 254, ink: PAL.ink, sw: 1.2 });
  flushBrush();

  // w7 (不能让 — mustn't let): Hand-painted coral 'No Peeking / ✕' badge above Mr. Dursley!
  if (secretive > 0.05) {
    const sk = easeBack(clamp(secretive));
    push();
    translate(56, -152);
    scale(sk);
    paint(ellPts(0, 0, 24, 24, 14), { wash: PAL.coralLt, washOp: 252, fill: PAL.coral, fillOp: 115, ink: PAL.coralDk, sw: 1.4 });
    inkLine([[-10, -10], [10, 10]], 2.2, PAL.coralDk, 'ink', 0);
    inkLine([[10, -10], [-10, 10]], 2.2, PAL.coralDk, 'ink', 0);
    flushBrush();
    pop();
  }

  // w9 (看见 — see): Startled sweat drop when spotted by the Muggles!
  if (spotted > 0.05) {
    const spk = easeBack(clamp(spotted));
    push();
    translate(-52, -148);
    scale(spk);
    paint([[0, -14], [10, 4], [0, 12], [-10, 4]], { wash: PAL.teal, washOp: 254, ink: PAL.ink, sw: 1.1, curv: 0.3 });
    flushBrush();
    pop();
  }

  pop();
}

function muggleNeighbors(x, y, s = 1, t = 0, o = {}) {
  const { appearK = 0, morphK = 0, seeing = 0 } = o;
  if (appearK <= 0.02) return;
  flushBrush();
  boilSeed(91);

  push();
  translate(x, y);
  scale(s * easeBack(clamp(appearK)));

  // Before morphK completes: Two striped green 'hemp melons' (麻瓜) bouncing behind the hedge!
  if (morphK < 0.55) {
    const mk = 1 - clamp((morphK - 0.35) * 5);
    daydreamMelon(-36, -18, 0.72 * mk, t);
    daydreamMelon(38, -8, 0.64 * mk, t + 0.4);
  } else {
    // Sparkle burst during melon -> Muggle neighbor transformation
    const burst = clamp((morphK - 0.55) * 2.2);
    if (burst < 0.95) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TWO_PI + burst;
        paint(starPts(Math.cos(a) * 75 * burst, -35 + Math.sin(a) * 55 * burst, 15 * (1 - burst), 0.4, 4, a), {
          wash: i % 2 ? PAL.coral : PAL.teal, washOp: 250, ink: PAL.ink, sw: 0.8
        });
      }
      flushBrush();
    }

    const nk = easeBack(clamp((morphK - 0.5) * 2.2));
    const lean = seeing > 0.05 ? -10 * easeOut(clamp(seeing)) : 0;

    // Neighbor 1 (Left, Teal Flat Cap) & Neighbor 2 (Right, Coral Beret)
    for (const [nx, ny, coatCol, hatCol, scaleN] of [[-38, -18, PAL.tealDk, PAL.teal, 1.0], [38, -6, '#8B6B61', PAL.coral, 0.92]]) {
      push();
      translate(nx + lean, ny + Math.sin(t * 5 + nx) * 3);
      scale(nk * scaleN);

      paint(ellPts(0, 26, 36, 34, 14), { wash: coatCol, washOp: 254, ink: PAL.ink, sw: 1.25 });
      paint(ellPts(0, -24, 30, 30, 16), { wash: '#FDE4D4', washOp: 254, fill: '#EBB69E', fillOp: 105, ink: PAL.ink, sw: 1.25 });
      // Hat
      paint(ellPts(0, -48, 32, 12, 12), { wash: hatCol, washOp: 254, ink: PAL.ink, sw: 1.15 });
      paint(ellPts(-14, -50, 14, 6, 8), { wash: PAL.inkDk, washOp: 254, ink: PAL.ink, sw: 1.0 });

      // Wide peeking eyes (w9 看见 — extra large spectacles & wide pupils looking left at Mr. Dursley!)
      const eyeR = 6.5 + seeing * 3.0;
      for (const side of [-1, 1]) {
        paint(ellPts(side * 11 - 4, -24, eyeR, eyeR * 1.1, 10), {
          wash: PAL.cream, washOp: 255, ink: PAL.inkDk, sw: 1.2 + seeing * 0.4
        });
        paint(ellPts(side * 11 - 6.5, -24, 3.2 + seeing * 1.0, 3.5 + seeing * 1.0, 8), {
          wash: PAL.inkDk, washOp: 255, ink: null
        });
      }
      if (seeing > 0.1) {
        inkLine([[-15, -24], [-8, -24]], 1.3, PAL.ochre, 'ink', 0);
      }
      // Curious 'o' mouth
      paint(ellPts(-4, -10, 4 + seeing * 2, 4 + seeing * 2.5, 8), { wash: PAL.coralDk, washOp: 254, ink: PAL.ink, sw: 1.0 });
      flushBrush();
      pop();
    }
  }

  // Lush green Privet Hedge in front of the Muggles
  paint(rrPts(-92, 14, 184, 52, 24), {
    wash: PAL.sage, washOp: 255, fill: PAL.sageDk, fillOp: 135, bleed: 0.14, tex: 0.45,
    ink: PAL.ink, sw: 1.35
  });
  paint(ellPts(-48, 16, 42, 24, 12), { wash: PAL.sage, washOp: 250, ink: PAL.ink, sw: 1.1 });
  paint(ellPts(46, 18, 44, 24, 12), { wash: PAL.sage, washOp: 250, ink: PAL.ink, sw: 1.1 });
  flushBrush();

  // w9 (看见 — see): Animated dotted sight-lines shooting left toward Mr. Dursley!
  if (seeing > 0.05) {
    const sk = clamp(seeing);
    for (const beamY of [-44, -22]) {
      for (let d = 0; d < 5; d++) {
        const prog = ((d / 5) + (t * 1.8) % 0.2) * sk;
        const bx0 = lerp(-62, -215, prog);
        const by0 = beamY + prog * 12;
        inkLine([[bx0, by0], [bx0 - 16, by0 + 2]], 2.1, PAL.coral, 'ink', 0);
      }
    }
    flushBrush();
  }

  pop();
}

// ============================================================================
// NEW HARRY POTTER FULL-SCREEN CAST:
// 1. catHeadedEagleOwl (w1: 猫头鹰 cat-head + eagle morph -> Hedwig the Snowy Owl,
//                       w3: 飞过 wide flapping wings + flight trail,
//                       w6: 送来 delivery swoop to Harry)
// 2. harryAtWindow     (w4: 窗口 window shutters swing open like a mouth 口,
//                       w5: 给哈利 Harry Potter with round glasses, lightning scar & scarf,
//                       w7: 一封 crimson H wax-sealed envelope,
//                       w8: 魔法 holly wand + floating candles + magic star swirl,
//                       w9: 信 unfolded glowing acceptance letter)
// ============================================================================

function catHeadedEagleOwl(x, y, s = 1.25, t = 0, o = {}) {
  const {
    appearK = 0,
    morphK = 1,     // 0..1: <0.48 shows Cat Head (猫头) + Eagle Wings (鹰), >=0.48 transforms into Hedwig!
    flying = 0,     // 0..1: w3 (飞过) flapping flight across the sky
    delivering = 0, // 0..1: w6 (送来) hovering beside Harry's window
    happy = 0       // 0..1: w9 (信) celebratory wing flutter
  } = o;
  if (appearK <= 0.02) return;
  flushBrush();
  boilSeed(103);

  // Flight trajectory: starts perched on left streetlamp (x, y) and glides right (+132px, -36px) when flying > 0
  const flyE = ease(clamp(flying));
  const curX = x + flyE * 132 + (delivering > 0.05 ? 14 * easeOut(clamp(delivering)) : 0);
  const curY = y - flyE * 36 - Math.sin(flyE * Math.PI) * 52 + (flying > 0.05 ? Math.sin(t * 7.5) * 8 : Math.sin(t * 2.6) * 3);

  // Sweeping golden flight-path arc & floating white feathers when w3 (飞过) is active!
  if (flying > 0.05) {
    const fk = clamp(flying);
    for (let i = 0; i < 6; i++) {
      const u = (i / 6) * fk;
      const u2 = Math.min(fk, u + 0.09);
      const ax0 = x + u * 132 - 22, ay0 = y - u * 36 - Math.sin(u * Math.PI) * 52 + 12;
      const ax1 = x + u2 * 132 - 22, ay1 = y - u2 * 36 - Math.sin(u2 * Math.PI) * 52 + 12;
      inkLine([[ax0, ay0], [ax1, ay1]], 2.6, i % 2 ? PAL.ochre : PAL.teal, 'charcoal', 0.25);
      inkLine([[ax0, ay0 + 22], [ax1, ay1 + 22]], 2.0, PAL.coral, 'ink', 0.25);
    }
    for (let f = 0; f < 2; f++) {
      const fu = clamp(fk - 0.18 - f * 0.25);
      if (fu > 0.05) {
        const fx = x + fu * 124 - 28, fy = y - fu * 26 - Math.sin(fu * Math.PI) * 42 + 34 + Math.sin(t * 4 + f) * 6;
        push();
        translate(fx, fy);
        rotate(-0.35 + Math.sin(t * 3 + f) * 0.2);
        paint(ellPts(0, 0, 15, 6, 10, 0.4), {
          wash: PAL.cream, washOp: 254, fill: PAL.pageDk, fillOp: 110, bleed: 0.10, ink: PAL.ink, sw: 1.05
        });
        inkLine([[-12, 0], [12, 0]], 0.85, PAL.taupe, 'inkfine', 0);
        pop();
      }
    }
    flushBrush();
  }

  push();
  translate(curX, curY);
  scale(s * easeBack(clamp(appearK)));

  // STAGE A (morphK < 0.48): Visual Etymology Reveal — Cat Head (猫头) + Eagle (鹰)!
  if (morphK < 0.48) {
    const slide = easeOut(clamp(morphK / 0.42));
    const sep = lerp(58, 14, slide);

    // Left: Cute Ginger-Cream Tabby Cat Head (猫头) with watercolor fur bleed & whiskers
    push();
    translate(-sep, Math.sin(t * 9) * 4);
    paint([[-32, -22], [-38, -56], [-10, -38]], {
      wash: PAL.ochre, washOp: 254, fill: PAL.coralDk, fillOp: 115, bleed: 0.12, ink: PAL.ink, sw: 1.35
    });
    paint([[-29, -26], [-33, -48], [-15, -36]], {
      wash: PAL.coralLt, washOp: 250, fill: PAL.coral, fillOp: 95, bleed: 0.08, ink: null
    });
    paint([[32, -22], [38, -56], [10, -38]], {
      wash: PAL.ochre, washOp: 254, fill: PAL.coralDk, fillOp: 115, bleed: 0.12, ink: PAL.ink, sw: 1.35
    });
    paint([[29, -26], [33, -48], [15, -36]], {
      wash: PAL.coralLt, washOp: 250, fill: PAL.coral, fillOp: 95, bleed: 0.08, ink: null
    });
    paint(ellPts(0, -10, 38, 34, 18, 0.7), {
      wash: '#F6CF92', washOp: 254, fill: PAL.ochre, fillOp: 135, bleed: 0.14, tex: 0.45,
      ink: PAL.ink, sw: 1.45
    });
    inkLine([[0, -38], [0, -26]], 2.1, '#B56B2B', 'charcoal', 0);
    inkLine([[-9, -36], [-6, -26]], 1.8, '#B56B2B', 'charcoal', 0);
    inkLine([[9, -36], [6, -26]], 1.8, '#B56B2B', 'charcoal', 0);
    for (const side of [-1, 1]) {
      paint(ellPts(side * 14, -14, 6.5, 7.0, 10, 0.3), { wash: PAL.inkDk, washOp: 255, ink: null });
      paint(ellPts(side * 14 - 2, -16, 2.2, 2.2, 6, 0.1), { wash: PAL.cream, washOp: 255, ink: null });
      inkLine([[side * 20, -6], [side * 42, -10]], 1.2, PAL.ink, 'inkfine', 0);
      inkLine([[side * 20, -2], [side * 42, 0]], 1.2, PAL.ink, 'inkfine', 0);
    }
    paint([[-5, -6], [5, -6], [0, 0]], { wash: PAL.coral, washOp: 254, ink: PAL.ink, sw: 1.0 });
    inkLine([[-8, 4], [0, 0], [8, 4]], 1.3, PAL.ink, 'ink', 0.3);
    pop();

    // Right: Majestic Golden-Brown Eagle Wings & Beak (鹰) with feather hatching!
    push();
    translate(sep + 12, -6 - Math.sin(t * 9) * 4);
    paint([
      [-10, 8], [18, -38], [66, -54], [58, -18], [44, 6], [16, 18]
    ], {
      wash: '#A8683C', washOp: 254, fill: '#6E3B1E', fillOp: 145,
      bleed: 0.14, tex: 0.48, hatch: 8, hatchAngle: 28, hatchCol: PAL.ink,
      ink: PAL.ink, sw: 1.45, curv: 0.3
    });
    paint(ellPts(-6, -4, 24, 22, 14, 0.5), {
      wash: PAL.cream, washOp: 254, fill: PAL.pageDk, fillOp: 110, bleed: 0.10, ink: PAL.ink, sw: 1.35
    });
    paint([[12, -10], [32, -4], [14, 4]], {
      wash: PAL.ochre, washOp: 254, fill: PAL.coralDk, fillOp: 105, ink: PAL.ink, sw: 1.25
    });
    paint(ellPts(-2, -8, 4.5, 4.5, 8, 0.2), { wash: PAL.inkDk, washOp: 255, ink: null });
    pop();

    // Label pill above Cat + Eagle
    paint(rrPts(-104, -106, 208, 44, 16, 4, 0.5), {
      wash: PAL.cream, washOp: 254, fill: PAL.coralLt, fillOp: 115, bleed: 0.10, ink: PAL.coralDk, sw: 1.3
    });
    flushBrush();
    worldOverlay(ctx => {
      ctx.font = '700 22px "Noto Serif SC", "Inter", sans-serif';
      ctx.fillStyle = PAL.coralDk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('猫头 cat + 鹰 eagle', 0, -84);
    });
    flushOverlays();
  } else {
    // STAGE B (morphK >= 0.48): Sparkle burst + Hedwig the Snowy Owl!
    const burst = clamp((morphK - 0.48) * 2.4);
    if (burst < 0.92) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TWO_PI + burst;
        paint(starPts(Math.cos(a) * 68 * burst, -18 + Math.sin(a) * 52 * burst, 14 * (1 - burst), 0.4, 4, a), {
          wash: i % 2 ? PAL.ochre : PAL.teal, washOp: 252, fill: PAL.coral, fillOp: 110, ink: PAL.ink, sw: 0.9
        });
      }
      flushBrush();
    }

    const ok = lerp(0.88, 1.0, easeBack(clamp((morphK - 0.48) * 3.0)));
    const wingOpen = clamp(flying * (1 - delivering * 0.45) + happy * 0.55);
    const flap = wingOpen > 0.05 ? Math.sin(t * 13.5) * 0.45 * wingOpen : Math.sin(t * 2.8) * 0.04;

    push();
    scale(ok);
    rotate(flying * 0.07 * (1 - delivering));

    // Spread Flapping Wings with snowy feather hatching!
    for (const side of [-1, 1]) {
      push();
      translate(side * 25, -18);
      rotate(side * (-0.18 + wingOpen * 0.50 + flap));
      const wLen = lerp(24, 68, wingOpen);
      const wHt = lerp(50, 34, wingOpen);
      paint([
        [0, -14], [side * wLen * 0.6, -24], [side * wLen, -4],
        [side * wLen * 0.78, wHt * 0.55], [side * wLen * 0.35, wHt * 0.75], [0, 18]
      ], {
        wash: '#FCF9F2', washOp: 255, fill: '#DFD3C3', fillOp: 120,
        bleed: 0.12, tex: 0.45, hatch: 11, hatchAngle: 35, hatchCol: '#8C7A6E',
        ink: PAL.ink, sw: 1.45, curv: 0.35
      });
      if (wingOpen > 0.2) {
        inkLine([[side * 20, -6], [side * 28, 2]], 1.4, PAL.ink, 'inkfine', 0);
        inkLine([[side * 38, -4], [side * 46, 4]], 1.4, PAL.ink, 'inkfine', 0);
      }
      pop();
    }
    flushBrush();

    // Plump Snowy Owl Body & Tail with watercolor plumage shading
    paint(ellPts(0, 4, 38, 44, 18, 0.7), {
      wash: '#FCF9F2', washOp: 255, fill: '#E2D6C5', fillOp: 120,
      bleed: 0.13, tex: 0.45, ink: PAL.ink, sw: 1.5
    });
    paint(ellPts(0, 10, 26, 30, 14, 0.5), {
      wash: '#F4ECE0', washOp: 245, fill: PAL.taupe, fillOp: 85, bleed: 0.14, ink: null
    });
    for (const [sx, sy] of [[-11, -2], [11, -2], [0, 8], [-12, 18], [12, 18], [0, 26]]) {
      inkLine([[sx - 4, sy - 2], [sx, sy + 2], [sx + 4, sy - 2]], 1.35, '#5C4942', 'ink', 0);
    }

    const talonY = delivering > 0.1 ? 48 : 44;
    for (const side of [-1, 1]) {
      paint(ellPts(side * 13, talonY, 8.5, 5.5, 8, 0.3), {
        wash: PAL.ochre, washOp: 254, fill: PAL.woodDk, fillOp: 110, ink: PAL.ink, sw: 1.15
      });
    }
    flushBrush();

    // Round Snowy Owl Head + Subtle Cat-like Feather Tufts!
    paint([
      [-32, -26], [-36, -50], [-18, -46], [0, -48], [18, -46], [36, -50], [32, -26],
      [34, -10], [0, -4], [-34, -10]
    ], {
      wash: '#FCF9F2', washOp: 255, fill: '#E2D6C5', fillOp: 115,
      bleed: 0.12, tex: 0.45, ink: PAL.ink, sw: 1.5, curv: 0.38
    });
    flushBrush();

    // Expressive Facial Disc + Large Amber-Gold Owl Eyes + Curved Beak
    for (const side of [-1, 1]) {
      paint(ellPts(side * 14, -25, 13, 13, 14, 0.4), {
        wash: '#F3EADF', washOp: 252, fill: PAL.taupe, fillOp: 95, bleed: 0.08, ink: PAL.taupe, sw: 1.0
      });
      paint(ellPts(side * 14, -25, 9.5, 9.5, 12, 0.3), {
        wash: PAL.ochre, washOp: 255, fill: PAL.coral, fillOp: 100, ink: PAL.inkDk, sw: 1.3
      });
      paint(ellPts(side * 14 + 1.5, -25, 5.2, 5.2, 10, 0.1), { wash: PAL.inkDk, washOp: 255, ink: null });
      paint(ellPts(side * 14 - 1.2, -27.5, 2.2, 2.2, 6, 0.1), { wash: PAL.cream, washOp: 255, ink: null });
    }
    paint([[-5, -21], [5, -21], [0, -11]], {
      wash: '#6E564F', washOp: 254, fill: PAL.inkDk, fillOp: 130, ink: PAL.inkDk, sw: 1.15
    });
    flushBrush();
    pop();
  }

  pop();
}

function harryAtWindow(x, y, s = 1.16, t = 0, o = {}) {
  const {
    winOpen = 0,
    harryK = 0,
    deliverK = 0,
    sealK = 0,
    magicK = 0,
    letterK = 0
  } = o;

  flushBrush();
  boilSeed(109);

  push();
  translate(x, y);
  scale(s);

  // 1. Tall Arched British Cottage Casement Window (`窗口` — w = 180, h = 224)
  const ww = 180, wh = 224;
  paint(rrPts(-ww / 2 - 12, -wh / 2 - 12, ww + 24, wh + 24, 18, 5, 0.6), {
    wash: '#D8B89A', washOp: 254, fill: PAL.woodDk, fillOp: 110,
    bleed: 0.12, tex: 0.45, ink: PAL.ink, sw: 1.5
  });
  const openE = easeBack(clamp(winOpen), 1.15);
  paint(rrPts(-ww / 2, -wh / 2, ww, wh, 12, 4, 0.5), {
    wash: openE > 0.15 ? '#FCE5B4' : '#526875', washOp: 255,
    fill: openE > 0.15 ? PAL.ochre : PAL.inkDk, fillOp: 120,
    bleed: 0.10, tex: 0.42, ink: PAL.ink, sw: 1.45
  });
  if (openE > 0.15) {
    paint(ellPts(0, -10, 74 * openE, 86 * openE, 16, 0.6), {
      wash: '#FFF5DC', washOp: 225, fill: PAL.ochreLt, fillOp: 130, bleed: 0.18, ink: null
    });
  }
  flushBrush();

  // 2. Young Harry Potter inside the open window (w5: 给哈利)
  if (harryK > 0.02) {
    const hk = easeBack(clamp(harryK));
    const bob = Math.sin(t * 3.2) * 2.5 + (letterK > 0.1 ? Math.sin(t * 9) * 3 : 0);
    push();
    translate(0, 36 + (1 - hk) * 42 + bob);
    scale(hk);

    // Dark Hogwarts Robe with wool fabric hatching
    paint([
      [-62, 56], [-52, -18], [-22, -30], [22, -30], [52, -18], [62, 56]
    ], {
      wash: '#3A3537', washOp: 254, fill: PAL.inkDk, fillOp: 160,
      bleed: 0.12, tex: 0.48, hatch: 10, hatchAngle: 35, hatchCol: PAL.inkDk,
      ink: PAL.inkDk, sw: 1.5, curv: 0.25
    });
    paint([[-18, -30], [18, -30], [0, 4]], {
      wash: PAL.cream, washOp: 254, fill: PAL.pageDk, fillOp: 95, ink: PAL.ink, sw: 1.1
    });

    // Iconic Burgundy & Gold Knit Gryffindor Scarf!
    paint(rrPts(-38, -34, 76, 22, 9, 4, 0.4), {
      wash: '#9E2B25', washOp: 255, fill: PAL.coralDk, fillOp: 135,
      bleed: 0.10, hatch: 8, hatchAngle: 35, hatchCol: PAL.ink,
      ink: PAL.ink, sw: 1.35
    });
    for (const sx of [-20, 0, 20]) {
      paint(rrPts(sx - 5, -34, 10, 22, 2, 3, 0.2), {
        wash: PAL.ochre, washOp: 254, fill: PAL.coral, fillOp: 95, ink: PAL.ink, sw: 0.9
      });
    }
    paint(rrPts(15, -16, 19, 42, 6, 4, 0.4), {
      wash: '#9E2B25', washOp: 254, fill: PAL.coralDk, fillOp: 135,
      hatch: 8, hatchAngle: 35, hatchCol: PAL.ink, ink: PAL.ink, sw: 1.25
    });
    paint(rrPts(15, -2, 19, 9, 2, 3, 0.2), {
      wash: PAL.ochre, washOp: 254, ink: PAL.ink, sw: 0.85
    });
    flushBrush();

    // Head & rosy watercolor cheeks
    paint(ellPts(0, -76, 39, 41, 18, 0.6), {
      wash: '#FDE6D6', washOp: 255, fill: '#F0C1AC', fillOp: 110,
      bleed: 0.12, tex: 0.38, ink: PAL.ink, sw: 1.45
    });
    for (const side of [-1, 1]) {
      paint(ellPts(side * 21, -68, 9, 6, 10, 0.4), {
        wash: PAL.rose, washOp: 175, fill: PAL.coralLt, fillOp: 110, bleed: 0.20, ink: null
      });
    }

    // Tousled jet-black hair (parted so lightning scar is clearly visible!)
    paint([
      [-43, -76], [-47, -104], [-25, -123], [4, -127], [31, -121], [47, -100], [41, -74],
      [29, -90], [15, -105], [4, -94], [-14, -101], [-31, -88]
    ], {
      wash: '#2A201E', washOp: 255, fill: '#140E0D', fillOp: 170,
      bleed: 0.12, tex: 0.45, ink: PAL.inkDk, sw: 1.4, curv: 0.35
    });
    flushBrush();

    // Lightning-Bolt Scar on Harry's forehead!
    inkLine([[10, -106], [4, -97], [12, -96], [6, -86]], 2.5, PAL.coral, 'ink', 0);

    // Round Black-Rimmed Spectacles & Bright Excited Eyes
    for (const side of [-1, 1]) {
      const ex = side * 15.5, ey = -76;
      paint(ellPts(ex, ey, 11.4, 11.4, 14, 0.3), {
        wash: PAL.cream, washOp: 252, ink: PAL.inkDk, sw: 1.7
      });
      paint(ellPts(ex - 2, ey, 4.8, 5.2, 10, 0.1), { wash: PAL.inkDk, washOp: 255, ink: null });
      paint(ellPts(ex - 3.6, ey - 2, 2.0, 2.0, 6, 0.1), { wash: PAL.cream, washOp: 255, ink: null });
    }
    inkLine([[-4.2, -76], [4.2, -76]], 1.65, PAL.inkDk, 'ink', 0);

    if (letterK > 0.1 || magicK > 0.1) {
      paint([[-11, -55], [11, -55], [7, -45], [0, -43], [-7, -45]], {
        wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 125, ink: PAL.ink, sw: 1.2, curv: 0.3
      });
    } else {
      inkLine([[-9, -54], [0, -49], [9, -54]], 1.5, PAL.inkDk, 'ink', 0.35);
    }
    flushBrush();

    // w8 (魔法 — magic): Harry raises his holly magic wand with glowing golden tip!
    if (magicK > 0.05) {
      const mk = easeBack(clamp(magicK));
      push();
      translate(-50, -22);
      rotate(-0.45 + Math.sin(t * 6) * 0.1);
      scale(mk);
      paint(ellPts(0, 0, 10, 9, 10, 0.3), {
        wash: '#FDE6D6', washOp: 254, fill: '#F0C1AC', fillOp: 110, ink: PAL.ink, sw: 1.2
      });
      inkLine([[0, -4], [-24, -52]], 3.5, '#5C3A28', 'ink', 0);
      paint(starPts(-25, -54, 15, 0.38, 4, t * 3), {
        wash: PAL.ochre, washOp: 255, fill: PAL.coral, fillOp: 130, bleed: 0.12, ink: PAL.coralDk, sw: 0.95
      });
      flushBrush();
      pop();
    }

    pop();
  }

  // 3. Window Panes & Swinging Paneled Oak Casement Shutters (`窗口` — opens wide like a mouth `口`!)
  if (openE < 0.99) {
    const swing = openE * 76;
    paint(rrPts(-ww / 2, -wh / 2, ww / 2 - swing * 0.4, wh, 6, 4, 0.4), {
      wash: '#7A5843', washOp: 252, fill: PAL.woodDk, fillOp: 135,
      bleed: 0.10, hatch: 9, hatchAngle: 90, hatchCol: PAL.inkDk,
      ink: PAL.ink, sw: 1.4
    });
    paint(rrPts(swing * 0.4, -wh / 2, ww / 2 - swing * 0.4, wh, 6, 4, 0.4), {
      wash: '#7A5843', washOp: 252, fill: PAL.woodDk, fillOp: 135,
      bleed: 0.10, hatch: 9, hatchAngle: 90, hatchCol: PAL.inkDk,
      ink: PAL.ink, sw: 1.4
    });
  }
  if (openE > 0.05) {
    const swW = 26 * openE;
    paint(rrPts(-ww / 2 - 10 - swW, -wh / 2 + 6, swW, wh - 12, 5, 4, 0.4), {
      wash: '#7A5843', washOp: 252, fill: PAL.woodDk, fillOp: 135,
      hatch: 9, hatchAngle: 90, hatchCol: PAL.inkDk, ink: PAL.ink, sw: 1.35
    });
    paint(rrPts(ww / 2 + 10, -wh / 2 + 6, swW, wh - 12, 5, 4, 0.4), {
      wash: '#7A5843', washOp: 252, fill: PAL.woodDk, fillOp: 135,
      hatch: 9, hatchAngle: 90, hatchCol: PAL.inkDk, ink: PAL.ink, sw: 1.35
    });
  }
  paint(rrPts(-ww / 2 - 18, wh / 2 - 4, ww + 36, 22, 6, 4, 0.5), {
    wash: '#8B6852', washOp: 254, fill: PAL.woodDk, fillOp: 125, bleed: 0.10, ink: PAL.ink, sw: 1.45
  });
  flushBrush();

  // Brief `窗 + 口 (mouth)` visual callout centered above the window when w4 (窗口) is active!
  if (winOpen > 0.05 && harryK < 0.35) {
    const wk = clamp(winOpen) * (1 - clamp(harryK * 3));
    if (wk > 0.05) {
      paint(rrPts(-94, -158, 188, 44, 16, 4, 0.4), {
        wash: PAL.cream, washOp: 254, fill: PAL.tealLt, fillOp: 120, bleed: 0.10, ink: PAL.tealDk, sw: 1.3
      });
      flushBrush();
      worldOverlay(ctx => {
        ctx.font = '700 22px "Noto Serif SC", "Inter", sans-serif';
        ctx.fillStyle = PAL.tealDk;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('窗 + 口 (mouth)', 0, -136);
      });
      flushOverlays();
    }
  }

  pop();

  // 4. The Hogwarts Letter Delivery in the open air between Hedwig and Harry!
  if (deliverK > 0.05 || sealK > 0.05) {
    const dk = easeBack(clamp(Math.max(deliverK, sealK)));
    const lx = x - 188, ly = y + 16 + Math.sin(t * 5.5) * 5;
    push();
    translate(lx, ly);
    scale(s * dk);

    if (letterK < 0.45) {
      // Cream Parchment Envelope (`108×74`) with vellum watercolor fill
      paint(rrPts(-54, -37, 108, 74, 10, 4, 0.5), {
        wash: '#FDF6E4', washOp: 255, fill: PAL.pageDk, fillOp: 115,
        bleed: 0.10, tex: 0.42, ink: PAL.ink, sw: 1.45
      });
      inkLine([[-52, -35], [0, 4], [52, -35]], 1.45, PAL.ink, 'ink', 0.2);

      // w7 (一封 — a sealed): Crimson Wax Seal Stamp (`封`) pops onto the center of the envelope!
      if (sealK > 0.05) {
        const sk = easeBack(clamp(sealK), 1.3);
        push();
        scale(sk);
        paint(ellPts(0, 2, 19, 19, 14, 0.4), {
          wash: '#B82925', washOp: 255, fill: PAL.coralDk, fillOp: 145, bleed: 0.12, ink: PAL.inkDk, sw: 1.35
        });
        paint(ellPts(0, 2, 12, 12, 12, 0.2), {
          wash: PAL.coral, washOp: 245, ink: null
        });
        flushBrush();
        worldOverlay(ctx => {
          ctx.font = '700 19px Georgia, serif';
          ctx.fillStyle = '#FFF8EC';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('H', 0, 3);
        });
        flushOverlays();
        pop();
      }
    } else {
      // w9 (信 — letter): Unfolded Glowing Hogwarts Acceptance Scroll/Sheet (`118×128`) with wooden scroll rollers!
      const uk = lerp(0.88, 1.0, easeBack(clamp((letterK - 0.4) * 2.2)));
      push();
      scale(uk);
      // Top & bottom wooden scroll rods
      paint(rrPts(-66, -68, 132, 12, 5, 3, 0.4), {
        wash: PAL.wood, washOp: 254, fill: PAL.woodDk, fillOp: 130, ink: PAL.ink, sw: 1.25
      });
      paint(rrPts(-66, 56, 132, 12, 5, 3, 0.4), {
        wash: PAL.wood, washOp: 254, fill: PAL.woodDk, fillOp: 130, ink: PAL.ink, sw: 1.25
      });
      paint(rrPts(-59, -60, 118, 120, 10, 4, 0.5), {
        wash: '#FFF8E8', washOp: 255, fill: PAL.page, fillOp: 165,
        bleed: 0.10, tex: 0.40, ink: PAL.ink, sw: 1.45
      });
      paint(ellPts(0, -32, 16, 16, 14, 0.3), {
        wash: '#B82925', washOp: 255, fill: PAL.coralDk, fillOp: 145, bleed: 0.10, ink: PAL.inkDk, sw: 1.25
      });
      for (const cyLine of [-4, 14, 30, 44]) {
        inkLine([[-36, cyLine], [36, cyLine]], 2.3, PAL.sageDk, 'ink', 0.25);
      }
      flushBrush();
      worldOverlay(ctx => {
        ctx.font = '700 17px Georgia, serif';
        ctx.fillStyle = '#FFF8EC';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', 0, -31);
      });
      flushOverlays();
      pop();
    }

    // w8 (魔法 — magic): Orbiting golden stars & coral/teal magic sparks around the letter!
    if (magicK > 0.05) {
      const mk = clamp(magicK);
      for (let i = 0; i < 6; i++) {
        const a = t * 2.4 + (i / 6) * TWO_PI;
        const rx = 82 * mk, ry = 76 * mk;
        paint(starPts(Math.cos(a) * rx, Math.sin(a) * ry, 13 * mk, 0.38, 4, a), {
          wash: i % 2 ? PAL.ochre : PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 115, bleed: 0.10, ink: PAL.ink, sw: 0.95
        });
      }
      flushBrush();
    }

    pop();
  }
}



