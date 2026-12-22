// core.js: Vertical 9:16 (1080x1920) canvas, Kanshu brand palette, time/camera helpers,
// immediate-mode p5.brush 2.2.3 watercolor + boiling ink wrappers, and crisp 2D compositor overlays.

const W = 1080, H = 1920, FPS = 24, BOIL = 6;
const DUR = PROJECT.duration, BPM = PROJECT.bpm, BEAT_T0 = PROJECT.offset || 0;
const MARKER_URL = 'assets/fonts/FingerPaint-Regular.ttf';

// Kanshu Core Brand Palette ("Sophisticated Scholar meets Modern Digital")
const PAL = {
  paper: '#FAF6F0',      // Sunlit warm ivory watercolor paper
  cream: '#FFFDF9',      // Bright vellum / highlight cream
  page: '#F7EFE2',       // Warm vintage novel paper
  pageDk: '#E5D4BC',     // Book spine / deckled edge shade
  ink: '#56423E',        // Kanshu Secondary: Warm Espresso / Cocoa ink
  inkDk: '#332421',      // Deep Espresso for pupils, glasses, and crisp print
  coral: '#FF6F59',      // Kanshu Primary: Vibrant Coral / Salmon
  coralLt: '#FFE0DA',    // Soft Coral blush wash
  coralDk: '#D64C37',    // Deep Terracotta Coral
  teal: '#00B8CD',       // Kanshu Accent: Vibrant Teal
  tealDk: '#008197',     // Kanshu Dark Teal (book cloth & badges)
  tealLt: '#D8F4F8',     // Soft Robin's-Egg Teal wash
  taupe: '#BEA6A1',      // Kanshu Muted Rose-Taupe
  ochre: '#E8AA38',      // Warm afternoon sunlight gold / brass
  ochreLt: '#FBE8BE',    // Sunbeam wash
  sage: '#6E9A74',       // Botanical eucalyptus / melon green
  sageDk: '#466E4C',     // Deep botanical leaf green
  rose: '#E88D88',       // Cheek blush rose
  wood: '#C48E64',       // Café oak tabletop
  woodDk: '#8C5D38',     // Deep oak grain
  plum: '#6B5268',       // Warm evening shadow wash
  sky: '#DCEEF2',        // Café window sky wash
};

// ---------- math & time ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeIn = x => { x = clamp(x); return x * x * x; };
const easeOut = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const easeBack = (x, k = 1.6) => { x = clamp(x) - 1; return 1 + x * x * ((k + 1) * x + k); };
const spring = (t, t0, freq = 13, damp = 6) => {
  const dt = t - t0;
  return dt <= 0 ? 0 : 1 - Math.exp(-damp * dt) * Math.cos(freq * dt);
};
const pulse = (t, p = 1) => {
  const f = (((t - BEAT_T0) * (BPM / 60) / p) % 1 + 1) % 1;
  return Math.exp(-f * 6) * Math.sin(f * Math.PI * 2);
};
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise1 = x => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };

function jump(t, t0, t1, h = 110) {
  if (t < t0 - 0.14 || t > t1 + 0.24) return { dy: 0, sq: 0 };
  if (t < t0) return { dy: 0, sq: ease(seg(t, t0 - 0.14, t0)) * 0.22 };
  if (t <= t1) {
    const u = (t - t0) / (t1 - t0);
    return { dy: -4 * u * (1 - u) * h, sq: -0.18 * Math.sin(u * Math.PI) };
  }
  const dt = t - t1;
  return { dy: 0, sq: 0.24 * Math.exp(-dt * 12) * Math.cos(dt * 30) };
}

function take(t, t0, amt = 1) {
  const d = t - t0;
  if (d < -0.14 || d > 0.5) return { dy: 0, sq: 0, rot: 0 };
  if (d < 0) {
    const u = ease(seg(d, -0.14, 0));
    return { dy: 12 * u * amt, sq: 0.22 * u * amt, rot: -0.05 * u * amt };
  }
  const e = Math.exp(-d * 9);
  return {
    dy: -18 * e * Math.sin(d * 22) * amt,
    sq: -0.22 * e * Math.cos(d * 20) * amt,
    rot: 0.06 * e * Math.sin(d * 18) * amt
  };
}

