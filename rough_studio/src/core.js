// core.js: Concept #10 Engine — Rough.js + Pts.js + Vivus Progressive Ink + Rough Notation
// Vertical 9:16 (1080x1920), 24 FPS, Fountain-Pen Line Boil & Progressive Self-Drawing Hatching.

const W = 1080, H = 1920, FPS = 24;
const DUR = PROJECT.duration;
const TAU = Math.PI * 2;
window.DURATION = DUR;
window.LOOPS = {};

// Kanshu Core Brand + Architectural Pen-and-Ink Sketchbook Palette
const PAL = {
  paperBg: '#F6F0E4',
  paperWarm: '#EFE6D5',
  paperCream: '#FFFDF8',
  page: '#FCF7EC',
  pageShade: '#E6D7C0',
  pageEdge: '#C8B496',
  skyDeep: '#101B33',
  skyIndigo: '#18294D',
  skySlate: '#243B6B',
  skyHatch: '#38568F',
  ink: '#231917',
  inkSoft: '#4A3733',
  inkSepia: '#5C4438',
  coral: '#E04D38',
  coralBright: '#FF6F59',
  coralWash: '#FADBD4',
  teal: '#008A9E',
  tealBright: '#00B8CD',
  tealWash: '#D4EEF2',
  gold: '#EAB308',
  goldBright: '#FACC15',
  goldWash: '#FEF08A',
  brickWash: '#D97B5E',
  brickHatch: '#8F341E',
  slateWash: '#3E506B',
  slateHatch: '#1B263B',
  sageWash: '#689675',
  sageHatch: '#284D35',
  woodWash: '#4A3228',
  woodHatch: '#261712',
};

// ---------- math & easing ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeIn = (x) => { x = clamp(x); return x * x * x; };
const easeOut = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const easeInOutCubic = (x) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeBack = (x, k = 1.5) => { x = clamp(x) - 1; return 1 + x * x * ((k + 1) * x + k); };
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// 10 FPS hand-drawn fountain-pen "line boil" seed
const boilSeed = (base, t, rate = 8) => base + Math.floor(t * rate) * 17;

function drawGlow(ctx, x, y, r, colInner, colOuter = 'rgba(250, 204, 21, 0)') {
  if (r <= 1) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colInner);
  g.addColorStop(1, colOuter);
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// ============================================================================
// VIVUS-STYLE PROGRESSIVE INK & HATCHING RENDERER FOR ROUGH.JS DRAWABLES
// ============================================================================
function renderOpSetSlice(ctx, set, frac, penTracker) {
  const ops = set.ops || [];
  if (!ops.length || frac <= 0.001) return;

  // Find a valid op boundary so we never stop on a 'move' op without its stroke
  const targetCount = Math.max(2, Math.ceil(ops.length * clamp(frac)));
  const count = Math.min(ops.length, targetCount);

  ctx.beginPath();
  let lastX = null, lastY = null;
  for (let i = 0; i < count; i++) {
    const item = ops[i];
    const d = item.data;
    if (item.op === 'move') {
      ctx.moveTo(d[0], d[1]);
      lastX = d[0];
      lastY = d[1];
    } else if (item.op === 'bcurveTo') {
      ctx.bezierCurveTo(d[0], d[1], d[2], d[3], d[4], d[5]);
      lastX = d[4];
      lastY = d[5];
    } else if (item.op === 'lineTo') {
      ctx.lineTo(d[0], d[1]);
      lastX = d[0];
      lastY = d[1];
    }
  }
  if (set.type === 'fillPath') {
    ctx.fill();
  } else {
    ctx.stroke();
  }

  if (penTracker && frac > 0.02 && frac < 0.96 && lastX !== null && lastY !== null) {
    const m = ctx.getTransform();
    penTracker.active = true;
    penTracker.x = m.a * lastX + m.c * lastY + m.e;
    penTracker.y = m.b * lastX + m.d * lastY + m.f;
  }
}

