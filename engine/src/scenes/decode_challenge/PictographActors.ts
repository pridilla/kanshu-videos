// PictographActors.ts
// V2 Studio-Grade 2D Canvas Pictograph-to-Hanzi Morphing Actors & Panoramic Diorama
// Combines rich multi-layered vector illustrations -> variable-width spline morphing -> razor-sharp Songti SC calligraphic lock

import {
  TaperedStroke,
  clamp,
  lerp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  hash,
  drawMorphingBrushStroke,
  drawTaperedSpline,
  drawCalligraphicGlyph,
} from './MorphEngine';

// Draw atmospheric background with radial light bloom, god-rays, and floating particles
export function drawStageAtmosphere(
  ctx: CanvasRenderingContext2D,
  frame: number,
  palette: {
    bgTop: string;
    bgBottom: string;
    glowColor: string;
    particleColor: string;
    rayColor?: string;
  },
  focalX = 540,
  focalY = 860
) {
  const W = 1080;
  const H = 1920;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const radGrad = ctx.createRadialGradient(focalX, focalY, 20, focalX, focalY, 580);
  radGrad.addColorStop(0, palette.glowColor);
  radGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, W, H);

  if (palette.rayColor) {
    ctx.save();
    ctx.fillStyle = palette.rayColor;
    for (let i = 0; i < 4; i++) {
      const drift = Math.sin(frame * 0.02 + i * 1.7) * 35;
      const rx = 200 + i * 220 + drift;
      ctx.beginPath();
      ctx.moveTo(rx - 90, 0);
      ctx.lineTo(rx + 60, 0);
      ctx.lineTo(rx + 340, H);
      ctx.lineTo(rx + 110, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = palette.particleColor;
  for (let i = 0; i < 34; i++) {
    const seedX = hash(i * 13.7 + 1);
    const seedY = hash(i * 29.3 + 2);
    const speed = 0.6 + hash(i * 7.1) * 1.4;
    const radius = 2.0 + hash(i * 19.9) * 4.5;
    const px = ((seedX * W + Math.sin(frame * 0.025 * speed + i) * 45) % W + W) % W;
    const py = ((seedY * H - frame * speed * 1.1) % H + H) % H;
    const pulse = 0.35 + 0.65 * Math.pow(Math.sin(frame * 0.05 + i * 2.1) * 0.5 + 0.5, 2);

    ctx.globalAlpha = pulse * 0.65;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawEnergyShockwave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number,
  color: string,
  maxRadius = 380
) {
  if (progress <= 0 || progress >= 1) return;
  const p = easeOutCubic(progress);
  const r = lerp(40, maxRadius, p);
  const alpha = (1 - p) * 0.85;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lerp(14, 2, p);
  ctx.shadowColor = color;
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// ACT 0: HOOK CELESTIAL PICTOGRAPH COMPASS WHEEL [Frames 0 - 275]
// Fills the lower-middle stage with a mesmerizing preview of the 4 elemental symbols
// ============================================================================
export function drawAct0HookWheel(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const cy = 1150;
  const fadeOut = clamp(1 - (frame - 245) / 28);
  const enter = easeOutBack(clamp(frame / 30), 1.25) * fadeOut;
  if (enter <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(cx, cy);
  ctx.scale(enter, enter);

  // Outer rotating celestial compass rings
  ctx.save();
  ctx.rotate(frame * 0.008);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 155, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 4 Elemental Pictograph Medallions (Tree, Traveler, Volcano, Eye)
  const nodes = [
    { angle: -Math.PI / 2, color: '#10B981', label: 'FOREST', char: '森' },
    { angle: 0, color: '#F59E0B', label: 'PERSON', char: '休' },
    { angle: Math.PI / 2, color: '#EF4444', label: 'VOLCANO', char: '火' },
    { angle: Math.PI, color: '#38BDF8', label: 'WATCH', char: '看' },
  ];

  for (let i = 0; i < 4; i++) {
    const a = nodes[i].angle + Math.sin(frame * 0.025) * 0.08;
    const nx = Math.cos(a) * 165;
    const ny = Math.sin(a) * 165;

    ctx.save();
    ctx.translate(nx, ny);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = nodes[i].color;
    ctx.lineWidth = 3;
    ctx.shadowColor = nodes[i].color;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Mini elemental icon inside each medallion
    if (i === 0) {
      // Mini emerald tree
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(0, -10, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-4, 4, 8, 22);
    } else if (i === 1) {
      // Mini golden traveler hat & figure
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.quadraticCurveTo(0, -24, 22, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(-12, 22);
      ctx.moveTo(0, 4);
      ctx.lineTo(12, 22);
      ctx.stroke();
    } else if (i === 2) {
      // Mini erupting volcano
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(-24, 20);
      ctx.lineTo(-8, -12);
      ctx.lineTo(8, -12);
      ctx.lineTo(24, 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, -16, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Mini golden eye
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.quadraticCurveTo(0, -18, 24, 0);
      ctx.quadraticCurveTo(0, 18, -24, 0);
      ctx.stroke();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Center emblem: 4 Pictographs -> 7 Characters
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '900 26px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('4 PICTURES', 0, -6);
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 20px "Inter", sans-serif';
  ctx.fillText('UNLOCK ALL 7', 0, 22);

  ctx.restore();
}

// ============================================================================
// ACT 1: 木 (Tree) -> 林 (Woods) -> 森 (Deep Forest) [Frames 305 - 734]
// ============================================================================
function drawBotanicalTreeIllustration(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  S: number,
  alpha: number,
  sway: number
) {
  if (alpha <= 0.01 || S <= 1) return;
  const sc = S / 220;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  // Back shadow canopy
  const foliageClusters = [
    { x: -115 * sc + sway * 0.7, y: -115 * sc, rx: 95 * sc, ry: 72 * sc, c: '#064E3B', rim: '#059669' },
    { x: 115 * sc + sway * 0.7, y: -118 * sc, rx: 95 * sc, ry: 72 * sc, c: '#064E3B', rim: '#059669' },
    { x: 0 + sway * 0.9, y: -215 * sc, rx: 120 * sc, ry: 85 * sc, c: '#065F46', rim: '#10B981' },
    { x: -75 * sc + sway * 1.0, y: -165 * sc, rx: 105 * sc, ry: 78 * sc, c: '#047857', rim: '#34D399' },
    { x: 75 * sc + sway * 1.0, y: -165 * sc, rx: 105 * sc, ry: 78 * sc, c: '#047857', rim: '#34D399' },
  ];

  for (const fc of foliageClusters) {
    ctx.fillStyle = fc.c;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(fc.x, fc.y, fc.rx, fc.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic Wooden Trunk & V-Forking Boughs + Spreading Roots (NO flat crossbar!)
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 4 * sc;
  ctx.beginPath();
  // Left root base
  ctx.moveTo(-185 * sc, 210 * sc);
  ctx.quadraticCurveTo(-75 * sc, 165 * sc, -36 * sc, 55 * sc);
  // Left trunk waist up to left bough fork
  ctx.quadraticCurveTo(-24 * sc, -25 * sc, -135 * sc + sway * 0.5, -105 * sc);
  ctx.lineTo(-115 * sc + sway * 0.5, -122 * sc);
  // Inner left fork to central upper bough
  ctx.quadraticCurveTo(-22 * sc, -65 * sc, -12 * sc + sway * 0.7, -185 * sc);
  ctx.lineTo(12 * sc + sway * 0.7, -185 * sc);
  // Inner right fork to right bough
  ctx.quadraticCurveTo(22 * sc, -65 * sc, 115 * sc + sway * 0.5, -122 * sc);
  ctx.lineTo(135 * sc + sway * 0.5, -105 * sc);
  // Right trunk waist down to right root base
  ctx.quadraticCurveTo(24 * sc, -25 * sc, 36 * sc, 55 * sc);
  ctx.quadraticCurveTo(75 * sc, 165 * sc, 185 * sc, 210 * sc);
  // Under-arch between roots
  ctx.quadraticCurveTo(65 * sc, 185 * sc, 0, 125 * sc);
  ctx.quadraticCurveTo(-65 * sc, 185 * sc, -185 * sc, 210 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Foreground sunlit canopy clusters
  const frontCanopy = [
    { x: -45 * sc + sway, y: -140 * sc, rx: 95 * sc, ry: 68 * sc, c: '#059669', rim: '#6EE7B7' },
    { x: 48 * sc + sway, y: -138 * sc, rx: 95 * sc, ry: 68 * sc, c: '#059669', rim: '#6EE7B7' },
    { x: 0 + sway * 1.1, y: -175 * sc, rx: 100 * sc, ry: 72 * sc, c: '#10B981', rim: '#A7F3D0' },
  ];
  for (const fc of frontCanopy) {
    ctx.fillStyle = fc.c;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(fc.x, fc.y, fc.rx, fc.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = fc.rim;
    ctx.lineWidth = 3 * sc;
    ctx.beginPath();
    ctx.ellipse(fc.x, fc.y - 4 * sc, fc.rx * 0.88, fc.ry * 0.8, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  ctx.restore();
}

export function getMuStrokes(
  cx: number,
  cy: number,
  S: number,
  isTreeForm: boolean,
  sway = 0
): TaperedStroke[] {
  const wScale = S / 220;
  if (isTreeForm) {
    return [
      {
        points: [
          { x: cx - 0.65 * S + sway * 0.5, y: cy - 0.52 * S },
          { x: cx - 0.25 * S + sway * 0.3, y: cy - 0.28 * S },
          { x: cx, y: cy - 0.18 * S },
          { x: cx + 0.25 * S + sway * 0.3, y: cy - 0.28 * S },
          { x: cx + 0.65 * S + sway * 0.5, y: cy - 0.52 * S },
        ],
        widths: [8 * wScale, 14 * wScale, 20 * wScale, 14 * wScale, 8 * wScale],
      },
      {
        points: [
          { x: cx + sway * 0.5, y: cy - 0.84 * S },
          { x: cx, y: cy - 0.25 * S },
          { x: cx, y: cy + 0.25 * S },
          { x: cx, y: cy + 0.72 * S },
        ],
        widths: [10 * wScale, 22 * wScale, 32 * wScale, 28 * wScale],
      },
      {
        points: [
          { x: cx - 0.08 * S, y: cy + 0.28 * S },
          { x: cx - 0.35 * S, y: cy + 0.68 * S },
          { x: cx - 0.84 * S, y: cy + 0.94 * S },
        ],
        widths: [24 * wScale, 16 * wScale, 4 * wScale],
      },
      {
        points: [
          { x: cx + 0.08 * S, y: cy + 0.28 * S },
          { x: cx + 0.35 * S, y: cy + 0.68 * S },
          { x: cx + 0.84 * S, y: cy + 0.94 * S },
        ],
        widths: [24 * wScale, 16 * wScale, 4 * wScale],
      },
    ];
  }

  return [
    {
      points: [
        { x: cx - 0.80 * S, y: cy - 0.22 * S },
        { x: cx, y: cy - 0.26 * S },
        { x: cx + 0.80 * S, y: cy - 0.30 * S },
      ],
      widths: [16 * wScale, 18 * wScale, 22 * wScale],
    },
    {
      points: [
        { x: cx, y: cy - 0.90 * S },
        { x: cx, y: cy },
        { x: cx, y: cy + 0.92 * S },
      ],
      widths: [24 * wScale, 20 * wScale, 16 * wScale],
    },
    {
      points: [
        { x: cx - 0.02 * S, y: cy - 0.22 * S },
        { x: cx - 0.38 * S, y: cy + 0.35 * S },
        { x: cx - 0.88 * S, y: cy + 0.78 * S },
      ],
      widths: [20 * wScale, 15 * wScale, 4 * wScale],
    },
    {
      points: [
        { x: cx + 0.02 * S, y: cy - 0.18 * S },
        { x: cx + 0.40 * S, y: cy + 0.36 * S },
        { x: cx + 0.90 * S, y: cy + 0.78 * S },
      ],
      widths: [16 * wScale, 24 * wScale, 5 * wScale],
    },
  ];
}

export function renderMuInstance(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  S: number,
  morphT: number,
  frame: number,
  options: {
    showCanopyGhost?: number;
    color?: string;
    glowColor?: string;
  } = {}
) {
  const sway = Math.sin(frame * 0.07) * 10 * (1 - morphT * 0.7);

  // 1. Rich botanical tree illustration fades out during morphT [0 -> 0.55]
  //    or remains as a subtle ghost silhouette if showCanopyGhost > 0
  const illustAlpha = Math.max(1 - clamp(morphT / 0.55), options.showCanopyGhost ?? 0);
  if (illustAlpha > 0.01) {
    drawBotanicalTreeIllustration(ctx, cx, cy, S, illustAlpha, sway);
  }

  // 2. Morphing brush splines active during transition [0.15 -> 0.88]
  const splineAlpha =
    morphT < 0.15
      ? clamp(morphT / 0.15)
      : morphT > 0.65
      ? clamp(1 - (morphT - 0.65) / 0.28)
      : 1;

  if (splineAlpha > 0.01) {
    const treeStrokes = getMuStrokes(cx, cy, S, true, sway);
    const hanziStrokes = getMuStrokes(cx, cy, S, false, 0);
    const r = Math.round(lerp(180, 255, clamp(morphT)));
    const g = Math.round(lerp(105, 253, clamp(morphT)));
    const b = Math.round(lerp(45, 245, clamp(morphT)));
    const strokeColor = options.color ?? `rgb(${r}, ${g}, ${b})`;
    const glowColor = options.glowColor ?? 'rgba(16, 185, 129, 0.7)';

    for (let i = 0; i < 4; i++) {
      drawMorphingBrushStroke(ctx, treeStrokes[i], hanziStrokes[i], morphT, {
        color: strokeColor,
        glowColor,
        glowBlur: 24,
        alpha: splineAlpha,
        boilFrame: Math.floor(frame / 5),
        boilAmount: 0.7,
        seed: i + 10,
      });
    }
  }

  // 3. Authentic Songti SC Calligraphic Glyph locks in at morphT [0.55 -> 1.0]
  const glyphAlpha = clamp((morphT - 0.55) / 0.35);
  if (glyphAlpha > 0.01) {
    drawCalligraphicGlyph(ctx, '木', cx, cy + S * 0.04, S * 1.95, {
      color: options.color ?? '#FFFDF9',
      glowColor: options.glowColor ?? 'rgba(16, 185, 129, 0.75)',
      glowBlur: 34,
      alpha: glyphAlpha,
    });
  }
}

export function drawAct1TreeScene(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const cy = 855;

  const enterT = easeOutBack(clamp((frame - 305) / 32));
  const morphToMu = easeInOutCubic(clamp((frame - 388) / 50));
  const splitToLin = easeOutBack(clamp((frame - 472) / 48), 1.32);
  const stackToSen = easeOutBack(clamp((frame - 588) / 52), 1.35);

  // Mossy forest hill horizon at base
  ctx.save();
  ctx.fillStyle = '#062E22';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 275, 620, 115, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 275, 580, 105, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();

  // Falling emerald leaves during morph
  if (frame >= 375 && frame <= 520) {
    const leafP = clamp((frame - 375) / 130);
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + leafP * 2.2;
      const dist = lerp(40, 360, easeOutCubic(leafP)) * (0.6 + 0.6 * hash(i * 31));
      const lx = cx + Math.cos(a) * dist;
      const ly = cy - 90 + Math.sin(a) * dist * 0.6 + leafP * 140;
      ctx.globalAlpha = (1 - leafP) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#34D399' : '#FBBF24';
      ctx.translate(lx, ly);
      ctx.rotate(a + frame * 0.08);
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.restore();
  }

  if (frame >= 430 && frame <= 468) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 430) / 38, '#10B981', 340);
  }
  if (frame >= 545 && frame <= 582) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 545) / 37, '#34D399', 420);
  }
  if (frame >= 690 && frame <= 730) {
    drawEnergyShockwave(ctx, cx, cy - 25, (frame - 690) / 40, '#FBBF24', 480);
  }

  if (splitToLin <= 0.001) {
    const S = 220 * enterT;
    renderMuInstance(ctx, cx, cy, S, morphToMu, frame, {
      showCanopyGhost: morphToMu > 0.7 ? 0.20 : 0,
    });
  } else if (stackToSen <= 0.001) {
    const offset = lerp(0, 165, splitToLin);
    const S = lerp(220, 155, clamp(splitToLin));
    renderMuInstance(ctx, cx - offset, cy + 10, S, 1, frame, { showCanopyGhost: 0.22 });
    renderMuInstance(ctx, cx + offset, cy + 10, S, 1, frame, { showCanopyGhost: 0.22 });
  } else {
    const baseOffset = lerp(165, 145, clamp(stackToSen));
    const baseY = lerp(cy + 10, cy + 115, clamp(stackToSen));
    const S = lerp(155, 125, clamp(stackToSen));

    renderMuInstance(ctx, cx - baseOffset, baseY, S, 1, frame, {
      showCanopyGhost: 0.22,
      glowColor: 'rgba(251, 191, 36, 0.65)',
    });
    renderMuInstance(ctx, cx + baseOffset, baseY, S, 1, frame, {
      showCanopyGhost: 0.22,
      glowColor: 'rgba(251, 191, 36, 0.65)',
    });

    const topY = lerp(cy + 40, cy - 115, stackToSen);
    const topScale = S * clamp(stackToSen * 1.15);
    renderMuInstance(ctx, cx, topY, topScale, 1, frame, {
      showCanopyGhost: 0.26,
      glowColor: 'rgba(251, 191, 36, 0.8)',
    });
  }

  let badgeHanzi = '木';
  let badgePinyin = 'mù';
  let badgeEng = 'TREE (Branches + Trunk + Roots)';
  let badgeAccent = '#10B981';

  if (frame >= 588) {
    badgeHanzi = '森';
    badgePinyin = 'sēn';
    badgeEng = '3 TREES = DEEP FOREST';
    badgeAccent = '#FBBF24';
  } else if (frame >= 472) {
    badgeHanzi = '林';
    badgePinyin = 'lín';
    badgeEng = '2 TREES = WOODS';
    badgeAccent = '#34D399';
  }

  drawConceptFloatingLabel(ctx, cx, 415, badgeHanzi, badgePinyin, badgeEng, badgeAccent, enterT);
}

// ============================================================================
// ACT 2: 人 (Person) + 木 (Tree) = 休 (To Rest) [Frames 734 - 1050]
// ============================================================================
function drawArticulatedTraveler(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  walkPhase: number,
  isLeaning = false
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  const stride = Math.sin(walkPhase) * 32;
  const bob = Math.abs(Math.cos(walkPhase)) * -14;
  ctx.translate(0, bob);

  // Flowing cinnabar traveler cloak
  ctx.fillStyle = '#EA580C';
  ctx.shadowColor = 'rgba(234, 88, 12, 0.45)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  if (isLeaning) {
    ctx.moveTo(-15, -135);
    ctx.quadraticCurveTo(-75, -45, -55, 45);
    ctx.lineTo(15, 35);
    ctx.closePath();
  } else {
    ctx.moveTo(-10, -140);
    ctx.quadraticCurveTo(-115, -95 + stride * 0.4, -145, -25 + stride * 0.6);
    ctx.quadraticCurveTo(-70, 5, 10, -45);
    ctx.closePath();
  }
  ctx.fill();

  // Back leg (knee-articulated!)
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (isLeaning) {
    ctx.moveTo(-15, 10);
    ctx.lineTo(-20, 105);
    ctx.lineTo(-15, 195);
  } else {
    ctx.moveTo(-5, 0);
    ctx.lineTo(35 - stride * 0.7, 95);
    ctx.lineTo(95 - stride * 1.4, 195);
  }
  ctx.stroke();

  // Torso tunic
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(-28, -140, 58, 155, 24);
  ctx.fill();

  // Front leg (knee-articulated!)
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 30;
  ctx.beginPath();
  if (isLeaning) {
    ctx.moveTo(5, 10);
    ctx.lineTo(-45, 95);
    ctx.lineTo(-85, 185);
  } else {
    ctx.moveTo(5, 0);
    ctx.lineTo(-35 + stride * 0.7, 95);
    ctx.lineTo(-95 + stride * 1.4, 195);
  }
  ctx.stroke();

  // Swinging arm + bamboo walking staff
  if (!isLeaning) {
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(55 - stride * 0.5, -155);
    ctx.lineTo(95 + stride * 0.4, 200);
    ctx.stroke();
  }

  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(0, -115);
  ctx.lineTo(isLeaning ? -35 : 45 - stride * 0.4, -45);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(8, -172, 32, 0, Math.PI * 2);
  ctx.fill();

  // Iconic conical bamboo hat
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-78, -178);
  ctx.quadraticCurveTo(8, -242, 94, -178);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawAct2PersonXiuScene(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const cy = 860;

  const enterT = easeOutCubic(clamp((frame - 734) / 28));
  const morphToRen = easeInOutCubic(clamp((frame - 778) / 48));
  const leanT = easeInOutCubic(clamp((frame - 872) / 76));
  const morphToXiu = easeInOutCubic(clamp((frame - 958) / 36));
  const lockXiuT = easeOutBack(clamp((frame - 975) / 34));

  // Warm sunset orb rising behind the hill during 休
  if (leanT > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(leanT) * 0.58;
    const sunGrad = ctx.createRadialGradient(cx + 60, cy - 40, 20, cx + 60, cy - 40, 340);
    sunGrad.addColorStop(0, '#FEF08A');
    sunGrad.addColorStop(0.5, '#F59E0B');
    sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx + 60, cy - 40, 340, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ground path
  ctx.save();
  ctx.fillStyle = '#27170C';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 275, 620, 115, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const walkPhase = (frame - 734) * 0.22;
  const personX = lerp(cx, cx - 145, leanT);

  // 1. Articulated walking traveler illustration before morphToRen completes
  const travelerIllustAlpha = (1 - clamp(morphToRen / 0.58)) * enterT;
  if (travelerIllustAlpha > 0.01) {
    drawArticulatedTraveler(ctx, personX, cy, travelerIllustAlpha, walkPhase, false);
  }

  // 2. Intermediate morphing brush strokes for 人 (active during morphToRen [0.10 -> 0.85])
  const renSplineAlpha =
    morphToRen < 0.10
      ? clamp(morphToRen / 0.10)
      : morphToRen > 0.65
      ? clamp(1 - (morphToRen - 0.65) / 0.25)
      : 1;

  if (renSplineAlpha > 0.01 && leanT < 0.1) {
    const legS1: TaperedStroke = {
      points: [
        { x: personX + 5, y: cy - 110 },
        { x: personX - 25, y: cy + 15 },
        { x: personX - 55, y: cy + 95 },
        { x: personX - 95, y: cy + 195 },
      ],
      widths: [30, 28, 26, 22],
    };
    const renS1: TaperedStroke = {
      points: [
        { x: personX + 18, y: cy - 175 },
        { x: personX - 20, y: cy - 35 },
        { x: personX - 95, y: cy + 85 },
        { x: personX - 185, y: cy + 195 },
      ],
      widths: [26, 22, 16, 5],
    };
    const legS2: TaperedStroke = {
      points: [
        { x: personX - 5, y: cy - 25 },
        { x: personX + 35, y: cy + 85 },
        { x: personX + 95, y: cy + 195 },
      ],
      widths: [26, 26, 20],
    };
    const renS2: TaperedStroke = {
      points: [
        { x: personX - 8, y: cy - 35 },
        { x: personX + 60, y: cy + 55 },
        { x: personX + 190, y: cy + 195 },
      ],
      widths: [18, 24, 6],
    };
    drawMorphingBrushStroke(ctx, legS1, renS1, morphToRen, {
      color: '#FFFDF9',
      glowColor: 'rgba(245, 158, 11, 0.75)',
      glowBlur: 26,
      alpha: renSplineAlpha,
    });
    drawMorphingBrushStroke(ctx, legS2, renS2, morphToRen, {
      color: '#FFFDF9',
      glowColor: 'rgba(245, 158, 11, 0.75)',
      glowBlur: 26,
      alpha: renSplineAlpha,
    });
  }

  // 3. Authentic Calligraphic Glyph 人 (visible after morphToRen, fades as traveler leans against tree)
  const renGlyphAlpha = clamp((morphToRen - 0.50) / 0.35) * (1 - clamp(leanT / 0.45));
  if (renGlyphAlpha > 0.01) {
    drawCalligraphicGlyph(ctx, '人', personX, cy + 15, 420, {
      color: '#FFFDF9',
      glowColor: 'rgba(245, 158, 11, 0.8)',
      glowBlur: 34,
      alpha: renGlyphAlpha,
    });
  }

  // 4. During leanT (f872 - f965: "Lean that person against a tree"), show the illustrated resting traveler
  //    leaning his back against the living botanical tree BEFORE locking into 休 at f965!
  if (leanT > 0.05) {
    const treeX = lerp(cx + 260, cx + 82, easeOutCubic(leanT));
    const sceneIllustAlpha = clamp(leanT) * (1 - morphToXiu * 0.68);

    // Living botanical tree on the right
    drawBotanicalTreeIllustration(
      ctx,
      treeX,
      cy,
      195,
      sceneIllustAlpha,
      Math.sin(frame * 0.06) * 6
    );

    // Resting traveler leaning against the tree trunk on the left
    drawArticulatedTraveler(ctx, personX, cy + 10, sceneIllustAlpha, 0, true);

    // Subtle 亻 + 木 radical preview during the second half of leanT before full 休 lock
    const radicalPreviewAlpha = clamp((leanT - 0.55) / 0.35) * (1 - clamp(morphToXiu / 0.65));
    if (radicalPreviewAlpha > 0.01) {
      drawCalligraphicGlyph(ctx, '亻', personX - 15, cy + 15, 360, {
        color: '#FDE68A',
        glowColor: 'rgba(245, 158, 11, 0.75)',
        glowBlur: 24,
        alpha: radicalPreviewAlpha * 0.75,
      });
    }

    // Full calligraphic 休 locks in when narrator says "and you get 休 (xiū)!" (f965+)
    const xiuGlyphAlpha = clamp((morphToXiu - 0.25) / 0.55);
    if (xiuGlyphAlpha > 0.01) {
      drawCalligraphicGlyph(ctx, '休', cx, cy + 15, 430, {
        color: '#FFFDF9',
        glowColor: 'rgba(251, 191, 36, 0.85)',
        glowBlur: 38,
        alpha: xiuGlyphAlpha,
      });
    }
  }

  if (frame >= 835 && frame <= 870) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 835) / 35, '#F59E0B', 340);
  }
  if (frame >= 980 && frame <= 1025) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 980) / 45, '#FBBF24', 440);
  }

  if (lockXiuT > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(lockXiuT);
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 38px "Inter", sans-serif';
    const floatY = (frame - 975) * 1.1;
    ctx.fillText('✦', cx - 235, cy - 180 - floatY * 0.5);
    ctx.fillText('✦', cx + 245, cy - 150 - floatY * 0.7);
    ctx.restore();
  }

  const badgeHanzi = frame >= 872 ? '休' : '人';
  const badgePinyin = frame >= 872 ? 'xiū' : 'rén';
  const badgeEng = frame >= 872 ? 'PERSON LEANING ON TREE = REST' : 'TWO WALKING LEGS = PERSON';
  drawConceptFloatingLabel(ctx, cx, 415, badgeHanzi, badgePinyin, badgeEng, '#F59E0B', enterT);
}

// ============================================================================
// ACT 3: 火 (Fire) + 山 (Mountain) = 火山 (Volcano) [Frames 1050 - 1501]
// ============================================================================
function drawRoaringCampfireIllustration(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  S: number,
  alpha: number,
  frame: number
) {
  if (alpha <= 0.01) return;
  const sc = S / 215;
  const flk1 = Math.sin(frame * 0.34) * 18 * sc;
  const flk2 = Math.cos(frame * 0.28) * 14 * sc;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  // Crossed glowing charwood logs at base
  ctx.fillStyle = '#451A03';
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 3 * sc;
  ctx.save();
  ctx.translate(0, 165 * sc);
  ctx.rotate(-0.22);
  ctx.beginPath();
  ctx.roundRect(-145 * sc, -18 * sc, 290 * sc, 36 * sc, 14 * sc);
  ctx.fill();
  ctx.stroke();
  ctx.rotate(0.44);
  ctx.beginPath();
  ctx.roundRect(-145 * sc, -18 * sc, 290 * sc, 36 * sc, 14 * sc);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Outer crimson flame canopy
  ctx.fillStyle = '#DC2626';
  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 45;
  ctx.beginPath();
  ctx.moveTo(0 + flk1, -235 * sc);
  ctx.bezierCurveTo(115 * sc, -110 * sc, 175 * sc, 75 * sc, 85 * sc, 165 * sc);
  ctx.lineTo(-85 * sc, 165 * sc);
  ctx.bezierCurveTo(-175 * sc, 75 * sc, -115 * sc, -110 * sc, 0 + flk1, -235 * sc);
  ctx.fill();

  // Left & Right side flame tongues (matching the two side strokes of 火!)
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(-145 * sc - flk2 * 0.5, -55 * sc);
  ctx.quadraticCurveTo(-135 * sc, 35 * sc, -65 * sc, 75 * sc);
  ctx.quadraticCurveTo(-85 * sc, -5 * sc, -145 * sc - flk2 * 0.5, -55 * sc);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(150 * sc + flk2 * 0.5, -60 * sc);
  ctx.quadraticCurveTo(135 * sc, 35 * sc, 65 * sc, 75 * sc);
  ctx.quadraticCurveTo(85 * sc, -5 * sc, 150 * sc + flk2 * 0.5, -60 * sc);
  ctx.fill();

  // Inner bright amber-gold flame core
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(0 - flk2, -145 * sc);
  ctx.bezierCurveTo(78 * sc, -35 * sc, 95 * sc, 95 * sc, 45 * sc, 160 * sc);
  ctx.lineTo(-45 * sc, 160 * sc);
  ctx.bezierCurveTo(-95 * sc, 95 * sc, -78 * sc, -35 * sc, 0 - flk2, -145 * sc);
  ctx.fill();

  // White-hot heart
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.moveTo(0, -65 * sc);
  ctx.quadraticCurveTo(45 * sc, 45 * sc, 25 * sc, 155 * sc);
  ctx.lineTo(-25 * sc, 155 * sc);
  ctx.quadraticCurveTo(-45 * sc, 45 * sc, 0, -65 * sc);
  ctx.fill();

  ctx.restore();
}

function drawThreeMountainPeaksIllustration(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  S: number,
  alpha: number
) {
  if (alpha <= 0.01) return;
  const sc = S / 175;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  // Left peak
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-125 * sc, -75 * sc);
  ctx.lineTo(-205 * sc, 135 * sc);
  ctx.lineTo(-35 * sc, 135 * sc);
  ctx.closePath();
  ctx.fill();

  // Right peak
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(125 * sc, -80 * sc);
  ctx.lineTo(35 * sc, 135 * sc);
  ctx.lineTo(205 * sc, 135 * sc);
  ctx.closePath();
  ctx.fill();

  // Central towering peak with sunlit ridge
  ctx.fillStyle = '#475569';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.7)';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.moveTo(0, -185 * sc);
  ctx.lineTo(-135 * sc, 135 * sc);
  ctx.lineTo(135 * sc, 135 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Sunlit right facet on central peak
  ctx.fillStyle = '#64748B';
  ctx.beginPath();
  ctx.moveTo(0, -185 * sc);
  ctx.lineTo(12 * sc, 135 * sc);
  ctx.lineTo(135 * sc, 135 * sc);
  ctx.closePath();
  ctx.fill();

  // Snow caps on all 3 peaks
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(0, -185 * sc);
  ctx.lineTo(-42 * sc, -85 * sc);
  ctx.lineTo(-12 * sc, -102 * sc);
  ctx.lineTo(12 * sc, -82 * sc);
  ctx.lineTo(42 * sc, -85 * sc);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-125 * sc, -75 * sc);
  ctx.lineTo(-152 * sc, -15 * sc);
  ctx.lineTo(-125 * sc, -28 * sc);
  ctx.lineTo(-98 * sc, -15 * sc);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(125 * sc, -80 * sc);
  ctx.lineTo(98 * sc, -18 * sc);
  ctx.lineTo(125 * sc, -30 * sc);
  ctx.lineTo(152 * sc, -18 * sc);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawAct3FireMountainScene(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const cy = 875;

  const morphHuo = easeInOutCubic(clamp((frame - 1095) / 42));
  const showShanPhase = clamp((frame - 1160) / 28);
  const morphShan = easeInOutCubic(clamp((frame - 1232) / 42));
  const fuseVolcano = easeOutBack(clamp((frame - 1298) / 36), 1.45);

  let shakeX = 0;
  let shakeY = 0;
  if (frame >= 1315 && frame <= 1365) {
    const intensity = (1 - (frame - 1315) / 50) * 18;
    shakeX = Math.sin(frame * 2.3) * intensity;
    shakeY = Math.cos(frame * 3.1) * intensity;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Volcanic eruption mountain cone & molten lava streams behind 火山
  if (fuseVolcano > 0.05) {
    const vAlpha = clamp(fuseVolcano);
    ctx.save();
    ctx.globalAlpha = vAlpha * 0.72;
    const vGrad = ctx.createLinearGradient(cx, cy - 320, cx, cy + 280);
    vGrad.addColorStop(0, '#DC2626');
    vGrad.addColorStop(0.45, '#450A0A');
    vGrad.addColorStop(1, '#160606');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 460, cy + 280);
    ctx.lineTo(cx - 105, cy - 235);
    ctx.lineTo(cx + 105, cy - 235);
    ctx.lineTo(cx + 460, cy + 280);
    ctx.closePath();
    ctx.fill();

    // Glowing magma rivers down the volcano cone
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 230);
    ctx.quadraticCurveTo(cx - 85, cy - 40, cx - 140, cy + 190);
    ctx.moveTo(cx + 25, cy - 230);
    ctx.quadraticCurveTo(cx + 70, cy - 20, cx + 125, cy + 180);
    ctx.stroke();

    // Erupting lava sparks fountain from crater
    for (let i = 0; i < 32; i++) {
      const cycle = ((frame - 1315) * 0.025 + hash(i * 17)) % 1;
      const angle = -Math.PI / 2 + (hash(i * 43) - 0.5) * 1.35;
      const speed = 240 + hash(i * 91) * 300;
      const lx = cx + Math.cos(angle) * speed * cycle;
      const ly = cy - 220 + Math.sin(angle) * speed * cycle + 240 * cycle * cycle;
      const r = lerp(12, 2.5, cycle);
      ctx.globalAlpha = (1 - cycle) * 0.95;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F97316';
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Position of 火 (Fire)
  const huoX =
    showShanPhase <= 0
      ? cx
      : fuseVolcano <= 0
      ? lerp(cx, cx - 225, easeInOutCubic(showShanPhase))
      : lerp(cx - 225, cx - 175, clamp(fuseVolcano));
  const huoY = cy;
  const huoS = lerp(215, 165, clamp(showShanPhase));

  // 1. Roaring campfire illustration (f1050 - f1125)
  const fireIllustAlpha = 1 - clamp(morphHuo / 0.65);
  if (fireIllustAlpha > 0.01) {
    drawRoaringCampfireIllustration(ctx, huoX, huoY, huoS, fireIllustAlpha, frame);
  }

  // 2. Intermediate morphing flame-to-brush splines during morphHuo [0.10 -> 0.85]
  const huoSplineAlpha =
    morphHuo < 0.10
      ? clamp(morphHuo / 0.10)
      : morphHuo > 0.65
      ? clamp(1 - (morphHuo - 0.65) / 0.25)
      : 1;
  if (huoSplineAlpha > 0.01 && showShanPhase < 0.1) {
    const fStrokes: TaperedStroke[] = [
      {
        points: [
          { x: huoX - 135, y: huoY - 55 },
          { x: huoX - 95, y: huoY + 5 },
          { x: huoX - 70, y: huoY + 45 },
        ],
        widths: [8, 22, 10],
      },
      {
        points: [
          { x: huoX + 140, y: huoY - 60 },
          { x: huoX + 95, y: huoY - 5 },
          { x: huoX + 60, y: huoY + 35 },
        ],
        widths: [10, 24, 8],
      },
      {
        points: [
          { x: huoX, y: huoY - 195 },
          { x: huoX - 15, y: huoY - 10 },
          { x: huoX - 165, y: huoY + 175 },
        ],
        widths: [24, 22, 5],
      },
      {
        points: [
          { x: huoX - 5, y: huoY - 10 },
          { x: huoX + 65, y: huoY + 85 },
          { x: huoX + 175, y: huoY + 175 },
        ],
        widths: [18, 26, 6],
      },
    ];
    for (const s of fStrokes) {
      drawTaperedSpline(ctx, s, {
        color: '#FDE047',
        glowColor: '#EF4444',
        glowBlur: 28,
        alpha: huoSplineAlpha,
      });
    }
  }

  // 3. Calligraphic glyph 火 locks in smoothly as morphHuo -> 1
  const huoGlyphAlpha = clamp((morphHuo - 0.45) / 0.45);
  if (huoGlyphAlpha > 0.01) {
    drawCalligraphicGlyph(ctx, '火', huoX, huoY + 15, huoS * 2.0, {
      color: '#FFFDF9',
      glowColor: 'rgba(239, 68, 68, 0.85)',
      glowBlur: 36,
      alpha: huoGlyphAlpha,
    });
  }

  // Position & rendering of 山 (Mountain)
  if (showShanPhase > 0.01) {
    const shanX =
      fuseVolcano <= 0
        ? lerp(cx + 185, cx + 195, showShanPhase)
        : lerp(cx + 195, cx + 175, clamp(fuseVolcano));
    const shanY = cy + (1 - easeOutBack(showShanPhase)) * 160;
    const shanS = 165;

    // 1. Pure 3-peaked snow-capped mountain illustration BEFORE morphShan (so f1200 shows a pure mountain!)
    const mtnIllustAlpha = clamp(showShanPhase) * (1 - clamp(morphShan / 0.68));
    if (mtnIllustAlpha > 0.01) {
      drawThreeMountainPeaksIllustration(ctx, shanX, shanY, shanS, mtnIllustAlpha);
    }

    // 2. Intermediate morphing peak ridges during morphShan [0.10 -> 0.85] (visible at f1248!)
    const shanSplineAlpha =
      morphShan < 0.10
        ? clamp(morphShan / 0.10)
        : morphShan > 0.68
        ? clamp(1 - (morphShan - 0.68) / 0.25)
        : 1;
    if (shanSplineAlpha > 0.01) {
      const mStrokes: TaperedStroke[] = [
        {
          points: [
            { x: shanX, y: shanY - 155 },
            { x: shanX, y: shanY },
            { x: shanX, y: shanY + 115 },
          ],
          widths: [24, 22, 20],
        },
        {
          points: [
            { x: shanX - 115, y: shanY - 55 },
            { x: shanX - 115, y: shanY + 115 },
            { x: shanX, y: shanY + 115 },
            { x: shanX + 115, y: shanY + 115 },
          ],
          widths: [20, 20, 20, 20],
        },
        {
          points: [
            { x: shanX + 115, y: shanY - 60 },
            { x: shanX + 115, y: shanY + 40 },
            { x: shanX + 115, y: shanY + 130 },
          ],
          widths: [22, 20, 18],
        },
      ];
      for (const s of mStrokes) {
        drawTaperedSpline(ctx, s, {
          color: '#E0F2FE',
          glowColor: '#38BDF8',
          glowBlur: 26,
          alpha: shanSplineAlpha,
        });
      }
    }

    // 3. Calligraphic glyph 山 locks in once morphShan > 0.45
    const shanGlyphAlpha = clamp((morphShan - 0.45) / 0.45);
    if (shanGlyphAlpha > 0.01) {
      drawCalligraphicGlyph(ctx, '山', shanX, shanY + 15, shanS * 2.0, {
        color: '#FFFDF9',
        glowColor: fuseVolcano > 0.1 ? 'rgba(249, 115, 22, 0.85)' : 'rgba(56, 189, 248, 0.75)',
        glowBlur: 36,
        alpha: shanGlyphAlpha,
      });
    }
  }

  if (frame >= 1315 && frame <= 1365) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 1315) / 50, '#F97316', 490);
  }

  ctx.restore();

  let badgeHanzi = '火';
  let badgePinyin = 'huǒ';
  let badgeEng = 'ROARING FLAME = FIRE';
  let badgeColor = '#EF4444';

  if (frame >= 1298) {
    badgeHanzi = '火山';
    badgePinyin = 'huǒ shān';
    badgeEng = 'FIRE + MOUNTAIN = VOLCANO!';
    badgeColor = '#F97316';
  } else if (frame >= 1158) {
    badgeHanzi = '山';
    badgePinyin = 'shān';
    badgeEng = 'THREE PEAKS = MOUNTAIN';
    badgeColor = '#38BDF8';
  }

  drawConceptFloatingLabel(ctx, cx, 415, badgeHanzi, badgePinyin, badgeEng, badgeColor, 1);
}

