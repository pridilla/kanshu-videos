// s01_hook.js: Act 1 — The Inciting Split (0.0s – 4.5s)
// Directive:
// Visuals: Full-bleed aged Xuan paper with organic tannin washes and 12 FPS line boil (jit(a)).
// At 1.0s, a colossal ink stroke drops into screen center forming 帮助.
// At 3.0s, a diagonal ink fissure slashes across the screen: 帮 splits violently to the left and 助 to the right
// with radial ink splatters and a deep camera rumble (shakeXY(t, 18)).
// Audio: 'Bāngzhù!' vocal hit + heavy bass impact + whoosh sweep.
// Rules: Full-bleed 1080x1920, NO rectangular cards/boxes, NO English lecture titles or subtitles.

(() => {
  function drawHook(t, lt, dur) {
    // Determine screen shake
    let shake = [0, 0];
    if (lt >= 1.0 && lt < 1.8) {
      shake = shakeXY(lt, 14 * Math.max(0, 1 - (lt - 1.0) * 1.5));
    } else if (lt >= 3.0 && lt < 4.2) {
      shake = shakeXY(lt, 18 * Math.max(0, 1 - (lt - 3.0) * 1.2));
    }
    camBegin(W / 2 + shake[0], H / 2 + shake[1], 1.0, 0);

    // Dynamic background tannin wash blooms & swirling mist (full bleed)
    const sunRot = lt * 0.08;
    for (let i = 0; i < 14; i++) {
      const a0 = sunRot + (i / 14) * TAU;
      const a1 = a0 + 0.22;
      const r = 1350;
      paint([
        [W / 2, H / 2],
        [W / 2 + Math.cos(a0) * r, H / 2 + Math.sin(a0) * r],
        [W / 2 + Math.cos(a1) * r, H / 2 + Math.sin(a1) * r]
      ], {
        wash: i % 2 === 0 ? PAL.paperDark : PAL.goldLt,
        washOp: 35,
        bleed: 0.18,
        tex: 0.5,
        ink: null
      });
    }

    // ---------------------------------------------------------
    // Phase 1: 0.0s – 0.9s (Anticipation / Ink droplet gathering)
    // ---------------------------------------------------------
    if (lt < 0.9) {
      const dropK = easeIn(lt / 0.9);
      const dropY = lerp(-120, H / 2, dropK);
      // Falling heavy obsidian sumi drop
      paint(ellPts(W / 2, dropY, 42 * (1 - dropK * 0.4), 64 * (1 + dropK * 0.5), 20, 2), {
        wash: PAL.ink,
        washOp: 255,
        fill: PAL.ink,
        fillOp: 200,
        ink: PAL.ink,
        sw: 2.5
      });
      // Trailing ink drip spline
      if (dropY > 0) {
        inkLine([[W / 2, -50], [W / 2 + jit(4), dropY * 0.5], [W / 2, dropY - 20]], 4.5, PAL.ink, 'ink');
      }
    }

    // ---------------------------------------------------------
    // Phase 2: 0.9s – 3.0s (Colossal Ink Stroke drops forming 帮助)
    // ---------------------------------------------------------
    if (lt >= 0.9 && lt < 3.0) {
      const pLt = lt - 0.9;
      const popChar = backOut(clamp(pLt / 0.25), 2.2);

      // Radial ink shockwave and splatters on landing
      if (pLt < 0.6) {
        const ringR = pLt * 750;
        paint(ellPts(W / 2, H / 2, ringR, ringR, 28, 5), {
          wash: null,
          ink: PAL.gold,
          sw: Math.max(0.5, 4.0 - pLt * 6),
          br: 'inkfine'
        });
        inkSplatters(W / 2, H / 2, 28, 380, PAL.ink);
        inkSplatters(W / 2, H / 2, 12, 250, PAL.cinnabar);
      }

      // Colossal compound 帮助 painted across the center of screen
      // 帮 on left, 助 on right
      const centerSpacing = 260;
      letter('帮', W / 2 - centerSpacing, H / 2, 360 * popChar, PAL.cinnabar, {
        font: `bold ${360 * popChar}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: -0.02
      });

      letter('助', W / 2 + centerSpacing, H / 2, 360 * popChar, PAL.cinnabar, {
        font: `bold ${360 * popChar}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: 0.02
      });

      // Ambient calligraphy splash drops around the characters
      for (let s = 0; s < 6; s++) {
        const sx = W / 2 - 400 + s * 160 + jit(20);
        const sy = H / 2 - 250 + (s % 2) * 480 + jit(20);
        paint(ellPts(sx, sy, 8 + jit(4), 12 + jit(4), 12, 2), {
          wash: PAL.ink,
          fill: PAL.ink,
          ink: null
        });
      }
    }

    // ---------------------------------------------------------
    // Phase 3: 3.0s – 4.5s (Violent Diagonal Fissure & Character Split)
    // ---------------------------------------------------------
    if (lt >= 3.0) {
      const pLt = lt - 3.0;
      const splitK = easeOut(pLt / 1.5);
      const leftShift = splitK * 320;
      const rightShift = splitK * 320;

      // Diagonal slashing fissure cutting across the screen from top-right to bottom-left
      const crackProg = clamp(pLt / 0.25);
      const crackPts = [
        [lerp(W * 0.7, W * 0.75, crackProg) + jit(12), -100],
        [W / 2 + 30 + jit(15), H * 0.3],
        [W / 2 - 20 + jit(18), H * 0.5],
        [W / 2 - 60 + jit(15), H * 0.7],
        [lerp(W * 0.3, W * 0.2, crackProg) + jit(12), H + 100]
      ];

      // Deep dark ink fissure slash
      inkLine(crackPts, 8.0 * crackProg, PAL.ink, 'dry', 0.1);
      inkLine(crackPts, 3.5 * crackProg, PAL.cinnabar, 'inkfine', 0.1);

      // Splintering golden sparks & ink splatters radiating from the fissure
      if (pLt < 0.8) {
        inkSplatters(W / 2, H / 2, 32, 450, PAL.cinnabar);
        inkSplatters(W / 2, H / 2, 16, 320, PAL.gold);
        for (let sp = 0; sp < 8; sp++) {
          const spx = W / 2 + jit(200);
          const spy = H / 2 + jit(400);
          paint(starPts(spx, spy, 16, 0.4, 4), { wash: PAL.goldLt, ink: null });
        }
      }

      // 帮 splits violently to the left with dynamic camera tilt
      const centerSpacing = 260;
      letter('帮', W / 2 - centerSpacing - leftShift, H / 2 - splitK * 40, 360, PAL.terracotta, {
        font: 'bold 360px "Ma Shan Zheng", serif',
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: -0.03 - splitK * 0.08
      });

      // 助 splits violently to the right
      letter('助', W / 2 + centerSpacing + rightShift, H / 2 + splitK * 40, 360, PAL.cinnabar, {
        font: 'bold 360px "Ma Shan Zheng", serif',
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: 0.03 + splitK * 0.08
      });

      // Frayed tearing fibers stretching between the splitting characters
      if (splitK < 0.7) {
        for (let fi = 0; fi < 9; fi++) {
          const yPos = H / 2 - 200 + fi * 50;
          inkLine([
            [W / 2 - leftShift * 0.7, yPos + jit(10)],
            [W / 2 + jit(25), yPos + jit(20)],
            [W / 2 + rightShift * 0.7, yPos + jit(10)]
          ], 1.8, PAL.cinnabar, 'dry', 0.4);
        }
      }
    }

    camEnd();
  }

  registerScene('s01_hook', 0.0, 4.5, drawHook);
})();
