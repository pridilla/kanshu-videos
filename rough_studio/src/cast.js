// cast.js: Concept #10 Fountain-Pen Architectural & Storybook Cast
// Powered by Rough.js (hachure, cross-hatch, dots, sunburst, zigzag), Pts.js splines/astrolabes,
// and Vivus-style progressive self-drawing fountain-pen ink.

// ============================================================================
// 1. CROSS-HATCHED MIDNIGHT SKY, ROLLING HILLS, BRITISH ROWHOUSES & BOTANICAL TREES
// ============================================================================
function sketchNightSkyAndVillage(ctx, gen, t) {
  const bSeed = boilSeed(10, t, 6);

  // 1A. Deep Prussian-Indigo Midnight Wash Base
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 1060);
  skyGrad.addColorStop(0.00, '#0C1528');
  skyGrad.addColorStop(0.45, '#152546');
  skyGrad.addColorStop(1.00, '#1F345E');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, 1060);

  // 1B. Subtle Architectural Diagonal Fountain-Pen Sky Hatching
  ctx.save();
  ctx.globalAlpha = 0.15;
  const skyHatch = gen.rectangle(-20, -20, W + 40, 760, {
    fill: '#6488C4',
    fillStyle: 'hachure',
    fillWeight: 1.3,
    hachureAngle: -32,
    hachureGap: 24,
    stroke: 'none',
    roughness: 1.1,
    seed: bSeed,
  });
  drawRoughProgressive(ctx, skyHatch, 1.0);
  ctx.restore();

  // 1B-2. Pts.js Celestial Constellation Network & Golden Star Nodes in Upper Sky
  const stars = [
    [195, 318], [285, 292], [385, 326], [485, 298], [585, 332],
    [685, 295], [795, 322], [885, 304], [225, 415], [545, 422], [865, 418],
  ];
  const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [1, 8], [4, 9], [6, 10]];
  ctx.save();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 6]);
  for (const [i, j] of links) {
    ctx.beginPath();
    ctx.moveTo(stars[i][0], stars[i][1]);
    ctx.lineTo(stars[j][0], stars[j][1]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  stars.forEach(([sx, sy], idx) => {
    const tw = 0.65 + 0.35 * Math.sin(t * 3.1 + idx * 1.3);
    drawGlow(ctx, sx, sy, 18 * tw, 'rgba(253, 224, 71, 0.45)', 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2 * tw, 0, TAU);
    ctx.fill();
  });
  ctx.restore();

  // 1C. Stippled Pen-and-Ink Midnight Clouds (fillStyle: 'dots')
  const clouds = [
    { x: 245 + Math.sin(t * 0.3) * 14, y: 365, w: 155, h: 60, s: 21 },
    { x: 565 + Math.cos(t * 0.25) * 16, y: 348, w: 175, h: 66, s: 22 },
    { x: 845 + Math.sin(t * 0.28 + 1) * 12, y: 375, w: 145, h: 56, s: 23 },
  ];
  for (const c of clouds) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(c.x, c.y, c.w, c.h, opts),
      1.0,
      'rgba(30, 49, 89, 0.85)',
      {
        fill: '#7C9CD1',
        fillStyle: 'dots',
        fillWeight: 1.8,
        hachureGap: 11,
        stroke: '#4A699E',
        strokeWidth: 1.8,
        roughness: 1.3,
        seed: bSeed + c.s,
      }
    );
  }

  // 1D. Rolling Cross-Hatched British Hills along the Horizon
  const hills = [
    { pts: [[-20, 865], [160, 745], [380, 725], [580, 775], [580, 885], [-20, 885]], ang: 38, s: 31 },
    { pts: [[440, 865], [640, 730], [880, 718], [1100, 775], [1100, 885], [440, 885]], ang: -38, s: 32 },
  ];
  for (const h of hills) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.polygon(h.pts, opts),
      1.0,
      '#13203D',
      {
        fill: '#334E7D',
        fillStyle: 'cross-hatch',
        fillWeight: 1.4,
        hachureAngle: h.ang,
        hachureGap: 13,
        stroke: '#0B1326',
        strokeWidth: 2.2,
        roughness: 1.2,
        seed: bSeed + h.s,
      }
    );
  }

  // 1E. 4 Distant Inked British Rowhouses in the Valley (framed inside x=180..900)
  const rowhouses = [
    { x: 185, y: 692, w: 62, h: 72, s: 41 },
    { x: 315, y: 698, w: 60, h: 68, s: 42 },
    { x: 405, y: 688, w: 66, h: 76, s: 43 },
    { x: 495, y: 702, w: 58, h: 64, s: 44 },
  ];
  for (const rh of rowhouses) {
    // Wall
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(rh.x, rh.y, rh.w, rh.h, opts),
      1.0,
      '#1E2E52',
      {
        fill: '#3B5487',
        fillStyle: 'hachure',
        fillWeight: 1.3,
        hachureAngle: -45,
        hachureGap: 8,
        stroke: '#0F172A',
        strokeWidth: 2.0,
        roughness: 1.0,
        seed: bSeed + rh.s,
      }
    );
    // Pitched roof
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) =>
        g.polygon(
          [
            [rh.x - 6, rh.y],
            [rh.x + rh.w / 2, rh.y - 36],
            [rh.x + rh.w + 6, rh.y],
          ],
          opts
        ),
      1.0,
      '#111B33',
      {
        fill: '#283B63',
        fillStyle: 'cross-hatch',
        fillWeight: 1.2,
        hachureGap: 7,
        stroke: '#0F172A',
        strokeWidth: 2.0,
        roughness: 1.0,
        seed: bSeed + rh.s + 10,
      }
    );
    // Glowing warm amber hatched windows
    const winD = gen.rectangle(rh.x + 14, rh.y + 18, 16, 22, {
      fill: '#FACC15',
      fillStyle: 'solid',
      stroke: '#0F172A',
      strokeWidth: 1.6,
      roughness: 0.8,
      seed: bSeed + rh.s + 20,
    });
    drawRoughProgressive(ctx, winD, 1.0);
    const winD2 = gen.rectangle(rh.x + rh.w - 30, rh.y + 18, 16, 22, {
      fill: '#F59E0B',
      fillStyle: 'solid',
      stroke: '#0F172A',
      strokeWidth: 1.6,
      roughness: 0.8,
      seed: bSeed + rh.s + 21,
    });
    drawRoughProgressive(ctx, winD2, 1.0);
  }
}

