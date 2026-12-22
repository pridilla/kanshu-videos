// glyphs.js: Pure Razor-Sharp MakeMeAHanzi / Arphic Calligraphic SVG `Path2D` Vector Stroke Renderer (V10)
// - ZERO floating geometric brackets/arcs above `士` or below `土`!
// - ZERO blurry radial smudge overlays over `玉`'s ruby teardrop dot!
// - ZERO black ink drawn underneath `strokes[targetIdx]` (`0.00px` black tips poking out on `本, 玉, 土, 士`!)
// - Tight, crisp shadowBlur (`<= 4.5px` on hero tiles, `<= 1.8px` on mini-tiles) for laser-sharp calligraphy!

const VECTOR_EM = 1024;
const VECTOR_OPT_CX = 516;
const VECTOR_OPT_CY = 392; // y_screen_1024 = 900 - 392 = 508

const TARGET_STROKES = {
  '木': null,
  '本': { idx: 4, mode: 'cinnabar' },
  '王': null,
  '玉': { idx: 4, mode: 'cinnabar' },
  '土': { idx: 2, mode: 'gold' },
  '士': { idx: 0, mode: 'cinnabar' }
};

const GLYPH_ATLAS = {};
window.GLYPH_METRICS = {};

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function initGlyphAtlas() {
  const src = window.HANZI_STROKES || HANZI_STROKES;
  for (const ch of Object.keys(src)) {
    const data = src[ch];
    const paths = data.strokes.map(d => new Path2D(d));
    const medians = data.medians || [];
    const target = TARGET_STROKES[ch];

    let targetMeta = null;
    if (target && medians[target.idx]) {
      const rawMed = medians[target.idx];
      const cumLen = [0];
      let totalLen = 0;
      for (let i = 1; i < rawMed.length; i++) {
        const dx = rawMed[i][0] - rawMed[i - 1][0];
        const dy = rawMed[i][1] - rawMed[i - 1][1];
        totalLen += Math.hypot(dx, dy);
        cumLen.push(totalLen);
      }

      const ptsScreen = rawMed.map(([mx, my]) => [mx, 900 - my]);
      const xs = ptsScreen.map(p => p[0]);
      const ys = ptsScreen.map(p => p[1]);
      const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
      const cy = ys.reduce((a, b) => a + b, 0) / ys.length;

      targetMeta = {
        ...target,
        rawMed,
        cumLen,
        totalLen: Math.max(1, totalLen),
        cx,
        cy
      };
    }

    GLYPH_ATLAS[ch] = { ch, paths, medians, target: targetMeta };

    window.GLYPH_METRICS[ch] = {
      strokeCount: paths.length,
      targetStrokeIdx: targetMeta ? targetMeta.idx : null,
      targetMode: targetMeta ? targetMeta.mode : null,
      medianArcLen1024: targetMeta ? Math.round(targetMeta.totalLen) : null,
      targetCentroid1024: targetMeta ? [Math.round(targetMeta.cx), Math.round(targetMeta.cy)] : null
    };
  }
}