// ---------- current-frame state & boiling jitter ----------
let T = 0, _j = 0, _bseed = 0;
let frameGlows = [], frameOverlays = [], wipeAlpha = 1;

const boilSeed = (s = 0) => {
  const n = typeof s === 'string' ? [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) : s;
  _bseed = n * 131;
  _j = 0;
};
const jit = (amp = 1.5) => {
  if (!amp) return 0;
  const b = Math.floor(T * BOIL);
  return (hash(b * 97 + (++_j) * 31 + _bseed) - 0.5) * 0.9 * amp;
};

// ---------- camera & native WebGL uModelMatrix reading ----------
let CAM = { on: false, x: W / 2, y: H / 2, z: 1, r: 0 };
function camBegin(cx = W / 2, cy = H / 2, zoom = 1, rot = 0) {
  CAM = { on: true, x: cx, y: cy, z: zoom, r: rot };
  push();
  translate(W / 2, H / 2);
  rotate(rot);
  scale(zoom);
  translate(-cx, -cy);
}
function camEnd() {
  pop();
  CAM.on = false;
}
function camScreen(wx, wy) {
  let dx = wx - CAM.x, dy = wy - CAM.y;
  const c = Math.cos(CAM.r), s = Math.sin(CAM.r);
  return [W / 2 + (dx * c - dy * s) * CAM.z, H / 2 + (dx * s + dy * c) * CAM.z];
}

// Reads the exact 2D affine matrix from p5's WebGL uModelMatrix (the exact same matrix p5.brush uses!)
function currentScreenMatrix() {
  const r = window._renderer || (window.p5 && p5.instance && p5.instance._renderer);
  const e = r && r.uModelMatrix && r.uModelMatrix.mat4;
  if (!e) return [1, 0, 0, 1, 0, 0];
  return [e[0], e[1], e[4], e[5], e[12] + W / 2, e[13] + H / 2];
}

// ---------- point-list geometry helpers ----------
function rectPts(x, y, w, h, j = 1.2) {
  return [
    [x + jit(j), y + jit(j)],
    [x + w * 0.5 + jit(j) * 0.5, y + jit(j) * 0.5],
    [x + w + jit(j), y + jit(j)],
    [x + w + jit(j) * 0.5, y + h * 0.5],
    [x + w + jit(j), y + h + jit(j)],
    [x + w * 0.5 + jit(j) * 0.5, y + h + jit(j) * 0.5],
    [x + jit(j), y + h + jit(j)],
    [x + jit(j) * 0.5, y + h * 0.5]
  ];
}
function rrPts(x, y, w, h, r = 14, n = 4, j = 0.8) {
  r = Math.min(r, w / 2, h / 2);
  const pts = [], corners = [
    [x + w - r, y + r, -HALF_PI, 0],
    [x + w - r, y + h - r, 0, HALF_PI],
    [x + r, y + h - r, HALF_PI, PI],
    [x + r, y + r, PI, PI + HALF_PI]
  ];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      pts.push([cx + Math.cos(a) * r + jit(j), cy + Math.sin(a) * r + jit(j)]);
    }
  }
  return pts;
}
function ellPts(cx, cy, rx, ry = rx, n = 22, j = 0.8) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TWO_PI;
    pts.push([cx + Math.cos(a) * rx + jit(j), cy + Math.sin(a) * ry + jit(j)]);
  }
  return pts;
}
function starPts(cx, cy, r, ir = 0.42, n = 4, rot = -HALF_PI) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * PI) / n, rad = i % 2 ? r * ir : r;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return pts;
}
function through(P, segs = 6) {
  if (P.length < 3) return P.slice();
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < segs; k++) {
      const u = k / segs, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(d => 0.5 * (
        2 * p1[d] +
        (p2[d] - p0[d]) * u +
        (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 +
        (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3
      )));
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
function ribbon(P, w0, w1 = w0) {
  const C = through(P), n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = lerp(w0, w1, i / Math.max(1, n - 1)) * 0.5;
    L.push([C[i][0] - (dy / d) * w, C[i][1] + (dx / d) * w]);
    R.push([C[i][0] + (dy / d) * w, C[i][1] - (dx / d) * w]);
  }
  return L.concat(R.reverse());
}

function smoothClosed(P, curv = 0.35, segs = 4) {
  if (!curv || P.length < 3) return P;
  const n = P.length, t = clamp(curv, 0, 1) * 0.5, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let k = 0; k < segs; k++) {
      const u = k / segs, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(d =>
        p1[d] +
        t * (p2[d] - p0[d]) * u +
        (2 * t * p0[d] + (t - 3) * p1[d] + (3 - 2 * t) * p2[d] - t * p3[d]) * u2 +
        (-t * p0[d] + (2 - t) * p1[d] + (t - 2) * p2[d] + t * p3[d]) * u3
      ));
    }
  }
  return out;
}