// ============================================================================
// 2. WROUGHT-IRON VICTORIAN STREETLAMP WITH SUNBURST LANTERN (Left Perch)
// ============================================================================
function sketchVictorianStreetlamp(ctx, gen, x, y, t) {
  const bSeed = boilSeed(100, t, 8);

  // Warm ambient glow + Rough.js 'sunburst' radial pen rays around lantern!
  drawGlow(ctx, x, y - 165, 135, 'rgba(250, 204, 21, 0.32)', 'rgba(250, 204, 21, 0)');
  ctx.save();
  ctx.globalAlpha = 0.55;
  const burstD = gen.circle(x, y - 165, 118, {
    fill: '#FDE047',
    fillStyle: 'sunburst',
    fillWeight: 1.5,
    hachureGap: 14,
    stroke: 'none',
    roughness: 1.1,
    seed: bSeed + 1,
  });
  drawRoughProgressive(ctx, burstD, 1.0);
  ctx.restore();

  // Iron Post Column & Crossbar
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(x - 9, y - 125, 18, 210, opts),
    1.0,
    '#1E293B',
    {
      fill: '#475569',
      fillStyle: 'hachure',
      fillWeight: 1.6,
      hachureAngle: 35,
      hachureGap: 6,
      stroke: '#0F172A',
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 2,
    }
  );
  // Ornate Crossbar
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(x - 48, y - 122, 96, 12, opts),
    1.0,
    '#1E293B',
    {
      fill: '#64748B',
      fillStyle: 'solid',
      stroke: '#0F172A',
      strokeWidth: 2.6,
      roughness: 0.9,
      seed: bSeed + 3,
    }
  );

  // Glowing Hatched Amber Lantern Glass Housing
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [x - 24, y - 125],
          [x - 30, y - 185],
          [x + 30, y - 185],
          [x + 24, y - 125],
        ],
        opts
      ),
    1.0,
    '#FEF08A',
    {
      fill: '#F59E0B',
      fillStyle: 'hachure',
      fillWeight: 2.0,
      hachureAngle: -35,
      hachureGap: 6,
      stroke: '#0F172A',
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 4,
    }
  );

  // Pitched Lantern Cap & Finial
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [x - 36, y - 185],
          [x, y - 216],
          [x + 36, y - 185],
        ],
        opts
      ),
    1.0,
    '#1E293B',
    {
      fill: '#475569',
      fillStyle: 'cross-hatch',
      fillWeight: 1.5,
      hachureGap: 6,
      stroke: '#0F172A',
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 5,
    }
  );
}

// ============================================================================
// 3. 半夜 (MIDNIGHT): CROSS-HATCHED CRESCENT MOON & PTS.JS ASTROLABE CLOCK
// ============================================================================
function sketchMoonAndAstrolabeClock(ctx, gen, x, y, t, w2K, penTracker) {
  if (w2K <= 0.01) return;
  const bSeed = boilSeed(200, t, 8);
  const p = clamp(w2K);

  drawGlow(ctx, x + 30, y, 185 * p, 'rgba(250, 204, 21, 0.28)', 'rgba(250, 204, 21, 0)');

  // 3A. Cross-Hatched Golden Moon (inspired by Panel 1 of detail_10_capability_sheet.jpg!)
  const moonX = x - 38;
  const moonY = y - 4;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.circle(moonX, moonY, 108, opts),
    seg(p, 0.0, 0.75),
    '#FDE047',
    {
      fill: '#D97706',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureAngle: -35,
      hachureGap: 8,
      stroke: PAL.ink,
      strokeWidth: 3.0,
      roughness: 1.1,
      seed: bSeed + 1,
    },
    penTracker
  );
  // Crescent cutout shadow in Prussian night-sky tone so it reads as a sculpted crescent + full orb
  if (p > 0.35) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(moonX + 24, moonY - 8, 72, opts),
      seg(p, 0.35, 0.85),
      '#142242',
      {
        fill: '#2B4478',
        fillStyle: 'hachure',
        fillWeight: 1.4,
        hachureAngle: 45,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 2.2,
        roughness: 1.0,
        seed: bSeed + 2,
      }
    );
  }

  // 3B. Pts.js Radial Pocket-Watch Midnight Clock (x + 68, y + 4)
  const clkX = x + 68;
  const clkY = y + 4;
  const clkP = seg(p, 0.2, 1.0);
  if (clkP > 0.02) {
    // Pocket-watch top brass bow ring
    const bowD = gen.circle(clkX, clkY - 68, 26, {
      stroke: '#F59E0B',
      strokeWidth: 3.2,
      roughness: 0.9,
      seed: bSeed + 3,
    });
    drawRoughProgressive(ctx, bowD, clkP, penTracker);

    // Outer Brass Bezel
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(clkX, clkY, 108, opts),
      clkP,
      '#F59E0B',
      {
        fill: '#B45309',
        fillStyle: 'hachure',
        fillWeight: 1.6,
        hachureAngle: 30,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.0,
        seed: bSeed + 4,
      },
      penTracker
    );

    // Cream Enamel Clock Face
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(clkX, clkY, 88, opts),
      clkP,
      '#FFFDF7',
      {
        fill: '#E6D7C0',
        fillStyle: 'hachure',
        fillWeight: 1.0,
        hachureAngle: -25,
        hachureGap: 14,
        stroke: PAL.ink,
        strokeWidth: 2.4,
        roughness: 0.85,
        seed: bSeed + 5,
      }
    );

    // Pts.js Radial Hour Ticks around the dial
    if (clkP > 0.45 && typeof Pts !== 'undefined') {
      const centerPt = new Pts.Pt(clkX, clkY);
      for (let i = 0; i < 12; i++) {
        const ang = (i * TAU) / 12 - TAU / 4;
        const pInner = centerPt.$add(Math.cos(ang) * 32, Math.sin(ang) * 32);
        const pOuter = centerPt.$add(Math.cos(ang) * 40, Math.sin(ang) * 40);
        const tickD = gen.line(pInner.x, pInner.y, pOuter.x, pOuter.y, {
          stroke: i === 0 ? PAL.coral : PAL.ink,
          strokeWidth: i % 3 === 0 ? 3.2 : 1.8,
          roughness: 0.6,
          seed: bSeed + 10 + i,
        });
        drawRoughProgressive(ctx, tickD, 1.0);
      }
    }

    // Clock Hands striking 12:00 Midnight (半夜)!
    if (clkP > 0.55) {
      const h1 = gen.line(clkX, clkY + 4, clkX, clkY - 32, {
        stroke: PAL.coral,
        strokeWidth: 4.2,
        roughness: 0.7,
        seed: bSeed + 30,
      });
      const h2 = gen.line(clkX, clkY + 4, clkX + 7, clkY - 24, {
        stroke: PAL.ink,
        strokeWidth: 3.4,
        roughness: 0.7,
        seed: bSeed + 31,
      });
      drawRoughProgressive(ctx, h1, 1.0);
      drawRoughProgressive(ctx, h2, 1.0);

      // "12:00" tiny ink label at top of dial
      ctx.save();
      ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = PAL.coral;
      ctx.textAlign = 'center';
      ctx.fillText('XII', clkX, clkY + 26);
      ctx.restore();
    }
  }
}