function drawRoughProgressive(ctx, drawable, progress = 1.0, penTracker = null) {
  if (!drawable || progress <= 0.005) return;
  const o = drawable.options || {};
  const p = clamp(progress);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const set of drawable.sets || []) {
    if (set.type === 'fillPath') {
      const fillAlpha = clamp((p - 0.1) / 0.55);
      if (fillAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= fillAlpha;
        ctx.fillStyle = o.fill || '#000';
        renderOpSetSlice(ctx, set, 1.0, null);
        ctx.restore();
      }
    } else if (set.type === 'fillSketch') {
      // Hatching / Cross-hatching shades in between progress 0.22 -> 1.00
      const hatchProg = seg(p, 0.22, 1.0);
      if (hatchProg > 0.01) {
        ctx.save();
        let fWeight = o.fillWeight;
        if (!fWeight || fWeight < 0) fWeight = (o.strokeWidth || 1) / 2;
        ctx.strokeStyle = o.fill || o.stroke || '#000';
        ctx.lineWidth = fWeight;
        renderOpSetSlice(ctx, set, hatchProg, penTracker);
        ctx.restore();
      }
    } else if (set.type === 'path') {
      // Fountain-pen double-tracked outline sketches first between progress 0.0 -> 0.72
      const pathProg = seg(p, 0.0, 0.72);
      if (pathProg > 0.01 && o.stroke !== 'none') {
        ctx.save();
        ctx.strokeStyle = o.stroke || '#000';
        ctx.lineWidth = o.strokeWidth || 1;
        renderOpSetSlice(ctx, set, pathProg, penTracker);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

// Helper: Draw a warm gouache solid base + Rough.js hatched & inked drawable on top
function drawGouacheAndRough(ctx, gen, shapeFn, progress, baseFill, roughOpts, penTracker = null) {
  if (progress <= 0.005) return;
  const p = clamp(progress);

  // 1. Soft gouache base wash (ensures crisp silhouette against hatched backgrounds)
  if (baseFill && p > 0.08) {
    ctx.save();
    ctx.globalAlpha *= clamp((p - 0.08) / 0.45);
    const solidD = shapeFn(gen, {
      ...roughOpts,
      fill: baseFill,
      fillStyle: 'solid',
      stroke: 'none',
      roughness: (roughOpts.roughness || 1) * 0.65,
    });
    drawRoughProgressive(ctx, solidD, 1.0, null);
    ctx.restore();
  }

  // 2. Rough.js procedural hatching (hachure / cross-hatch / dots / zigzag / sunburst) + double ink stroke
  const hatchedD = shapeFn(gen, roughOpts);
  drawRoughProgressive(ctx, hatchedD, p, penTracker);
}

// ============================================================================
// ROUGH NOTATION LITERARY MARGINALIA ENGINE (box, circle, underline, highlight, bracket, arrow)
// ============================================================================
function drawRoughNotation(ctx, gen, type, x, y, w, h, progress, opts = {}, penTracker = null) {
  const p = clamp(progress);
  if (p <= 0.01) return;

  const color = opts.color || PAL.coral;
  const strokeWidth = opts.strokeWidth || 3.2;
  const seed = opts.seed || 101;
  const roughness = opts.roughness !== undefined ? opts.roughness : 1.25;

  if (type === 'highlight') {
    // Translucent multi-pass watercolor marker swipe
    ctx.save();
    ctx.globalAlpha *= opts.alpha || 0.45;
    const curW = w * easeOut(p);
    const d = gen.rectangle(x, y + 4, Math.max(4, curW), h - 8, {
      fill: color,
      fillStyle: 'hachure',
      fillWeight: 6,
      hachureAngle: -18,
      hachureGap: 7,
      stroke: 'none',
      roughness: 1.4,
      seed,
    });
    drawRoughProgressive(ctx, d, 1.0, null);
    ctx.restore();
  } else if (type === 'box') {
    const d = gen.rectangle(x, y, w, h, {
      stroke: color,
      strokeWidth,
      roughness,
      bowing: 1.4,
      fill: opts.fill || undefined,
      fillStyle: opts.fillStyle || 'hachure',
      fillWeight: opts.fillWeight || 1.6,
      hachureAngle: opts.hachureAngle || -38,
      hachureGap: opts.hachureGap || 9,
      seed,
    });
    drawRoughProgressive(ctx, d, p, penTracker);
  } else if (type === 'circle') {
    const d = gen.ellipse(x + w / 2, y + h / 2, w * 1.06, h * 1.08, {
      stroke: color,
      strokeWidth,
      roughness: roughness * 1.15,
      bowing: 1.6,
      seed,
    });
    drawRoughProgressive(ctx, d, p, penTracker);
  } else if (type === 'underline') {
    const d1 = gen.line(x, y + h, x + w, y + h - 1, {
      stroke: color,
      strokeWidth,
      roughness,
      bowing: 1.2,
      seed,
    });
    const d2 = gen.line(x + 4, y + h + 5, x + w - 4, y + h + 4, {
      stroke: color,
      strokeWidth: strokeWidth * 0.75,
      roughness,
      bowing: 1.2,
      seed: seed + 7,
    });
    drawRoughProgressive(ctx, d1, seg(p, 0, 0.65), penTracker);
    drawRoughProgressive(ctx, d2, seg(p, 0.35, 1.0), penTracker);
  } else if (type === 'bracket') {
    const bw = opts.bracketWidth || 16;
    const leftB = gen.linearPath(
      [[x + bw, y], [x, y], [x, y + h], [x + bw, y + h]],
      { stroke: color, strokeWidth, roughness, seed }
    );
    const rightB = gen.linearPath(
      [[x + w - bw, y], [x + w, y], [x + w, y + h], [x + w - bw, y + h]],
      { stroke: color, strokeWidth, roughness, seed: seed + 13 }
    );
    drawRoughProgressive(ctx, leftB, seg(p, 0, 0.6), penTracker);
    drawRoughProgressive(ctx, rightB, seg(p, 0.3, 1.0), penTracker);
  } else if (type === 'arrow') {
    // Curved red-pencil marginalia arrow from (x, y) to (w, h) where w=toX, h=toY
    const toX = w, toY = h;
    const midX = (x + toX) / 2 + (opts.curveOffsetX || 0);
    const midY = Math.min(y, toY) - (opts.arcHeight || 34);
    const curveD = gen.curve(
      [[x, y], [midX, midY], [toX, toY]],
      { stroke: color, strokeWidth, roughness, seed }
    );
    drawRoughProgressive(ctx, curveD, seg(p, 0, 0.8), penTracker);
    if (p > 0.65) {
      const ang = Math.atan2(toY - midY, toX - midX);
      const headLen = 15;
      const headD = gen.linearPath(
        [
          [toX - Math.cos(ang - 0.5) * headLen, toY - Math.sin(ang - 0.5) * headLen],
          [toX, toY],
          [toX - Math.cos(ang + 0.5) * headLen, toY - Math.sin(ang + 0.5) * headLen],
        ],
        { stroke: color, strokeWidth, roughness: 0.9, seed: seed + 5 }
      );
      drawRoughProgressive(ctx, headD, seg(p, 0.65, 1.0), penTracker);
    }
  }
}

// ============================================================================
// SELF-DRAWING BRASS & MAHOGANY FOUNTAIN PEN NIB OVERLAY
// ============================================================================
function drawFountainPenNib(ctx, gen, penTracker, t) {
  if (!penTracker || !penTracker.active) return;
  const px = penTracker.x;
  const py = penTracker.y;

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.68 + Math.sin(t * 18) * 0.04);

  // Brass engraved fountain pen nib + mahogany barrel
  const nibD = gen.polygon(
    [[0, 0], [10, -26], [6, -34], [-6, -34], [-10, -26]],
    {
      fill: '#F59E0B',
      fillStyle: 'solid',
      stroke: PAL.ink,
      strokeWidth: 2.2,
      roughness: 0.7,
      seed: 901,
    }
  );
  drawRoughProgressive(ctx, nibD, 1.0);

  // Nib slit & breather hole
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -18);
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(0, -19, 2.5, 0, TAU);
  ctx.fill();

  // Mahogany pen barrel
  const barrelD = gen.polygon(
    [[-8, -34], [8, -34], [11, -105], [-11, -105]],
    {
      fill: '#7C2D12',
      fillStyle: 'hachure',
      fillWeight: 2,
      hachureAngle: 45,
      hachureGap: 6,
      stroke: PAL.ink,
      strokeWidth: 2.4,
      roughness: 0.8,
      seed: 902,
    }
  );
  drawRoughProgressive(ctx, barrelD, 1.0);
  ctx.restore();
}

// ---------- Cotton-Rag Sketchbook Paper Grain (cached once) ----------
let _grainCanvas = null;
function getGrainCanvas() {
  if (_grainCanvas) return _grainCanvas;
  _grainCanvas = document.createElement('canvas');
  _grainCanvas.width = W;
  _grainCanvas.height = H;
  const gctx = _grainCanvas.getContext('2d');
  const img = gctx.createImageData(W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 128 + (hash(i * 0.25) - 0.5) * 32;
    d[i] = v + 4;
    d[i + 1] = v;
    d[i + 2] = v - 6;
    d[i + 3] = 17;
  }
  gctx.putImageData(img, 0, 0);
  return _grainCanvas;
}

// ---------- scene registry & frame renderer ----------
const SCENES = [];
function scene(t0, t1, fn) {
  SCENES.push({ t0, t1, fn });
}

let T = 0;
function renderFrame(t) {
  T = t;
  const out = document.getElementById('out');
  const ctx = out.getContext('2d');
  const rc = rough.canvas(out);
  const gen = rc.generator;
  ctx.clearRect(0, 0, W, H);

  if (window.LOOP && typeof window.LOOP.fn === 'function') {
    window.LOOP.fn(t, ctx, rc, gen, out);
  } else {
    for (const s of SCENES) {
      if (t >= s.t0 && t <= s.t1 + 0.001) {
        s.fn(t, ctx, rc, gen, out);
      }
    }
  }

  ctx.drawImage(getGrainCanvas(), 0, 0);
}

window.renderAt = (t, type = 'image/jpeg', q = 0.92) => {
  renderFrame(t);
  const out = document.getElementById('out');
  return out.toDataURL(type, q);
};

window.gpuInfo = () => 'Rough.js + Pts.js + Vivus + Rough Notation Engine';

window.renderSheet = (ts, cols = 4, cellW = 360, crop = null) => {
  const out = document.getElementById('out');
  const sx = crop ? crop[0] : 0;
  const sy = crop ? crop[1] : 0;
  const sw = crop ? crop[2] : W;
  const sh = crop ? crop[3] : H;
  const cellH = Math.round(cellW * (sh / sw));
  const rows = Math.ceil(ts.length / cols);
  const sheet = document.createElement('canvas');
  sheet.width = cols * cellW;
  sheet.height = rows * cellH;
  const sctx = sheet.getContext('2d');
  sctx.fillStyle = '#101B33';
  sctx.fillRect(0, 0, sheet.width, sheet.height);
  const ms = [];

  ts.forEach((t, idx) => {
    const t0 = performance.now();
    renderFrame(t);
    ms.push(Math.round(performance.now() - t0));
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const dx = c * cellW;
    const dy = r * cellH;
    sctx.drawImage(out, sx, sy, sw, sh, dx, dy, cellW, cellH);

    sctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    sctx.fillRect(dx + 8, dy + 8, 96, 30);
    sctx.fillStyle = '#FACC15';
    sctx.font = 'bold 18px sans-serif';
    sctx.fillText(`t=${t.toFixed(2)}s`, dx + 16, dy + 29);
  });

  return { url: sheet.toDataURL('image/jpeg', 0.92), ms };
};

window.addEventListener('DOMContentLoaded', async () => {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch (e) {}
  renderFrame(0);
  window.ready = true;

  const scrub = document.getElementById('scrub');
  const tt = document.getElementById('tt');
  if (scrub && tt) {
    scrub.max = String(DUR);
    tt.textContent = `0.00s / ${DUR.toFixed(1)}s`;
    scrub.addEventListener('input', () => {
      const t = parseFloat(scrub.value) || 0;
      renderFrame(t);
      tt.textContent = `${t.toFixed(2)}s / ${DUR.toFixed(1)}s`;
    });
  }
});