function sampleMedianCutPlane(target, p) {
  const med = target.rawMed;
  const n = med.length;
  // Wide `95`-unit margin in 1024 space guarantees 100% of brush entry & flare tips clear cleanly!
  const pad = 95;
  const s = -pad + clamp(p) * (target.totalLen + pad * 2);

  let segIdx = 0;
  for (let i = 0; i < n - 2; i++) {
    if (s > target.cumLen[i + 1]) segIdx = i + 1;
    else break;
  }

  const p0 = med[segIdx];
  const p1 = med[Math.min(n - 1, segIdx + 1)];
  const segLen = Math.max(0.001, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
  const ux = (p1[0] - p0[0]) / segLen;
  const uy = (p1[1] - p0[1]) / segLen;
  const localS = s - target.cumLen[segIdx];

  return {
    x: p0[0] + ux * localS,
    y: p0[1] + uy * localS,
    ux,
    uy
  };
}

function clipDirectionalHalfPlane(ctx, cut, sign) {
  const dx = cut.ux * sign;
  const dy = cut.uy * sign;
  const nx = -dy;
  const ny = dx;
  const R = 2600;
  const ax = cut.x + nx * R;
  const ay = cut.y + ny * R;
  const bx = cut.x - nx * R;
  const by = cut.y - ny * R;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineTo(bx - dx * R, by - dy * R);
  ctx.lineTo(ax - dx * R, ay - dy * R);
  ctx.closePath();
  ctx.clip();
}

function drawFourPointStar(ctx, x, y, r, innerCol, glowCol) {
  if (r <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = glowCol;
  ctx.shadowBlur = Math.min(5, r * 0.65);
  ctx.fillStyle = innerCol;
  ctx.beginPath();
  const k = r * 0.22;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(k, -k, r, 0);
  ctx.quadraticCurveTo(k, k, 0, r);
  ctx.quadraticCurveTo(-k, k, -r, 0);
  ctx.quadraticCurveTo(-k, -k, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Fine outward-only calligraphy spark motes (`burstAge in [0..0.30s]`):
 * Starts at radius `minClearR` OUTSIDE the stroke center and fades cleanly in `0.30s`
 * so the calligraphic stroke silhouette itself is NEVER covered or smudged!
 */
function drawCrispOutwardSparks(ctx, ox, oy, burstAge, count, minClearR, spreadRadius, mode = 'cinnabar') {
  if (burstAge < 0 || burstAge > 0.30) return;
  const p = burstAge / 0.30;
  const fade = Math.pow(1 - p, 1.5);

  ctx.save();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * TAU + 0.35 * Math.sin(i * 4.1);
    const speedMul = 0.72 + 0.40 * ((Math.sin(i * 19.7 + 3.1) * 0.5) + 0.5);
    const dist = minClearR + easeOutCubic(p) * spreadRadius * speedMul;
    const sx = ox + Math.cos(ang) * dist;
    const sy = oy + Math.sin(ang) * dist;
    const r = Math.max(1.6, spreadRadius * 0.055 * (1 - p * 0.5));
    const isGold = (i % 2 === 0) || mode === 'gold';

    ctx.globalAlpha = fade;
    ctx.fillStyle = isGold ? '#FFE57F' : '#FF6B57';
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(r * 2.0, 0);
    ctx.lineTo(0, r * 0.65);
    ctx.lineTo(-r * 1.4, 0);
    ctx.lineTo(0, -r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Pure Razor-Sharp MakeMeAHanzi Vector Renderer:
 * - Non-target strokes (`i !== targetIdx`) render in crisp carved jet-black `#171B20`.
 * - Target stroke (`targetIdx`) NEVER draws black underneath when lit (`0.00px` black tips!),
 *   using tight `<= 4.5px` hero shadowBlur (`<= 1.8px` mini-tile shadowBlur) for laser-sharp edges!
 */
function drawCarvedHanzi(ctx, ch, cx, cy, sizePx, opts = {}) {
  const entry = GLYPH_ATLAS[ch];
  if (!entry) return;

  const hp = clamp(opts.highlightProgress || 0);
  const scale = sizePx / 920;
  const target = entry.target;
  const targetIdx = (hp > 0.003 && target) ? target.idx : -1;
  const isMini = sizePx < 105;
  const vectorWeight = isMini ? 8.5 : 12.5;

  const applyGlyphTransform = (offsetYScreen = 0) => {
    ctx.translate(cx, cy + offsetYScreen);
    ctx.scale(scale, scale);
    ctx.translate(-VECTOR_OPT_CX, 900 - 508);
    ctx.scale(1, -1);
  };

  // 1. Subtle downward ivory letterpress deboss highlight on non-highlighted strokes
  if (opts.engrave !== false) {
    const offY = Math.max(1.0, sizePx * 0.012);
    ctx.save();
    applyGlyphTransform(offY);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = vectorWeight;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i = 0; i < entry.paths.length; i++) {
      if (i === targetIdx) continue;
      ctx.stroke(entry.paths[i]);
      ctx.fill(entry.paths[i]);
    }
    ctx.restore();
  }

  // 2. Render all non-highlighted strokes (`i !== targetIdx`) in rich carved jet-black `#171B20`
  ctx.save();
  applyGlyphTransform(0);
  ctx.fillStyle = PAL.ink;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = vectorWeight;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let i = 0; i < entry.paths.length; i++) {
    if (i === targetIdx) continue;
    ctx.stroke(entry.paths[i]);
    ctx.fill(entry.paths[i]);
  }
  ctx.restore();

  // 3. Render `Path2D(strokes[targetIdx])` with Progressive `0.26s` Vector Trace & Tight Crisp Glow!
  if (targetIdx >= 0 && target) {
    const isGold = target.mode === 'gold';
    const litHex = isGold ? '#C67600' : '#E53524';
    const brightCoreHex = isGold ? '#E59400' : '#FF523D';
    const glowCol = isGold ? 'rgba(206, 128, 0, 0.42)' : 'rgba(229, 53, 36, 0.44)';

    const isTracing = hp < 0.992;
    const cut = isTracing ? sampleMedianCutPlane(target, easeInOutCubic(hp)) : null;

    if (isTracing && cut) {
      ctx.save();
      applyGlyphTransform(0);
      clipDirectionalHalfPlane(ctx, cut, -1);
      ctx.fillStyle = PAL.ink;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = vectorWeight;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(entry.paths[targetIdx]);
      ctx.fill(entry.paths[targetIdx]);
      ctx.restore();
    }

    ctx.save();
    applyGlyphTransform(0);
    if (isTracing && cut) {
      clipDirectionalHalfPlane(ctx, cut, 1);
    }
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Expand vectorWeight by +0.8 units on lit stroke so it cleanly seals any shared T-junction seam with black stems!
    ctx.lineWidth = vectorWeight + 0.8;
    // STRICT TIGHT SHADOWBLUR (`<= 4.5px` on hero tiles, `<= 1.8px` on mini-tiles — ZERO blurry orange smudge!)
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = isMini ? Math.min(1.8, sizePx * 0.020) : Math.min(4.5, sizePx * 0.022);
    ctx.fillStyle = litHex;
    ctx.strokeStyle = litHex;
    ctx.stroke(entry.paths[targetIdx]);
    ctx.fill(entry.paths[targetIdx]);

    ctx.shadowBlur = 0;
    ctx.globalAlpha *= (isGold ? 0.28 : 0.32);
    ctx.fillStyle = brightCoreHex;
    ctx.fill(entry.paths[targetIdx]);
    ctx.restore();

    if (opts.showSpark !== false) {
      const ages = Array.isArray(opts.sparkBurstAges)
        ? opts.sparkBurstAges
        : (typeof opts.sparkBurstAge === 'number' ? [opts.sparkBurstAge] : []);
      const sparkX = cx + (target.cx - VECTOR_OPT_CX) * scale;
      const sparkY = cy + (target.cy - 508) * scale;
      for (const age of ages) {
        if (typeof age === 'number' && age >= 0 && age <= 0.30) {
          drawCrispOutwardSparks(ctx, sparkX, sparkY, age, 6, sizePx * 0.09, sizePx * 0.16, target.mode);
        }
      }
    }
  }
}