// ============================================================================
// 4. 猫头鹰 (CAT-HEAD + EAGLE -> HEDWIG) & PTS.JS CATMULL-ROM FLIGHT SPLINE
// ============================================================================
function sketchCatEagleOwlMorph(ctx, gen, perchX, perchY, t, st, penTracker) {
  const enterK = st.owlEnter !== undefined ? st.owlEnter : 1.0;
  if (enterK <= 0.01) return;

  const bSeed = boilSeed(300, t, 9);
  const morphK = st.owlMorph !== undefined ? st.owlMorph : 1.0;
  const flyK = clamp(st.w3 || 0);
  const delivK = clamp(st.w6 || 0);
  const happyK = clamp(st.w9 || 0);

  // 4A. Compute Flight Position & Trajectory using Pts.Curve.catmullRom!
  const startPt = [perchX + 32, perchY - 210];
  const midPt1 = [perchX + 115, perchY - 265];
  const midPt2 = [435, perchY - 245];
  const endPt = [508, 535];

  let curX = startPt[0], curY = startPt[1];
  if (typeof Pts !== 'undefined') {
    const ctrl = new Pts.Group(
      new Pts.Pt(startPt),
      new Pts.Pt(startPt),
      new Pts.Pt(midPt1),
      new Pts.Pt(midPt2),
      new Pts.Pt(endPt),
      new Pts.Pt(endPt)
    );
    const spline = Pts.Curve.catmullRom(ctrl, 16);
    if (spline && spline.length > 1) {
      const fIdx = easeInOutCubic(flyK) * (spline.length - 1);
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(spline.length - 1, i0 + 1);
      const frac = fIdx - i0;
      curX = lerp(spline[i0].x, spline[i1].x, frac);
      curY = lerp(spline[i0].y, spline[i1].y, frac) + Math.sin(t * 3.8) * 6;

      // Draw architectural dashed ink flight spline trail during 飞过 (w3)
      if (flyK > 0.02) {
        const trailLimit = Math.max(2, Math.floor(easeInOutCubic(flyK) * spline.length));
        const trailPts = spline.slice(0, trailLimit).map((pt) => [pt.x, pt.y]);
        ctx.save();
        ctx.globalAlpha = 1 - clamp(st.w5 || 0) * 0.75;
        const trailD = gen.linearPath(trailPts, {
          stroke: '#FDE047',
          strokeWidth: 3.0,
          roughness: 1.2,
          seed: bSeed + 90,
        });
        drawRoughProgressive(ctx, trailD, 1.0, flyK < 0.92 ? penTracker : null);
        ctx.restore();
      }
    }
  }

  // --------------------------------------------------------------------------
  // PHASE A: HAND-SKETCHED CAT HEAD (猫头) + GOLDEN EAGLE (鹰) (1.62s .. 2.85s)
  // --------------------------------------------------------------------------
  if (morphK < 0.72) {
    const splitFade = 1 - seg(morphK, 0.45, 0.72);
    const converge = easeInOutCubic(seg(morphK, 0.25, 0.65));
    const sepX = lerp(90, 0, converge);
    const drawP = clamp(enterK);
    const stageX = lerp(425, curX, converge);
    const stageY = lerp(475, curY, converge);
    const stageScale = lerp(1.25, 1.0, converge);

    ctx.save();
    ctx.globalAlpha = splitFade;
    ctx.translate(stageX, stageY);
    ctx.scale(stageScale, stageScale);

    // 1. Hand-Sketched Ginger Tabby Cat Head (猫头) on the Left
    const cx = -sepX;
    const cy = 0;

    // Pointed Cat Ears
    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) =>
          g.polygon(
            [
              [cx + side * 12, cy - 28],
              [cx + side * 34, cy - 58],
              [cx + side * 38, cy - 16],
            ],
            opts
          ),
        drawP,
        '#F59E0B',
        {
          fill: PAL.coral,
          fillStyle: 'hachure',
          fillWeight: 1.6,
          hachureAngle: side * 40,
          hachureGap: 6,
          stroke: PAL.ink,
          strokeWidth: 2.8,
          roughness: 1.0,
          seed: bSeed + 10 + side,
        },
        penTracker
      );
    }

    // Cat Head Circle (Ginger gouache + diagonal hachure stripes)
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(cx, cy, 82, 74, opts),
      drawP,
      '#FBBF24',
      {
        fill: '#D97706',
        fillStyle: 'hachure',
        fillWeight: 1.8,
        hachureAngle: -35,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 3.0,
        roughness: 1.05,
        seed: bSeed + 12,
      },
      penTracker
    );

    // Emerald Cat Eyes, Pink Nose & Inked Whiskers
    if (drawP > 0.4) {
      for (const side of [-1, 1]) {
        drawGouacheAndRough(
          ctx,
          gen,
          (g, opts) => g.circle(cx + side * 16, cy - 4, 18, opts),
          1.0,
          '#00B8CD',
          {
            fill: '#008A9E',
            fillStyle: 'solid',
            stroke: PAL.ink,
            strokeWidth: 2.4,
            roughness: 0.7,
            seed: bSeed + 14 + side,
          }
        );
        ctx.fillStyle = PAL.ink;
        ctx.beginPath();
        ctx.ellipse(cx + side * 16, cy - 4, 2.5, 6, 0, 0, TAU);
        ctx.fill();
      }
      // Whiskers
      for (const side of [-1, 1]) {
        const w1 = gen.line(cx + side * 22, cy + 6, cx + side * 52, cy + 1, {
          stroke: '#FFFDF8',
          strokeWidth: 2.2,
          roughness: 0.9,
          seed: bSeed + 16 + side,
        });
        const w2 = gen.line(cx + side * 22, cy + 12, cx + side * 50, cy + 16, {
          stroke: '#FFFDF8',
          strokeWidth: 2.2,
          roughness: 0.9,
          seed: bSeed + 18 + side,
        });
        drawRoughProgressive(ctx, w1, 1.0);
        drawRoughProgressive(ctx, w2, 1.0);
      }
    }

    // Hand-drawn '+' Plus Sign in center
    if (converge < 0.45 && drawP > 0.5) {
      const p1 = gen.line(-14, 0, 14, 0, {
        stroke: '#FDE047',
        strokeWidth: 4.5,
        roughness: 0.9,
        seed: bSeed + 20,
      });
      const p2 = gen.line(0, -14, 0, 14, {
        stroke: '#FDE047',
        strokeWidth: 4.5,
        roughness: 0.9,
        seed: bSeed + 21,
      });
      drawRoughProgressive(ctx, p1, 1.0);
      drawRoughProgressive(ctx, p2, 1.0);
    }

    // 2. Hand-Sketched Golden Eagle (鹰) on the Right
    const ex = sepX;
    const ey = 0;
    const eFlap = Math.sin(t * 13) * 18;

    // Cross-Hatched Eagle Wings
    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) =>
          g.polygon(
            [
              [ex + side * 14, ey - 4],
              [ex + side * 58, ey - 28 + eFlap],
              [ex + side * 66, ey + 2 + eFlap * 0.6],
              [ex + side * 32, ey + 18],
            ],
            opts
          ),
        drawP,
        '#92400E',
        {
          fill: '#451A03',
          fillStyle: 'cross-hatch',
          fillWeight: 1.6,
          hachureAngle: side * 35,
          hachureGap: 6,
          stroke: PAL.ink,
          strokeWidth: 2.6,
          roughness: 1.0,
          seed: bSeed + 24 + side,
        },
        penTracker
      );
    }
    // Eagle Body & White Head + Hooked Golden Beak
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(ex, ey + 6, 44, 56, opts),
      drawP,
      '#78350F',
      {
        fill: '#451A03',
        fillStyle: 'cross-hatch',
        fillWeight: 1.5,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 2.6,
        roughness: 0.9,
        seed: bSeed + 26,
      }
    );
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(ex, ey - 22, 38, opts),
      drawP,
      '#FFFDF8',
      {
        fill: '#CBD5E1',
        fillStyle: 'hachure',
        fillWeight: 1.2,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 2.6,
        roughness: 0.9,
        seed: bSeed + 27,
      }
    );
    const beakD = gen.polygon(
      [[ex - 7, ey - 20], [ex + 7, ey - 20], [ex, ey - 6]],
      { fill: '#FACC15', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.2, seed: bSeed + 28 }
    );
    drawRoughProgressive(ctx, beakD, drawP);

    // Sketchbook Callout Labels beneath Cat Head and Eagle
    if (drawP > 0.45 && converge < 0.5) {
      ctx.font = '800 18px "Plus Jakarta Sans", "Noto Serif SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('猫头 · cat head', cx, cy + 58);
      ctx.fillText('鹰 · eagle', ex, ey + 58);
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // PHASE B: HEDWIG THE SNOWY OWL IN PEN & MULTI-ANGLE HATCHING (Panel 2 Style!)
  // --------------------------------------------------------------------------
  if (morphK > 0.35) {
    const owlP = clamp((morphK - 0.35) / 0.55);
    const owlScale = easeBack(owlP, 1.25) * 1.22;

    ctx.save();
    ctx.translate(curX, curY);
    ctx.scale(owlScale, owlScale);

    const isFlying =
      (flyK > 0.01 && flyK < 0.98) ||
      (morphK > 0.35 && morphK < 0.90) ||
      delivK > 0.05 ||
      happyK > 0.05;
    const flapY = isFlying ? Math.sin(t * 15) * 28 : Math.sin(t * 2.5) * 4;
    const wingSpan = isFlying ? 1.0 : 0.32;

    // 1. Multi-Angle Hatched Owl Wings (Directly matching Panel 2 of detail_10_capability_sheet.jpg!)
    for (const side of [-1, 1]) {
      const wx1 = side * 28;
      const wxMid = side * lerp(42, 92, wingSpan);
      const wxTip = side * lerp(36, 118, wingSpan);
      const wyTop = lerp(-8, -42 + flapY, wingSpan);
      const wyTip = lerp(28, -12 + flapY * 1.1, wingSpan);
      const wyBot = lerp(38, 28 + flapY * 0.4, wingSpan);

      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) =>
          g.polygon(
            [
              [wx1, -12],
              [wxMid, wyTop],
              [wxTip, wyTip],
              [side * lerp(30, 74, wingSpan), wyBot],
              [wx1, 22],
            ],
            opts
          ),
        owlP,
        '#FFFDF9',
        {
          fill: '#5B769E',
          fillStyle: 'hachure',
          fillWeight: 1.8,
          hachureAngle: side * 32,
          hachureGap: 6.5,
          stroke: PAL.ink,
          strokeWidth: 3.2,
          roughness: 1.05,
          seed: bSeed + 40 + side,
        },
        owlP < 0.95 ? penTracker : null
      );
    }

    // 2. Plump Oval Owl Body with Diamond Cross-Hatched Breast Feathers
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(0, 14, 78, 94, opts),
      owlP,
      '#FFFDF9',
      {
        fill: '#7A8FA8',
        fillStyle: 'cross-hatch',
        fillWeight: 1.6,
        hachureAngle: 42,
        hachureGap: 8.5,
        stroke: PAL.ink,
        strokeWidth: 3.4,
        roughness: 1.0,
        seed: bSeed + 45,
      },
      owlP < 0.95 ? penTracker : null
    );

    // 3. Ginger Hatched Cat-Ear Tufts (猫头鹰 visual etymology link!)
    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) =>
          g.polygon(
            [
              [side * 14, -52],
              [side * 30, -76],
              [side * 32, -44],
            ],
            opts
          ),
        owlP,
        '#F59E0B',
        {
          fill: PAL.coral,
          fillStyle: 'hachure',
          fillWeight: 1.6,
          hachureGap: 5,
          stroke: PAL.ink,
          strokeWidth: 2.6,
          roughness: 0.9,
          seed: bSeed + 48 + side,
        }
      );
    }

    // 4. Owl Head Circle + Large Amber Ringed Owl Eyes & Beak
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(0, -32, 68, 60, opts),
      owlP,
      '#FFFDF9',
      {
        fill: '#CBD5E1',
        fillStyle: 'hachure',
        fillWeight: 1.1,
        hachureGap: 12,
        stroke: PAL.ink,
        strokeWidth: 3.2,
        roughness: 0.95,
        seed: bSeed + 50,
      }
    );

    for (const side of [-1, 1]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.circle(side * 15, -34, 22, opts),
        owlP,
        '#F59E0B',
        {
          fill: '#D97706',
          fillStyle: 'solid',
          stroke: PAL.ink,
          strokeWidth: 2.8,
          roughness: 0.8,
          seed: bSeed + 52 + side,
        }
      );
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(side * 15, -34, 5.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(side * 15 - 2, -36, 2.2, 0, TAU);
      ctx.fill();
    }

    // Diamond Beak
    const beakOwl = gen.polygon(
      [[0, -29], [7, -22], [0, -14], [-7, -22]],
      { fill: '#D97706', fillStyle: 'solid', stroke: PAL.ink, strokeWidth: 2.4, seed: bSeed + 55 }
    );
    drawRoughProgressive(ctx, beakOwl, owlP);

    // Small Hatched Envelope carried in claws during flight (before delivery at w6 = 13.57s)
    if (flyK > 0.05 && delivK < 0.35) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(-28, 44, 56, 38, opts),
        1.0,
        '#FEF3C7',
        {
          fill: '#D97706',
          fillStyle: 'hachure',
          fillWeight: 1.3,
          hachureGap: 7,
          stroke: PAL.ink,
          strokeWidth: 2.4,
          roughness: 0.9,
          seed: bSeed + 58,
        }
      );
      const sealSmall = gen.circle(0, 63, 12, {
        fill: PAL.coral,
        fillStyle: 'solid',
        stroke: PAL.ink,
        strokeWidth: 2.0,
        seed: bSeed + 59,
      });
      drawRoughProgressive(ctx, sealSmall, 1.0);
    }

    ctx.restore();
  }
}

