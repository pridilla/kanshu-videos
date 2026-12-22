// s02_bang.js: Act 2 — The Cobbler's Fortification — 帮 (4.5s – 12.0s)
// Directive:
// Visuals: Dynamic macro push-in. A massive ancient leather shoe sole fills the lower screen.
// Procedural papercraft artisan hands enter with needle and glowing golden twine.
// - On beats (5.5s, 6.5s, 8.5s), the needle punches into the leather rim: tack, tack, tack.
// - The stitched woven linen strip emerges as the radical 巾 (7.5s - 'Jīn!').
// - The fortified leather border of the shoe takes the architectural form of 邦 (fortress/border).
// - At 9.8s, the needle snaps taut, drawing the two components together into the colossal,
//   fortified character 帮 with a radiant ink shockwave.
// Rules: The shoe, hands, thread, and character ARE the entire frame. NO borders, NO explanatory text cards.

(() => {
  function drawBang(t, lt, dur) {
    // Dynamic macro push-in camera & punch-in vibrations
    let punch = 1.0;
    let camY = H / 2;

    if (t < 7.5) {
      // Macro push-in toward the stitching shoe
      punch = lerp(1.0, 1.25, easeOut((t - 4.5) / 3.0));
      camY = lerp(H / 2, H / 2 + 100, (t - 4.5) / 3.0);
    } else if (t < 9.8) {
      punch = 1.15;
      camY = H / 2 + 50;
    } else {
      // Pull back to reveal the towering character 帮
      punch = lerp(1.15, 1.0, easeOut((t - 9.8) / 1.5));
      camY = lerp(H / 2 + 50, H / 2, easeOut((t - 9.8) / 1.5));
    }

    // Needle strike vibration on 5.5s, 6.5s, 8.5s, and snap shockwave on 9.8s
    let shake = [0, 0];
    const isPunchBeat = (Math.abs(t - 5.5) < 0.2) || (Math.abs(t - 6.5) < 0.2) || (Math.abs(t - 8.5) < 0.2);
    if (isPunchBeat) {
      shake = shakeXY(t, 8);
    } else if (t >= 9.8 && t < 10.8) {
      shake = shakeXY(t, 18 * Math.max(0, 1 - (t - 9.8) * 1.5));
    }

    camBegin(W / 2 + shake[0], camY + shake[1], punch, 0);

    // Warm atmospheric tannin washes & organic mist in background (full bleed)
    for (let b = 0; b < 6; b++) {
      paint(ellPts(W * 0.2 + b * 150, 400 + (b % 3) * 300, 350, 250, 18, 15), {
        wash: b % 2 === 0 ? PAL.paperDark : PAL.terracottaLt,
        washOp: 30,
        bleed: 0.25,
        ink: null
      });
    }

    // =========================================================================
    // 1. MASSIVE ANCIENT LEATHER SHOE SOLE & COBBLER ARTISAN HANDS
    // =========================================================================
    // Fills lower screen (centered around y ≈ 1150)
    const shoeScale = 2.0;
    const shoeY = 1200;

    // Draw the procedural cobbler hands with needle and golden twine
    // Needle puncturing cycle synced to beat timings
    drawCobblerHands(W / 2, shoeY, shoeScale, t);

    // =========================================================================
    // 2. RADICAL 巾 (Woven Linen Cloth) EMERGENCE (7.5s - 'Jīn!')
    // =========================================================================
    if (t >= 7.0 && t < 9.8) {
      const pJin = clamp((t - 7.0) / 0.4);
      const popJin = backOut(pJin, 2.0);
      const jinY = lerp(850, 520, easeOut((t - 7.0) / 1.5));

      // Luminous woven linen threads fluttering directly in the open air
      for (let f = 0; f < 12; f++) {
        const fx = W / 2 - 180 + f * 30;
        const fy = jinY + 90 + Math.sin(t * 8 + f) * 15;
        inkLine([[fx, fy], [fx + jit(6), fy + 55 + jit(8)]], 2.4, PAL.indigoLt, 'dry', 0.2);
      }

      // Towering pure calligraphic 巾
      letter('巾', W / 2, jinY, 320 * popJin, PAL.indigo, {
        font: `bold ${320 * popJin}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: -0.02
      });

      // Connecting golden threads radiating from the shoe's needle point to 巾
      for (let th = 0; th < 4; th++) {
        const thK = (th + 1) / 5;
        const thX = lerp(W / 2 + 100, W / 2 - 100 + th * 70, thK);
        const thY = lerp(shoeY - 150, jinY + 120, thK) + Math.sin(t * 8 + th) * 25;
        inkLine([
          [W / 2 + 80, shoeY - 180],
          [thX, thY],
          [W / 2 - 80 + th * 50, jinY + 120]
        ], 2.2, PAL.gold, 'inkfine', 0.6);
      }
    }

    // =========================================================================
    // 3. FORTIFIED SHOE BORDER TAKING THE FORM OF 邦 (Fortress/Border)
    // =========================================================================
    if (t >= 8.2 && t < 9.8) {
      const pBangRad = clamp((t - 8.2) / 0.4);
      const popBangRad = backOut(pBangRad, 1.8);
      const bangRadY = lerp(480, 360, easeOut((t - 8.2) / 1.2));

      // Terracotta battlements cresting naturally along the top without an enclosing box
      for (let b = 0; b < 6; b++) {
        paint(rectPts(W / 2 - 200 + b * 72, bangRadY - 110, 52, 45, 2), {
          wash: PAL.terracotta,
          washOp: 240,
          ink: PAL.ink,
          sw: 1.6
        });
      }

      // Towering pure calligraphic 邦
      letter('邦', W / 2, bangRadY, 300 * popBangRad, PAL.terracotta, {
        font: `bold ${300 * popBangRad}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: 0.02
      });
    }

    // =========================================================================
    // 4. AT 9.8s: THE NEEDLE SNAPS TAUT — FUSION INTO 帮 ('Bāng!')
    // =========================================================================
    if (t >= 9.8) {
      const pFuse = t - 9.8;
      const popFuse = backOut(clamp(pFuse / 0.35), 2.2);

      // Radiant golden ink shockwave expanding across the full canvas
      if (pFuse < 1.2) {
        for (let r = 1; r <= 3; r++) {
          const ringR = (pFuse * 600 + r * 120) % 1100;
          paint(ellPts(W / 2, 600, ringR, ringR, 32, 5), {
            wash: null,
            ink: PAL.gold,
            sw: Math.max(0.6, 4.5 - ringR / 250),
            br: 'inkfine'
          });
        }
        inkSplatters(W / 2, 600, 32, 420, PAL.cinnabar);
        inkSplatters(W / 2, 600, 16, 280, PAL.gold);
      }

      // Taut golden thread snapping across the center and binding 邦 + 巾 together
      inkLine([[120, 600], [W - 120, 600]], 4.5, PAL.gold, 'inkfine', 0);
      for (let st = 0; st < 6; st++) {
        const stx = 200 + st * 135 + jit(10);
        paint(starPts(stx, 600, 22, 0.45, 4), { wash: PAL.goldLt, ink: null });
      }

      // Colossal, Fortified Character 帮 Filling Upper/Middle Screen
      letter('帮', W / 2, 600, 420 * popFuse, PAL.cinnabar, {
        font: `bold ${420 * popFuse}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.16,
        rot: -0.01
      });

      // Kanshu Artisan Cat in the corner, proudly raising the needle with golden thread
      const catPop = backOut(clamp(pFuse / 0.4), 1.8);
      drawArtisanCat(W - 180, 1680, 1.2 * catPop, {
        time: t,
        needleInHand: true,
        pose: 'waving',
        eyes: 'happy'
      });
    }

    camEnd();
  }

  registerScene('s02_bang', 4.5, 12.0, drawBang);
})();
