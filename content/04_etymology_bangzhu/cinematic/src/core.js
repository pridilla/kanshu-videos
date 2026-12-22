// core.js: 9:16 vertical procedural canvas engine inspired by JohnHeibel/PDoomVideo
// Tailored for Kanshu Chinese Etymology Cinematic Animations

const W = 1080, H = 1920;
const BOIL = 12, DUR = 24.0;
const TAU = Math.PI * 2;

// Traditional East Asian Watercolor & Mineral Pigment Palette
const PAL = {
  paper: '#FAF6EE',         // Warm handmade mulberry xuan paper
  paperDark: '#EFE6D5',     // Aged parchment shadow tone
  ink: '#1A1715',           // Ink Black
  inkSoft: '#35302D',       // Diluted ink wash
  cinnabar: '#C83C23',      // Cinnabar Red
  cinnabarDk: '#8A1F15',    // Deep carmine cinnabar
  gold: '#D4A017',          // Imperial Gold
  goldDk: '#B3781A',        // Antique bronze
  goldLt: '#F7D070',        // Luminous gilded highlight
  jade: '#2E7D65',          // Imperial jadeite wash
  jadeLt: '#5DAF95',        // Celadon glaze
  indigo: '#2C3E50',        // Indigo Slate
  indigoLt: '#457B9D',      // Washed silk indigo
  terracotta: '#A44A3F',    // Terracotta
  terracottaLt: '#C26357',  // Sunlit clay
  stone: '#5C5450',         // Ancient sacrificial altar basalt stone
  stoneLt: '#8A807A',       // Weathered stone edge
  leather: '#A6532B',       // Tanned cobbler leather boot
  leatherLt: '#D2784A',     // Burnished leather rim
  cream: '#FFFDF5',         // Pure rice paper highlight
  sky: '#7FA8BD'            // Dawn mist wash
};

// ---------- Math & Easing Helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => Math.pow(clamp(x), 3);
const easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const backOut = (x, s = 1.85) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const elasticOut = x => {
  x = clamp(x);
  return x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1;
};
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const frac = x => x - Math.floor(x);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const wob = (t, f = 1, ph = 0) => Math.sin((t * f + ph) * TAU);

// Keyframes: kf(t, [[t0, v0], [t1, v1], ...], easeFn)
function kf(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [a, va] = keys[i - 1], [b, vb] = keys[i], k = e((t - a) / (b - a));
      return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
    }
  }
  return keys[keys.length - 1][1];
}

// Deterministic camera shake
const shakeXY = (t, amt) => {
  const f = Math.floor(t * 24);
  return [(hash(f * 1.7) - 0.5) * 2 * amt, (hash(f * 2.3 + 9) - 0.5) * 2 * amt];
};

// Hex color mix
function mixCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = i => Math.round(lerp((pa >> i) & 255, (pb >> i) & 255, clamp(k)));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}

// 12 FPS Boiling Cadence jitter
const jit = a => (random() * 2 - 1) * a;

// ---------- Camera System ----------
let CAM = null;
function camBegin(cx = W / 2, cy = H / 2, zoom = 1, rot = 0) {
  push();
  translate(W / 2, H / 2);
  rotate(rot);
  scale(zoom);
  translate(-cx, -cy);
  CAM = { cx, cy, zoom, rot };
}
function camEnd() {
  pop();
  CAM = null;
}
function toScreen(x, y) {
  if (!CAM) return [x, y];
  const c = Math.cos(CAM.rot), s = Math.sin(CAM.rot);
  const dx = (x - CAM.cx) * CAM.zoom, dy = (y - CAM.cy) * CAM.zoom;
  return [W / 2 + dx * c - dy * s, H / 2 + dx * s + dy * c];
}

// ---------- Full Frame Effects ----------
function flash(k, col = '#FFFDF5') {
  if (k > 0.01) {
    paint(rectPts(-80, -80, W + 160, H + 160), { wash: col, washOp: 255 * clamp(k), ink: null });
  }
}

// ---------- Geometry Utilities ----------
function rectPts(x, y, w, h, j = 0) {
  return [
    [x + jit(j), y + jit(j)],
    [x + w / 2 + jit(j), y + jit(j) * 0.5],
    [x + w + jit(j), y + jit(j)],
    [x + w + jit(j) * 0.5, y + h / 2],
    [x + w + jit(j), y + h + jit(j)],
    [x + w / 2 + jit(j), y + h + jit(j) * 0.5],
    [x + jit(j), y + h + jit(j)],
    [x + jit(j) * 0.5, y + h / 2]
  ];
}

function ellPts(cx, cy, rx, ry, n = 28, j = 0, rot = 0) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    p.push([cx + Math.cos(a) * rx + jit(j), cy + Math.sin(a) * ry + jit(j)]);
  }
  return p;
}