// ============================================================================
// 5. ARCHITECTURAL CROSS-HATCHED PRIVET DRIVE, HARRY, ASTROLABE & SCROLL
// ============================================================================
function sketchPrivetDriveAndHarry(ctx, gen, x, y, t, st, penTracker) {
  const bSeed = boilSeed(500, t, 8);
  const winOpen = clamp(st.w4 || 0);
  const harryK = clamp(st.w5 || 0);
  const delivK = clamp(st.w6 || 0);
  const sealK = clamp(st.w7 || 0);
  const magicK = clamp(st.w8 || 0);
  const letterK = clamp(st.w9 || 0);

  const hw = 256, hh = 276;
  const hx = x - hw / 2;
  const hy = y - hh / 2;

  // 5A. Warm Window Glow Spill behind Privet Drive
  drawGlow(ctx, x, y - 10, lerp(180, 260, winOpen), 'rgba(253, 224, 71, 0.32)', 'rgba(253, 224, 71, 0)');

  // 5B. Cross-Hatched Terracotta Brick Cottage Wall (Panel 1 of detail_10_capability_sheet.jpg!)
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(hx, hy, hw, hh, opts),
    1.0,
    '#D97B5E',
    {
      fill: '#7C2D12',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureAngle: -35,
      hachureGap: 9,
      stroke: PAL.ink,
      strokeWidth: 3.4,
      roughness: 1.15,
      seed: bSeed + 1,
    }
  );

  // Sandstone Corner Quoins along left and right edges
  for (let qy = hy + 18; qy < hy + hh - 30; qy += 46) {
    for (const qx of [hx, hx + hw - 22]) {
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(qx, qy, 22, 26, opts),
        1.0,
        '#EFE6D5',
        {
          fill: '#A89F91',
          fillStyle: 'hachure',
          fillWeight: 1.3,
          hachureGap: 6,
          stroke: PAL.ink,
          strokeWidth: 2.2,
          roughness: 0.9,
          seed: bSeed + qy + qx,
        }
      );
    }
  }

  // Steep Slate Hatched Roof + Chimney with Stippled Smoke Puffs
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g. rectangle(hx + hw - 76, hy - 122, 42, 74, opts),
    1.0,
    '#C85A3B',
    {
      fill: '#7C2D12',
      fillStyle: 'cross-hatch',
      fillWeight: 1.6,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 1.0,
      seed: bSeed + 4,
    }
  );
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [hx - 24, hy + 4],
          [x, hy - 132],
          [hx + hw + 24, hy + 4],
        ],
        opts
      ),
    1.0,
    '#334155',
    {
      fill: '#0F172A',
      fillStyle: 'hachure',
      fillWeight: 2.2,
      hachureAngle: -42,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 3.8,
      roughness: 1.1,
      seed: bSeed + 5,
    }
  );

  // Stippled Boxwood Hedges along Foundation (fillStyle: 'dots')
  for (let bxH = hx + 24; bxH <= hx + hw - 24; bxH += 56) {
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.ellipse(bxH, hy + hh, 68, 52, opts),
      1.0,
      '#4D7C5D',
      {
        fill: '#1E3A28',
        fillStyle: 'dots',
        fillWeight: 2.0,
        hachureGap: 8,
        stroke: PAL.ink,
        strokeWidth: 2.6,
        roughness: 1.2,
        seed: bSeed + bxH,
      }
    );
  }

  // 5C. Bedroom Window & Hinged Cross-Hatched Shutters (窗口 at 9.06s!)
  const winW = 136, winH = 164;
  const winX = x - winW / 2;
  const winY = y - winH / 2 - 8;

  // Molded Stone Window Surround & Sill
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(winX - 10, winY - 10, winW + 20, winH + 20, opts),
    1.0,
    '#EFE6D5',
    {
      fill: '#A89F91',
      fillStyle: 'hachure',
      fillWeight: 1.2,
      hachureGap: 8,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.95,
      seed: bSeed + 15,
    }
  );

  // Window Interior (Dark cross-hatched night before w4, Golden hatched bedroom once w4 opens!)
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(winX, winY, winW, winH, opts),
    1.0,
    winOpen > 0.1 ? '#FEF08A' : '#1E293B',
    {
      fill: winOpen > 0.1 ? '#F59E0B' : '#0F172A',
      fillStyle: 'hachure',
      fillWeight: 2.0,
      hachureAngle: 35,
      hachureGap: 7.5,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.95,
      seed: bSeed + 16,
    }
  );

  // Hinged Cross-Hatched Teal-Slate Wooden Shutters (Swing outward as winOpen goes 0 -> 1)
  const openE = easeBack(winOpen, 1.2);
  const shutW = lerp(winW / 2 - 2, 48, openE);
  // Left shutter
  const lsX = lerp(winX, winX - shutW - 6, openE);
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(lsX, winY + 2, shutW, winH - 4, opts),
    1.0,
    '#285E6B',
    {
      fill: '#13333B',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureAngle: 45,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 1.0,
      seed: bSeed + 17,
    }
  );
  // Right shutter
  const rsX = lerp(winX + winW / 2 + 2, winX + winW + 6, openE);
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(rsX, winY + 2, shutW, winH - 4, opts),
    1.0,
    '#285E6B',
    {
      fill: '#13333B',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureAngle: -45,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 1.0,
      seed: bSeed + 18,
    }
  );

  // Rough Notation Red-Pencil Box around the Window when 窗口 (w4) is tapped!
  if (winOpen > 0.02 && harryK < 0.85) {
    drawRoughNotation(
      ctx,
      gen,
      'box',
      winX - 18,
      winY - 18,
      winW + 36,
      winH + 36,
      winOpen,
      { color: PAL.coral, strokeWidth: 4.0, seed: bSeed + 19 },
      winOpen < 0.9 ? penTracker : null
    );
  }

  // 5D. Hand-Sketched Harry Potter in the Open Window (给哈利 at 11.20s!)
  if (harryK > 0.02) {
    const hp = clamp(harryK);
    const hxC = x;
    const hyC = winY + winH - 36 + (1 - easeBack(hp, 1.2)) * 35;

    ctx.save();
    // Clip to window interior so Harry sits cleanly inside the window frame
    ctx.beginPath();
    ctx.rect(winX + 2, winY + 2, winW - 4, winH - 4);
    ctx.clip();

    // Hogwarts Dark Cloak Shoulders
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) =>
        g.polygon(
          [
            [hxC - 48, hyC + 42],
            [hxC - 30, hyC - 12],
            [hxC + 30, hyC - 12],
            [hxC + 48, hyC + 42],
          ],
          opts
        ),
      hp,
      '#1E293B',
      {
        fill: '#0F172A',
        fillStyle: 'cross-hatch',
        fillWeight: 1.8,
        hachureGap: 6,
        stroke: PAL.ink,
        strokeWidth: 2.8,
        roughness: 0.9,
        seed: bSeed + 60,
      },
      hp < 0.92 ? penTracker : null
    );

    // Hatched Burgundy & Gold Gryffindor Scarf
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.rectangle(hxC - 32, hyC - 20, 64, 22, opts),
      hp,
      '#B91C1C',
      {
        fill: '#FACC15',
        fillStyle: 'hachure',
        fillWeight: 2.8,
        hachureAngle: 5,
        hachureGap: 7,
        stroke: PAL.ink,
        strokeWidth: 2.6,
        roughness: 0.9,
        seed: bSeed + 61,
      }
    );

    // Face Circle
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) => g.circle(hxC, hyC - 52, 64, opts),
      hp,
      '#FDE68A',
      {
        fill: '#F59E0B',
        fillStyle: 'hachure',
        fillWeight: 1.0,
        hachureGap: 14,
        stroke: PAL.ink,
        strokeWidth: 2.8,
        roughness: 0.85,
        seed: bSeed + 62,
      },
      hp < 0.92 ? penTracker : null
    );

    // Messy Jet-Black Cross-Hatched Hair Cap
    drawGouacheAndRough(
      ctx,
      gen,
      (g, opts) =>
        g.polygon(
          [
            [hxC - 34, hyC - 54],
            [hxC - 28, hyC - 82],
            [hxC, hyC - 88],
            [hxC + 28, hyC - 82],
            [hxC + 34, hyC - 54],
            [hxC + 10, hyC - 66],
            [hxC - 12, hyC - 64],
          ],
          opts
        ),
      hp,
      '#0F172A',
      {
        fill: '#000000',
        fillStyle: 'cross-hatch',
        fillWeight: 2.0,
        hachureGap: 5,
        stroke: PAL.ink,
        strokeWidth: 2.6,
        roughness: 1.1,
        seed: bSeed + 63,
      }
    );

    // Round Ink Spectacles & Lightning Bolt Scar
    if (hp > 0.45) {
      for (const side of [-1, 1]) {
        const specD = gen.circle(hxC + side * 14, hyC - 50, 21, {
          stroke: PAL.ink,
          strokeWidth: 2.8,
          roughness: 0.7,
          seed: bSeed + 65 + side,
        });
        drawRoughProgressive(ctx, specD, 1.0);
        ctx.fillStyle = PAL.ink;
        ctx.beginPath();
        ctx.arc(hxC + side * 14, hyC - 50, 3.8, 0, TAU);
        ctx.fill();
      }
      // Scar
      const scarD = gen.linearPath(
        [[hxC + 6, hyC - 72], [hxC + 2, hyC - 65], [hxC + 7, hyC - 64], [hxC + 3, hyC - 58]],
        { stroke: PAL.coral, strokeWidth: 2.6, roughness: 0.5, seed: bSeed + 68 }
      );
      drawRoughProgressive(ctx, scarD, 1.0);
    }

    // Holly Wand waved when 魔法 (w8) is tapped!
    if (magicK > 0.02) {
      const wandAng = Math.sin(t * 7) * 8;
      const wandD = gen.line(hxC + 24, hyC - 8, hxC + 54, hyC - 48 + wandAng, {
        stroke: '#78350F',
        strokeWidth: 4.5,
        roughness: 0.8,
        seed: bSeed + 69,
      });
      drawRoughProgressive(ctx, wandD, clamp(magicK));
    }

    ctx.restore();
  }

  // 5E. 3 Floating Hatched Hogwarts Candles above Roof (魔法 at 17.92s!)
  if (magicK > 0.02) {
    const mp = clamp(magicK);
    for (const [cxC, cyC, ph] of [
      [x - 115, hy - 78, 0],
      [x, hy - 155, 1.4],
      [x + 115, hy - 78, 2.8],
    ]) {
      const bob = Math.sin(t * 4 + ph) * 7;
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(cxC - 8, cyC + bob, 16, 42, opts),
        mp,
        '#FFFDF8',
        {
          fill: '#CBD5E1',
          fillStyle: 'hachure',
          fillWeight: 1.4,
          hachureGap: 6,
          stroke: PAL.ink,
          strokeWidth: 2.4,
          roughness: 0.8,
          seed: bSeed + 70 + cxC,
        }
      );
      const flameD = gen.polygon(
        [[cxC - 7, cyC + bob - 2], [cxC, cyC + bob - 22], [cxC + 7, cyC + bob - 2]],
        { fill: '#FACC15', fillStyle: 'solid', stroke: PAL.coral, strokeWidth: 2.0, seed: bSeed + 71 + cxC }
      );
      drawRoughProgressive(ctx, flameD, mp);
    }
  }

  // 5F. CENTER-STAGE LETTER (送来), WAX STAMP (一封), PTS.JS ASTROLABE (魔法) & SCROLL (信)
  if (delivK > 0.02) {
    const lx = 512;
    const ly = 682 + Math.sin(t * 3.2) * 4;
    const dp = clamp(delivK);
    const sp = clamp(sealK);
    const mp = clamp(magicK);
    const scP = clamp(letterK);

    // 1. PTS.JS SACRED GEOMETRIC ASTROLABE & HEXAGRAM STAR-WHEEL (魔法 at 17.92s — Panel 3 Style!)
    if (mp > 0.02 && typeof Pts !== 'undefined') {
      ctx.save();
      const center = new Pts.Pt(lx, ly);
      const rot = t * 0.45;

      // Outer & inner golden astrolabe rings
      const rOuter = gen.circle(lx, ly, 196, {
        stroke: '#FACC15',
        strokeWidth: 2.6,
        roughness: 1.15,
        seed: bSeed + 80,
      });
      const rInner = gen.circle(lx, ly, 152, {
        stroke: '#F59E0B',
        strokeWidth: 2.0,
        roughness: 1.1,
        seed: bSeed + 81,
      });
      drawRoughProgressive(ctx, rOuter, mp, mp < 0.9 ? penTracker : null);
      drawRoughProgressive(ctx, rInner, mp);

      // Pts.js Hexagram: Upward Coral Triangle + Downward Teal Triangle
      const tri1 = [];
      const tri2 = [];
      for (let i = 0; i < 3; i++) {
        const a1 = rot + (i * TAU) / 3 - TAU / 4;
        const a2 = -rot + (i * TAU) / 3 + TAU / 4;
        const p1 = center.$add(Math.cos(a1) * 92, Math.sin(a1) * 92);
        const p2 = center.$add(Math.cos(a2) * 92, Math.sin(a2) * 92);
        tri1.push([p1.x, p1.y]);
        tri2.push([p2.x, p2.y]);
      }
      const triD1 = gen.polygon(tri1, {
        stroke: PAL.coralBright,
        strokeWidth: 3.2,
        roughness: 1.0,
        seed: bSeed + 82,
      });
      const triD2 = gen.polygon(tri2, {
        stroke: PAL.tealBright,
        strokeWidth: 3.2,
        roughness: 1.0,
        seed: bSeed + 83,
      });
      drawRoughProgressive(ctx, triD1, seg(mp, 0.15, 0.9), mp < 0.9 ? penTracker : null);
      drawRoughProgressive(ctx, triD2, seg(mp, 0.3, 1.0));
      ctx.restore();
    }

    if (scP < 0.5) {
      // 2. Hand-Sketched Parchment Envelope (送来 13.57s)
      const ew = 136, eh = 92;
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(lx - ew / 2, ly - eh / 2, ew, eh, opts),
        dp,
        '#FEF3C7',
        {
          fill: '#D97706',
          fillStyle: 'hachure',
          fillWeight: 1.5,
          hachureAngle: -30,
          hachureGap: 8,
          stroke: PAL.ink,
          strokeWidth: 3.2,
          roughness: 1.0,
          seed: bSeed + 85,
        },
        dp < 0.92 ? penTracker : null
      );
      // Envelope V-flap
      const flapD = gen.linearPath(
        [[lx - ew / 2, ly - eh / 2], [lx, ly + 8], [lx + ew / 2, ly - eh / 2]],
        { stroke: PAL.ink, strokeWidth: 3.0, roughness: 0.9, seed: bSeed + 86 }
      );
      drawRoughProgressive(ctx, flapD, dp);

      // 3. Crimson Cross-Hatched Wax Seal & Plunging Stamp (一封 15.59s)
      if (sp > 0.02) {
        drawGouacheAndRough(
          ctx,
          gen,
          (g, opts) => g.circle(lx, ly + 6, 40, opts),
          sp,
          '#DC2626',
          {
            fill: '#7F1D1D',
            fillStyle: 'cross-hatch',
            fillWeight: 1.8,
            hachureGap: 5,
            stroke: PAL.ink,
            strokeWidth: 2.8,
            roughness: 1.0,
            seed: bSeed + 87,
          },
          sp < 0.85 ? penTracker : null
        );
        ctx.save();
        ctx.font = '900 18px "Noto Serif SC", serif';
        ctx.fillStyle = '#FEF08A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', lx, ly + 7);
        ctx.restore();

        // Plunging Rosewood & Brass Wax Stamp Handle during 一封
        if (sp > 0.05 && sp < 0.88) {
          const liftY = easeInOutCubic(seg(sp, 0.35, 0.88)) * 68;
          drawGouacheAndRough(
            ctx,
            gen,
            (g, opts) =>
              g.polygon(
                [
                  [lx - 16, ly - 12 - liftY],
                  [lx + 16, ly - 12 - liftY],
                  [lx + 10, ly - 56 - liftY],
                  [lx - 10, ly - 56 - liftY],
                ],
                opts
              ),
            1.0,
            '#92400E',
            {
              fill: '#451A03',
              fillStyle: 'cross-hatch',
              fillWeight: 1.6,
              hachureGap: 5,
              stroke: PAL.ink,
              strokeWidth: 2.6,
              seed: bSeed + 88,
            }
          );
          drawGouacheAndRough(
            ctx,
            gen,
            (g, opts) => g.circle(lx, ly - 64 - liftY, 26, opts),
            1.0,
            '#B91C1C',
            {
              fill: '#7F1D1D',
              fillStyle: 'hachure',
              fillWeight: 1.6,
              stroke: PAL.ink,
              strokeWidth: 2.6,
              seed: bSeed + 89,
            }
          );
        }
      }
    } else {
      // 4. Unfolded Hogwarts Acceptance Scroll (信 19.95s)
      const uP = seg(scP, 0.45, 1.0);
      const sw = 124, sh = 144;
      drawGouacheAndRough(
        ctx,
        gen,
        (g, opts) => g.rectangle(lx - sw / 2, ly - sh / 2, sw, sh, opts),
        uP,
        '#FFFDF5',
        {
          fill: '#E6D5B8',
          fillStyle: 'hachure',
          fillWeight: 1.2,
          hachureAngle: -25,
          hachureGap: 10,
          stroke: PAL.ink,
          strokeWidth: 3.0,
          roughness: 1.0,
          seed: bSeed + 91,
        },
        uP < 0.92 ? penTracker : null
      );
      // Top & bottom wooden scroll dowels
      for (const dy of [-sh / 2 - 6, sh / 2 - 8]) {
        drawGouacheAndRough(
          ctx,
          gen,
          (g, opts) => g.rectangle(lx - sw / 2 - 14, ly + dy, sw + 28, 14, opts),
          uP,
          '#92400E',
          {
            fill: '#451A03',
            fillStyle: 'hachure',
            fillWeight: 1.5,
            hachureGap: 6,
            stroke: PAL.ink,
            strokeWidth: 2.6,
            seed: bSeed + 92 + dy,
          }
        );
      }
      // Crimson Wax Crest + Inked Lines on Scroll
      if (uP > 0.35) {
        const crestD = gen.circle(lx, ly - 36, 26, {
          fill: '#DC2626',
          fillStyle: 'solid',
          stroke: PAL.ink,
          strokeWidth: 2.4,
          seed: bSeed + 95,
        });
        drawRoughProgressive(ctx, crestD, 1.0);
        for (const lineY of [-6, 14, 34, 50]) {
          const lD = gen.line(lx - 38, ly + lineY, lx + 38, ly + lineY, {
            stroke: lineY === -6 ? PAL.coral : PAL.inkSoft,
            strokeWidth: 3.2,
            roughness: 0.9,
            seed: bSeed + 96 + lineY,
          });
          drawRoughProgressive(ctx, lD, 1.0);
        }
      }
    }
  }
}