// ---------- immediate-mode p5.brush 2.2.3 painting (exact painter's order!) ----------
function centred(pts, drawFn) {
  if (!pts || !pts.length) return;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
  push();
  translate(cx, cy);
  drawFn(pts.map(([x, y]) => [x - cx, y - cy]));
  pop();
}

function paint(pts, o = {}) {
  centred(pts, (P) => paintAt(P, o));
}

function paintAt(pts, o) {
  const S = o.curv ? smoothClosed(pts, o.curv, pts.length > 20 ? 2 : 4) : pts;
  const hasWash = !!o.wash;
  const hasFill = !o.noFill && !!(o.fill || o.wash);
  const hasHatch = !!o.hatch;
  if (hasWash || hasFill || hasHatch) {
    if (hasWash) brush.wash(o.wash, o.washOp ?? 235);
    else brush.noWash();

    if (hasFill) {
      brush.fill(o.fill || o.wash, o.fill ? (o.fillOp ?? 135) : Math.round((o.washOp ?? 235) * 0.55));
      brush.fillBleed(o.bleed ?? 0.12);
      brush.fillTexture(o.tex ?? 0.42, o.border ?? 0.32);
    } else {
      brush.noFill();
    }

    if (hasHatch) {
      const hd = typeof o.hatch === 'object' ? o.hatch.d : o.hatch;
      const ha = typeof o.hatch === 'object' ? o.hatch.a : (o.hatchAngle ?? 35);
      const hc = typeof o.hatch === 'object' ? o.hatch.c : (o.hatchCol || o.ink || PAL.ink);
      brush.hatch(hd, ha, { rand: 0.12 });
      brush.hatchStyle('HB', hc, 0.9);
    } else {
      brush.noHatch();
    }

    brush.noStroke();
    brush.polygon(S);
  }

  if (o.ink !== null && (o.sw === undefined || o.sw > 0)) {
    brush.noWash();
    brush.noFill();
    brush.noHatch();
    brush.set(o.br || 'ink', o.ink || PAL.ink, o.sw ?? 1.15);
    brush.beginShape(0);
    for (const p of S) brush.vertex(p[0], p[1]);
    brush.endShape(true);
  }
}

function inkLine(pts, sw = 1.15, col = PAL.ink, br = 'ink', curv = 0.4) {
  if (!pts || pts.length < 2) return;
  const S = (curv > 0 && pts.length >= 3) ? through(pts, 4) : pts;
  centred(S, (P) => {
    brush.noFill();
    brush.noWash();
    brush.noHatch();
    brush.set(br, col, sw);
    brush.spline(P, 0);
  });
}