// ============================================================================
// ACT 4: 目 (Eye) + 手 (Hand) = 看 (To Look / Watch) [Frames 1501 - 1780]
// ============================================================================
function drawDetailedHumanEye(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  blink: number,
  lookX: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Upper & lower eyelid crease arcs
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-225, -25);
  ctx.quadraticCurveTo(0, -175 * blink, 225, -25);
  ctx.stroke();

  // Sclera almond shape (wide open!)
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 9;
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.moveTo(-225, 0);
  ctx.quadraticCurveTo(0, -145 * blink, 225, 0);
  ctx.quadraticCurveTo(0, 145 * blink, -225, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Clip inside sclera for iris & pupil
  ctx.beginPath();
  ctx.moveTo(-220, 0);
  ctx.quadraticCurveTo(0, -140 * blink, 220, 0);
  ctx.quadraticCurveTo(0, 140 * blink, -220, 0);
  ctx.clip();

  // Rich golden-amber iris
  const irisGrad = ctx.createRadialGradient(lookX, 0, 18, lookX, 0, 82);
  irisGrad.addColorStop(0, '#D97706');
  irisGrad.addColorStop(0.7, '#F59E0B');
  irisGrad.addColorStop(1, '#78350F');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(lookX, 0, 82, 0, Math.PI * 2);
  ctx.fill();

  // Deep pupil
  ctx.fillStyle = '#060913';
  ctx.beginPath();
  ctx.arc(lookX, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Dual specular catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(lookX - 22, -22, 14, 0, Math.PI * 2);
  ctx.arc(lookX + 18, 16, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawShadingHandIllustration(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, y);

  // Golden lookout light cone cast from under the shading palm
  const beamGrad = ctx.createLinearGradient(-40, 20, 380, 240);
  beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
  beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(-90, -10);
  ctx.lineTo(410, 85);
  ctx.lineTo(410, 310);
  ctx.lineTo(-90, 65);
  ctx.closePath();
  ctx.fill();

  // Sculpted warm human forearm, wrist, palm, thumb, and 3 fanned fingers shading the brow!
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#FEF3C7';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(245, 158, 11, 0.55)';
  ctx.shadowBlur = 22;

  // 1. Forearm & wrist sweeping up from bottom-left (mirrors the diagonal 丿 stroke of 看!)
  ctx.beginPath();
  ctx.moveTo(-245, 220);
  ctx.quadraticCurveTo(-165, 95, -95, -45);
  ctx.lineTo(-35, -20);
  ctx.quadraticCurveTo(-105, 115, -185, 240);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Palm & 3 distinct rounded fingers fanned horizontally over the eye (mirrors the 3 strokes of 龵!)
  const fingers = [
    { x0: -75, y0: -88, x1: 125, y1: -108, r: 16 }, // Top index finger
    { x0: -85, y0: -46, x1: 148, y1: -56, r: 16 },  // Middle finger
    { x0: -95, y0: -4,  x1: 135, y1: -6,  r: 15 },  // Ring/lower finger shading brow
  ];
  for (const f of fingers) {
    ctx.beginPath();
    ctx.moveTo(f.x0, f.y0 - f.r);
    ctx.lineTo(f.x1, f.y1 - f.r * 0.85);
    ctx.arc(f.x1, f.y1, f.r * 0.85, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(f.x0, f.y0 + f.r);
    ctx.arc(f.x0, f.y0, f.r, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Thumb tucked underneath palm
  ctx.beginPath();
  ctx.roundRect(-80, 10, 95, 28, 14);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawAct4EyeHandKanScene(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const cy = 875;

  const enterT = easeOutBack(clamp((frame - 1501) / 26));
  const rotateEyeT = easeInOutCubic(clamp((frame - 1548) / 48));
  const handEnterT = easeOutCubic(clamp((frame - 1620) / 36));
  const morphKanT = easeInOutCubic(clamp((frame - 1682) / 42));

  // Blink early at f1512-f1522 so at f1530 the eye is 100% WIDE OPEN!
  const blink =
    frame >= 1512 && frame <= 1522
      ? 1 - Math.sin(((frame - 1512) / 10) * Math.PI) * 0.85
      : 1;

  const eyeCenterY = lerp(cy, cy + 105, handEnterT);
  const eyeAngle = lerp(0, -Math.PI / 2, rotateEyeT);
  const lookX = frame < 1548 ? Math.sin((frame - 1501) * 0.16) * 32 : 0;

  // 1. Rotating Eye -> Upright 目
  const kanFullLockAlpha = clamp((morphKanT - 0.50) / 0.45);

  if (kanFullLockAlpha < 0.99) {
    ctx.save();
    ctx.translate(cx, eyeCenterY);
    ctx.rotate(eyeAngle);
    ctx.scale(enterT, enterT);

    const eyeIllustAlpha = (1 - clamp((rotateEyeT - 0.25) / 0.55)) * (1 - kanFullLockAlpha);
    drawDetailedHumanEye(ctx, eyeIllustAlpha, blink, lookX);
    ctx.restore();

    // Upright calligraphic 目 glyph locks in once rotateEyeT > 0.40
    const muGlyphAlpha = clamp((rotateEyeT - 0.40) / 0.45) * (1 - kanFullLockAlpha);
    if (muGlyphAlpha > 0.01) {
      const muScale = lerp(390, 240, clamp(handEnterT));
      drawCalligraphicGlyph(ctx, '目', cx, eyeCenterY + 12, muScale, {
        color: '#FFFDF9',
        glowColor: 'rgba(251, 191, 36, 0.75)',
        glowBlur: 32,
        alpha: muGlyphAlpha,
      });
    }
  }

  // 2. Sculpted Shading Hand Illustration (f1620 - f1695) -> Morphs via brush splines into 看!
  if (handEnterT > 0.01) {
    const handIllustAlpha = clamp(handEnterT) * (1 - clamp(morphKanT / 0.65));
    const handY = lerp(cy - 165, cy - 110, handEnterT);
    drawShadingHandIllustration(ctx, cx, handY, handIllustAlpha);

    // Intermediate morphing brush splines for the hand radical 龵 during morphKanT [0.08 -> 0.80]
    const kanSplineAlpha =
      morphKanT < 0.08
        ? clamp(morphKanT / 0.08)
        : morphKanT > 0.68
        ? clamp(1 - (morphKanT - 0.68) / 0.25)
        : 1;
    if (kanSplineAlpha > 0.01) {
      const kStrokes: TaperedStroke[] = [
        {
          points: [
            { x: cx + 95, y: cy - 195 },
            { x: cx, y: cy - 175 },
            { x: cx - 115, y: cy - 160 },
          ],
          widths: [20, 18, 12],
        },
        {
          points: [
            { x: cx - 125, y: cy - 110 },
            { x: cx, y: cy - 120 },
            { x: cx + 125, y: cy - 128 },
          ],
          widths: [16, 18, 20],
        },
        {
          points: [
            { x: cx - 165, y: cy - 52 },
            { x: cx, y: cy - 64 },
            { x: cx + 165, y: cy - 72 },
          ],
          widths: [18, 20, 22],
        },
        {
          points: [
            { x: cx + 10, y: cy - 185 },
            { x: cx - 55, y: cy - 45 },
            { x: cx - 195, y: cy + 145 },
          ],
          widths: [24, 20, 5],
        },
      ];
      for (const s of kStrokes) {
        drawTaperedSpline(ctx, s, {
          color: '#FEF08A',
          glowColor: '#F59E0B',
          glowBlur: 28,
          alpha: kanSplineAlpha,
        });
      }
    }

    if (kanFullLockAlpha > 0.01) {
      drawCalligraphicGlyph(ctx, '看', cx, cy + 20, 440, {
        color: '#FFFDF9',
        glowColor: 'rgba(251, 191, 36, 0.85)',
        glowBlur: 38,
        alpha: kanFullLockAlpha,
      });
    }
  }

  if (frame >= 1590 && frame <= 1625) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 1590) / 35, '#38BDF8', 360);
  }
  if (frame >= 1712 && frame <= 1760) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 1712) / 48, '#FBBF24', 450);
  }

  const badgeHanzi = frame >= 1620 ? '看' : '目';
  const badgePinyin = frame >= 1620 ? 'kàn' : 'mù';
  const badgeEng = frame >= 1620 ? 'HAND OVER EYE = TO WATCH / READ' : 'UPRIGHT EYE = EYE';
  drawConceptFloatingLabel(ctx, cx, 415, badgeHanzi, badgePinyin, badgeEng, '#FBBF24', enterT);
}

