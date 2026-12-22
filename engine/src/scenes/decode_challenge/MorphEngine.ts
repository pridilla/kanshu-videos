// MorphEngine.ts
// High-precision 2D Canvas Cubic Spline & Variable-Width Calligraphic Brush Morphing Engine

export interface Pt {
  x: number;
  y: number;
}

export interface TaperedStroke {
  points: Pt[];
  widths: number[]; // Half-width at each control point
  color?: string;
}

export const clamp = (v: number, min = 0, max = 1): number =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const easeInOutCubic = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutCubic = (t: number): number => {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
};

export const easeOutBack = (t: number, overshoot = 1.45): number => {
  const c = clamp(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const c1 = overshoot;
  const c3 = c1 + 1;
  return Math.max(0, 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2));
};

export const easeOutQuart = (t: number): number => {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 4);
};

// Deterministic pseudo-random hash in [0, 1]
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

// Evaluate Catmull-Rom spline at parameter u in [0, 1] across a list of control points
export function evalSplinePt(pts: Pt[], u: number): Pt {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];
  const c = clamp(u, 0, 1);
  const segs = pts.length - 1;
  const scaled = c * segs;
  const idx = Math.min(segs - 1, Math.floor(scaled));
  const f = scaled - idx;

  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[Math.min(pts.length - 1, idx + 1)];
  const p3 = pts[Math.min(pts.length - 1, idx + 2)];

  const f2 = f * f;
  const f3 = f2 * f;

  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * f +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * f2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * f3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * f +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * f2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * f3);

  return { x, y };
}

export function evalArrayScalar(arr: number[], u: number): number {
  if (arr.length === 0) return 1;
  if (arr.length === 1) return arr[0];
  const c = clamp(u, 0, 1);
  const scaled = c * (arr.length - 1);
  const i = Math.min(arr.length - 2, Math.floor(scaled));
  const f = scaled - i;
  return lerp(arr[i], arr[i + 1], f);
}

// Renders a smooth, variable-width calligraphic brush stroke along a spline,
// morphing seamlessly between strokeA (illustration part) and strokeB (Hanzi stroke)
export function drawMorphingBrushStroke(
  ctx: CanvasRenderingContext2D,
  strokeA: TaperedStroke,
  strokeB: TaperedStroke,
  morphT: number,
  options: {
    color?: string | CanvasGradient;
    glowColor?: string;
    glowBlur?: number;
    alpha?: number;
    samples?: number;
    boilFrame?: number;
    boilAmount?: number;
    seed?: number;
  } = {}
) {
  const {
    color = '#FFF8EB',
    glowColor,
    glowBlur = 0,
    alpha = 1,
    samples = 44,
    boilFrame = 0,
    boilAmount = 1.2,
    seed = 1,
  } = options;

  if (alpha <= 0.005) return;

  const leftPts: Pt[] = [];
  const rightPts: Pt[] = [];
  const centers: Pt[] = [];
  const radii: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const ptA = evalSplinePt(strokeA.points, u);
    const ptB = evalSplinePt(strokeB.points, u);
    const wA = evalArrayScalar(strokeA.widths, u);
    const wB = evalArrayScalar(strokeB.widths, u);

    // Subtle organic arc during mid-morph
    const midArc = Math.sin(clamp(morphT) * Math.PI) * Math.sin(u * Math.PI) * 8;
    const boilNoise =
      boilAmount > 0
        ? (hash(seed * 73 + i * 19 + boilFrame * 101) - 0.5) * 2 * boilAmount
        : 0;

    const x = lerp(ptA.x, ptB.x, morphT) + boilNoise;
    const y = lerp(ptA.y, ptB.y, morphT) - midArc * 0.4 + boilNoise;
    const w = Math.max(0.5, lerp(wA, wB, morphT));

    centers.push({ x, y });
    radii.push(w);
  }

  for (let i = 0; i <= samples; i++) {
    const pPrev = centers[Math.max(0, i - 1)];
    const pNext = centers[Math.min(samples, i + 1)];
    let dx = pNext.x - pPrev.x;
    let dy = pNext.y - pPrev.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;

    const nx = -dy;
    const ny = dx;
    const r = radii[i];
    const c = centers[i];

    leftPts.push({ x: c.x + nx * r, y: c.y + ny * r });
    rightPts.push({ x: c.x - nx * r, y: c.y - ny * r });
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  if (glowColor && glowBlur > 0) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;
  }
  ctx.fillStyle = color;

  ctx.beginPath();
  // Start cap
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i <= samples; i++) {
    ctx.lineTo(leftPts[i].x, leftPts[i].y);
  }
  // Rounded tip at end
  const endC = centers[samples];
  const endR = radii[samples];
  ctx.arc(
    endC.x,
    endC.y,
    endR,
    Math.atan2(leftPts[samples].y - endC.y, leftPts[samples].x - endC.x),
    Math.atan2(rightPts[samples].y - endC.y, rightPts[samples].x - endC.x),
    false
  );
  for (let i = samples; i >= 0; i--) {
    ctx.lineTo(rightPts[i].x, rightPts[i].y);
  }
  // Rounded cap at start
  const startC = centers[0];
  const startR = radii[0];
  ctx.arc(
    startC.x,
    startC.y,
    startR,
    Math.atan2(rightPts[0].y - startC.y, rightPts[0].x - startC.x),
    Math.atan2(leftPts[0].y - startC.y, leftPts[0].x - startC.x),
    false
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Draw a single tapered calligraphic spline
export function drawTaperedSpline(
  ctx: CanvasRenderingContext2D,
  stroke: TaperedStroke,
  options: {
    color?: string | CanvasGradient;
    glowColor?: string;
    glowBlur?: number;
    alpha?: number;
    samples?: number;
    boilFrame?: number;
    boilAmount?: number;
    seed?: number;
  } = {}
) {
  drawMorphingBrushStroke(ctx, stroke, stroke, 0, options);
}

// Draw crisp authentic calligraphic character overlay with ink bloom
export function drawCalligraphicGlyph(
  ctx: CanvasRenderingContext2D,
  char: string,
  x: number,
  y: number,
  size: number,
  options: {
    color?: string;
    glowColor?: string;
    glowBlur?: number;
    alpha?: number;
    scaleX?: number;
    scaleY?: number;
    rotation?: number;
  } = {}
) {
  const {
    color = '#FFFDF9',
    glowColor = 'rgba(255, 200, 87, 0.55)',
    glowBlur = 32,
    alpha = 1,
    scaleX = 1,
    scaleY = 1,
    rotation = 0,
  } = options;

  if (alpha <= 0.005) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);

  ctx.font = `900 ${Math.round(size)}px "Songti SC", "Kaiti SC", "STSong", "Noto Serif SC", "PingFang SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (glowBlur > 0) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;
  }
  ctx.fillStyle = color;
  ctx.fillText(char, 0, 0);

  // Second crisp pass for maximum core contrast
  ctx.shadowBlur = 0;
  ctx.fillText(char, 0, 0);

  ctx.restore();
}