function glow(wx, wy, r, col = PAL.ochre, a = 0.22) {
  const [sx, sy] = CAM.on ? camScreen(wx, wy) : [wx, wy];
  frameGlows.push([sx, sy, r * (CAM.on ? CAM.z : 1), col, a]);
}

function flushBrush() {
  brush.noStroke();
  brush.noHatch();
  brush.noWash();
  brush.fill('#000000', 1);
  brush.fillBleed(0);
  brush.fillTexture(0, 0);
  brush.polygon([[-9000, -9000], [-8990, -9000], [-8990, -8990]]);
  brush.noFill();
}

function worldOverlay(fn, opts = {}) {
  frameOverlays.push({
    m: currentScreenMatrix(),
    z: opts.z ?? 0,
    fn
  });
}

function flushOverlays() {}

// ---------- transitions ----------
function flash(a, col = PAL.cream) {
  if (a > 0.01) {
    paint(rectPts(-20, -20, W + 40, H + 40, 0), { wash: col, washOp: Math.round(clamp(a) * 255), ink: null });
    flushBrush();
  }
}

function brushWipe(p, cols = [PAL.coral, PAL.teal, PAL.cream, PAL.ink]) {
  if (p <= 0 || p >= 1) return;
  wipeAlpha = Math.min(wipeAlpha, Math.pow(Math.abs(p - 0.5) * 2, 1.5));
  flushBrush();
  const n = 15, bh = H / (n - 1.5);
  for (let i = 0; i < n; i++) {
    const delay = (i % 2 ? i : n - 1 - i) / n * 0.28 + hash(i * 19) * 0.08;
    const sp = clamp((p - delay) / 0.44);
    const x0 = p < 0.5 ? -140 : lerp(-140, W + 140, easeIn(clamp((p - 0.5) * 2 - delay * 0.6)));
    const x1 = p < 0.5 ? lerp(-140, W + 140, easeOut(sp)) : W + 140;
    if (x1 - x0 < 20) continue;
    const y = (i - 0.4) * bh + (hash(i * 7) - 0.5) * 24, h = bh * (1.28 + hash(i * 13) * 0.35);
    const col = cols[i % cols.length];
    paint([
      [x0, y], [lerp(x0, x1, 0.5), y + jit(10)], [x1, y + jit(14)],
      [x1 + jit(22), y + h * 0.5], [x1, y + h + jit(14)],
      [lerp(x0, x1, 0.5), y + h + jit(10)], [x0, y + h]
    ], { wash: col, washOp: 252, fill: col, fillOp: 185, bleed: 0.14, tex: 0.48, ink: PAL.ink, sw: 1.25 });
  }
  flushBrush();
}

// ---------- authentic watercolor paper & subtle grain (from ClaudeAnimationBase) ----------
function lcg(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function makePaper() {
  const g = createGraphics(W, H);
  g.pixelDensity(1);
  const c = g.drawingContext, rnd = lcg(11);
  c.fillStyle = PAL.paper;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 65; i++) {
    const x = rnd() * W, y = rnd() * H, r = 140 + rnd() * 420;
    const gr = c.createRadialGradient(x, y, 0, x, y, r), a = 0.038 * rnd();
    gr.addColorStop(0, `rgba(190,145,115,${a})`);
    gr.addColorStop(1, 'rgba(190,145,115,0)');
    c.fillStyle = gr;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.lineWidth = 1;
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * W, y = rnd() * H, l = 6 + rnd() * 24, a = rnd() * TWO_PI;
    c.strokeStyle = `rgba(130,100,80,${0.025 + rnd() * 0.045})`;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    c.stroke();
  }
  return g;
}

function makeGrain() {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), rnd = lcg(5);
  const id = c.createImageData(W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 255 - (rnd() < 0.45 ? rnd() * rnd() * 22 : 0);
    d[i] = v;
    d[i + 1] = v - 1;
    d[i + 2] = v - 2;
    d[i + 3] = 255;
  }
  c.putImageData(id, 0, 0);
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(125,95,80,0.22)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  return cv;
}