function rrPts(x, y, w, h, r, j = 0) {
  const p = [], seg = 4;
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      p.push([cx + Math.cos(a) * r + jit(j), cy + Math.sin(a) * r + jit(j)]);
    }
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2);
  corner(x + r, y + r, Math.PI);
  return p;
}

// Star polygon
function starPts(cx, cy, r, inner = 0.45, n = 5, rot = -Math.PI / 2) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const q = i % 2 ? r * inner : r;
    p.push([cx + Math.cos(a) * q + jit(2), cy + Math.sin(a) * q + jit(2)]);
  }
  return p;
}

// Torn deckled paper strip
function deckledStripPts(x0, y0, w, h, teeth = 18, j = 6) {
  const p = [];
  // Top edge
  for (let i = 0; i <= teeth; i++) {
    p.push([x0 + (w * i) / teeth + jit(j * 0.5), y0 + jit(j)]);
  }
  // Right ragged edge
  for (let i = 1; i <= teeth / 2; i++) {
    p.push([x0 + w + jit(j * 1.5), y0 + (h * i) / (teeth / 2) + jit(j * 0.5)]);
  }
  // Bottom edge
  for (let i = teeth; i >= 0; i--) {
    p.push([x0 + (w * i) / teeth + jit(j * 0.5), y0 + h + jit(j)]);
  }
  // Left ragged edge
  for (let i = teeth / 2 - 1; i >= 1; i--) {
    p.push([x0 + jit(j * 1.5), y0 + (h * i) / (teeth / 2) + jit(j * 0.5)]);
  }
  return p;
}

// ---------- p5.brush Painting Wrapper ----------
function paint(pts, o = {}) {
  if (o.wash || o.fill || o.hatch) {
    if (o.wash) brush.wash(o.wash, o.washOp ?? 255);
    else brush.noWash();

    if (o.fill) {
      brush.fill(o.fill, o.fillOp ?? 175);
      brush.fillBleed(o.bleed ?? 0.12);
      brush.fillTexture(o.tex ?? 0.45, o.border ?? 0.4);
    } else {
      brush.noFill();
    }

    if (o.hatch) {
      brush.hatch(o.hatch.d || 30, o.hatch.a || 0, o.hatch.o || { rand: 0.15 });
      brush.hatchStyle(o.hatch.b || 'HB', o.hatch.c || PAL.ink, o.hatch.w || 1);
    } else {
      brush.noHatch();
    }

    brush.noStroke();
    if (o.curv) {
      brush.beginShape(o.curv);
      for (const p of pts) brush.vertex(p[0], p[1]);
      brush.endShape(true);
    } else {
      brush.polygon(pts);
    }
  }

  // Ink outline
  if (o.ink !== null) {
    brush.noWash(); brush.noFill(); brush.noHatch();
    brush.set(o.br || 'ink', o.ink || PAL.ink, o.sw ?? 1);
    brush.beginShape(o.curv || 0);
    for (const p of pts) brush.vertex(p[0], p[1]);
    brush.endShape(true);
  }
}

function inkLine(pts, sw = 1, col = PAL.ink, br = 'ink', curv = 0.5) {
  brush.noFill(); brush.noWash(); brush.noHatch();
  brush.set(br, col, sw);
  brush.spline(pts, curv);
}

// ---------- Lettering & Typography System ----------
let LETTERS = [], SUBTITLES = null;

function letter(txt, x, y, size, color, o = {}) {
  if (CAM && !o.screen) {
    [x, y] = toScreen(x, y);
    size *= CAM.zoom;
    o = { ...o, rot: (o.rot || 0) + CAM.rot };
    if (o.font) o.font = o.font.replace(/(\d+(\.\d+)?)px/, (m, v) => (v * CAM.zoom) + 'px');
  }
  LETTERS.push({ txt, x, y, size, color, ...o });
}

function sfxLabel(txt, x, y, size, color, age, o = {}) {
  const life = o.life ?? 0.8;
  if (age < 0 || age > life) return;
  const pop = backOut(clamp(age * 5));
  letter(txt, x, y, size * pop, color, {
    rot: (o.rot ?? -0.06) + Math.sin(age * 25) * 0.04 * (1 - age / life),
    alpha: 1 - seg(age, life - 0.2, life),
    stroke: o.stroke || PAL.cream,
    ink: true,
    font: `${size}px "Permanent Marker", cursive`,
    ...o
  });
}