// ============================================================================
// 6. HAND-SKETCHED TEAL CERAMIC MUG & READER'S TAPPING HAND
// ============================================================================
function sketchTealMug(ctx, gen, x, y, t) {
  const bSeed = boilSeed(700, t, 6);

  // Coral Hatched Saucer
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(x, y + 38, 134, 34, opts),
    1.0,
    '#FF6F59',
    {
      fill: '#9E2B1B',
      fillStyle: 'hachure',
      fillWeight: 1.6,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 3.0,
      roughness: 1.0,
      seed: bSeed + 1,
    }
  );

  // Mug Handle
  const handleD = gen.ellipse(x + 44, y, 42, 46, {
    stroke: PAL.ink,
    strokeWidth: 6.5,
    roughness: 0.9,
    seed: bSeed + 2,
  });
  drawRoughProgressive(ctx, handleD, 1.0);

  // Kanshu Teal Cross-Hatched Mug Body
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(x - 44, y - 36, 88, 72, opts),
    1.0,
    '#00B8CD',
    {
      fill: '#005666',
      fillStyle: 'cross-hatch',
      fillWeight: 1.6,
      hachureAngle: -35,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 1.0,
      seed: bSeed + 3,
    }
  );

  // Hot Cocoa Rim Ellipse
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.ellipse(x, y - 36, 86, 24, opts),
    1.0,
    '#FFFDF8',
    {
      fill: '#92400E',
      fillStyle: 'hachure',
      fillWeight: 2.0,
      hachureGap: 5,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      seed: bSeed + 4,
    }
  );

  // Hand-Sketched Rising Steam Curls
  for (let s = 0; s < 2; s++) {
    const ph = (t * 0.7 + s * 0.5) % 1;
    const sy = y - 55 - ph * 38;
    const sx = x - 14 + s * 28 + Math.sin(t * 3 + s) * 6;
    const steamD = gen.curve(
      [[sx, sy + 18], [sx - 8, sy + 4], [sx + 8, sy - 12]],
      { stroke: '#FFFDF8', strokeWidth: 3.0 * (1 - ph * 0.6), roughness: 1.1, seed: bSeed + 10 + s }
    );
    drawRoughProgressive(ctx, steamD, 1.0);
  }
}