// ============================================================================
// ACT 5: THE GRAND PAYOFF ("人休，看森林火山") & KANSHU ("看书") [Frames 1780 - 2479]
// ============================================================================
export function drawAct5PayoffAndKanshuScene(ctx: CanvasRenderingContext2D, frame: number) {
  const cx = 540;
  const isPhaseB = frame >= 2039;

  if (!isPhaseB) {
    const enterT = easeOutBack(clamp((frame - 1780) / 34));

    ctx.save();
    ctx.globalAlpha = clamp((frame - 1780) / 20);
    ctx.fillStyle = '#FBBF24';
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '3px';
    ctx.fillText('7 / 7 DECODED — READ IT YOURSELF:', cx, 420);
    ctx.restore();

    // Generously spaced 7-character sentence + clean English glosses underneath
    const items = [
      { char: '人', pinyin: 'rén', eng: 'Person', activeFrame: 1875, x: 108, color: '#F59E0B' },
      { char: '休', pinyin: 'xiū', eng: 'rests,', activeFrame: 1902, x: 238, color: '#F59E0B' },
      { char: '，', pinyin: '', eng: '', activeFrame: 1920, x: 332, color: '#94A3B8' },
      { char: '看', pinyin: 'kàn', eng: 'watching', activeFrame: 1935, x: 434, color: '#FBBF24' },
      { char: '森', pinyin: 'sēn', eng: 'the deep', activeFrame: 1966, x: 572, color: '#10B981' },
      { char: '林', pinyin: 'lín', eng: 'forest', activeFrame: 1975, x: 702, color: '#10B981' },
      { char: '火', pinyin: 'huǒ', eng: 'fire-mtn', activeFrame: 1994, x: 836, color: '#EF4444' },
      { char: '山', pinyin: 'shān', eng: '(volcano)!', activeFrame: 2002, x: 968, color: '#F97316' },
    ];

    for (const item of items) {
      const isLit = frame >= item.activeFrame;
      const pop = isLit ? easeOutBack(clamp((frame - item.activeFrame) / 18), 1.5) : 0;
      const yPos = 555 - pop * 12;

      ctx.save();
      ctx.translate(item.x, yPos);
      ctx.scale(enterT * (1 + pop * 0.12), enterT * (1 + pop * 0.12));

      if (item.pinyin) {
        ctx.font = '700 24px "Inter", sans-serif';
        ctx.fillStyle = isLit ? item.color : 'rgba(226, 232, 240, 0.65)';
        ctx.textAlign = 'center';
        ctx.fillText(item.pinyin, 0, -72);
      }

      drawCalligraphicGlyph(ctx, item.char, 0, 0, item.char === '，' ? 64 : 102, {
        color: isLit ? '#FFFDF9' : 'rgba(255, 253, 249, 0.78)',
        glowColor: isLit ? item.color : 'rgba(255,255,255,0.15)',
        glowBlur: isLit ? 32 : 8,
      });

      if (item.eng && isLit) {
        ctx.globalAlpha = clamp((frame - item.activeFrame) / 12);
        ctx.font = '800 22px "Inter", sans-serif';
        ctx.fillStyle = item.color;
        ctx.textAlign = 'center';
        ctx.fillText(item.eng, 0, 74);
      }
      ctx.restore();
    }

    // TRUE ILLUSTRATED PANORAMIC DIORAMA (Y = 760 to 1360) — No text stamps!
    const dioY = 1095;
    ctx.save();
    ctx.globalAlpha = clamp((frame - 1785) / 28);

    // 1. Right horizon: Erupting Volcano Illustration (火山) at x = 845
    const vActive = frame >= 1994 ? 1.0 : 0.6;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(645, dioY + 205);
    ctx.lineTo(795, dioY - 155);
    ctx.lineTo(885, dioY - 155);
    ctx.lineTo(1035, dioY + 205);
    ctx.closePath();
    ctx.fill();

    // Glowing lava crater & magma veins
    ctx.strokeStyle = `rgba(249, 115, 22, ${vActive})`;
    ctx.lineWidth = 9;
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 24 * vActive;
    ctx.beginPath();
    ctx.moveTo(840, dioY - 150);
    ctx.quadraticCurveTo(815, dioY - 25, 785, dioY + 135);
    ctx.moveTo(850, dioY - 150);
    ctx.quadraticCurveTo(875, dioY - 15, 905, dioY + 145);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Erupting lava sparks above volcano
    for (let i = 0; i < 14; i++) {
      const cyc = ((frame * 0.03 + i * 0.19) % 1);
      const sx = 840 + (hash(i * 13) - 0.5) * 140 * cyc;
      const sy = dioY - 160 - cyc * 130 + cyc * cyc * 55;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F97316';
      ctx.beginPath();
      ctx.arc(sx, sy, lerp(8, 2, cyc), 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Center Valley: 3 Botanical Trees forming a lush Deep Forest (森林) around x = 535
    drawBotanicalTreeIllustration(ctx, 465, dioY + 65, 92, 0.92, Math.sin(frame * 0.06) * 4);
    drawBotanicalTreeIllustration(ctx, 605, dioY + 65, 92, 0.92, Math.cos(frame * 0.06) * 4);
    drawBotanicalTreeIllustration(ctx, 535, dioY - 25, 104, 1.0, Math.sin(frame * 0.05) * 5);

    // 3. Left Hill: Botanical Tree + Resting Traveler leaning against trunk & shading eyes (人休 + 看) at x = 215
    drawBotanicalTreeIllustration(ctx, 255, dioY + 25, 118, 0.95, Math.sin(frame * 0.05) * 4);
    drawArticulatedTraveler(ctx, 185, dioY + 65, 1.0, 0, true);

    // Golden sightline beam from traveler's eyes across the forest to the volcano when 看 is read!
    if (frame >= 1935) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(215, dioY - 45);
      ctx.lineTo(830, dioY - 135);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Ground horizon curve tying the panorama together
    ctx.fillStyle = '#0B1324';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, dioY + 235, 560, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // ==========================================================================
  // PHASE 5B: 看 (Look) + 书 (Book) = 看书 (Kanshu - Reading Books) [2039 - 2479]
  // ==========================================================================
  const pB = clamp((frame - 2039) / 28);
  const shuEnter = easeOutBack(clamp((frame - 2130) / 34), 1.35);
  const morphShu = easeInOutCubic(clamp((frame - 2158) / 38));
  const uniteKanshu = easeOutBack(clamp((frame - 2240) / 36), 1.3);

  ctx.save();
  ctx.globalAlpha = pB;
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 30px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '3px';
  ctx.fillText('THE FINAL BUILDING BLOCK:', cx, 415);
  ctx.restore();

  const kanX = lerp(cx, cx - 175, clamp((frame - 2115) / 35));
  const charY = 620;

  drawCalligraphicGlyph(ctx, '看', kanX, charY, 185, {
    color: '#FFFDF9',
    glowColor: 'rgba(251, 191, 36, 0.75)',
    glowBlur: 32,
    alpha: pB,
  });

  ctx.save();
  ctx.globalAlpha = pB;
  ctx.textAlign = 'center';
  ctx.font = '700 30px "Inter", sans-serif';
  ctx.fillStyle = '#FBBF24';
  ctx.fillText('kàn • LOOK', kanX, charY + 135);
  ctx.restore();

  if (shuEnter > 0.01) {
    const shuX = cx + 175;
    ctx.save();
    ctx.globalAlpha = clamp(shuEnter);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 64px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(uniteKanshu > 0.5 ? '=' : '+', cx, charY + 15);
    ctx.restore();

    const bookIllustAlpha = (1 - morphShu) * clamp(shuEnter);
    if (bookIllustAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = bookIllustAlpha;
      ctx.translate(shuX, charY);
      ctx.scale(shuEnter, shuEnter);
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-110, -85, 220, 165, 16);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -85);
      ctx.lineTo(0, 80);
      ctx.stroke();
      ctx.restore();
    }

    drawCalligraphicGlyph(ctx, '书', shuX, charY, 185, {
      color: '#FFFDF9',
      glowColor: 'rgba(56, 189, 248, 0.75)',
      glowBlur: 32,
      alpha: clamp(shuEnter * (0.25 + 0.75 * morphShu)),
      scaleX: shuEnter,
      scaleY: shuEnter,
    });

    ctx.save();
    ctx.globalAlpha = clamp(shuEnter);
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Inter", sans-serif';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('shū • BOOK', shuX, charY + 135);
    ctx.restore();
  }

  if (frame >= 2230) {
    const cardP = easeOutBack(clamp((frame - 2230) / 36), 1.2);
    const cardY = lerp(1180, 1095, cardP);

    if (frame >= 2240 && frame <= 2285) {
      drawEnergyShockwave(ctx, cx, charY, (frame - 2240) / 45, '#FBBF24', 460);
    }

    ctx.save();
    ctx.globalAlpha = clamp((frame - 2230) / 20);
    ctx.translate(cx, cardY);
    ctx.scale(0.92 + 0.08 * cardP, 0.92 + 0.08 * cardP);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.35)';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.roundRect(-430, -230, 860, 450, 36);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FBBF24';
    ctx.font = '900 46px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('看书 KANSHU.APP', 0, -145);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 28px "Inter", sans-serif';
    ctx.fillText('Look (看) + Book (书) = Read Chinese Stories From Day 1', 0, -90);

    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-370, -45, 740, 150, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 54px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText('人 休 ， 看 森 林 火 山', 0, 22);

    ctx.fillStyle = '#34D399';
    ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText('✓ "A person rests, watching the forest volcano"', 0, 78);

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(-290, 132, 580, 64, 32);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 28px "Inter", sans-serif';
    ctx.fillText('START READING ON KANSHU.APP →', 0, 173);

    ctx.restore();
  }
}

function drawConceptFloatingLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  hanzi: string,
  pinyin: string,
  english: string,
  accentColor: string,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.textAlign = 'center';

  ctx.font = '800 32px "Inter", sans-serif';
  ctx.fillStyle = accentColor;
  ctx.fillText(`${hanzi} (${pinyin})`, cx, y - 36);

  ctx.font = '900 34px "Inter", sans-serif';
  ctx.fillStyle = '#F8FAFC';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.fillText(english, cx, y + 10);
  ctx.restore();
}