function drawLetters(c) {
  for (const L of LETTERS) {
    const k = L.pop != null ? backOut(L.pop) : 1;
    if (k <= 0.01) continue;
    c.save();
    c.translate(L.x, L.y);
    c.rotate(L.rot || 0);
    c.scale(k, k);
    c.globalAlpha = L.alpha ?? 1;

    c.font = L.font || `${L.size}px "Permanent Marker", "Shantell Sans", sans-serif`;
    c.textAlign = L.align || 'center';
    c.textBaseline = 'middle';

    // Drop shadow
    if (L.ink !== false) {
      c.fillStyle = L.shadowColor || 'rgba(25, 20, 28, 0.85)';
      const sOff = L.size * 0.05;
      c.fillText(L.txt, sOff, sOff);
    }

    // Thick papercut stroke outline
    if (L.stroke) {
      c.lineJoin = 'round';
      c.lineWidth = L.size * (L.strokeWidthMul || 0.16);
      c.strokeStyle = L.stroke;
      c.strokeText(L.txt, 0, 0);
    }

    // Main fill
    c.fillStyle = L.color;
    c.fillText(L.txt, 0, 0);
    c.restore();
  }
}

function flushLetters() {
  if (!LETTERS.length) return;
  letG.clear();
  drawLetters(letG.drawingContext);
  LETTERS = [];

  push();
  resetMatrix();
  translate(-W / 2, -H / 2);
  // Force p5.brush WebGL composite flush
  brush.noStroke(); brush.noHatch(); brush.noWash();
  brush.fill('#000000', 1); brush.fillBleed(0); brush.fillTexture(0, 0);
  brush.polygon([[-50, -50], [-40, -50], [-40, -40]]);
  brush.noFill();
  image(letG, 0, 0);
  pop();
}