function sketchReaderHand(ctx, gen, tx, ty, tapRip, alphaK, t) {
  if (alphaK <= 0.02) return;
  const bSeed = boilSeed(800, t, 10);
  const press = tapRip > 0 && tapRip < 0.45 ? Math.sin((tapRip / 0.45) * Math.PI) : 0;

  // Sketchy Ink Tap Ripple Rings around fingertip
  if (tapRip > 0.01 && tapRip < 0.96) {
    ctx.save();
    ctx.globalAlpha = (1 - tapRip) * 0.85 * alphaK;
    const r = lerp(16, 62, easeOut(tapRip));
    const ripD = gen.ellipse(tx, ty - 4, r * 2, r * 1.1, {
      stroke: PAL.coral,
      strokeWidth: 2.6,
      roughness: 1.2,
      seed: bSeed + 1,
    });
    drawRoughProgressive(ctx, ripD, 1.0);
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = clamp(alphaK);
  ctx.translate(tx + 8, ty + 32 - press * 5);
  ctx.rotate(-0.28 - press * 0.06);
  ctx.scale(0.68, 0.68);

  // Hand & Extended Index Finger Polygon
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [-14, -48],
          [-2, -48],
          [-1, -12],
          [22, -8],
          [26, 26],
          [-18, 28],
          [-26, 4],
          [-15, -8],
        ],
        opts
      ),
    1.0,
    '#FDE2D2',
    {
      fill: '#D99B78',
      fillStyle: 'hachure',
      fillWeight: 1.4,
      hachureAngle: -35,
      hachureGap: 7,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 2,
    }
  );

  // Cross-Hatched Coral Knit Sweater Cuff
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(-22, 24, 52, 28, opts),
    1.0,
    '#FF6F59',
    {
      fill: '#9E2B1B',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureGap: 6,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.95,
      seed: bSeed + 3,
    }
  );

  ctx.restore();
}
