// bangzhu.js: The Etymological Animation Short Film for 帮助 (bāngzhù - To Help / Assist)
// Pure visual storytelling and living physical metaphor in hand-painted papercraft.
//
// Shot 1 (0.0s – 3.2s):  The Artisan's Workshop & The Fragile Shoe Border (邦)
// Shot 2 (3.2s – 7.4s):  The Metaphor of 帮 (bāng): Stitching the Tough Woven Cloth (巾) onto the Border
// Shot 3 (7.4s – 11.0s): The Monumental Quarry: The Immovable Altar Stone (且)
// Shot 4 (11.0s – 15.6s): The Metaphor of 助 (zhù): Collective Muscle & Hauling Power (力) Hoisting the Stone
// Shot 5 (15.6s – 20.6s): Synthesis: Reinforcing Support (帮) + Joint Lifting Force (助) = 帮助 (To Help)
// Shot 6 (20.6s – 24.0s): Poetic Coda: The Resilient Journey Forward, Balanced Harmony

(() => {
  // Shared transition wipe palettes
  const WARM_WORKSHOP = [PAL.clayDk, PAL.ochre];
  const STONE_QUARRY  = [PAL.indigo, '#484D5C'];
  const CELESTIAL_GOLD = ['#C8963E', PAL.cream];
  const SUNSET_CODA   = [PAL.clayDk, PAL.indigo];

  // Cached calligraphic character textures
  const charCache = {};
  function getCharCanvas(ch, color = '#2B2233', size = 420) {
    const key = ch + '_' + color + '_' + size;
    if (charCache[key]) return charCache[key];
    const g = createGraphics(size, size);
    g.pixelDensity(1);
    const ctx = g.drawingContext;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(size * 0.78)}px "Songti SC", "STSong", "Songti TC", serif`;
    ctx.fillStyle = color;
    ctx.fillText(ch, size / 2, size / 2);
    charCache[key] = g;
    return g;
  }

  // Draw living calligraphic Chinese characters with brush-like paper bleed and warm glow
  function drawCalligraphy(ch, cx, cy, sz, alpha = 1, glowCol = null, tintCol = '#2B2233') {
    if (alpha <= 0.01) return;
    const g = getCharCanvas(ch, tintCol, 420);
    if (glowCol) {
      glow(cx, cy, sz * 0.75, glowCol, alpha * 0.85);
    }
    flushBrush();
    push();
    translate(cx + jit(1.2), cy + jit(1.2));
    const sc = (sz / 420) * (1 + jit(0.015));
    scale(sc);
    tint(255, 255 * clamp(alpha));
    image(g, -210, -210, 420, 420);
    noTint();
    pop();
  }

  // ---------------------------------------------------------------------------
  // ANCIENT SHOE GEOMETRY & CRAFT METAPHOR (帮 = 邦 + 巾)
  // In ancient Chinese, 帮 originally designated the reinforced outer border (邦)
  // of footwear, strengthened by stitched cloth (巾) so it would not tear or degrade.
  // ---------------------------------------------------------------------------
  function drawAncientShoe(x, y, sc = 1, flex = 0, isReinforced = false, stitchProgress = 1) {
    push();
    translate(x, y);
    scale(sc);

    const soleW = 540, soleH = 68;

    // Sole bottom: Layered sturdy leather & carved wood
    const solePts = [
      [-soleW * 0.48, 20],
      [-soleW * 0.25, 28],
      [soleW * 0.15, 24],
      [soleW * 0.44, 10],
      [soleW * 0.52, -26],
      [soleW * 0.42, -2],
      [soleW * 0.15, 2],
      [-soleW * 0.2, 4],
      [-soleW * 0.48, 0]
    ];
    paint(solePts, {
      wash: '#82532E',
      fill: '#573319',
      fillOp: 190,
      sw: 2.2,
      ink: PAL.ink
    });

    // Shoe Vamp / Upper Body: curved traditional silk/leather slipper
    const vampPts = [
      [-soleW * 0.46, 0],
      [-soleW * 0.42, -125 - flex * 18],
      [-soleW * 0.20, -145 - flex * 22],
      [-soleW * 0.02, -105 - flex * 14],
      [soleW * 0.22, -85],
      [soleW * 0.42, -75],
      [soleW * 0.52, -35],
      [soleW * 0.42, -2],
      [soleW * 0.1, 0],
      [-soleW * 0.3, 2]
    ];
    paint(through(vampPts, 6), {
      wash: isReinforced ? '#A0502A' : '#C47249',
      fill: isReinforced ? '#6B3116' : '#8D4321',
      fillOp: 150,
      sw: 2.4,
      ink: PAL.ink
    });

    // Opening rim / Border (`邦` - the vulnerable edge)
    const borderPts = [
      [-soleW * 0.42, -125 - flex * 18],
      [-soleW * 0.20, -145 - flex * 22],
      [-soleW * 0.02, -105 - flex * 14],
      [soleW * 0.15, -88],
      [soleW * 0.13, -72],
      [-soleW * 0.02, -92 - flex * 10],
      [-soleW * 0.20, -130 - flex * 18],
      [-soleW * 0.40, -112 - flex * 15]
    ];

    if (!isReinforced) {
      // Weak, unreinforced border showing stress fractures and fraying linework
      paint(through(borderPts, 5), {
        wash: '#CB8860',
        fill: '#9E5530',
        fillOp: 100,
        sw: 1.4,
        ink: PAL.ink
      });
      // Micro cracks & strained fibers
      boilSeed('shoe_fray');
      for (let i = 0; i < 7; i++) {
        const fx = -soleW * 0.35 + i * 40;
        const fy = -135 - flex * 20 + Math.sin(i * 1.5) * 8;
        inkLine([[fx, fy], [fx + jit(5), fy - 20 - jit(12)]], 1.2, '#501D0C', 'dry');
      }
    } else {
      // Reinforced with tough woven indigo cloth strip (`巾`)
      const clothPts = through(borderPts, 6);
      paint(clothPts, {
        wash: PAL.indigo,
        fill: PAL.teal,
        fillOp: 180,
        sw: 2.8,
        ink: PAL.ink
      });

      // Golden master cross-stitches fastening the cloth onto the border
      const numStitches = Math.floor(18 * clamp(stitchProgress));
      for (let i = 0; i < numStitches; i++) {
        const k = i / 17;
        const sx = lerp(-soleW * 0.40, soleW * 0.12, k);
        const sy = lerp(-120 - flex * 16, -80, k) + Math.sin(k * Math.PI) * 16;
        glow(sx, sy, 14, '#FFE27A', 0.5);
        inkLine([[sx - 7, sy - 8], [sx + 7, sy + 8]], 2.0, '#F5C542', 'inkfine');
        inkLine([[sx - 7, sy + 8], [sx + 7, sy - 8]], 2.0, '#F5C542', 'inkfine');
      }
    }

    pop();
  }

  // ---------------------------------------------------------------------------
  // ANCIENT ALTAR STONE (助 = 且 + 力)
  // Colossal ancestral stone altar (`且`), entrenched in earth.
  // Requires collective muscle power (`力`) through hauling ropes to lift.
  // ---------------------------------------------------------------------------
  function drawStoneAltar(cx, cy, w, h, hoistDy = 0, tilt = 0) {
    push();
    translate(cx, cy + hoistDy);
    rotate(tilt);

    // Stone base / pediment
    const baseW = w * 1.35, baseH = h * 0.20;
    paint(rectPts(-baseW / 2, h / 2 - baseH, baseW, baseH, 4), {
      wash: '#616777',
      fill: '#414550',
      fillOp: 180,
      sw: 2.8,
      ink: PAL.ink
    });

    // Monumental vertical shaft (`且` body)
    const shaftW = w * 0.96, shaftH = h * 0.80;
    paint(rectPts(-shaftW / 2, -h / 2, shaftW, shaftH, 5), {
      wash: '#747A8C',
      fill: '#4F5462',
      fillOp: 200,
      sw: 3.2,
      ink: PAL.ink,
      hatch: { d: 34, a: 0.18, o: { rand: 0.28 }, b: 'charcoal', c: '#2E313A', w: 1.2 }
    });

    // Altar horizontal stone crossbars (the tiered structure of `且`)
    const t1H = 34;
    paint(rectPts(-shaftW * 0.46, -h * 0.28, shaftW * 0.92, t1H, 2), {
      wash: '#535866', fill: '#373A44', fillOp: 220, sw: 1.8, ink: PAL.ink
    });
    paint(rectPts(-shaftW * 0.46, 0, shaftW * 0.92, t1H, 2), {
      wash: '#535866', fill: '#373A44', fillOp: 220, sw: 1.8, ink: PAL.ink
    });

    // Ancient seal `且` etched deeply into the megalithic stone
    push();
    translate(0, -h * 0.14);
    drawCalligraphy('且', 0, 0, w * 0.76, 0.40, null, '#282B33');
    pop();

    // Heavy crimson hauling ropes wrapped tightly around the stone waist
    const ropeY = h * 0.06;
    for (let r = -1; r <= 1; r++) {
      const ry = ropeY + r * 16;
      inkLine([[-shaftW * 0.52, ry], [shaftW * 0.52, ry]], 5.0, '#9E2A2B', 'dry');
    }

    pop();
  }

  // ---------------------------------------------------------------------------
  // BACKGROUNDS
  // ---------------------------------------------------------------------------
  function drawWorkshopBackground(t) {
    boilSeed('workshop_bg');
    // Warm interior paper background
    paint(rectPts(-300, -200, W + 600, H + 400), { wash: '#EBDCCE', ink: null });
    // Soft atmospheric watercolor washes
    paint(ellPts(W * 0.5, H * 0.32, W * 0.85, H * 0.45, 28, 20), {
      fill: '#D6C0A9', fillOp: 110, bleed: 0.25, tex: 0.6, ink: null
    });
    paint(ellPts(W * 0.25, H * 0.68, W * 0.65, H * 0.45, 24, 20), {
      fill: PAL.ochre, fillOp: 45, bleed: 0.3, tex: 0.5, ink: null
    });

    // Artisan cobbler wooden workbench
    boilSeed('workbench');
    paint(rectPts(-100, 1140, W + 200, 800, 4), {
      wash: '#845E3D',
      fill: '#5C3F26',
      fillOp: 180,
      sw: 2.4,
      ink: PAL.ink,
      hatch: { d: 48, a: 0.05, o: { rand: 0.3 }, b: 'HB', c: '#422C19', w: 1.0 }
    });
    // Tabletop front bevel
    paint(rectPts(-100, 1220, W + 200, 28, 2), {
      wash: '#4E331C', fillOp: 230, ink: PAL.ink, sw: 1.6
    });

    // Cobbler accessories on the workbench:
    // Wooden thread spool
    paint(rectPts(160, 1100, 75, 52, 2), { wash: '#A87343', fill: '#734A26', fillOp: 160, sw: 1.4, ink: PAL.ink });
    paint(rectPts(176, 1104, 43, 44, 1), { wash: '#F5C542', sw: 1.2, ink: PAL.ink });
    // Bronze cobbler awl
    inkLine([[270, 1130], [350, 1110]], 4.0, '#6A7A6E', 'ink');
    paint(ellPts(265, 1132, 16, 10, 12, 1, -0.3), { wash: '#543117', sw: 1.2, ink: PAL.ink });
  }

  function drawQuarryBackground(t) {
    boilSeed('quarry_bg');
    // Mountain quarry sky with misty dawn watercolor
    paint(rectPts(-300, -200, W + 600, H + 400), { wash: '#C3CAD4', ink: null });
    paint(ellPts(W * 0.5, H * 0.28, W * 0.8, H * 0.42, 26, 25), {
      fill: PAL.indigo, fillOp: 90, bleed: 0.3, tex: 0.7, ink: null
    });
    paint(ellPts(W * 0.8, H * 0.52, W * 0.65, H * 0.42, 24, 20), {
      fill: '#858E9E', fillOp: 110, bleed: 0.25, tex: 0.6, ink: null
    });

    // Layered rugged granite cliffs in distance
    const cliffPts = [
      [-100, 960],
      [140, 680],
      [360, 800],
      [620, 640],
      [880, 750],
      [W + 150, 580],
      [W + 200, 1280],
      [-100, 1280]
    ];
    paint(through(cliffPts, 4), {
      wash: '#676D7E',
      fill: '#484D5C',
      fillOp: 150,
      bleed: 0.1,
      sw: 2.2,
      ink: PAL.ink
    });

    // Quarry ground bedrock & rubble
    paint(rectPts(-100, 1250, W + 200, 700, 6), {
      wash: '#4D525D',
      fill: '#333740',
      fillOp: 200,
      sw: 2.8,
      ink: PAL.ink,
      hatch: { d: 38, a: 0.1, o: { rand: 0.3 }, b: 'charcoal', c: '#212328', w: 1.3 }
    });
  }

  // Draw a team puller hauling the rope with rhythmic physical exertion
  function drawPuller(x, y, u, t, pullPhase, effort = 1, seed = 0) {
    const lean = -0.34 * effort;
    const crouch = Math.abs(Math.sin((pullPhase + seed * 0.2) * Math.PI)) * 2.0 * effort;
    clawd(x, y + crouch * u * 0.3, u, {
      ...feel('determined', t),
      view: 'side',
      flip: true,
      rot: lean,
      aL: 1.2 + Math.sin(pullPhase * TAU) * 0.35,
      aR: 0.8 + Math.sin(pullPhase * TAU) * 0.25,
      tint: 'gold',
      tintK: effort * 0.55
    });
  }


  // =========================================================================
  // SHOT 1: The Artisan's Workshop & The Fragile Shoe Border (邦) [0.0s – 3.2s]
  // =========================================================================
  function shot1(t, lt, dur) {
    camBegin(kf(lt, [[0, 540], [dur, 530]]), kf(lt, [[0, 1020], [dur, 990]]), kf(lt, [[0, 1.0], [dur, 1.1]]));
    drawWorkshopBackground(t);

    // The shoe resting on the cobbler workbench
    const flex = 0.5 + 0.5 * Math.sin(lt * 4.5);
    drawAncientShoe(580, 1100, 1.35, flex, false, 0);

    // Calligraphic seal character `邦` (shoe border) suspended above the shoe
    const sealAlpha = seg(lt, 0.4, 1.6) * (1 - seg(lt, 2.6, dur));
    drawCalligraphy('邦', 580, 680, 240, sealAlpha * 0.85, '#E8AA38', '#2B2233');

    // Clawd the master artisan inspecting the fragile edge
    const mood = emotions(lt, [
      [0.0, 'neutral', { view: 'q', lookX: 0.7 }],
      [1.1, 'thinking', { lookX: 0.85, emote: 'dots' }],
      [2.1, 'idea', { emote: 'bulb' }]
    ]);
    const hop = lt > 2.1 ? jump(lt, 2.15, 2.65, 2.2) : { dy: 0, sq: 0 };
    clawd(260, 1140, 25, {
      ...mood,
      dy: (mood.dy || 0) + hop.dy,
      sq: (mood.sq || 0) + hop.sq,
      hat: 'band',
      armR: (u, sw) => {
        // Holding the golden needle & awl
        inkLine([[0, 0], [u * 1.5, -u * 0.7]], 2.6, '#F5C542', 'ink');
      }
    });

    camEnd();

    // Transition In: Elegant ink iris opening on the artisan workshop
    if (lt < 0.6) {
      iris(540, 960, lerp(10, 1600, easeIn(lt / 0.6)));
    }
    // Transition Out: camera tracks smoothly towards needle contact
  }


  // =========================================================================
  // SHOT 2: The Metaphor of 帮 — The Protective Stitch (巾 + 邦) [3.2s – 7.4s]
  // =========================================================================
  function shot2(t, lt, dur) {
    // Macro framing on the shoe rim and needle
    camBegin(kf(lt, [[0, 560], [dur, 530]]), kf(lt, [[0, 960], [dur, 930]]), kf(lt, [[0, 1.15], [dur, 1.25]]));
    drawWorkshopBackground(t);

    // Stitching progress across the shot
    const stitchProg = seg(lt, 0.4, 3.0);
    const isReinforced = lt > 1.0;
    drawAncientShoe(560, 1090, 1.45, 0.1, isReinforced, stitchProg);

    // Tough woven indigo cloth strip (`巾`) entering and binding along the rim
    boilSeed('cloth_ribbon');
    if (lt < 3.2) {
      const ribPts = [
        [160, 1220],
        [260, 1140],
        [360, 1070],
        [470, 1020 + Math.sin(lt * 6) * 10],
        [560, 1005]
      ];
      paint(ribbon(through(ribPts, 5), 32, 20), {
        wash: PAL.indigo, fill: PAL.teal, fillOp: 190, sw: 2.2, ink: PAL.ink
      });
    }

    // Needle motion: rhythmic stitching loop
    const needlePhase = frac(lt * 2.2);
    const needleX = lerp(340, 720, stitchProg);
    const needleY = 995 - Math.sin(needlePhase * Math.PI) * 45;
    const threadPullX = needleX + 45 * Math.cos(needlePhase * TAU);
    const threadPullY = needleY - 65 - 35 * Math.sin(needlePhase * Math.PI);

    // Golden thread taut loop & stitch spark
    inkLine([[needleX, needleY], [threadPullX, threadPullY], [needleX + 20, needleY + 14]], 2.6, '#F5C542', 'inkfine');
    glow(needleX, needleY, 28, '#FFE27A', 0.65);

    // Character `帮` manifests in radiant calligraphic ink once reinforcement locks!
    if (lt > 1.8) {
      const bAlpha = seg(lt, 1.8, 2.9);
      const bScale = 270 + spring(lt, 2.2, 5, 14) * 22;
      drawCalligraphy('帮', 540, 620, bScale, bAlpha, '#F5C542', '#2B2233');
    }

    // Clawd stitching with precision and celebrating the unyielding border
    const mood = emotions(lt, [
      [0.0, 'determined', { lookX: 0.9 }],
      [2.2, 'proud', { lookX: 0.4, emote: 'spark' }],
      [3.2, 'excited', { emote: 'heart' }]
    ]);
    clawd(200, 1140, 25, {
      ...mood,
      hat: 'band',
      aR: 0.9 + 0.45 * Math.sin(lt * 6),
      aL: 0.35
    });

    camEnd();

    // Transition In from shot 1
    if (lt < 0.3) brushWipe(0.5 + lt / 0.6, WARM_WORKSHOP);
    // Transition Out: Dynamic brush wipe sweeping to the mountain quarry
    if (lt > dur - 0.4) brushWipe((lt - (dur - 0.4)) / 0.8, STONE_QUARRY);
  }


  // =========================================================================
  // SHOT 3: The Monumental Quarry: The Immovable Altar (且) [7.4s – 11.0s]
  // =========================================================================
  function shot3(t, lt, dur) {
    camBegin(kf(lt, [[0, 540], [dur, 570]]), kf(lt, [[0, 980], [dur, 1000]]), kf(lt, [[0, 1.0], [dur, 1.05]]));
    drawQuarryBackground(t);

    // Monumental Stone Altar (`且`) deep in the quarry earth
    drawStoneAltar(620, 1040, 380, 600, 0, 0);

    // Lone worker attempting to move it single-handedly
    const strainPhase = lt * 5;
    const workerX = 350;
    const workerY = 1250;

    if (lt < 2.2) {
      // Straining with total physical force: body leaning, sweating
      clawd(workerX, workerY, 24, {
        ...feel('furious', t),
        view: 'side',
        rot: 0.36,
        aL: 1.45,
        aR: 1.25,
        sq: 0.16 + 0.08 * Math.sin(strainPhase),
        emote: 'sweat'
      });
      // Dust puffs kicked up at feet
      if (frac(strainPhase) < 0.35) {
        paint(ellPts(workerX - 25, workerY - 8, 28, 14, 10, 3), {
          wash: '#9093A0', fillOp: 130, ink: null
        });
      }
    } else {
      // Exhausted collapse: The stone is unmovable by one alone
      const fallDown = emotions(lt, [
        [2.2, 'ko', { emote: 'steam' }],
        [2.8, 'sad', { emote: 'cloud' }]
      ]);
      clawd(workerX - 40, workerY, 24, {
        ...fallDown,
        rot: -0.16,
        aL: -0.3,
        aR: -0.3
      });
    }

    // Calligraphic seal `且` pulsing on the stone, embodying its massive weight
    drawCalligraphy('且', 620, 580, 250, 0.8, '#3A9C98', '#2B2233');

    camEnd();

    // Transition In from shot 2
    if (lt < 0.4) brushWipe(0.5 + (lt - 0.1) / 0.6, STONE_QUARRY);
  }


  // =========================================================================
  // SHOT 4: The Metaphor of 助 — Collective Hoisting Power (且 + 力) [11.0s – 15.6s]
  // =========================================================================
  function shot4(t, lt, dur) {
    // Musical surge at ~13.6s (lt = 2.6s): THE GREAT HEAVE!
    const heaveTime = 2.6;
    const isHeaving = lt >= heaveTime;
    const hoistProg = ease(seg(lt, heaveTime, dur - 0.4));
    const hoistDy = -hoistProg * 280; // colossal stone rises high!
    const shake = isHeaving ? shakeXY(lt, 9 * Math.exp(-(lt - heaveTime) * 3)) : [0, 0];

    camBegin(540 + shake[0], 950 + hoistDy * 0.4 + shake[1], kf(lt, [[0, 0.94], [dur, 1.04]]));
    drawQuarryBackground(t);

    // Heavy tensioned hauling ropes connecting stone to the pulling team
    const ropeStartX = 570;
    const ropeStartY = 1060 + hoistDy;
    const pullRopePts = [
      [ropeStartX, ropeStartY],
      [ropeStartX - 190, ropeStartY + 40],
      [ropeStartX - 370, 1140],
      [110, 1180]
    ];
    inkLine(through(pullRopePts, 6), isHeaving ? 6.0 : 4.5, '#A63A2B', 'dry');

    // Stone Altar rising smoothly into the air
    drawStoneAltar(720, 1100, 360, 540, hoistDy, isHeaving ? -0.04 : 0);

    // The Collective Pulling Crew: 3 figures pulling in synchronized rhythm
    const pullRate = isHeaving ? 1.0 : 0.45;
    const pullPhase = lt * 3;

    drawPuller(320, 1250, 23, t, pullPhase, pullRate, 0);
    drawPuller(210, 1250, 22, t + 0.15, pullPhase, pullRate, 1);
    drawPuller(100, 1250, 21, t + 0.3, pullPhase, pullRate, 2);

    // At the heave, calligraphic character `力` (Muscle / Power) strikes dynamically
    if (isHeaving) {
      const lAlpha = seg(lt, heaveTime, heaveTime + 0.6);
      const lScale = 240 + spring(lt, heaveTime, 6, 16) * 35;
      drawCalligraphy('力', 280, 780, lScale, lAlpha, '#E27A92', '#2B2233');

      // The full compound character `助` (且 + 力) manifests triumphantly above the rising stone!
      if (lt > heaveTime + 0.4) {
        const zhuAlpha = seg(lt, heaveTime + 0.4, heaveTime + 1.2);
        const zhuScale = 300 + spring(lt, heaveTime + 0.6, 5, 14) * 30;
        drawCalligraphy('助', 720, 420 + hoistDy * 0.4, zhuScale, zhuAlpha, '#FFD96A', '#2B2233');
      }

      // Golden aura & quarry dust swirling around the lifted stone
      glow(720, 1100 + hoistDy, 220, '#FFD96A', 0.8);
    }

    camEnd();

    // Transition Out: sweeping into the synthesis sky
    if (lt > dur - 0.4) brushWipe((lt - (dur - 0.4)) / 0.8, CELESTIAL_GOLD);
  }


  // =========================================================================
  // SHOT 5: Synthesis — 帮助 (Mutual Aid & Uplift) [15.6s – 20.6s]
  // =========================================================================
  function shot5(t, lt, dur) {
    camBegin(540, 930, kf(lt, [[0, 0.98], [dur, 1.08]]));

    // Radiant dawn sky uniting craft and monument
    boilSeed('synthesis_bg');
    paint(rectPts(-300, -200, W + 600, H + 400), { wash: '#EFE3D0', ink: null });
    paint(ellPts(W * 0.5, H * 0.32, W * 0.85, H * 0.42, 28, 20), {
      fill: PAL.rose, fillOp: 65, bleed: 0.3, tex: 0.5, ink: null
    });
    paint(ellPts(W * 0.5, H * 0.62, W * 0.9, H * 0.45, 26, 25), {
      fill: PAL.ochre, fillOp: 75, bleed: 0.3, tex: 0.6, ink: null
    });

    // Elevated terrace of the completed monument
    paint(rectPts(-100, 1180, W + 200, 740, 4), {
      wash: '#6E7280', fill: '#4E525E', fillOp: 170, sw: 2.4, ink: PAL.ink,
      hatch: { d: 46, a: 0.1, o: { rand: 0.2 }, b: 'HB', c: '#363942', w: 1.1 }
    });

    // Left Anchor: The reinforced shoe rim (`帮` - protective support)
    push();
    translate(260, 1080);
    scale(0.85);
    drawAncientShoe(0, 0, 1.0, 0, true, 1.0);
    pop();

    // Right Anchor: The successfully hoisted altar monument (`助` - joint lifting power)
    push();
    translate(820, 1000);
    scale(0.85);
    drawStoneAltar(0, 0, 240, 380, 0, 0);
    pop();

    // Center: Clawd and companion celebrating in harmony
    const danceMood = emotions(lt, [
      [0.0, 'excited', { emote: 'spark' }],
      [1.8, 'love', { emote: 'hearts' }],
      [3.2, 'proud', { emote: 'music' }]
    ]);
    clawd(540, 1180, 26, {
      ...danceMood,
      ...move('bounce', t, 1),
      hat: 'crown'
    });

    // The two characters `帮` and `助` step together into the unified word **帮助**
    const unionProg = ease(seg(lt, 0.8, 2.4));
    const bangX = lerp(320, 400, unionProg);
    const zhuX  = lerp(760, 680, unionProg);
    const charY = 560 + Math.sin(lt * 2) * 8;
    const charSz = 270 + spring(lt, 2.0, 4, 12) * 16;

    // Radiant halo of mutual aid
    glow(540, charY, 280, '#FFE27A', 0.85);

    drawCalligraphy('帮', bangX, charY, charSz, 1.0, '#D97757', '#2B2233');
    drawCalligraphy('助', zhuX,  charY, charSz, 1.0, '#3A9C98', '#2B2233');

    camEnd();

    // Transition In from shot 4
    if (lt < 0.4) brushWipe(0.5 + (lt - 0.1) / 0.6, CELESTIAL_GOLD);
    // Transition Out into the coda
    if (lt > dur - 0.4) brushWipe((lt - (dur - 0.4)) / 0.8, SUNSET_CODA);
  }


  // =========================================================================
  // SHOT 6: Poetic Coda & Harmonious Rhyme [20.6s – 24.0s]
  // =========================================================================
  function shot6(t, lt, dur) {
    // Climax chime at ~21.0s – 21.4s, followed by gentle peaceful decrescendo
    camBegin(540, 930, kf(lt, [[0, 1.0], [dur, 1.04]]));

    // Serene twilight parchment landscape
    boilSeed('coda_bg');
    paint(rectPts(-300, -200, W + 600, H + 400), { wash: PAL.paper, ink: null });
    paint(ellPts(W * 0.5, H * 0.28, W * 0.85, H * 0.42, 28, 20), {
      fill: PAL.sky, fillOp: 85, bleed: 0.3, tex: 0.5, ink: null
    });
    paint(ellPts(W * 0.5, H * 0.68, W * 0.9, H * 0.42, 26, 20), {
      fill: PAL.sap, fillOp: 65, bleed: 0.3, tex: 0.5, ink: null
    });

    // Ascending stone pathway built of lifted blocks
    const pathPts = [
      [-100, 1360],
      [300, 1240],
      [680, 1180],
      [W + 150, 1120],
      [W + 200, 1800],
      [-100, 1800]
    ];
    paint(through(pathPts, 5), {
      wash: '#797D8C', fill: '#525662', fillOp: 170, sw: 2.2, ink: PAL.ink
    });

    // Clawd stepping happily and safely forward along the durable path
    const walkProg = stroll(lt, 0.0, dur, 360, 680, 24);
    const happyMood = emotions(lt, [
      [0.0, 'playful', { emote: 'music' }],
      [1.2, 'happy', { emote: 'heart' }],
      [2.2, 'relieved', { emote: 'spark' }]
    ]);

    clawd(walkProg.x, 1180 + walkProg.dy, 25, {
      ...happyMood,
      view: walkProg.view,
      walk: walkProg.walk,
      flip: walkProg.flip,
      hat: 'crown'
    });

    // The united compound `帮助` floating like an eternal celestial constellation
    const glowIntensity = 0.85 + 0.15 * Math.sin(lt * 4);
    glow(540, 480, 300, '#FFD96A', glowIntensity);

    // Calligraphic compound `帮助` side-by-side in balanced master calligraphy
    drawCalligraphy('帮', 410, 480, 250, 1.0, '#D97757', '#2B2233');
    drawCalligraphy('助', 670, 480, 250, 1.0, '#3A9C98', '#2B2233');

    camEnd();

    // Transition In from shot 5
    if (lt < 0.4) brushWipe(0.5 + (lt - 0.1) / 0.6, SUNSET_CODA);

    // Closing Iris: Iris closes gently around Clawd and 帮助
    if (lt > dur - 1.0) {
      const irisProg = easeIn(seg(lt, dur - 1.0, dur));
      iris(540, 750, lerp(1600, 0, irisProg), PAL.ink);
    }
  }


  // Register all 6 shots in sequential timeline
  shots([
    [0.0,  shot1],
    [3.2,  shot2],
    [7.4,  shot3],
    [11.0, shot4],
    [15.6, shot5],
    [20.6, shot6]
  ]);
})();