// ---------- Procedural Xuan Mulberry Paper Background ----------
function lcg(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function makePaper() {
  const g = createGraphics(W, H);
  g.pixelDensity(1);
  const c = g.drawingContext, rnd = lcg(42);

  // Base warm tea-toned mulberry wash
  c.fillStyle = PAL.paper;
  c.fillRect(0, 0, W, H);

  // Organic watercolor tea stains / blooms
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H;
    const r = 160 + rnd() * 450;
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.04 + rnd() * 0.04;
    gr.addColorStop(0, `rgba(180, 140, 95, ${a})`);
    gr.addColorStop(0.6, `rgba(195, 160, 115, ${a * 0.4})`);
    gr.addColorStop(1, 'rgba(210, 185, 145, 0)');
    c.fillStyle = gr;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  // Mulberry botanical bark fibers (curved organic hairs)
  c.lineWidth = 1.2;
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * W, y = rnd() * H;
    const len = 10 + rnd() * 40;
    const a = rnd() * TAU;
    const curveOffset = (rnd() - 0.5) * 20;
    c.strokeStyle = `rgba(125, 95, 60, ${0.03 + rnd() * 0.07})`;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(
      x + Math.cos(a + 0.5) * len * 0.5 + curveOffset,
      y + Math.sin(a + 0.5) * len * 0.5 + curveOffset,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len
    );
    c.stroke();
  }

  // Flecks of gold/bronze foil in luxury imperial paper
  for (let i = 0; i < 120; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1.5 + rnd() * 2.5;
    c.fillStyle = `rgba(220, 170, 70, ${0.08 + rnd() * 0.14})`;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  return g;
}

// Procedural mulberry grain & vignette overlay
function makeGrain() {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d'), rnd = lcg(88);
  const id = c.createImageData(W, H), d = id.data;

  for (let i = 0; i < d.length; i += 4) {
    const v = 255 - (rnd() < 0.6 ? rnd() * rnd() * 32 : 0);
    d[i] = v;
    d[i + 1] = v - 1;
    d[i + 2] = v - 3;
    d[i + 3] = 255;
  }
  c.putImageData(id, 0, 0);

  // Radial paper vignette: darker along 9:16 borders
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(255, 255, 255, 0)');
  g.addColorStop(1, 'rgba(120, 90, 60, 0.42)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  return cv;
}

// ---------- Custom Calligraphy & Ink Brushes ----------
function defineBrushes() {
  // Heavy Chinese calligraphy sumi brush
  brush.add('ink', {
    type: 'default',
    weight: 6,
    scatter: 0.2,
    sharpness: 0.85,
    grain: 45,
    opacity: 240,
    spacing: 0.18,
    pressure: [1.25, 0.7],
    rotate: 'natural',
    noise: 0.14
  });

  // Fine detail hair brush for linework and radicals
  brush.add('inkfine', {
    type: 'default',
    weight: 2.8,
    scatter: 0.12,
    sharpness: 0.9,
    grain: 35,
    opacity: 235,
    spacing: 0.18,
    pressure: [1.1, 0.85],
    rotate: 'natural',
    noise: 0.08
  });

  // Dry rough horsehair brush for ancient stone & frayed fabric edges
  brush.add('dry', {
    type: 'default',
    weight: 16,
    scatter: 3.5,
    sharpness: 0.35,
    grain: 8,
    opacity: 95,
    spacing: 0.55,
    pressure: [1.1, 0.5],
    rotate: 'natural',
    noise: 0.45
  });
}

// ---------- Canvas & Global Setup ----------
let T = 0, paperG = null, grainC = null, letG = null, outC = null, outX = null;

async function setup() {
  createCanvas(W, H, WEBGL);
  pixelDensity(1);
  noLoop();

  brush.scaleBrushes(5.5);
  defineBrushes();

  paperG = makePaper();
  grainC = makeGrain();
  letG = createGraphics(W, H);
  letG.pixelDensity(1);

  outC = document.getElementById('out');
  outX = outC.getContext('2d');

  // Load custom typography
  await Promise.all([
    document.fonts.load('100px "Permanent Marker"'),
    document.fonts.load('800 60px "Shantell Sans"'),
    document.fonts.load('120px "Ma Shan Zheng"'),
    document.fonts.load('80px "ZCOOL KuaiLe"'),
    document.fonts.load('900 80px "Noto Serif SC"')
  ]);

  if (window.onSetupReady) {
    await window.onSetupReady();
  }

  window.ready = true;
  if (!location.search.includes('render')) initStudioUI();
}

function draw() {
  if (!window.ready) return;
  LETTERS = [];
  CAM = null;

  push();
  translate(-W / 2, -H / 2);
  // 12 FPS boiling linework seed
  randomSeed(1000 + Math.floor(T * BOIL));
  noiseSeed(77);

  // Background mulberry paper
  image(paperG, 0, 0);

  // Paint the active scene
  drawTimeline(T);
  pop();
}

function composite(t) {
  const c = outX;
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.drawImage(drawingContext.canvas, 0, 0, W, H);

  // Draw floating lettering and calligraphy titles
  drawLetters(c);

  // Multiply physical paper grain + subtle vignette
  c.globalCompositeOperation = 'multiply';
  c.drawImage(grainC, 0, 0);
  c.globalCompositeOperation = 'source-over';
}

window.renderAt = async (t, type = 'image/jpeg', q = 0.94) => {
  T = t;
  await redraw();
  composite(t);
  return outC.toDataURL(type, q);
};

// Contact sheet for rapid multi-frame inspection
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round((w * 16) / 9);
  const rows = Math.ceil(times.length / cols);
  const sc = document.createElement('canvas');
  sc.width = cols * w;
  sc.height = rows * h;
  const c = sc.getContext('2d');
  const ms = [];

  for (let i = 0; i < times.length; i++) {
    const t0 = performance.now();
    T = times[i];
    await redraw();
    composite(times[i]);
    ms.push(Math.round(performance.now() - t0));

    const x = (i % cols) * w;
    const y = Math.floor(i / cols) * h;
    c.drawImage(outC, x, y, w, h);

    // Time stamp tag
    c.fillStyle = 'rgba(25, 20, 28, 0.78)';
    c.fillRect(x + 10, y + 10, 100, 32);
    c.fillStyle = '#FFFDF5';
    c.font = 'bold 18px "Shantell Sans", sans-serif';
    c.fillText(times[i].toFixed(2) + 's', x + 20, y + 32);
  }
  return { url: sc.toDataURL('image/jpeg', 0.88), ms };
};

function initStudioUI() {
  const scrub = document.getElementById('scrub');
  const tt = document.getElementById('tt');
  let busy = false, want = null;

  const update = async () => {
    if (busy) return;
    busy = true;
    while (want != null) {
      const t = want;
      want = null;
      const t0 = performance.now();
      await window.renderAt(t);
      const dt = Math.round(performance.now() - t0);
      tt.textContent = `${t.toFixed(2)}s / ${DUR}s  (${dt}ms)`;
    }
    busy = false;
  };

  scrub.addEventListener('input', () => {
    want = +scrub.value;
    update();
  });

  want = +(new URLSearchParams(location.search).get('t') || 0);
  scrub.value = want;
  update();
}

window.step = s => {
  const scrub = document.getElementById('scrub');
  scrub.value = Math.max(0, Math.min(DUR, +scrub.value + s));
  scrub.dispatchEvent(new Event('input'));
};

let playing = false, playInterval = null;
window.togglePlay = () => {
  playing = !playing;
  if (playing) {
    playInterval = setInterval(() => {
      const scrub = document.getElementById('scrub');
      if (+scrub.value >= DUR) {
        scrub.value = 0;
      } else {
        scrub.value = (+scrub.value + 0.1).toFixed(2);
      }
      scrub.dispatchEvent(new Event('input'));
    }, 100);
  } else {
    clearInterval(playInterval);
  }
};
