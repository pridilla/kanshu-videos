// timeline.js: Scene registration, p5/WebGL setup, async redraw() + composite(), and contact-sheet/strip inspector.

const SCENES = [];
const LOOPS = {};
const scene = (t0, t1, fn) => SCENES.push({ t0, t1, fn });

function drawScene(t) {
  for (const s of SCENES) {
    if (t >= s.t0 && t < s.t1) s.fn(t, t - s.t0, (t - s.t0) / (s.t1 - s.t0));
  }
}

let paperTex, grainTex, glCanvas, outCanvas, octx, markerFont;
const RENDER = location.search.includes('render');

function preload() {
  markerFont = loadFont(MARKER_URL);
}

function defineBrushes() {
  brush.scaleBrushes(4.2);
  brush.add('ink', {
    type: 'default', weight: 4.2, scatter: 0.22, sharpness: 0.82, grain: 38,
    opacity: 235, spacing: 0.2, pressure: [1.15, 0.75], rotate: 'natural', noise: 0.14
  });
  brush.add('inkfine', {
    type: 'default', weight: 2.3, scatter: 0.14, sharpness: 0.86, grain: 40,
    opacity: 230, spacing: 0.2, pressure: [1.1, 0.8], rotate: 'natural', noise: 0.10
  });
  brush.add('charcoal', {
    type: 'default', weight: 5.8, scatter: 0.40, sharpness: 0.65, grain: 26,
    opacity: 220, spacing: 0.22, pressure: [1.2, 0.7], rotate: 'natural', noise: 0.22
  });
}

async function setup() {
  const c = createCanvas(W, H, WEBGL);
  pixelDensity(1);
  noLoop();
  glCanvas = c.elt;
  defineBrushes();
  paperTex = makePaper();
  grainTex = makeGrain();
  outCanvas = document.getElementById('out');
  octx = outCanvas.getContext('2d');

  if (document.fonts) {
    await document.fonts.ready;
  }
  window.ready = true;

  if (!RENDER) {
    const scrub = document.getElementById('scrub'), tt = document.getElementById('tt');
    const len = () => window.LOOP ? window.LOOP.len : DUR;
    scrub.max = len();
    let busy = false, want = 0;
    const go = async () => {
      if (busy) return;
      busy = true;
      while (want !== null) {
        const t = want; want = null;
        const t0 = performance.now();
        await window.renderAt(t);
        tt.textContent = `t = ${t.toFixed(2)}s / ${len()}s  (f ${Math.round(t * FPS)}) · ${Math.round(performance.now() - t0)} ms`;
      }
      busy = false;
    };
    scrub.oninput = () => { want = +scrub.value; go(); };
    go();
  }
}

let lastBoil = -1;
function draw() {
  if (!window.ready) return;
  const b = Math.floor(T * BOIL);
  if (b !== lastBoil) {
    lastBoil = b;
    brush.seed(b * 997 + 13);
  }
  noiseSeed(77);
  boilSeed('frame');
  frameGlows = [];
  frameOverlays = [];
  wipeAlpha = 1;
  CAM = { on: false, x: W / 2, y: H / 2, z: 1, r: 0 };

  push();
  translate(-W / 2, -H / 2);
  image(paperTex, 0, 0);
  if (window.LOOP) window.LOOP.draw(T % window.LOOP.len);
  else drawScene(T);
  flushBrush();
  pop();
}

function composite() {
  // 1. Base WebGL canvas (paper + p5.brush washes + hatches + boiling ink lines)
  octx.globalCompositeOperation = 'source-over';
  octx.globalAlpha = 1;
  octx.drawImage(glCanvas, 0, 0, W, H);

  // 2. Crisp 2D typography & book passages using exact uModelMatrix from WebGL!
  if (wipeAlpha > 0.01) {
    frameOverlays.sort((a, b) => a.z - b.z);
    for (const ov of frameOverlays) {
      octx.save();
      octx.globalAlpha = wipeAlpha;
      const m = ov.m;
      octx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      ov.fn(octx);
      octx.restore();
    }
  }

  // 3. Soft additive sunlight & magic glows
  octx.save();
  octx.globalCompositeOperation = 'screen';
  for (const [x, y, r, col, a] of frameGlows) {
    if (a <= 0.005 || r <= 1) continue;
    const c = color(col);
    const g = octx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${red(c)},${green(c)},${blue(c)},${clamp(a)})`);
    g.addColorStop(0.5, `rgba(${red(c)},${green(c)},${blue(c)},${clamp(a * 0.35)})`);
    g.addColorStop(1, `rgba(${red(c)},${green(c)},${blue(c)},0)`);
    octx.fillStyle = g;
    octx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  octx.restore();

  // 4. Multiplied paper grain + warm storybook vignette over the entire composite
  octx.save();
  octx.globalCompositeOperation = 'multiply';
  octx.drawImage(grainTex, 0, 0);
  octx.restore();
}

window.renderAt = async (t, type = 'image/png', q = 0.92) => {
  T = t;
  await redraw();
  composite();
  return outCanvas.toDataURL(type, q);
};
window.gpuInfo = () => {
  const gl = glCanvas.getContext('webgl2') || glCanvas.getContext('webgl');
  const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown';
};
window.renderSheet = async (times, cols = 4, tw = 360, crop = null, cropAt = null) => {
  const [ , , cw, ch] = crop || cropAt || [0, 0, W, H];
  const th = Math.round(tw * ch / cw), rows = Math.ceil(times.length / cols);
  const sc = document.createElement('canvas');
  sc.width = cols * tw;
  sc.height = rows * th;
  const sctx = sc.getContext('2d'), ms = [];
  sctx.font = `bold ${Math.max(12, Math.round(tw * 0.042))}px monospace`;
  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    const t0 = performance.now();
    T = t;
    await redraw();
    composite();
    ms.push(Math.round(performance.now() - t0));
    let [cx, cy] = crop || [0, 0];
    if (cropAt) {
      const ev = v => typeof v === 'number' ? v : Function('t', `return (${v})`)(t);
      const wx = ev(cropAt[0]), wy = ev(cropAt[1]);
      const [sx, sy] = CAM.on ? camScreen(wx, wy) : [wx, wy];
      cx = clamp(Math.round(sx - cw / 2), 0, W - cw);
      cy = clamp(Math.round(sy - ch / 2), 0, H - ch);
    }
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    sctx.drawImage(outCanvas, cx, cy, cw, ch, x, y, tw, th);
    const lbl = `${t.toFixed(2)}s f${Math.round(t * FPS)}`;
    sctx.fillStyle = 'rgba(51,36,33,0.75)';
    sctx.fillRect(x + 6, y + 6, sctx.measureText(lbl).width + 12, Math.round(tw * 0.062));
    sctx.fillStyle = '#FFFDF9';
    sctx.fillText(lbl, x + 12, y + 6 + Math.round(tw * 0.046));
  }
  return { url: sc.toDataURL('image/jpeg', 0.90), ms };
};
