// s03_zhu.js: Act 3 — The Collective Heave — 助 (12.0s – 19.5s)
// Directive:
// Visuals: Low-angle dramatic upward tilt. A monolithic ancient stone sacrificial altar (且) looms overhead
// with weathered cracks and deckled stone edges (13.5s - 'Qiě!').
// - From the bottom edge, a crowd of stylized papercut worker silhouettes steps up.
// - Wooden poles groan and ropes stretch taut. On 15.5s ('Lì!'), their arms and backs flex with dynamic tension lines (力).
// - At 17.5s ('Zhù!'), with a monumental collective heave, the massive stone pedestal rises into the air, dust billowing from below.
// - The stone altar (且) and flexing muscle silhouettes (力) physically fuse into the monumental character 助.
// Rules: Pure physical exertion and visual weight. NO chapter headers or textbook labels.

(() => {
  function drawZhu(t, lt, dur) {
    // Low-angle dramatic upward tilt camera
    // Camera starts low looking up at the looming stone altar
    let camY = H / 2;
    let camRot = 0;
    let punch = 1.0;

    if (t < 13.5) {
      // Approaching the monolithic altar
      camY = lerp(H / 2 + 150, H / 2 + 50, (t - 12.0) / 1.5);
      camRot = lerp(-0.02, 0.01, (t - 12.0) / 1.5);
      punch = 1.05;
    } else if (t < 17.5) {
      // Dynamic tension building during collective strain
      camY = H / 2 + 50 + wob(t, 6, 0) * 12;
      camRot = wob(t, 4, 0) * 0.015;
      punch = 1.1;
    } else {
      // Explosive upward lift: camera tilts up following the rising stone
      const pLift = (t - 17.5) / 2.0;
      camY = lerp(H / 2 + 50, H / 2 - 100, easeOut(pLift));
      punch = lerp(1.1, 1.0, easeOut(pLift));
      camRot = 0;
    }

    // Camera rumble on 13.5s, 15.5s, and massive heave rumble on 17.5s
    let shake = [0, 0];
    if (Math.abs(t - 13.5) < 0.3) {
      shake = shakeXY(t, 12);
    } else if (Math.abs(t - 15.5) < 0.3) {
      shake = shakeXY(t, 14);
    } else if (t >= 17.5 && t < 18.8) {
      shake = shakeXY(t, 22 * Math.max(0, 1 - (t - 17.5) * 1.2));
    }

    camBegin(W / 2 + shake[0], camY + shake[1], punch, camRot);

    // Deep stormy mineral stone wash & sky in background (full bleed)
    for (let b = 0; b < 7; b++) {
      paint(ellPts(W * 0.15 + b * 140, 350 + (b % 4) * 260, 420, 320, 20, 16), {
        wash: b % 2 === 0 ? PAL.stoneLt : PAL.paperDark,
        washOp: 35,
        bleed: 0.22,
        ink: null
      });
    }

    // =========================================================================
    // 1. PROCEDURAL MONOLITHIC ALTAR & HEAVING WORKER CREW
    // =========================================================================
    // The collaborative altar lift occupies the lower two-thirds of the screen
    const altarScale = 1.65;
    const altarY = 1150;

    // Draw the procedural altar lift with straining papercut workers and wooden levers
    drawAltarLift(W / 2, altarY, altarScale, t);

    // =========================================================================
    // 2. RADICAL 且 (Sacrificial Stone Altar) REVEAL (13.5s - 'Qiě!')
    // =========================================================================
    if (t >= 13.0 && t < 17.5) {
      const pQie = clamp((t - 13.0) / 0.4);
      const popQie = backOut(pQie, 2.0);
      const qieY = lerp(680, 480, easeOut((t - 13.0) / 1.5));

      // Monolithic stone cracks and taotie bronze relief glowing in open space
      for (let cr = 0; cr < 6; cr++) {
        const cra = (cr / 6) * TAU + t * 2;
        const crx = W / 2 + Math.cos(cra) * 160;
        const cry = qieY + Math.sin(cra) * 120;
        paint(starPts(crx, cry, 16, 0.4, 4), { wash: PAL.goldLt, ink: null });
      }

      // Colossal pure calligraphic 且
      letter('且', W / 2, qieY, 320 * popQie, PAL.stone, {
        font: `bold ${320 * popQie}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: -0.01
      });
    }

    // =========================================================================
    // 3. RADICAL 力 (Muscle Power & Straining Workers) EMERGENCE (15.5s - 'Lì!')
    // =========================================================================
    if (t >= 15.0 && t < 17.5) {
      const pLi = clamp((t - 15.0) / 0.4);
      const popLi = backOut(pLi, 2.0);
      const liY = lerp(680, 480, easeOut((t - 15.0) / 1.5));
      const liX = W / 2 + 220;

      // Dynamic golden tension lines and muscle sparks bursting from lifters
      for (let s = 0; s < 6; s++) {
        const sa = (s / 6) * TAU + t * 6;
        paint(starPts(liX + Math.cos(sa) * 130, liY + Math.sin(sa) * 100, 22, 0.4, 4), {
          wash: PAL.goldLt,
          ink: null
        });
      }

      // Towering calligraphic 力
      letter('力', liX, liY, 320 * popLi, PAL.cinnabar, {
        font: `bold ${320 * popLi}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.14,
        rot: 0.03
      });

      // Taut groaning ropes connecting worker hands up to the stone altar
      for (let rp = 0; rp < 3; rp++) {
        const rpx = W / 2 - 150 + rp * 150;
        inkLine([[rpx, altarY - 120], [rpx + jit(15), altarY + 80]], 2.8, PAL.leather, 'dry', 0.2);
      }
    }

    // =========================================================================
    // 4. AT 17.5s: THE MONUMENTAL COLLECTIVE HEAVE — FUSION INTO 助 ('Zhù!')
    // =========================================================================
    if (t >= 17.5) {
      const pFuse = t - 17.5;
      const popFuse = backOut(clamp(pFuse / 0.35), 2.2);

      // Billowing stone dust and golden impact shockwaves rising
      if (pFuse < 1.2) {
        for (let r = 1; r <= 3; r++) {
          const ringR = (pFuse * 650 + r * 130) % 1150;
          paint(ellPts(W / 2, 550, ringR, ringR, 32, 5), {
            wash: null,
            ink: PAL.cinnabar,
            sw: Math.max(0.6, 4.5 - ringR / 250),
            br: 'inkfine'
          });
        }
        inkSplatters(W / 2, 550, 36, 450, PAL.stone);
        inkSplatters(W / 2, 550, 18, 320, PAL.cinnabar);
      }

      // Massive stone pedestal rises high into the air
      // 且 and 力 physically fuse into monumental 助
      letter('助', W / 2, 550, 430 * popFuse, PAL.cinnabar, {
        font: `bold ${430 * popFuse}px "Ma Shan Zheng", serif`,
        stroke: PAL.cream,
        strokeWidthMul: 0.16,
        rot: 0.01
      });

      // Kanshu Cat celebrating in the lower corner
      const catPop = backOut(clamp(pFuse / 0.4), 1.8);
      drawArtisanCat(180, 1680, 1.2 * catPop, {
        time: t,
        pose: 'cheering',
        eyes: 'happy'
      });
    }

    camEnd();
  }

  registerScene('s03_zhu', 12.0, 19.5, drawZhu);
})();
