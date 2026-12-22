// s04_synthesis.js: Act 4 — The Cosmic Collision & Red Seal (19.5s – 24.0s)
// Directive:
// Visuals: Camera zooms out to a wide diorama.
// 帮 (fortifying support) on the left and 助 (collective lifting force) on the right
// charge toward each other at blistering speed.
// - At 21.0s: MID-AIR COLLISION! A massive explosion of cinnabar red ink and golden embers erupts
//   (flash(0.7, PAL.gold) + shakeXY(t, 25)).
// - From the impact emerges the unified compound 帮助 in commanding calligraphy.
// - At 22.5s, an authentic cinnabar red seal stamp strikes the corner: 看书 (Kanshu).
// - The scene settles into serene watercolor washes as the bell resonates.
// Audio: 'Bāngzhù!' + thunderous impact hit + resonant temple bell chime fading out.
// Rules: Full-bleed 1080x1920, NO rectangular cards/boxes, NO English lecture titles or subtitles.

(() => {
  function drawSynthesis(t, lt, dur) {
    // Determine screen shake
    let shake = [0, 0];
    if (t >= 21.0 && t < 22.5) {
      shake = shakeXY(t, 25 * Math.max(0, 1 - (t - 21.0) * 0.9));
    } else if (t >= 22.5 && t < 23.2) {
      shake = shakeXY(t, 12 * Math.max(0, 1 - (t - 22.5) * 1.8));
    }

    // Wide diorama camera pull-back
    let zoom = 1.0;
    if (t < 21.0) {
      zoom = lerp(1.0, 0.92, (t - 19.5) / 1.5);
    } else {
      zoom = lerp(0.92, 1.0, easeOut((t - 21.0) / 1.2));
    }

    camBegin(W / 2 + shake[0], H / 2 + shake[1], zoom, 0);

    // Serene atmospheric watercolor washes & radiating dawn mist (full bleed)
    const washRot = t * 0.05;
    for (let w = 0; w < 16; w++) {
      const a0 = washRot + (w / 16) * TAU;
      const a1 = a0 + 0.24;
      const r = 1400;
      paint([
        [W / 2, H / 2],
        [W / 2 + Math.cos(a0) * r, H / 2 + Math.sin(a0) * r],
        [W / 2 + Math.cos(a1) * r, H / 2 + Math.sin(a1) * r]
      ], {
        wash: w % 2 === 0 ? PAL.paperDark : PAL.goldLt,
        washOp: t >= 21.0 ? 45 : 30,
        bleed: 0.2,
        tex: 0.6,
        ink: null
      });
    }

    // =========================================================================
    // 1. PHASE 1: CHARGING TOWARD MID-AIR COLLISION (19.5s – 21.0s)
    // =========================================================================
    if (t < 21.0) {
      const pCharge = easeIn((t - 19.5) / 1.5);
      const leftX = lerp(160, W / 2 - 120, pCharge);
      const rightX = lerp(W - 160, W / 2 + 120, pCharge);

      // Trailing speed ink brush swooshes behind 帮
      for (let tr = 0; tr < 5; tr++) {
        const tryPos = H / 2 - 120 + tr * 60;
        inkLine([[leftX - 350 * pCharge, tryPos + jit(8)], [leftX - 60, tryPos]], 4.5 * pCharge, PAL.terracotta, 'dry', 0.2);
      }

      // Trailing speed ink brush swooshes behind 助
      for (let tr = 0; tr < 5; tr++) {
        const tryPos = H / 2 - 120 + tr * 60;
        inkLine([[rightX + 350 * pCharge, tryPos + jit(8)], [rightX + 60, tryPos]], 4.5 * pCharge, PAL.cinnabar, 'dry', 0.2);
      }

      // 帮 (fortifying support) charging from the left
      letter('帮', leftX, H / 2, 340, PAL.terracotta, {
        font: 'bold 340px "Ma Shan Zheng", serif',
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: -0.06 * (1 + pCharge)
      });

      // 助 (collective lifting force) charging from the right
      letter('助', rightX, H / 2, 340, PAL.cinnabar, {
        font: 'bold 340px "Ma Shan Zheng", serif',
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: 0.06 * (1 + pCharge)
      });

      // Both artisan cats watching in breathless anticipation from lower corners
      drawArtisanCat(180, 1680, 1.15, {
        time: t,
        pose: 'cheering',
        eyes: 'normal'
      });
      drawArtisanCat(W - 180, 1680, 1.15, {
        time: t,
        needleInHand: true,
        pose: 'waving',
        eyes: 'normal'
      });
    }

    // =========================================================================
    // 2. PHASE 2: MID-AIR COLLISION & UNIFIED COMPOUND 帮助 (21.0s – 24.0s)
    // =========================================================================
    if (t >= 21.0) {
      const pPost = t - 21.0;
      const popClimax = backOut(clamp(pPost / 0.4), 2.2);

      // Flash at 21.0s (Imperial Gold flash)
      if (pPost < 0.6) {
        flash(0.7 * Math.max(0, 1 - pPost / 0.6), PAL.gold);
      }

      // Massive explosion of cinnabar red ink and golden embers erupting
      if (pPost < 2.0) {
        // Expanding golden shockwave rings
        for (let r = 1; r <= 4; r++) {
          const ringR = (pPost * 520 + r * 90) % 950;
          paint(ellPts(W / 2, H / 2, ringR, ringR, 32, 6), {
            wash: null,
            ink: PAL.gold,
            sw: Math.max(0.6, 5.0 - ringR / 180),
            br: 'inkfine'
          });
        }

        // Ink splatters
        inkSplatters(W / 2, H / 2, 38, 480, PAL.cinnabar);
        inkSplatters(W / 2, H / 2, 22, 380, PAL.gold);
        inkSplatters(W / 2, H / 2, 18, 300, PAL.ink);

        // Radiant golden embers drifting outward
        for (let em = 0; em < 16; em++) {
          const ea = (em / 16) * TAU + hash(em * 13) * 0.5;
          const ed = pPost * 280 + hash(em * 31) * 220;
          const ex = W / 2 + Math.cos(ea) * ed;
          const ey = H / 2 + Math.sin(ea) * ed;
          paint(starPts(ex, ey, 14 + jit(4), 0.45, 4), {
            wash: PAL.goldLt,
            ink: null
          });
        }
      }

      // Commanding unified compound 帮助 in majestic calligraphy
      const charSize = 380 * popClimax;
      const centerSpacing = 270;

      letter('帮', W / 2 - centerSpacing, H / 2, charSize, PAL.cinnabar, {
        font: `bold ${charSize}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.15,
        rot: -0.02
      });

      letter('助', W / 2 + centerSpacing, H / 2, charSize, PAL.cinnabar, {
        font: `bold ${charSize}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.15,
        rot: 0.02
      });

      // Dual Celebrating Kanshu Artisan Cats
      drawArtisanCat(200, 1680, 1.2 * popClimax, {
        time: t,
        pose: 'cheering',
        eyes: 'happy'
      });
      drawArtisanCat(W - 200, 1680, 1.2 * popClimax, {
        time: t,
        needleInHand: true,
        pose: 'waving',
        eyes: 'happy'
      });

      // =========================================================================
      // 3. AT 22.5s: CINNABAR RED SEAL STAMP STRIKES CORNER: 看书 (Kanshu)
      // =========================================================================
      if (t >= 22.5) {
        const pSeal = t - 22.5;
        const popSeal = backOut(clamp(pSeal / 0.22), 2.5);

        // Seal stamp strikes top-right corner with deckled red border
        const sealX = W - 180;
        const sealY = 220;

        sealChop(sealX, sealY, 180, '看书', {
          pop: popSeal,
          rot: -0.04
        });

        // Delicate cinnabar ink splatters on impact
        if (pSeal < 0.5) {
          inkSplatters(sealX, sealY, 14, 160, PAL.cinnabar);
        }
      }
    }

    camEnd();
  }

  registerScene('s04_synthesis', 19.5, 24.0, drawSynthesis);
})();
