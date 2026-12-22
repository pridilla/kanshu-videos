// tiles.js: Lush Woven Emerald / Imperial Burgundy Mahjong Felt-Lacquer Tabletop,
// Offscreen Feathered Radial Vignette Spotlight Mask, Custom 2D Vector Emblems (ZERO emojis, ZERO `︾`!),
// & 3D Extruded Y-Axis Flipping Ivory-and-Jade Mahjong Tile Renderer with Clean Nocturnal Dim Veil
// (eliminating all semi-transparent layer bleed-through / grey-box / white-speck artifacts!).

let BG_EMERALD_CACHE = null;
let BG_BOSS_CACHE = null;
let GRAIN_CACHE = null;
let ZOOM_STAGE_CANVAS = null;
let ZOOM_MASK_CANVAS = null;

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// ============================================================================
// CUSTOM 2D VECTOR EMBLEMS (ZERO RAW UNICODE EMOJIS!)
// ============================================================================

function drawVectorTargetEye(ctx, cx, cy, r = 18) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(245, 198, 84, 0.55)';
  ctx.shadowBlur = 8;

  ctx.fillStyle = '#102A2E';
  ctx.strokeStyle = '#FFE494';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-r * 1.18, 0);
  ctx.quadraticCurveTo(0, -r * 0.92, r * 1.18, 0);
  ctx.quadraticCurveTo(0, r * 0.92, -r * 1.18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F5BC47';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.46, 0, TAU);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#091618';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(r * 0.14, -r * 0.14, r * 0.10, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawVectorLightning(ctx, cx, cy, h = 34) {
  const s = h / 34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.shadowColor = 'rgba(255, 206, 78, 0.75)';
  ctx.shadowBlur = 10;

  const g = ctx.createLinearGradient(0, -17, 0, 17);
  g.addColorStop(0, '#FFF7C2');
  g.addColorStop(0.5, '#FFD052');
  g.addColorStop(1, '#E5951A');
  ctx.fillStyle = g;

  ctx.beginPath();
  ctx.moveTo(3, -17);
  ctx.lineTo(-11, 2);
  ctx.lineTo(-1, 2);
  ctx.lineTo(-4, 17);
  ctx.lineTo(11, -3);
  ctx.lineTo(1, -3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVectorFlame(ctx, cx, cy, h = 34) {
  const s = h / 34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.shadowColor = 'rgba(255, 84, 48, 0.75)';
  ctx.shadowBlur = 10;

  const og = ctx.createLinearGradient(0, -17, 0, 16);
  og.addColorStop(0, '#FFB347');
  og.addColorStop(0.45, '#FF5733');
  og.addColorStop(1, '#C81D11');
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.moveTo(1, -17);
  ctx.bezierCurveTo(11, -8, 14, 3, 9, 12);
  ctx.bezierCurveTo(5, 17, -5, 17, -9, 12);
  ctx.bezierCurveTo(-14, 4, -10, -5, -4, -10);
  ctx.bezierCurveTo(-4, -5, -1, -4, 1, -17);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FFF0A6';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.bezierCurveTo(5, 1, 6, 8, 3, 13);
  ctx.bezierCurveTo(1, 15, -2, 15, -4, 12);
  ctx.bezierCurveTo(-6, 8, -4, 1, 0, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Small Faceted Ruby-Jade Diamond Gem Icon (for Level 2 `+1 JEWEL DOT` insight pill!) */
function drawVectorJadeDiamond(ctx, cx, cy, r = 13) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(255, 76, 56, 0.70)';
  ctx.shadowBlur = 8;

  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#FF9E8A');
  g.addColorStop(0.45, '#E83C2B');
  g.addColorStop(1, '#9E170B');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 0.92, 0);
  ctx.lineTo(0, r * 1.15);
  ctx.lineTo(-r * 0.92, 0);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#FFE6B8';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.95);
  ctx.lineTo(r * 0.42, -r * 0.10);
  ctx.lineTo(0, r * 0.15);
  ctx.lineTo(-r * 0.42, -r * 0.10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function initBackgroundCaches() {
  BG_EMERALD_CACHE = createCanvas(W, H);
  const ectx = BG_EMERALD_CACHE.getContext('2d');
  const eg = ectx.createRadialGradient(540, 740, 50, 540, 880, 1180);
  eg.addColorStop(0, '#1D4D4A');
  eg.addColorStop(0.38, '#113132');
  eg.addColorStop(0.75, '#081A1C');
  eg.addColorStop(1, '#040C0E');
  ectx.fillStyle = eg;
  ectx.fillRect(0, 0, W, H);

  const lamp = ectx.createRadialGradient(540, 620, 20, 540, 660, 760);
  lamp.addColorStop(0, 'rgba(255, 218, 138, 0.13)');
  lamp.addColorStop(0.55, 'rgba(255, 218, 138, 0.035)');
  lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ectx.fillStyle = lamp;
  ectx.fillRect(0, 0, W, H);

  BG_BOSS_CACHE = createCanvas(W, H);
  const bctx = BG_BOSS_CACHE.getContext('2d');
  const bg = bctx.createRadialGradient(540, 740, 60, 540, 880, 1180);
  bg.addColorStop(0, '#4C151F');
  bg.addColorStop(0.42, '#2F0C13');
  bg.addColorStop(0.80, '#160509');
  bg.addColorStop(1, '#090204');
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, W, H);

  const bossLamp = bctx.createRadialGradient(540, 640, 20, 540, 660, 740);
  bossLamp.addColorStop(0, 'rgba(255, 158, 96, 0.15)');
  bossLamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
  bctx.fillStyle = bossLamp;
  bctx.fillRect(0, 0, W, H);

  GRAIN_CACHE = createCanvas(W, H);
  const gctx = GRAIN_CACHE.getContext('2d');
  const gImg = gctx.createImageData(W, H);
  const gd = gImg.data;
  let seed = 133742;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < H; y++) {
    const weaveY = (y % 3 === 0) ? 14 : ((y % 6 === 1) ? -8 : 0);
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const weaveX = (x % 3 === 0) ? 11 : ((x % 6 === 2) ? -7 : 0);
      const diag = ((x + y) % 5 === 0) ? 8 : 0;
      const n = (nextRand() - 0.5) * 34 + weaveX + weaveY + diag;
      const v = n >= 0 ? 248 : 10;
      gd[idx] = v;
      gd[idx + 1] = v;
      gd[idx + 2] = v;
      gd[idx + 3] = Math.min(25, Math.round(Math.abs(n) * 0.43));
    }
  }
  gctx.putImageData(gImg, 0, 0);

  // Offscreen Feathered Stage Mask for the `1.30x` In-Grid Golden Spotlight Hold!
  // Strictly bounded inside `x = [178..902]` (`540 +- 362`) and `y = [306..1130]` (`718 +- 412`)
  // so `1.30x` zoomed neighbor tiles fade organically to 0.000 alpha BEFORE x=902 and BEFORE top pill!
  ZOOM_STAGE_CANVAS = createCanvas(W, H);
  ZOOM_MASK_CANVAS = createCanvas(W, H);
  const mctx = ZOOM_MASK_CANVAS.getContext('2d');
  const maskCy = 758;
  const rx = 362; // 540 +- 362 -> [178..902] (zero right safe-zone bleed!)
  const ry = 440; // 758 +- 440 -> [318..1198] (strictly below y=278 top pill!)
  mctx.save();
  mctx.translate(540, maskCy);
  mctx.scale(1, ry / rx);
  const mg = mctx.createRadialGradient(0, 0, rx * 0.52, 0, 0, rx);
  mg.addColorStop(0, 'rgba(0, 0, 0, 1)');
  mg.addColorStop(0.55, 'rgba(0, 0, 0, 0.94)');
  mg.addColorStop(0.80, 'rgba(0, 0, 0, 0.42)');
  mg.addColorStop(0.94, 'rgba(0, 0, 0, 0.08)');
  mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  mctx.fillStyle = mg;
  mctx.beginPath();
  mctx.arc(0, 0, rx, 0, TAU);
  mctx.fill();
  mctx.restore();
}

const DUST_MOTES = Array.from({ length: 30 }, (_, i) => {
  const h1 = Math.sin(i * 91.7 + 13.3) * 0.5 + 0.5;
  const h2 = Math.sin(i * 47.1 + 71.9) * 0.5 + 0.5;
  const h3 = Math.sin(i * 153.3 + 29.1) * 0.5 + 0.5;
  return {
    x0: 80 + h1 * 900,
    y0: 120 + h2 * 1680,
    r: 2.0 + h3 * 3.5,
    vx: (h2 - 0.5) * 18,
    vy: -12 - h1 * 16,
    phase: h3 * TAU,
    alpha: 0.14 + h1 * 0.22
  };
});

function drawTableBackground(ctx, t, bossAmt = 0, tickPulse = 0, tickRipples = [], bossEscalation = 0) {
  ctx.drawImage(BG_EMERALD_CACHE, 0, 0);

  if (bossAmt > 0.005) {
    ctx.save();
    ctx.globalAlpha = clamp(bossAmt);
    ctx.drawImage(BG_BOSS_CACHE, 0, 0);
    ctx.restore();
  }

  const breathe = 0.5 + 0.5 * Math.sin(t * 2.6);
  ctx.save();
  const bgSpot = ctx.createRadialGradient(540, 745, 30, 540, 745, 640);
  const spotCol = bossAmt > 0.5 ? '255, 132, 86' : '116, 236, 204';
  bgSpot.addColorStop(0, `rgba(${spotCol}, ${(0.05 + 0.03 * breathe).toFixed(3)})`);
  bgSpot.addColorStop(1, `rgba(${spotCol}, 0)`);
  ctx.fillStyle = bgSpot;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  for (const rp of tickRipples) {
    if (rp > 0.01 && rp < 0.99) {
      ctx.save();
      const rad = 150 + easeOutCubic(rp) * 440;
      const col = bossAmt > 0.5 ? '255, 122, 84' : '246, 202, 102';
      ctx.strokeStyle = `rgba(${col}, ${((1 - rp) * 0.30).toFixed(3)})`;
      ctx.lineWidth = 4.5 * (1 - rp) + 1.5;
      ctx.beginPath();
      ctx.arc(540, 766, rad, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  const rimPulse = Math.max(bossAmt > 0.3 ? tickPulse : 0, bossEscalation * (0.55 + 0.45 * Math.sin(t * 22.0)));
  if (rimPulse > 0.01) {
    ctx.save();
    const pg = ctx.createRadialGradient(540, 800, 260, 540, 800, 1020);
    pg.addColorStop(0, 'rgba(232, 62, 43, 0)');
    pg.addColorStop(0.68, `rgba(225, 48, 32, ${(0.18 * rimPulse).toFixed(3)})`);
    pg.addColorStop(1, `rgba(255, 118, 56, ${(0.38 * rimPulse).toFixed(3)})`);
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  ctx.save();
  for (const m of DUST_MOTES) {
    const mx = 60 + (((m.x0 - 60 + m.vx * t) % 940 + 940) % 940);
    const my = 60 + (((m.y0 - 60 + m.vy * t) % 1800 + 1800) % 1800);
    const tw = 0.62 + 0.38 * Math.sin(t * 2.8 + m.phase);
    const g = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 3.2);
    const col = bossAmt > 0.5 ? '255, 184, 130' : '250, 220, 145';
    g.addColorStop(0, `rgba(${col}, ${(m.alpha * tw).toFixed(3)})`);
    g.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, m.r * 3.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoardAmbientShadow(ctx, cx, cy, w, h, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const g = ctx.createRadialGradient(cx, cy + 14, Math.min(w, h) * 0.18, cx, cy + 14, Math.max(w, h) * 0.66);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.50)');
  g.addColorStop(0.72, 'rgba(0, 0, 0, 0.25)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - w * 0.72, cy - h * 0.72, w * 1.44, h * 1.44);
  ctx.restore();
}

/**
 * Draws a museum-grade 3D Beveled Ivory-and-Jade Mahjong Tile centered at `(cx, cy)`.
 * Uses `opts.dimVeil` (`0..1`) to shade inactive/poised tiles cleanly on top of a `100%`-opaque solid tile
 * so there is ZERO semi-transparent green/grey layer bleed-through and ZERO additive white-speck glitches!
 */
function drawMahjongTile(ctx, cx, cy, w, h, ch, opts = {}) {
  const opacity = opts.opacity ?? 1;
  if (opacity <= 0.01) return;

  const sx = opts.scaleX ?? 1;
  const sy = opts.scaleY ?? 1;
  if (Math.abs(sx) < 0.01 || Math.abs(sy) < 0.01) return;

  const rotY = opts.rotY || 0;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const absCos = Math.max(0.05, Math.abs(cosY));
  const showBack = cosY < 0;

  const r = Math.min(w, h) * 0.142;
  const lipIvory = Math.max(4.5, h * 0.052);
  const lipJade = Math.max(6.0, h * 0.064);
  const totalLip = lipIvory + lipJade;
  const heroGlow = clamp(opts.heroGlow || 0);
  const dimVeil = clamp(opts.dimVeil || 0);
  const sideThick = Math.min(w, h) * 0.155 * Math.abs(sinY);

  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);

  const y0 = -h / 2 - totalLip * 0.35;
  const projW = w * absCos;
  const sideDir = sinY >= 0 ? 1 : -1;
  const faceX0 = -projW / 2 - sideDir * (sideThick * 0.35);

  // 1. Contact Shadow
  ctx.save();
  ctx.shadowColor = heroGlow > 0.05
    ? `rgba(246, 198, 84, ${(0.46 * heroGlow).toFixed(2)})`
    : 'rgba(1, 8, 9, 0.68)';
  ctx.shadowBlur = heroGlow > 0.05 ? 20 : Math.max(11, h * 0.10);
  ctx.shadowOffsetY = Math.max(6, h * 0.056);
  ctx.fillStyle = '#061311';
  roundRectPath(ctx, faceX0 - (sideDir < 0 ? sideThick : 0) + 1, y0 + lipIvory, projW + sideThick - 2, h + lipJade, r * absCos + 3);
  ctx.fill();
  ctx.restore();

  // 2. 3D Extruded Side Thickness Slab during fast 0.28s Y-axis flips
  if (sideThick > 0.8) {
    const slabX = sideDir > 0 ? (faceX0 + projW - r * absCos * 0.4) : (faceX0 - sideThick);
    const slabW = sideThick + r * absCos * 0.4;
    const rrSide = Math.min(r * 0.7, slabW * 0.48);

    const sg = ctx.createLinearGradient(slabX, y0, slabX + slabW, y0);
    if ((sideDir > 0 && !showBack) || (sideDir < 0 && showBack)) {
      sg.addColorStop(0, '#D8CCB4');
      sg.addColorStop(0.46, '#C4B598');
      sg.addColorStop(0.50, '#1B6E5A');
      sg.addColorStop(1, '#104538');
    } else {
      sg.addColorStop(0, '#104538');
      sg.addColorStop(0.50, '#1F7D66');
      sg.addColorStop(0.54, '#C4B598');
      sg.addColorStop(1, '#D8CCB4');
    }
    ctx.fillStyle = sg;
    roundRectPath(ctx, slabX, y0 + 2, slabW, h + totalLip * 0.85, rrSide);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(faceX0 + projW / 2, 0);
  ctx.scale(absCos, 1);
  const x0 = -w / 2;

  if (showBack || opts.flipBack) {
    const jg = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h + totalLip);
    jg.addColorStop(0, '#2A8F77');
    jg.addColorStop(0.5, '#1A6653');
    jg.addColorStop(1, '#0E3D31');
    ctx.fillStyle = jg;
    roundRectPath(ctx, x0, y0, w, h + totalLip * 0.75, r);
    ctx.fill();

    ctx.strokeStyle = 'rgba(175, 255, 232, 0.34)';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x0 + 7, y0 + 7, w - 14, h + totalLip * 0.75 - 14, r * 0.75);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
    return;
  }

  // 3. Malachite-Jade Backing
  const jadeG = ctx.createLinearGradient(x0, y0, x0 + w, y0);
  jadeG.addColorStop(0, '#134E40');
  jadeG.addColorStop(0.22, '#248E74');
  jadeG.addColorStop(0.50, '#31AD8E');
  jadeG.addColorStop(0.78, '#1E7A63');
  jadeG.addColorStop(1, '#0F3D32');
  ctx.fillStyle = jadeG;
  roundRectPath(ctx, x0, y0 + lipIvory, w, h + lipJade, r);
  ctx.fill();

  ctx.strokeStyle = 'rgba(150, 252, 224, 0.38)';
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, x0 + 0.7, y0 + lipIvory, w - 1.4, h + lipJade - 0.8, r);
  ctx.stroke();

  // 4. Bone-Ivory Lip
  const lipG = ctx.createLinearGradient(x0, y0, x0 + w, y0);
  lipG.addColorStop(0, '#BEB092');
  lipG.addColorStop(0.18, '#E4D8C1');
  lipG.addColorStop(0.82, '#D5C8AF');
  lipG.addColorStop(1, '#B2A083');
  ctx.fillStyle = lipG;
  roundRectPath(ctx, x0, y0, w, h + lipIvory, r);
  ctx.fill();

  ctx.strokeStyle = 'rgba(12, 28, 24, 0.42)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, x0 + 0.5, y0, w - 1, h + lipIvory, r);
  ctx.stroke();

  // 5. Warm Bone-Ivory Face + Carved Inner Bevel
  const faceG = ctx.createLinearGradient(0, y0, 0, y0 + h);
  faceG.addColorStop(0, PAL.ivoryTop);
  faceG.addColorStop(0.55, PAL.ivoryMid);
  faceG.addColorStop(1, PAL.ivoryBot);
  ctx.fillStyle = faceG;
  roundRectPath(ctx, x0, y0, w, h, r);
  ctx.fill();

  ctx.save();
  roundRectPath(ctx, x0, y0, w, h, r);
  ctx.clip();

  const sheen = ctx.createRadialGradient(x0 + w * 0.28, y0 + h * 0.22, 4, x0 + w * 0.34, y0 + h * 0.28, w * 0.78);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.64)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x0, y0, w, h);

  const inset = Math.max(6.5, Math.min(w, h) * 0.068);
  ctx.strokeStyle = 'rgba(168, 148, 116, 0.26)';
  ctx.lineWidth = Math.max(1.2, w * 0.009);
  roundRectPath(ctx, x0 + inset, y0 + inset, w - inset * 2, h - inset * 2, r * 0.66);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = Math.max(1.0, w * 0.007);
  roundRectPath(ctx, x0 + inset + 1.2, y0 + inset + 1.4, w - inset * 2 - 2.4, h - inset * 2 - 2.4, r * 0.64);
  ctx.stroke();

  if (typeof opts.boardSheenOffset === 'number' && dimVeil < 0.3) {
    const bandCenter = opts.boardSheenOffset - (cx + cy * 0.65);
    if (Math.abs(bandCenter) < w * 1.7) {
      const sg = ctx.createLinearGradient(bandCenter - w * 0.75, y0, bandCenter + w * 0.75, y0 + h);
      sg.addColorStop(0, 'rgba(255, 248, 224, 0)');
      sg.addColorStop(0.5, 'rgba(255, 252, 236, 0.36)');
      sg.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(x0, y0, w, h);
    }
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = Math.max(2.4, w * 0.019);
  roundRectPath(ctx, x0 + 1, y0 + 1.5, w - 2, h + 4, r);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(162, 142, 110, 0.52)';
  ctx.lineWidth = Math.max(1.5, w * 0.011);
  roundRectPath(ctx, x0 + 0.8, y0 - 2, w - 1.6, h + 1.2, r);
  ctx.stroke();
  ctx.restore();

  // 6. Pure MakeMeAHanzi Calligraphic Vector Strokes OR Custom Score Label!
  const faceCy = y0 + h * 0.50;
  if (opts.customFaceLabel) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Subtle downward ivory letterpress deboss
    ctx.font = opts.customFaceFont || `900 ${Math.round(w * 0.29)}px ${FONTS.latin}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(opts.customFaceLabel, 0, faceCy + 2.5);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(opts.customFaceLabel, 0, faceCy);
    if (opts.customSubLabel) {
      ctx.font = `800 ${Math.round(w * 0.115)}px ${FONTS.latin}`;
      ctx.fillStyle = '#8C6D32';
      ctx.fillText(opts.customSubLabel, 0, faceCy + h * 0.27);
    }
    ctx.restore();
  } else {
    const glyphSize = Math.min(w, h) * (opts.glyphScale || 0.65);
    drawCarvedHanzi(ctx, ch, 0, faceCy, glyphSize, {
      highlightProgress: opts.highlightProgress || 0,
      bracketProgress: opts.bracketProgress || 0,
      sparkBurstAge: opts.sparkBurstAge,
      sparkBurstAges: opts.sparkBurstAges,
      time: opts.time || 0,
      showSpark: opts.showSpark !== false,
      engrave: dimVeil < 0.45
    });
  }

  // 7. Clean Table-Matched Nocturnal Shadow Veil for dimmed/poised tiles:
  // `dimVeil = 0.80` dims non-impostor tiles smoothly down to `20%` visual prominence
  // over a 100%-solid tile (mathematically identical to 20% pre-flattened tile opacity, ZERO internal bleed!)
  if (dimVeil > 0.01) {
    const veilAlpha = clamp(opts.exactVeil ? dimVeil : (dimVeil * 0.68));
    ctx.fillStyle = opts.bossVeil
      ? `rgba(26, 7, 11, ${veilAlpha.toFixed(3)})`
      : `rgba(9, 25, 27, ${veilAlpha.toFixed(3)})`;
    roundRectPath(ctx, x0 - 0.5, y0 - 0.5, w + 1, h + totalLip + 1, r);
    ctx.fill();
  }

  // 8. Hero Lock-On Golden / Cinnabar-Gold Bevel Rim
  if (heroGlow > 0.01) {
    ctx.save();
    const rimCol = opts.rimColor || '#F7C654';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = Math.max(3.4, w * 0.025) * heroGlow;
    ctx.shadowColor = opts.rimGlowColor || 'rgba(247, 198, 84, 0.82)';
    ctx.shadowBlur = 14 * heroGlow;
    roundRectPath(ctx, x0 - 1, y0 - 1, w + 2, h + 2, r + 1);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}
