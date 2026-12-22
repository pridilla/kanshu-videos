// timeline.js: scene registry, brush wipe transitions, and dynamic kinetic subtitles

const SCENES = [];
function registerScene(name, start, end, drawFn) {
  SCENES.push({ name, start, end, drawFn });
  SCENES.sort((a, b) => a.start - b.start);
}

// Scene transition brush wipes at major act breaks
const WIPES = [4.5, 12.0, 19.5];
const WIPE_TR = 0.26;

function drawTimeline(t) {
  const scene = SCENES.find(s => t >= s.start && t < s.end) || SCENES[SCENES.length - 1];
  if (scene) {
    scene.drawFn(t, t - scene.start, scene.end - scene.start);
    CAM = null;
  }
  flushLetters();

  // Draw scene wipe transitions
  WIPES.forEach((b, j) => {
    if (Math.abs(t - b) < WIPE_TR) {
      brushWipe((t - (b - WIPE_TR)) / (2 * WIPE_TR), j);
    }
  });
}

// Sweeping Chinese calligraphy brush wipe
const WIPE_COLORS = [
  [PAL.cinnabar, PAL.terracotta],
  [PAL.ink, PAL.indigo],
  [PAL.gold, PAL.cinnabar]
];

function brushWipe(p, idx) {
  const [c1, c2] = WIPE_COLORS[idx % WIPE_COLORS.length];
  const n = 6;
  const swH = (H + 400) / n;

  push();
  translate(W / 2, H / 2);
  rotate(-0.08);
  translate(-W / 2, -H / 2);

  for (let i = 0; i < n; i++) {
    const y0 = -200 + i * swH;
    const d = [0, 0.12, 0.05, 0.16, 0.08, 0.14][i];
    const q = p < 0.5 ? easeOut(clamp((p * 2 - d) / (1 - d))) : ease(clamp(((p - 0.5) * 2 - d) / (1 - d)));
    const x0 = p < 0.5 ? -250 : lerp(-250, W + 350, q);
    const x1 = p < 0.5 ? lerp(-250, W + 350, q) : W + 350;

    if (x1 - x0 < 30) continue;

    const pts = [];
    for (let k = 0; k <= 8; k++) pts.push([lerp(x0, x1, k / 8), y0 + Math.sin(k * 0.9 + i) * 16 + jit(6)]);
    for (let k = 1; k < 8; k++) pts.push([x1 + 35 * hash(i * 17 + k), y0 + (swH * k) / 8]);
    for (let k = 8; k >= 0; k--) pts.push([lerp(x0, x1, k / 8), y0 + swH + Math.sin(k * 0.8 + i * 2) * 16 + jit(6)]);
    if (p >= 0.5) for (let k = 7; k > 0; k--) pts.push([x0 - 35 * hash(i * 23 + k), y0 + (swH * k) / 8]);

    paint(pts, {
      wash: i % 2 === 0 ? c1 : c2,
      washOp: 255,
      fill: i % 2 === 0 ? c2 : c1,
      fillOp: 75,
      bleed: 0.08,
      tex: 0.8,
      border: 0.6,
      ink: null
    });
  }
  pop();
}

// Dynamic Kinetic Subtitles at the bottom (y ≈ 1720)
function drawDynamicSubtitles(c, t) {
  // Find current word
  let activeWordIdx = -1;
  for (let i = 0; i < WORDS.length; i++) {
    if (t >= WORDS[i].start && t <= WORDS[i].end) {
      activeWordIdx = i;
      break;
    }
  }

  // Find window of 4-6 words around active word for sentence context
  if (activeWordIdx === -1) {
    // If between words, find closest recent word
    for (let i = 0; i < WORDS.length; i++) {
      if (t >= WORDS[i].start) activeWordIdx = i;
    }
  }

  if (activeWordIdx === -1) return;

  // Group by rough sentences / punctuation
  let startIdx = Math.max(0, activeWordIdx - 3);
  let endIdx = Math.min(WORDS.length - 1, activeWordIdx + 3);

  // Measure and layout words
  c.save();
  const subY = 1730;

  // Organic floating kinetic typography (No boring subtitle box)
  // Active words have calligraphic presence and warm drop shadow

  // Calculate total width of phrase
  c.font = '800 38px "Shantell Sans", sans-serif';
  let totalW = 0;
  const wordMetrics = [];

  for (let i = startIdx; i <= endIdx; i++) {
    const w = WORDS[i].word;
    const isHanzi = /[\u4e00-\u9fa5]/.test(w);
    if (isHanzi) {
      c.font = 'bold 44px "Ma Shan Zheng", "Noto Serif SC", serif';
    } else {
      c.font = '800 38px "Shantell Sans", sans-serif';
    }
    const width = c.measureText(w).width;
    wordMetrics.push({ word: w, width, isHanzi, idx: i });
    totalW += width + 14;
  }

  // Render centered phrase
  let curX = (W - totalW) / 2;
  for (const wm of wordMetrics) {
    const isActive = wm.idx === activeWordIdx;

    if (isActive) {
      // Warm glowing pill behind active word
      const pillPad = 12;
      const k = clamp((t - WORDS[wm.idx].start) / 0.12);
      const popScale = backOut(k);

      c.save();
      c.translate(curX + wm.width / 2, subY);
      c.scale(popScale, popScale);

      c.fillStyle = wm.isHanzi ? PAL.cinnabar : PAL.gold;
      c.beginPath();
      c.roundRect(-wm.width / 2 - pillPad, -34, wm.width + pillPad * 2, 68, 16);
      c.fill();

      // Active word text in crisp contrasting white
      if (wm.isHanzi) {
        c.font = 'bold 46px "Ma Shan Zheng", "Noto Serif SC", serif';
      } else {
        c.font = '800 40px "Shantell Sans", sans-serif';
      }
      c.fillStyle = '#FFFDF5';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(wm.word, 0, 0);
      c.restore();
    } else {
      // Inactive context word
      if (wm.isHanzi) {
        c.font = 'bold 42px "Ma Shan Zheng", "Noto Serif SC", serif';
        c.fillStyle = PAL.cinnabarDk;
      } else {
        c.font = '800 36px "Shantell Sans", sans-serif';
        c.fillStyle = 'rgba(35, 31, 32, 0.72)';
      }
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(wm.word, curX, subY);
    }

    curX += wm.width + 14;
  }

  c.restore();
}
