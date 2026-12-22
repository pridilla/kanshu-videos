// core.js: Vertical 9:16 (1080x1920) Zdog 3D + 2D Hybrid Canvas Engine,
// Kanshu brand palette, spring/easing helpers, volumetric glow halos, and deterministic frame capture.

const W = 1080, H = 1920, FPS = 24;
const DUR = PROJECT.duration;
const TAU = Zdog.TAU;
window.DURATION = DUR;
window.LOOPS = {};

// Kanshu Core Brand + Zdog 3D Diorama Palette
const PAL = {
  skyTop: '#0A1024',
  skyMid: '#152244',
  skyBot: '#243763',
  paper: '#FAF6F0',
  cream: '#FFFDF9',
  page: '#FBF5EA',
  pageShade: '#EADBC5',
  pageEdge: '#D6C2A5',
  ink: '#4A3733',
  inkDk: '#241816',
  coral: '#FF6F59',
  coralLt: '#FFE0DA',
  coralDk: '#D14530',
  coralDeep: '#9E2B1B',
  teal: '#00B8CD',
  tealLt: '#D8F4F8',
  tealDk: '#008197',
  tealDeep: '#005666',
  gold: '#FACC15',
  goldWarm: '#F59E0B',
  goldLt: '#FEF08A',
  goldDk: '#B45309',
  brickFront: '#CB5C42',
  brickRight: '#E07256',
  brickLeft: '#9E3E28',
  brickDk: '#782917',
  slateFront: '#334155',
  slateLeft: '#1E293B',
  slateRight: '#475569',
  stone: '#D6CFC2',
  stoneDk: '#A89F91',
  sage: '#4D8B63',
  sageLt: '#6EB084',
  sageDk: '#2D5A3E',
  woodTop: '#C98E60',
  woodFront: '#A66D42',
  woodDk: '#784927',
  taupe: '#BEA6A1',
};

// ---------- math & time ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeIn = (x) => { x = clamp(x); return x * x * x; };
const easeOut = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const easeBack = (x, k = 1.6) => { x = clamp(x) - 1; return 1 + x * x * ((k + 1) * x + k); };
const spring = (t, t0, freq = 13, damp = 6) => {
  const dt = t - t0;
  return dt <= 0 ? 0 : 1 - Math.exp(-damp * dt) * Math.cos(freq * dt);
};
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- atmospheric glow helper ----------
function drawGlow(ctx, x, y, r, colInner, colOuter = 'rgba(250, 204, 21, 0)') {
  if (r <= 1) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colInner);
  g.addColorStop(1, colOuter);
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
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

// ---------- subtle tactile grain texture (cached once) ----------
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
    const v = 128 + (hash(i * 0.25) - 0.5) * 26;
    d[i] = v;
    d[i + 1] = v - 2;
    d[i + 2] = v - 5;
    d[i + 3] = 14;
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
  ctx.clearRect(0, 0, W, H);

  for (const s of SCENES) {
    if (t >= s.t0 && t <= s.t1 + 0.001) {
      s.fn(t, ctx, out);
    }
  }

  // Subtle tactile warm film grain overlay
  ctx.drawImage(getGrainCanvas(), 0, 0);
}

window.renderAt = (t, type = 'image/jpeg', q = 0.92) => {
  renderFrame(t);
  const out = document.getElementById('out');
  return out.toDataURL(type, q);
};

window.gpuInfo = () => 'Canvas2D + Zdog 3D Engine';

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
  sctx.fillStyle = '#070C1D';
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

    // Timestamp badge on each cell
    sctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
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
