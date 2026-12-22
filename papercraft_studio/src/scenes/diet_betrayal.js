// diet_betrayal.js: "The Midnight Diet Betrayal" (减肥大叛变)
// Kanshu procedural papercraft animated short film (vertical 9:16, 22.0s, 110 BPM)
//
// Shot 1 (0.0s – 2.4s): The Slam & Accusation Start (你不是说...)
// Shot 2 (2.4s – 4.8s): The Accusation Climax & Iron Weight Drop (你在减肥吗？！ 减 ⚡ 肥)
// Shot 3 (4.8s – 6.6s): The Silent Caught-Red-Handed Reaction Take (咕咚)
// Shot 4 (6.6s – 9.2s): The Shameless Excuse (对啊，明天开始！ ❀)
// Shot 5 (9.2s – 12.0s): The Crime Scene Pagoda Reveal (那你现在在吃什么？！ 1..8)
// Shot 6 (12.0s – 15.0s): The Holy Last Meal & Relic Lift (这是... 最后一顿！ ✦)
// Shot 7 (15.0s – 18.0s): The Rapid Split-Screen Retort (你昨天也是这么说的！)
// Shot 8 (18.0s – 22.0s): The Supreme Philosophical Logic & Freeze Frame (没救了)

(() => {
  // Shared transition wipe palettes
  const KITCHEN_SHADOW = [PAL.indigo, PAL.night];
  const ANGER_BURST = ['#C83C23', PAL.clayDk];
  const GOLDEN_RELIC = ['#D4A017', PAL.cream];
  const WOOD_SPLIT = ['#6B4423', '#2C1D11'];

  // ---------------------------------------------------------------------------
  // PROCEDURAL CALLIGRAPHIC INK BRUSH ENGINE (NO CONTAINERS / NO BOXES)
  // Extracts pure skeleton brush chains from Chinese glyphs with Zhang-Suen thinning
  // and renders living, boiling calligraphic ink strokes with 12 FPS jitter (BOIL = 12).
  // ---------------------------------------------------------------------------
  const strokeCache = {};

  function zhangSuenThinning(grid, w, h) {
    let changing = true;
    while (changing) {
      changing = false;
      const toZero1 = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          if (grid[y][x] !== 1) continue;
          const p2 = grid[y-1][x], p3 = grid[y-1][x+1], p4 = grid[y][x+1], p5 = grid[y+1][x+1];
          const p6 = grid[y+1][x], p7 = grid[y+1][x-1], p8 = grid[y][x-1], p9 = grid[y-1][x-1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          let A = 0;
          const n = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          for (let i = 0; i < 8; i++) { if (n[i] === 0 && n[i+1] === 1) A++; }
          if (A !== 1) continue;
          if (p2 * p4 * p6 !== 0) continue;
          if (p4 * p6 * p8 !== 0) continue;
          toZero1.push([x, y]);
        }
      }
      for (const [x, y] of toZero1) { grid[y][x] = 0; changing = true; }

      const toZero2 = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          if (grid[y][x] !== 1) continue;
          const p2 = grid[y-1][x], p3 = grid[y-1][x+1], p4 = grid[y][x+1], p5 = grid[y+1][x+1];
          const p6 = grid[y+1][x], p7 = grid[y+1][x-1], p8 = grid[y][x-1], p9 = grid[y-1][x-1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          let A = 0;
          const n = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          for (let i = 0; i < 8; i++) { if (n[i] === 0 && n[i+1] === 1) A++; }
          if (A !== 1) continue;
          if (p2 * p4 * p8 !== 0) continue;
          if (p2 * p6 * p8 !== 0) continue;
          toZero2.push([x, y]);
        }
      }
      for (const [x, y] of toZero2) { grid[y][x] = 0; changing = true; }
    }
  }

  function getCharacterStrokes(char, size = 64) {
    if (strokeCache[char]) return strokeCache[char];
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.font = `900 ${Math.round(size * 0.82)}px "Songti SC", "STSong", "Songti TC", "PingFang SC", "Hiragino Sans GB", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(char, size / 2, size / 2);
    const d = ctx.getImageData(0, 0, size, size).data;
    const grid = [];
    for (let y = 0; y < size; y++) {
      grid[y] = [];
      for (let x = 0; x < size; x++) {
        grid[y][x] = d[(y * size + x) * 4 + 3] > 80 ? 1 : 0;
      }
    }
    zhangSuenThinning(grid, size, size);

    const visited = Array.from({ length: size }, () => new Uint8Array(size));
    const chains = [];
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

    const pts = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        if (grid[y][x] === 1) {
          let deg = 0;
          for (const [dx, dy] of dirs) if (grid[y + dy][x + dx] === 1) deg++;
          pts.push({ x, y, deg });
        }
      }
    }
    pts.sort((a, b) => a.deg - b.deg);

    for (const pt of pts) {
      if (visited[pt.y][pt.x]) continue;
      const chain = [[(pt.x - size / 2) / (size / 2), (pt.y - size / 2) / (size / 2)]];
      visited[pt.y][pt.x] = 1;
      let cx = pt.x, cy = pt.y;
      while (true) {
        let nx = -1, ny = -1;
        for (const [dx, dy] of dirs) {
          const tx = cx + dx, ty = cy + dy;
          if (tx >= 0 && tx < size && ty >= 0 && ty < size && grid[ty][tx] === 1 && !visited[ty][tx]) {
            nx = tx; ny = ty; break;
          }
        }
        if (nx !== -1) {
          visited[ny][nx] = 1;
          cx = nx; cy = ny;
          chain.push([(cx - size / 2) / (size / 2), (cy - size / 2) / (size / 2)]);
        } else {
          break;
        }
      }
      if (chain.length >= 2) {
        const sampled = [];
        const step = Math.max(1, Math.floor(chain.length / 8));
        for (let i = 0; i < chain.length; i += step) sampled.push(chain[i]);
        if (sampled[sampled.length - 1] !== chain[chain.length - 1]) sampled.push(chain[chain.length - 1]);
        chains.push(sampled);
      }
    }
    strokeCache[char] = chains;
    return chains;
  }

  // Draw single calligraphic character with authentic 12 FPS line boil on every stroke
  function drawCalligStrokes(char, cx, cy, sz, col = PAL.ink, br = 'ink', swMul = 1.0, boilKey = null, glowCol = null, opts = {}) {
    letter(char, cx, cy, sz, col, {
      screen: false,
      calligBoil: true,
      boilKey: boilKey || 'callig_' + char,
      glowCol: glowCol || null,
      fontFamily: opts.fontFamily || 'ZCOOL KuaiLe',
      outlineCol: opts.outlineCol,
      strokeWidth: opts.strokeWidth,
      rot: opts.rot,
      stroke: col === '#FFFDF6' || col === '#FFF5E2' || col === '#FFFFFF' ? '#180E17' : null,
      ...opts
    });
  }

  // Draw calligraphic string in a row or along an arc without any container
  function drawCalligString(str, cx, cy, sz, spacing = 1.05, col = PAL.ink, glowCol = null, br = 'ink', swMul = 1.0, boilPrefix = null, opts = {}) {
    const n = str.length;
    const totalW = (n - 1) * sz * spacing;
    const startX = cx - totalW / 2;
    for (let i = 0; i < n; i++) {
      const ch = str[i];
      const bKey = (boilPrefix || 'str') + '_' + i + '_' + ch;
      drawCalligStrokes(ch, startX + i * sz * spacing, cy, sz, col, br, swMul, bKey, glowCol, opts);
    }
  }

  // Legacy wrapper routing into pure calligraphic ink brush strokes
  function drawCalligraphy(ch, cx, cy, sz, alpha = 1, glowCol = null, tintCol = PAL.ink, br = 'ink', swMul = 1.0, opts = {}) {
    if (alpha <= 0.01) return;
    drawCalligStrokes(ch, cx, cy, sz, tintCol, br, swMul, 'callig_single_' + ch, glowCol, opts);
  }

  const sparkle = (x, y, r, k) => {
    if (k > 0 && k < 1) paint(starPts(x, y, r * backOut(k) * (1 - k * 0.6), 0.25, 4, k * 2), { wash: PAL.cream, washOp: 255 * (1 - k * k), ink: null });
  };

  // ENVIRONMENT & PROPS
  // ---------------------------------------------------------------------------

  // Kitchen backdrop: misty deep paper wash with vertical kitchen tile / wall slats
  function drawKitchenBackdrop(t) {
    boilSeed('kitchen_bg');
    // Base dark moody wash
    paint(rectPts(-600, -300, W + 1200, H + 600), {
      wash: '#201A24',
      fill: '#15121A',
      fillOp: 160,
      ink: null
    });

    // Subtle wall tile / wooden panel divisions
    for (let i = 0; i < 7; i++) {
      const px = -200 + i * 260;
      inkLine([[px, -100], [px + jit(3), H + 100]], 1.2, '#382D3D', 'dry', 0.2);
    }

    // Distant shelf with spice jars & ceramic bowls
    paint(rectPts(-200, 480, W + 400, 24), {
      wash: '#362316',
      fill: '#24160C',
      fillOp: 180,
      ink: PAL.ink,
      sw: 1.2
    });
    // Ceramic jars
    for (let j = 0; j < 4; j++) {
      const jx = 180 + j * 190;
      paint(rrPts(jx, 420, 50, 60, 8), {
        wash: j % 2 ? '#6B828D' : '#8D5638',
        fill: PAL.ink,
        fillOp: 70,
        ink: PAL.ink,
        sw: 1.0
      });
      paint(rectPts(jx + 8, 410, 34, 10), { wash: '#C4A47C', ink: PAL.ink, sw: 0.8 });
    }
  }

  // Wooden kitchen counter: robust, deckled grain texture, crumbs, chili splatters
  function drawKitchenCounter(t, counterY = 1350) {
    boilSeed('kitchen_counter');
    // Main counter slab
    paint(rectPts(-300, counterY, W + 600, H - counterY + 300, 4), {
      wash: '#4E2F1D',
      fill: '#2D180B',
      fillOp: 220,
      bleed: 0.08,
      tex: 0.7,
      border: 0.5,
      ink: PAL.ink,
      sw: 2.4
    });

    // Top rim bevel edge
    paint(rectPts(-300, counterY - 14, W + 600, 20, 2), {
      wash: '#7C4F33',
      fill: '#5A3620',
      fillOp: 180,
      ink: PAL.ink,
      sw: 1.4
    });

    // Woodgrain striations
    for (let k = 0; k < 6; k++) {
      const gy = counterY + 45 + k * 80;
      inkLine([[-200, gy], [W / 2 + jit(15), gy + 8], [W + 200, gy - 4]], 1.0, '#381C0B', 'dry', 0.4);
    }

    // Droplets of chili oil and dumpling crumbs scattered on the counter
    for (let i = 0; i < 9; i++) {
      const cx = 220 + hash(i * 17) * 680;
      const cy = counterY + 20 + hash(i * 31) * 60;
      if (i % 3 === 0) {
        // Golden/red chili splatter
        paint(ellPts(cx, cy, 10 + hash(i) * 8, 6 + hash(i + 1) * 4, 10), {
          wash: '#C83C23',
          fill: '#E8AA38',
          fillOp: 200,
          ink: null
        });
      } else {
        // Dough crumb
        paint(ellPts(cx, cy, 6 + hash(i) * 5, 5 + hash(i + 2) * 4, 8), {
          wash: PAL.cream,
          fill: '#D8C49D',
          fillOp: 220,
          ink: PAL.ink,
          sw: 0.6
        });
      }
    }
  }

  // Swinging kitchen pendulum lamp
  function drawSwingingLamp(t, anchorX = W / 2, anchorY = -40) {
    boilSeed('lamp');
    const swingAngle = Math.sin(t * 1.8) * 0.12;
    const cordLen = 420;
    const lampX = anchorX + Math.sin(swingAngle) * cordLen;
    const lampY = anchorY + Math.cos(swingAngle) * cordLen;

    // Hanging braided wire
    inkLine([[anchorX, anchorY], [lampX, lampY]], 2.2, PAL.ink, 'ink', 0.1);

    // Conical enamel shade
    push();
    translate(lampX, lampY);
    rotate(swingAngle * 1.2);

    const shadePts = [
      [-110, 60],
      [-35, 0],
      [35, 0],
      [110, 60],
      [0, 68]
    ];
    paint(shadePts, {
      wash: '#2A3C44',
      fill: '#18242A',
      fillOp: 230,
      ink: PAL.ink,
      sw: 2.0
    });

    // Lamp socket
    paint(rectPts(-16, -20, 32, 22), {
      wash: '#C89438',
      fill: '#845C1C',
      fillOp: 240,
      ink: PAL.ink,
      sw: 1.2
    });

    // Glowing bulb rim
    paint(ellPts(0, 62, 55, 14, 16), {
      wash: '#FFF5D0',
      fill: '#FFDF6C',
      fillOp: 255,
      ink: PAL.ink,
      sw: 1.0
    });
    pop();

    // Directional light pool wash falling on the scene
    const poolX = lampX + Math.sin(swingAngle) * 350;
    const poolY = 1150;
    glow(lampX, lampY + 70, 240, '#FFEAA7', 0.85);
    glow(poolX, poolY, 480, '#FFDF7E', 0.65);
  }

  // Steamer basket (single)
  function drawSteamerBasket(x, y, w = 240, h = 75, angle = 0, isTilted = false) {
    push();
    translate(x, y);
    if (angle) rotate(angle);

    // Rim & woven bamboo body
    const bodyPts = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2 + 6, h / 2],
      [-w / 2 - 6, h / 2]
    ];
    paint(bodyPts, {
      wash: '#D4A86A',
      fill: '#9B6D36',
      fillOp: 180,
      bleed: 0.05,
      tex: 0.6,
      border: 0.4,
      ink: PAL.ink,
      sw: 1.8
    });

    // Bamboo rim slats
    for (let k = -2; k <= 2; k++) {
      const bx = (k * w) / 5;
      inkLine([[bx, -h / 2], [bx, h / 2]], 1.0, '#7A5022', 'inkfine', 0);
    }
    // Top lid / rim lip
    paint(ellPts(0, -h / 2, w / 2, 14, 20), {
      wash: '#E5C088',
      fill: '#B88648',
      fillOp: 170,
      ink: PAL.ink,
      sw: 1.2
    });
    // Bottom lip
    paint(ellPts(0, h / 2, w / 2 + 5, 12, 20), {
      wash: '#9B6D36',
      fill: PAL.ink,
      fillOp: 70,
      ink: PAL.ink,
      sw: 1.2
    });
    pop();
  }

  // Leaning Tower of Pisa Steamer Pagoda
  function drawSteamerPagoda(x, y, count = 8, t = 0, popTags = false) {
    boilSeed('steamer_pagoda');
    const basketH = 68;
    const basketW = 260;

    for (let i = 0; i < count; i++) {
      const wobble = Math.sin(t * 3.5 + i * 0.6) * (0.015 * i);
      const bx = x + Math.sin(i * 0.35) * (14 + i * 6);
      const by = y - i * (basketH - 12);
      const lean = 0.04 * (i * 0.7 - 1) + wobble;

      drawSteamerBasket(bx, by, basketW - i * 6, basketH, lean);

      // Flying physical number tags if enabled
      if (popTags) {
        const tagAge = t - (9.5 + i * 0.16);
        if (tagAge > 0) {
          const tagPop = backOut(clamp(tagAge * 4));
          const tagX = bx + (i % 2 === 0 ? -basketW / 2 - 45 : basketW / 2 + 45);
          const tagY = by - 10;
          push();
          translate(tagX, tagY);
          scale(tagPop);
          rotate((i % 2 === 0 ? -0.15 : 0.15) + Math.sin(t * 6 + i) * 0.08);

          // Paper cutout tag
          paint(rrPts(-30, -22, 60, 44, 8), {
            wash: PAL.cream,
            fill: '#F2DFBE',
            fillOp: 220,
            ink: PAL.ink,
            sw: 1.4
          });
          // Tag string tied to basket
          inkLine([[i % 2 === 0 ? 30 : -30, 0], [i % 2 === 0 ? 65 : -65, 10]], 1.2, '#A04222', 'inkfine', 0.2);

          // Number glyph
          const numStr = `${i + 1}`;
          letter(numStr, tagX, tagY + 2, 28, '#C83C23', { screen: false, stroke: '#FFFFFF' });
          pop();
        }
      }
    }
  }

  // The Holy Dumpling: plump, wavy crimping, golden aura, rising steam wisps
  function drawHolyDumpling(x, y, sc = 1, glowIntensity = 1, t = 0) {
    push();
    translate(x, y);
    scale(sc);

    if (glowIntensity > 0.05) {
      glow(0, -20, 220 * sc, '#FFD868', glowIntensity * 0.95);
      glow(0, -30, 110 * sc, '#FFFFFF', glowIntensity * 0.8);
    }

    // Steam puffs rising gracefully in sine curves
    for (let s = 0; s < 3; s++) {
      const ph = frac(t * 0.75 + s * 0.33);
      const steamY = -70 - ph * 190;
      const steamX = Math.sin(ph * TAU * 1.5 + s) * 28 + (s - 1) * 22;
      const steamR = (20 + ph * 36) * (1 - ph * 0.4);
      paint(ellPts(steamX, steamY, steamR, steamR * 0.75, 14), {
        wash: PAL.cream,
        washOp: 200 * (1 - ph),
        fill: '#FFECC0',
        fillOp: 90 * (1 - ph),
        ink: null
      });
    }

    // Plump crescent dumpling belly
    const bellyPts = [
      [-95, -15],
      [-75, 45],
      [-25, 75],
      [25, 75],
      [75, 45],
      [95, -15],
      [55, 15],
      [-55, 15]
    ];
    paint(through(bellyPts, 6), {
      wash: '#FFF8E7',
      fill: '#FFEBAC',
      fillOp: 220,
      bleed: 0.1,
      tex: 0.5,
      border: 0.4,
      ink: PAL.ink,
      sw: 2.2
    });

    // Pleated crimped top edge
    const crimpPts = [];
    const nPleats = 10;
    for (let i = 0; i <= nPleats; i++) {
      const u = i / nPleats;
      const cx = lerp(-95, 95, u);
      const arcY = -15 - Math.sin(u * Math.PI) * 35;
      const crimpY = arcY + (i % 2 === 0 ? -10 : 4);
      crimpPts.push([cx, crimpY]);
    }
    paint(through(crimpPts, 4), {
      wash: '#FFE8A2',
      fill: '#E8C56B',
      fillOp: 180,
      ink: PAL.ink,
      sw: 1.8
    });

    // Golden crust blush on the bottom
    paint(ellPts(0, 50, 60, 18, 14), {
      wash: '#E5A536',
      washOp: 140,
      fill: '#B8681E',
      fillOp: 80,
      ink: null
    });

    pop();
  }

  // Comic papercut speech scroll (dialogue strip unfurling)
  function drawPaperScroll(pts, col = PAL.cream, borderCol = PAL.ink, sw = 1.6) {
    paint(through(pts, 6), {
      wash: col,
      fill: '#F4E7CE',
      fillOp: 170,
      bleed: 0.08,
      tex: 0.6,
      border: 0.4,
      ink: borderCol,
      sw
    });
  }

  // ---------------------------------------------------------------------------
  // CHARACTER RIG 1: DETECTIVE CAT (CAT A)
  // Sharp alert ears with tufts, athletic headband with waving ribbon ends,
  // piercing eyes, pointing foreshortened paw
  // ---------------------------------------------------------------------------
  function drawDetectiveCat(x, y, u = 24, o = {}) {
    boilSeed(o.boilKey || 'detective_cat');
    const sq = o.sq || 0;
    const dy = (o.dy || 0) * u;
    const rot = o.rot || 0;
    const flip = o.flip ? -1 : 1;
    const sw = clamp(u / 14, 0.8, 2.8) * (o.swMul || 1);

    push();
    translate(x, y + dy);
    if (rot) rotate(rot);
    scale(flip * (1 + sq * 0.5), 1 - sq);

    // Shadow on ground
    if (!o.noShadow) {
      paint(ellPts(0, 4, 4.8 * u, 1.2 * u, 20), {
        fill: PAL.ink,
        fillOp: 100,
        bleed: 0.2,
        ink: null
      });
    }

    // Body (leaner, sleek feline silhouette in warm cream & slate indigo markings)
    const bodyPts = [
      [-3.8 * u, -7.5 * u],
      [-4.6 * u, -2.0 * u],
      [-3.2 * u, 0],
      [3.2 * u, 0],
      [4.6 * u, -2.0 * u],
      [3.8 * u, -7.5 * u]
    ];
    paint(through(bodyPts, 5), {
      wash: '#F7EFE2',
      fill: '#DECABA',
      fillOp: 140,
      bleed: 0.08,
      tex: 0.5,
      ink: PAL.ink,
      sw
    });

    // Slate indigo coat patches on shoulders
    paint(ellPts(-3.0 * u, -5.0 * u, 1.4 * u, 2.0 * u, 14), {
      wash: '#2C3E50',
      fill: '#1E2B38',
      fillOp: 200,
      ink: null
    });

    // Swishing feline tail
    const tailSwing = Math.sin((T + (o.tailOff || 0)) * 5) * 0.35;
    const tailPts = [
      [-3.5 * u, -1.0 * u],
      [-5.5 * u, -1.8 * u + tailSwing * u],
      [-7.2 * u, -3.8 * u + tailSwing * 1.5 * u],
      [-6.8 * u, -5.5 * u + tailSwing * 1.2 * u]
    ];
    inkLine(through(tailPts, 6), sw * 1.8, PAL.ink, 'ink', 0.5);

    // Front legs / paws
    if (o.slamPaws) {
      // Both paws slammed down hard onto counter
      paint(rrPts(-4.0 * u, -1.8 * u, 2.2 * u, 2.4 * u, 0.6 * u), {
        wash: '#FFFDF6',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      paint(rrPts(1.8 * u, -1.8 * u, 2.2 * u, 2.4 * u, 0.6 * u), {
        wash: '#FFFDF6',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      // Claws gripping wood
      for (let c = -1; c <= 1; c++) {
        inkLine([[-3.4 * u + c * 0.5 * u, 0.2 * u], [-3.4 * u + c * 0.5 * u, 0.8 * u]], sw * 0.8, PAL.ink, 'ink', 0);
        inkLine([[2.4 * u + c * 0.5 * u, 0.2 * u], [2.4 * u + c * 0.5 * u, 0.8 * u]], sw * 0.8, PAL.ink, 'ink', 0);
      }
    } else if (o.pointClaw) {
      // Exaggerated foreshortened claw pointing at viewer / camera!
      push();
      translate(2.5 * u, -4.5 * u);
      rotate(o.pointRot || 0.2);

      // Arm reaching forward
      paint([[-1.5 * u, 0], [2.5 * u, -0.6 * u], [4.5 * u, 0.5 * u], [-1.0 * u, 1.8 * u]], {
        wash: '#F7EFE2',
        ink: PAL.ink,
        sw: sw * 1.1
      });

      // Huge foreshortened detective paw pointing right at camera
      paint(ellPts(4.8 * u, 0, 2.6 * u, 2.2 * u, 16), {
        wash: '#FFFDF6',
        fill: '#E0D4C5',
        fillOp: 170,
        ink: PAL.ink,
        sw: sw * 1.4
      });
      // Pointing index claw
      paint([
        [4.8 * u, -0.8 * u],
        [7.2 * u, -0.3 * u],
        [5.2 * u, 0.9 * u]
      ], {
        wash: '#FFFDF6',
        ink: PAL.ink,
        sw: sw * 1.3
      });
      // Sharp ink claws
      inkLine([[7.2 * u, -0.3 * u], [8.0 * u, -0.3 * u]], sw * 1.2, PAL.ink, 'ink', 0);
      pop();
    } else {
      // Normal seated stance
      paint(rrPts(-3.5 * u, -1.4 * u, 1.8 * u, 1.8 * u, 0.5 * u), {
        wash: '#FFFDF6',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      paint(rrPts(1.7 * u, -1.4 * u, 1.8 * u, 1.8 * u, 0.5 * u), {
        wash: '#FFFDF6',
        ink: PAL.ink,
        sw: sw * 0.9
      });
    }

    // Head
    const headY = -8.2 * u;
    push();
    translate(0, headY);

    // Ears (triangular, sharp with inner ear tufts)
    for (const s of [-1, 1]) {
      const earPts = [
        [s * 1.6 * u, -1.5 * u],
        [s * 3.8 * u, -4.8 * u],
        [s * 4.2 * u, -0.8 * u]
      ];
      paint(earPts, {
        wash: '#F7EFE2',
        ink: PAL.ink,
        sw
      });
      // Inner ear pink / terracotta
      paint([
        [s * 2.2 * u, -1.4 * u],
        [s * 3.6 * u, -4.0 * u],
        [s * 3.8 * u, -1.0 * u]
      ], {
        wash: '#E89080',
        fill: '#C86050',
        fillOp: 160,
        ink: null
      });
      // Ear tuft whiskers
      inkLine([[s * 3.7 * u, -4.2 * u], [s * 4.4 * u, -4.8 * u]], sw * 0.7, PAL.ink, 'inkfine', 0);
    }

    // Face base
    paint(ellPts(0, 0, 4.4 * u, 3.4 * u, 22), {
      wash: '#F7EFE2',
      fill: '#F0E2D0',
      fillOp: 120,
      ink: PAL.ink,
      sw
    });

    // Athletic Headband (White cotton band with fluttering ribbons)
    const bandY = -1.2 * u;
    paint(rectPts(-4.6 * u, bandY - 0.7 * u, 9.2 * u, 1.4 * u, u * 0.08), {
      wash: '#FFFDF6',
      fill: '#EDE4D4',
      fillOp: 220,
      ink: PAL.ink,
      sw: sw * 1.1
    });
    // Red sun / kanji emblem on headband
    paint(ellPts(0, bandY, 0.7 * u, 0.7 * u, 12), {
      wash: '#C83C23',
      ink: PAL.ink,
      sw: sw * 0.6
    });

    // Fluttering headband ribbons at the back of head
    const ribbonWave = Math.sin(T * 14 + (o.ribbonOff || 0)) * 0.6 * u;
    const ribbonWave2 = Math.cos(T * 12 + (o.ribbonOff || 0)) * 0.5 * u;
    const rPts1 = [
      [-4.6 * u, bandY],
      [-6.5 * u, bandY - 0.8 * u + ribbonWave],
      [-9.0 * u, bandY + 0.5 * u - ribbonWave],
      [-10.8 * u, bandY - 0.5 * u + ribbonWave * 1.2]
    ];
    const rPts2 = [
      [-4.6 * u, bandY + 0.3 * u],
      [-6.2 * u, bandY + 1.2 * u + ribbonWave2],
      [-8.5 * u, bandY + 2.0 * u - ribbonWave2],
      [-10.2 * u, bandY + 2.6 * u + ribbonWave2 * 1.1]
    ];
    paint(ribbon(rPts1, 0.8 * u, 0.4 * u), {
      wash: '#FFFDF6',
      fill: '#E2D5C0',
      fillOp: 220,
      ink: PAL.ink,
      sw: sw * 0.8
    });
    paint(ribbon(rPts2, 0.7 * u, 0.35 * u), {
      wash: '#FFFDF6',
      fill: '#E2D5C0',
      fillOp: 220,
      ink: PAL.ink,
      sw: sw * 0.8
    });

    // Eyes: glare, narrow, furious, disbelief_spiral
    const eyeState = o.eyes || 'glare';
    const eyeY = 0.5 * u;
    for (const s of [-1, 1]) {
      const ex = s * 2.2 * u;
      if (eyeState === 'disbelief_spiral') {
        // Hypnotic shock spirals (@_@)
        const spiralPts = [];
        for (let k = 0; k < 18; k++) {
          const a = k * 0.65 + T * 9 * s;
          const r = k * 0.08 * u;
          spiralPts.push([ex + Math.cos(a) * r, eyeY + Math.sin(a) * r]);
        }
        inkLine(spiralPts, sw * 0.9, '#C83C23', 'inkfine', 0.5);
      } else if (eyeState === 'furious' || eyeState === 'angry') {
        // Slanted fiery eyes with cinnabar glow
        paint(ellPts(ex, eyeY, 1.3 * u, 1.1 * u, 12), {
          wash: '#FFE875',
          fill: '#FF5733',
          fillOp: 240,
          ink: PAL.ink,
          sw: sw * 0.9
        });
        // Slit pupil
        paint(rectPts(ex - 0.2 * u, eyeY - 0.8 * u, 0.4 * u, 1.6 * u), {
          wash: PAL.ink,
          ink: null
        });
        // Fierce brow slanting down inward
        inkLine([[ex - s * 1.6 * u, eyeY - 1.2 * u], [ex + s * 1.4 * u, eyeY - 0.6 * u]], sw * 1.6, PAL.ink, 'ink', 0);
      } else {
        // Intense glare
        paint(ellPts(ex, eyeY, 1.2 * u, 1.3 * u, 14), {
          wash: '#FFDA44',
          fill: '#E8AA38',
          fillOp: 200,
          ink: PAL.ink,
          sw: sw * 0.8
        });
        // Focused pupil
        paint(ellPts(ex + (o.lookX || 0) * 0.4 * u, eyeY + (o.lookY || 0) * 0.3 * u, 0.45 * u, 0.8 * u, 10), {
          wash: PAL.ink,
          ink: null
        });
        // Brow line
        inkLine([[ex - 1.4 * u, eyeY - 1.0 * u], [ex + 1.4 * u, eyeY - 1.0 * u]], sw * 1.3, PAL.ink, 'ink', 0);
      }
    }

    // Small pink detective nose
    paint([[-0.4 * u, 1.4 * u], [0.4 * u, 1.4 * u], [0, 1.8 * u]], {
      wash: '#E8827A',
      ink: PAL.ink,
      sw: sw * 0.5
    });

    // Mouth / jaw
    const mouthY = 2.4 * u;
    if (o.mouth === 'yell' || o.mouth === 'shout') {
      // Wide open shouting mouth with fangs
      paint(ellPts(0, mouthY, 1.6 * u, 1.2 * u, 14), {
        wash: '#4A1218',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      // Little sharp fangs
      paint([[-0.9 * u, mouthY - 0.8 * u], [-0.5 * u, mouthY - 0.8 * u], [-0.7 * u, mouthY - 0.2 * u]], { wash: '#FFF', ink: null });
      paint([[0.5 * u, mouthY - 0.8 * u], [0.9 * u, mouthY - 0.8 * u], [0.7 * u, mouthY - 0.2 * u]], { wash: '#FFF', ink: null });
      // Tongue
      paint(ellPts(0, mouthY + 0.4 * u, 0.9 * u, 0.5 * u, 10), { wash: '#D84B68', ink: null });
    } else if (o.mouth === 'jaw_drop') {
      // Astonished dropped jaw
      const dropLen = (o.jawDropAmt || 1.8) * u;
      paint(rectPts(-1.4 * u, mouthY - 0.4 * u, 2.8 * u, dropLen, u * 0.4), {
        wash: '#2A0E14',
        ink: PAL.ink,
        sw: sw * 1.1
      });
      // Dangling tongue
      paint(ellPts(0, mouthY + dropLen - 0.4 * u, 1.0 * u, 0.8 * u, 10), {
        wash: '#E24B6A',
        ink: PAL.ink,
        sw: sw * 0.6
      });
    } else {
      // Accusatory sneer / growl
      inkLine([[-1.0 * u, mouthY], [0, mouthY - 0.3 * u], [1.0 * u, mouthY + 0.2 * u]], sw * 1.0, PAL.ink, 'ink', 0.4);
    }

    // Whiskers (alert, stiff)
    for (const s of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const wy = 1.8 * u + k * 0.5 * u;
        inkLine([[s * 2.8 * u, wy], [s * (5.5 * u + Math.abs(k) * 0.4 * u), wy + k * 0.4 * u]], sw * 0.6, PAL.ink, 'inkfine', 0.1);
      }
    }

    pop(); // Head pop
    pop(); // Root pop
  }

  // ---------------------------------------------------------------------------
  // CHARACTER RIG 2: CHONKY CALICO CAT (CAT B)
  // Round plush body, squishy squash & stretch, bulging puffed cheeks,
  // chewing physics, calico patches, dripping chili oil droplet
  // ---------------------------------------------------------------------------
  function drawChonkyCat(x, y, u = 26, o = {}) {
    boilSeed(o.boilKey || 'chonky_cat');
    const sq = (o.sq || 0) + (o.bodySquash || 0);
    const dy = (o.dy || 0) * u;
    const rot = o.rot || 0;
    const flip = o.flip ? -1 : 1;
    const sw = clamp(u / 13, 0.9, 3.0) * (o.swMul || 1);

    push();
    translate(x, y + dy);
    if (rot) rotate(rot);
    scale(flip * (1 + sq * 0.7), 1 - sq);

    // Warm soft ground shadow
    if (!o.noShadow) {
      paint(ellPts(0, 4, 6.5 * u, 1.5 * u, 22), {
        fill: PAL.ink,
        fillOp: 110,
        bleed: 0.25,
        ink: null
      });
    }

    // Chunky rounded pear-shaped torso
    const bodyPts = [
      [-4.8 * u, -7.0 * u],
      [-6.5 * u, -3.0 * u],
      [-5.5 * u, 0.4 * u],
      [5.5 * u, 0.4 * u],
      [6.5 * u, -3.0 * u],
      [4.8 * u, -7.0 * u]
    ];
    paint(through(bodyPts, 6), {
      wash: '#FFF6E5',
      fill: '#F4E5CC',
      fillOp: 160,
      bleed: 0.12,
      tex: 0.6,
      ink: PAL.ink,
      sw
    });

    // Calico Patch 1: Terracotta Ginger on upper left back
    paint(ellPts(-4.2 * u, -4.8 * u, 2.8 * u, 2.2 * u, 16), {
      wash: '#A44A3F',
      fill: '#7E3027',
      fillOp: 210,
      bleed: 0.2,
      ink: null
    });

    // Calico Patch 2: Ochre Clay on lower right belly
    paint(ellPts(3.8 * u, -2.2 * u, 2.6 * u, 2.0 * u, 16), {
      wash: '#E8AA38',
      fill: '#BF821E',
      fillOp: 210,
      bleed: 0.2,
      ink: null
    });

    // Calico Patch 3: Pine-soot black spot on rump
    paint(ellPts(-2.5 * u, -1.2 * u, 1.8 * u, 1.4 * u, 14), {
      wash: '#2A2421',
      fill: '#151210',
      fillOp: 200,
      bleed: 0.15,
      ink: null
    });

    // Thick cozy tail curling around
    const tailCurl = Math.sin((T + (o.tailOff || 0)) * 3) * 0.2;
    const tailPts = [
      [4.8 * u, -1.0 * u],
      [6.8 * u, -1.5 * u],
      [8.0 * u, -3.2 * u + tailCurl * u],
      [7.2 * u, -4.8 * u + tailCurl * 1.5 * u]
    ];
    inkLine(through(tailPts, 6), sw * 2.2, PAL.ink, 'ink', 0.5);
    // Tail tip calico marking
    paint(ellPts(7.4 * u, -4.2 * u + tailCurl * 1.3 * u, 1.2 * u, 1.2 * u, 10), {
      wash: '#A44A3F',
      fill: '#2A2421',
      fillOp: 180,
      ink: null
    });

    // Stubby paws / arms
    if (o.liftRelic) {
      // Both paws held high in triumph lifting the sacred dumpling!
      push();
      translate(0, -7.5 * u);
      // Left arm lifting up
      paint(ribbon([[-3.8 * u, 0.5 * u], [-2.5 * u, -2.8 * u], [-1.2 * u, -4.5 * u]], 1.8 * u, 1.4 * u), {
        wash: '#FFF6E5',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      // Right arm lifting up
      paint(ribbon([[3.8 * u, 0.5 * u], [2.5 * u, -2.8 * u], [1.2 * u, -4.5 * u]], 1.8 * u, 1.4 * u), {
        wash: '#FFF6E5',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      // Paws cupping the relic
      paint(ellPts(-1.2 * u, -4.6 * u, 1.2 * u, 1.0 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
      paint(ellPts(1.2 * u, -4.6 * u, 1.2 * u, 1.0 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
      pop();
    } else if (o.pointWisdom) {
      // Single paw raised philosophically upward
      push();
      translate(3.5 * u, -5.5 * u);
      paint(ribbon([[0, 1.5 * u], [1.2 * u, -1.5 * u], [1.5 * u, -3.8 * u]], 1.7 * u, 1.2 * u), {
        wash: '#FFF6E5',
        ink: PAL.ink,
        sw: sw * 0.9
      });
      // Raised pointing pad
      paint(ellPts(1.5 * u, -4.0 * u, 1.1 * u, 1.3 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
      pop();
      // Other paw resting lazily on belly
      paint(ellPts(-3.0 * u, -3.0 * u, 1.6 * u, 1.3 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
    } else if (o.waveDismiss) {
      // Waving paw dismissively
      const waveAngle = Math.sin(T * 8) * 0.25;
      push();
      translate(3.8 * u, -5.0 * u);
      rotate(waveAngle);
      paint(ribbon([[0, 0], [1.8 * u, -1.0 * u], [3.2 * u, -1.8 * u]], 1.6 * u, 1.3 * u), {
        wash: '#FFF6E5',
        ink: PAL.ink,
        sw: sw * 0.85
      });
      paint(ellPts(3.4 * u, -2.0 * u, 1.3 * u, 1.1 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
      pop();
      // Other paw holding a half-eaten dumpling near chest
      paint(ellPts(-2.5 * u, -4.0 * u, 1.6 * u, 1.3 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
    } else {
      // Paws caught mid-air or holding dumpling
      paint(ellPts(-3.5 * u, -4.2 * u, 1.6 * u, 1.4 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
      paint(ellPts(3.5 * u, -4.2 * u, 1.6 * u, 1.4 * u, 12), { wash: '#FFF', ink: PAL.ink, sw: sw * 0.8 });
    }

    // Chubby Head & Puffed Cheeks
    const headY = -8.0 * u;
    push();
    translate(0, headY);

    // Rounded soft ears
    for (const s of [-1, 1]) {
      const earPts = [
        [s * 2.2 * u, -1.8 * u],
        [s * 4.2 * u, -4.4 * u],
        [s * 4.6 * u, -1.0 * u]
      ];
      paint(earPts, {
        wash: s < 0 ? '#E8AA38' : '#FFF6E5',
        ink: PAL.ink,
        sw
      });
      paint([
        [s * 2.6 * u, -1.6 * u],
        [s * 4.0 * u, -3.8 * u],
        [s * 4.2 * u, -1.2 * u]
      ], {
        wash: '#F09A8D',
        fill: '#C86050',
        fillOp: 160,
        ink: null
      });
    }

    // Massive bulging cheek pouches (wobbling if chewing or stuffed)
    const chewWobble = o.chewing ? Math.sin((o.chewPhase || T * 14)) * 0.35 * u : 0;
    const puffExtra = (o.puffedCheeks || 0) * 1.5 * u;

    // Head base ellipse
    paint(ellPts(0, 0, 5.2 * u + puffExtra * 0.5, 3.8 * u, 24), {
      wash: '#FFF6E5',
      fill: '#F4E5CC',
      fillOp: 160,
      ink: PAL.ink,
      sw
    });

    // Stuffed bulging left cheek pouch
    paint(ellPts(-3.8 * u - puffExtra * 0.6, 1.0 * u + chewWobble, 2.8 * u + puffExtra * 0.8, 2.4 * u, 18), {
      wash: '#FFF8EC',
      fill: '#F6D9C0',
      fillOp: 180,
      bleed: 0.1,
      ink: PAL.ink,
      sw: sw * 0.95
    });

    // Stuffed bulging right cheek pouch
    paint(ellPts(3.8 * u + puffExtra * 0.6, 1.0 * u - chewWobble, 2.8 * u + puffExtra * 0.8, 2.4 * u, 18), {
      wash: '#FFF8EC',
      fill: '#F6D9C0',
      fillOp: 180,
      bleed: 0.1,
      ink: PAL.ink,
      sw: sw * 0.95
    });

    // Calico eye patch over right eye
    paint(ellPts(2.2 * u, -0.2 * u, 2.0 * u, 1.8 * u, 14), {
      wash: '#A44A3F',
      fill: '#7E3027',
      fillOp: 220,
      bleed: 0.15,
      ink: null
    });

    // Eyes: crescent_moon (^_^), guilty_shift, bliss, wide_swallow
    const eyeState = o.eyes || 'crescent_moon';
    const eyeY = 0.2 * u;

    for (const s of [-1, 1]) {
      const ex = s * 2.4 * u;
      if (eyeState === 'crescent_moon' || eyeState === 'happy') {
        // Joyful closed smiling arcs (^_^)
        const curvePts = [
          [ex - 1.2 * u, eyeY + 0.6 * u],
          [ex, eyeY - 0.4 * u],
          [ex + 1.2 * u, eyeY + 0.6 * u]
        ];
        inkLine(curvePts, sw * 1.5, PAL.ink, 'ink', 0.5);
      } else if (eyeState === 'guilty_shift') {
        // Wide oval eyes with shifting pupils
        paint(ellPts(ex, eyeY, 1.4 * u, 1.6 * u, 16), {
          wash: '#FFFDF6',
          ink: PAL.ink,
          sw: sw * 0.9
        });
        const shiftX = (o.lookX || 0) * 0.7 * u;
        paint(ellPts(ex + shiftX, eyeY, 0.65 * u, 0.9 * u, 10), {
          wash: PAL.ink,
          ink: null
        });
      } else {
        // Relaxed dots
        paint(ellPts(ex, eyeY, 0.7 * u, 0.9 * u, 10), {
          wash: PAL.ink,
          ink: null
        });
      }
    }

    // Chubby pink cat nose
    paint([[-0.4 * u, 1.3 * u], [0.4 * u, 1.3 * u], [0, 1.7 * u]], {
      wash: '#F09088',
      ink: PAL.ink,
      sw: sw * 0.5
    });

    // Cute chubby cat mouth (w shape)
    const mouthY = 2.2 * u;
    if (o.mouth === 'chew_stuffed') {
      // Tiny w clamped tight holding food
      inkLine([[-1.2 * u, mouthY], [-0.6 * u, mouthY + 0.3 * u], [0, mouthY], [0.6 * u, mouthY + 0.3 * u], [1.2 * u, mouthY]], sw * 1.0, PAL.ink, 'ink', 0.4);
    } else if (o.mouth === 'open_smile') {
      paint(ellPts(0, mouthY + 0.2 * u, 1.4 * u, 1.0 * u, 12), {
        wash: '#6B1E28',
        ink: PAL.ink,
        sw: sw * 0.8
      });
      paint(ellPts(0, mouthY + 0.6 * u, 0.9 * u, 0.5 * u, 10), {
        wash: '#E87A8A',
        ink: null
      });
    } else {
      inkLine([[-1.0 * u, mouthY], [-0.5 * u, mouthY + 0.3 * u], [0, mouthY], [0.5 * u, mouthY + 0.3 * u], [1.0 * u, mouthY]], sw * 0.9, PAL.ink, 'ink', 0.4);
    }

    // Whiskers with DRIPPING CHILI OIL BEAD on left side!
    for (const s of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const wy = 1.6 * u + k * 0.5 * u;
        const tipX = s * (5.8 * u + Math.abs(k) * 0.4 * u);
        const tipY = wy + k * 0.3 * u;
        inkLine([[s * 3.2 * u, wy], [tipX, tipY]], sw * 0.55, PAL.ink, 'inkfine', 0.1);

        // Dripping golden chili oil droplet on the bottom left whisker!
        if (s === -1 && k === 1) {
          const dripPhase = frac(T * 1.5 + (o.dripOff || 0));
          const dropY = tipY + dripPhase * 25;
          const dropR = (1 - dripPhase * 0.4) * 0.45 * u;
          paint(ellPts(tipX - 2, dropY, dropR, dropR * 1.3, 10), {
            wash: '#C83C23',
            fill: '#E8AA38',
            fillOp: 230,
            ink: null
          });
        }
      }
    }

    pop(); // Head pop
    pop(); // Root pop
  }

  // ---------------------------------------------------------------------------
  // FRACTURING CALLIGRAPHIC INK CHARACTERS (`减 ⚡ 肥`) - NO BOXES / NO CONTAINERS
  // Massive brushstrokes drop, slam, vibrate with spring overshoot, and split with lightning
  // ---------------------------------------------------------------------------
  function drawFracturedWeight(char, x, y, size, splitProgress = 0, t = 0) {
    const splitDist = splitProgress * 46;
    const crackRot = splitProgress * 0.16;

    // Left fractured half of the calligraphic strokes
    letter(char, x - splitDist, y, size * 0.9, '#FF3B2F', {
      screen: false,
      calligBoil: true,
      fontFamily: 'ZCOOL KuaiLe',
      boilKey: 'frac_L_' + char,
      rot: -crackRot - 0.05,
      outlineCol: '#180E17',
      strokeWidth: size * 0.22
    });

    // Right fractured half of the calligraphic strokes
    letter(char, x + splitDist, y, size * 0.9, '#FFE588', {
      screen: false,
      calligBoil: true,
      fontFamily: 'ZCOOL KuaiLe',
      boilKey: 'frac_R_' + char,
      rot: crackRot + 0.05,
      outlineCol: '#180E17',
      strokeWidth: size * 0.22
    });

    // Electric lightning fissure between the halves
    if (splitProgress > 0.05) {
      glow(x, y, size * 0.75, '#FFE666', splitProgress * 0.9);
      const boltPts = [];
      const nSeg = 8;
      for (let i = 0; i <= nSeg; i++) {
        const by = y + lerp(-size * 0.4, size * 0.4, i / nSeg);
        const bx = x + (i % 2 === 0 ? -1 : 1) * (18 + hash(i + Math.floor(t * 12)) * 14);
        boltPts.push([bx + jit(1.8), by + jit(1.8)]);
      }
      inkLine(boltPts, 3.2, '#FFE866', 'ink', 0);
      inkLine(boltPts, 1.4, '#FFFFFF', 'inkfine', 0);
    }
  }

  // ---------------------------------------------------------------------------
  // SHOT 1 (0.0s – 2.4s): THE SLAM & ACCUSATION START
  // Dutch-canted medium two-shot; Cat A slams counter; Cat B freezes; 你不是说...
  // ---------------------------------------------------------------------------
  function shot1(t, lt, dur) {
    const camShake = lt < 0.6 ? shakeXY(lt, 14 * Math.exp(-lt * 8)) : [0, 0];
    camBegin(W / 2 + camShake[0], 960 + camShake[1], 1.05, -0.05);

    drawKitchenBackdrop(t);
    drawSwingingLamp(t);
    drawKitchenCounter(t, 1340);

    // Cat B (Chonky Calico): frozen with paws mid-air in shock
    drawChonkyCat(740, 1340, 28, {
      boilKey: 'catB_s1',
      eyes: 'guilty_shift',
      lookX: -0.6,
      mouth: 'chew_stuffed',
      puffedCheeks: 1.0,
      sq: 0.12 * Math.sin(lt * 10),
      flip: true
    });

    // Cat A (Detective Cat): leaps into frame and slams paws onto counter at lt = 0.35s
    const leapProgress = clamp(lt / 0.4);
    const catAX = lerp(80, 320, easeOut(leapProgress));
    const catAY = lerp(1100, 1340, easeOut(leapProgress));
    const slamSq = lt >= 0.35 ? 0.28 * Math.exp(-(lt - 0.35) * 9) : -0.15;

    drawDetectiveCat(catAX, catAY, 26, {
      boilKey: 'catA_s1',
      slamPaws: true,
      eyes: 'furious',
      mouth: 'shout',
      sq: slamSq,
      ribbonOff: 0
    });

    // Slam shockwave ring
    if (lt >= 0.35) {
      const shockAge = lt - 0.35;
      const shockR = shockAge * 450;
      paint(ellPts(catAX, 1340, shockR, shockR * 0.3, 20), {
        fill: PAL.ink,
        fillOp: 90 * Math.exp(-shockAge * 6),
        ink: null
      });
      // Dust clouds
      for (let d = 0; d < 5; d++) {
        const ph = clamp(shockAge * 4);
        const dx = catAX + (d - 2) * 55 * ph;
        const dy = 1330 - Math.sin(ph * Math.PI) * 45;
        paint(ellPts(dx, dy, 25 * (1 - ph * 0.5), 18 * (1 - ph * 0.5), 10), {
          wash: PAL.cream,
          washOp: 180 * (1 - ph),
          ink: null
        });
      }
    }

    // Spoken/Drawn Line (Part 1): 你不是说... as living angry accusation strokes slamming out of Cat A's mouth
    if (lt >= 0.5) {
      const lineAge = lt - 0.5;
      const popK = backOut(clamp(lineAge * 3.8));
      const vibX = 3.5 * Math.sin(t * 22) * Math.exp(-lineAge * 2);
      const vibY = 3.5 * Math.cos(t * 22) * Math.exp(-lineAge * 2);
      push();
      translate(540 + vibX, 840 + vibY);
      scale(popK);
      translate(-540, -840);
      drawCalligString('你不是说...', 540, 840, 68, 1.15, '#FF4D4D', '#FFAA66', 'dry', 1.25, 's1_say');
      pop();
    }

    camEnd();
    if (lt < 0.35) iris(W / 2, 960, lerp(0, 1500, easeIn(lt / 0.35)));
  }

  // ---------------------------------------------------------------------------
  // SHOT 2 (2.4s – 4.8s): THE ACCUSATION CLIMAX & IRON WEIGHT DROP
  // Crash-zoom punch-in into Cat A; pointing claw; 你在减肥吗？！ & 减 ⚡ 肥
  // ---------------------------------------------------------------------------
  function shot2(t, lt, dur) {
    const zoomK = kf(lt, [[0, 1.35], [0.8, 1.45], [dur, 1.55]]);
    const shake = lt >= 1.2 ? shakeXY(lt, 18 * Math.exp(-(lt - 1.2) * 6)) : [0, 0];
    camBegin(540 + shake[0], 980 + shake[1], zoomK, 0.01);

    drawKitchenBackdrop(t);
    drawSwingingLamp(t);
    drawKitchenCounter(t, 1380);

    // Cat A: menacing close-up with pointing foreshortened claw
    drawDetectiveCat(320, 1380, 42, {
      boilKey: 'catA_s2',
      pointClaw: true,
      eyes: 'furious',
      mouth: 'yell',
      sq: 0.08 * Math.sin(lt * 12),
      ribbonOff: 1.5
    });

    // Spoken Line (Part 2): 你在减肥吗？！ - Pure fierce calligraphic strokes bursting with anger
    const textAge = lt - 0.2;
    if (textAge > 0) {
      const popK = backOut(clamp(textAge * 4.5));
      const vibAng = -0.06 + Math.sin(t * 24) * 0.03 * Math.exp(-textAge * 1.5);
      push();
      translate(540, 560);
      scale(popK);
      rotate(vibAng);
      translate(-540, -560);
      drawCalligString('你在减肥吗？！', 540, 560, 64, 1.12, '#FFF5E2', '#FF4D4D', 'dry', 1.3, 's2_anger');
      pop();
    }

    // Colossal iron-textured block characters drop at lt = 1.1s: `减 ⚡ 肥`
    if (lt >= 1.1) {
      const dropAge = lt - 1.1;
      const dropK = clamp(dropAge / 0.22);
      const charY = lerp(100, 1160, easeIn(dropK));
      const splitProgress = clamp((dropAge - 0.22) * 3);

      drawFracturedWeight('减', 410, charY, 175, splitProgress, t);
      drawFracturedWeight('肥', 670, charY, 175, splitProgress, t);

      // Dust & electric flash on impact
      if (dropAge >= 0.22) {
        flash(0.6 * Math.exp(-(dropAge - 0.22) * 8), '#FFEBAA');
      }
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 3 (4.8s – 6.6s): THE SILENT CAUGHT-RED-HANDED REACTION TAKE
  // Macro close-up on Cat B; absolute silence; eyes shift left & right; chili drip; 咕咚
  // ---------------------------------------------------------------------------
  function shot3(t, lt, dur) {
    camBegin(540, 960, 2.05, 0);

    drawKitchenBackdrop(t);
    drawKitchenCounter(t, 1420);

    // Eye shift animation: left, then right
    const eyeShift = kf(lt, [
      [0, -0.7],
      [0.6, -0.7],
      [0.9, 0.7],
      [1.4, 0.7],
      [1.6, 0.0]
    ]);

    // Swallowing motion at lt = 1.2s
    const swallowSq = lt >= 1.2 ? 0.25 * Math.sin((lt - 1.2) * Math.PI / 0.4) : 0;

    // Macro Cat B face
    drawChonkyCat(540, 1420, 52, {
      boilKey: 'catB_s3',
      eyes: 'guilty_shift',
      lookX: eyeShift,
      mouth: 'chew_stuffed',
      puffedCheeks: 1.4 - (lt > 1.4 ? (lt - 1.4) * 0.6 : 0),
      sq: swallowSq,
      dripOff: 0.5
    });

    // Sound effect: 咕咚 (gulp) drawn in soft, translucent white steam brushstrokes
    // rising directly from the neck, dissipating into the air!
    if (lt >= 0.9) {
      const gulpAge = lt - 0.9;
      const gulpProg = clamp(gulpAge / 1.3);
      const floatY = 1200 - gulpProg * 120;
      const floatX = 540 + Math.sin(gulpProg * 5) * 16;
      const steamAlpha = 1 - gulpProg;
      if (steamAlpha > 0.05) {
        push();
        translate(floatX, floatY);
        scale(1 + gulpProg * 0.35);
        translate(-floatX, -floatY);
        // Steam cloud swirls rising behind letters
        for (let s = 0; s < 3; s++) {
          const spx = floatX + (s - 1) * 44 + Math.sin(t * 8 + s) * 14;
          const spy = floatY + Math.cos(t * 6 + s) * 10;
          paint(ellPts(spx, spy, 48 * (1 + gulpProg * 0.5), 32 * (1 + gulpProg * 0.5), 12), {
            wash: '#FFFDF0',
            washOp: 220 * steamAlpha,
            ink: '#2D180B',
            sw: 1.0
          });
        }
        drawCalligStrokes('咕', floatX - 44, floatY, 82, '#FFFDF0', 'inkfine', 1.1, 'steam_gu', null, {
          fontFamily: 'ZCOOL KuaiLe',
          alpha: steamAlpha,
          outlineCol: '#180E17',
          strokeWidth: 10,
          rot: -0.08 + Math.sin(t * 10) * 0.05
        });
        drawCalligStrokes('咚', floatX + 44, floatY, 82, '#FFFDF0', 'inkfine', 1.1, 'steam_dong', null, {
          fontFamily: 'ZCOOL KuaiLe',
          alpha: steamAlpha,
          outlineCol: '#180E17',
          strokeWidth: 10,
          rot: 0.08 + Math.cos(t * 10) * 0.05
        });
        pop();
      }
      // Steam wobble ring around throat
      const ringR = gulpAge * 140;
      paint(ellPts(540, 1280, ringR, ringR * 0.35, 16), {
        wash: PAL.cream,
        washOp: 140 * (1 - gulpProg),
        ink: null
      });
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 4 (6.6s – 9.2s): THE SHAMELESS EXCUSE
  // Cat B puffs chest with unbothered pride; waves paw; 对啊，明天开始！ ❀ ❀
  // Handwritten ink strokes that drift and ripple in the air like smoke (NO SCROLLS/NO BOXES)
  // ---------------------------------------------------------------------------
  function shot4(t, lt, dur) {
    camBegin(540, 980, 1.15, 0);

    drawKitchenBackdrop(t);
    drawSwingingLamp(t);
    drawKitchenCounter(t, 1340);

    // Cat B: puffs chest, cheerful unbothered smile (^_^), waves paw
    const chestPuff = 0.12 * Math.sin(lt * 3);
    drawChonkyCat(540, 1340, 32, {
      boilKey: 'catB_s4',
      eyes: 'crescent_moon',
      mouth: 'open_smile',
      waveDismiss: true,
      bodySquash: -chestPuff,
      sq: -0.05
    });

    // Spoken Line: 对啊，明天开始！ - Flowing handwritten ink strokes drifting like smoke
    if (lt >= 0.4) {
      const excuseAge = lt - 0.4;
      const excusePop = backOut(clamp(excuseAge * 3.5));
      const excuseStr = '对啊，明天开始！';
      const nCh = excuseStr.length;
      const sz = 62;
      const spacing = 1.12;
      const totalW = (nCh - 1) * sz * spacing;
      const startX = 540 - totalW / 2;

      push();
      translate(540, 860);
      scale(excusePop);
      translate(-540, -860);

      for (let i = 0; i < nCh; i++) {
        const u = i / (nCh - 1);
        const waveY = Math.sin(u * TAU * 1.2 + t * 4.5) * 18;
        const waveX = Math.cos(u * TAU + t * 3.5) * 8;
        const cx = startX + i * sz * spacing + waveX;
        const cy = 860 + waveY;
        drawCalligStrokes(excuseStr[i], cx, cy, sz, '#FF9944', 'dry', 1.2, 's4_excuse_' + i, '#FFEAA7');
      }
      pop();

      // Flower sparkles drifting around characters (❀ ❀)
      for (let f = 0; f < 5; f++) {
        const fAge = frac(excuseAge * 0.6 + f * 0.2);
        const fx = 280 + f * 130 + Math.sin(fAge * 6) * 24;
        const fy = 800 - fAge * 120 + Math.cos(fAge * 5) * 18;
        push();
        translate(fx, fy);
        rotate(fAge * 4);
        scale(1 - fAge * 0.5);
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * TAU;
          paint(ellPts(Math.cos(a) * 12, Math.sin(a) * 12, 10, 10, 8), {
            wash: '#FFB8C6',
            ink: PAL.ink,
            sw: 0.6
          });
        }
        paint(ellPts(0, 0, 7, 7, 8), { wash: '#FFE666', ink: null });
        pop();
      }
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 5 (9.2s – 12.0s): THE CRIME SCENE PAGODA REVEAL
  // Whip-pan down; tower of 8 bamboo steamer baskets; 那你现在在吃什么？！ Tags 1..8
  // Pure raw dark ink strokes slamming onto counter (NO WOODBLOCK BOX)
  // ---------------------------------------------------------------------------
  function shot5(t, lt, dur) {
    const panY = kf(lt, [[0, 780], [0.5, 960], [dur, 980]]);
    camBegin(540, panY, 0.98, 0);

    drawKitchenBackdrop(t);
    drawSwingingLamp(t);
    drawKitchenCounter(t, 1380);

    // Leaning Tower of 8 Bamboo Steamer Baskets with flying number tags
    drawSteamerPagoda(720, 1340, 8, t, true);

    // Cat A: sweeping arm across counter gesturing at the evidence
    drawDetectiveCat(240, 1380, 26, {
      boilKey: 'catA_s5',
      pointClaw: true,
      pointRot: -0.2,
      eyes: 'furious',
      mouth: 'shout',
      sq: 0.08 * Math.sin(lt * 10)
    });

    // Pure raw dark ink strokes: 那你现在在吃什么？！ slamming onto the counter
    if (lt >= 0.7) {
      const stampAge = lt - 0.7;
      const stampPop = backOut(clamp(stampAge * 4.5));
      const vibY = 3.0 * Math.sin(t * 22) * Math.exp(-stampAge * 3);
      push();
      translate(540, 640 + vibY);
      scale(stampPop);
      rotate(0.03);
      translate(-540, -640);
      drawCalligString('那你现在在吃什么？！', 540, 640, 68, 1.12, '#FFE588', null, 'dry', 1.35, 's5_what', {
        fontFamily: 'ZCOOL KuaiLe',
        outlineCol: '#180E17',
        strokeWidth: 12
      });
      pop();
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 6 (12.0s – 15.0s): THE HOLY LAST MEAL & RELIC LIFT
  // Low-angle hero shot; golden sunburst; Cat B lifts steaming dumpling; 这是... 最后一顿！ ✦
  // Pure glowing golden calligraphy (NO IMPERIAL BANNER CONTAINER)
  // ---------------------------------------------------------------------------
  function shot6(t, lt, dur) {
    camBegin(540, 880, 1.25, 0);

    drawKitchenBackdrop(t);

    // Warm golden watercolor sunburst wash radiating from behind Cat B
    boilSeed('sunburst');
    glow(540, 680, 520, '#FFD868', 0.95);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * TAU + t * 0.2;
      const rayPts = [
        [540, 680],
        [540 + Math.cos(a - 0.12) * 600, 680 + Math.sin(a - 0.12) * 600],
        [540 + Math.cos(a + 0.12) * 600, 680 + Math.sin(a + 0.12) * 600]
      ];
      paint(rayPts, {
        wash: '#FFEAA7',
        washOp: 75,
        ink: null
      });
    }

    drawKitchenCounter(t, 1360);

    // Cat B: lifting the holy dumpling high above its head with both paws
    drawChonkyCat(540, 1360, 34, {
      boilKey: 'catB_s6',
      liftRelic: true,
      eyes: 'crescent_moon',
      mouth: 'open_smile',
      sq: -0.06
    });

    // The Holy Dumpling: steaming relic held high
    drawHolyDumpling(540, 560, 1.25, 1.2, t);

    // Sparkles bursting from the relic (✦ ✦ ✦)
    for (let s = 0; s < 7; s++) {
      const sa = (s / 7) * TAU + t * 1.5;
      const sr = 120 + Math.sin(t * 8 + s) * 35;
      const sx = 540 + Math.cos(sa) * sr;
      const sy = 560 + Math.sin(sa) * sr;
      sparkle(sx, sy, 22, frac(lt * 1.5 + s * 0.2));
    }

    // Sacred proclamation in radiant golden calligraphy: 这是... 最后一顿！ (NO BANNER)
    if (lt >= 0.5) {
      const banAge = lt - 0.5;
      const banPop = backOut(clamp(banAge * 4.0));
      push();
      translate(540, 320);
      scale(banPop);
      translate(-540, -320);
      drawCalligString('这是...最后一顿！', 540, 320, 72, 1.18, '#FFD768', null, 'dry', 1.35, 's6_lastmeal', {
        fontFamily: 'Ma Shan Zheng',
        outlineCol: '#180E17',
        strokeWidth: 12
      });
      pop();
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 7 (15.0s – 18.0s): THE RAPID SPLIT-SCREEN RETORT
  // Comic diagonal split: Top-Left (Crimson Cat A) vs Bottom-Right (Sky Cat B);
  // Characters fly across boundary as kinetic ink strokes bouncing off Cat B's belly!
  // ---------------------------------------------------------------------------
  function shot7(t, lt, dur) {
    camBegin(W / 2, H / 2, 1.0, 0);

    // Split background panels:
    // Top-left panel: Crimson fury wash
    paint([
      [-100, -100],
      [W + 100, -100],
      [-100, H + 100]
    ], {
      wash: '#8C2418',
      fill: '#5A140C',
      fillOp: 240,
      ink: null
    });

    // Bottom-right panel: Calm sky-blue wash
    paint([
      [W + 100, -100],
      [W + 100, H + 100],
      [-100, H + 100]
    ], {
      wash: '#6B9DB8',
      fill: '#4A7288',
      fillOp: 240,
      ink: null
    });

    // Dynamic diagonal split line with jagged paper edge
    const splitPts = [
      [W + 120, -80],
      [W * 0.75, H * 0.25 + jit(4)],
      [W * 0.5, H * 0.5 + jit(5)],
      [W * 0.25, H * 0.75 + jit(4)],
      [-80, H + 120]
    ];
    inkLine(splitPts, 4.5, PAL.ink, 'dry', 0.2);

    // Top-Left Panel: Cat A yelling furiously
    push();
    translate(260, 560);
    drawDetectiveCat(0, 0, 28, {
      boilKey: 'catA_s7',
      pointClaw: true,
      eyes: 'furious',
      mouth: 'shout',
      sq: 0.15 * Math.sin(lt * 14)
    });
    pop();

    // Bottom-Right Panel: Cat B happily eating
    push();
    translate(780, 1380);
    drawChonkyCat(0, 0, 30, {
      boilKey: 'catB_s7',
      eyes: 'crescent_moon',
      mouth: 'chew_stuffed',
      puffedCheeks: 1.2,
      chewing: true,
      chewPhase: t * 16
    });
    // Tiny dumpling held to mouth
    drawHolyDumpling(-50, -120, 0.5, 0.4, t);
    pop();

    // Spoken Line: 你昨天也是这么说的！
    // Kinetic calligraphic strokes flying across the split screen, deforming and bouncing off Cat B's belly!
    const quoteStr = '你昨天也是这么说的！';
    for (let c = 0; c < quoteStr.length; c++) {
      const charAge = lt - (0.2 + c * 0.12);
      if (charAge > 0) {
        const flightK = clamp(charAge / 0.55);
        const startX = 320 + c * 28;
        const startY = 480;
        const targetX = 640 + (c % 4) * 55;
        const targetY = 1180 + Math.sin(c * 2) * 50;

        // Bouncing trajectory arc
        const [cx, cy] = arcPt([startX, startY], [targetX, targetY], 140, flightK);
        // Kinetic deformation squash & stretch
        const deforming = flightK < 0.95 ? 0.3 * Math.sin(flightK * Math.PI) : -0.2 * Math.exp(-(flightK - 0.95) * 6);
        const rot = flightK < 0.95 ? flightK * 3.2 : Math.sin((charAge - 0.55) * 12) * 0.08;

        push();
        translate(cx, cy);
        rotate(rot);
        scale(1 + deforming, 1 - deforming);
        drawCalligStrokes(quoteStr[c], 0, 0, 72, '#FFE588', 'dry', 1.2, 's7_fly_' + c, null, {
          fontFamily: 'ZCOOL KuaiLe',
          outlineCol: '#180E17',
          strokeWidth: 12
        });
        pop();

        // Impact stars hitting Cat B's chubby cheeks & belly
        if (flightK >= 0.95) {
          const impactAge = charAge - 0.55;
          sparkle(targetX, targetY, 28, clamp(impactAge * 3));
        }
      }
    }

    camEnd();
  }

  // ---------------------------------------------------------------------------
  // SHOT 8 (18.0s – 22.0s): THE SUPREME PHILOSOPHICAL LOGIC & FREEZE FRAME
  // 昨天是昨天的最后，今天是今天的最后！ Pure brush seals; Final tag: 没救了 raw brush slap
  // ---------------------------------------------------------------------------
  function shot8(t, lt, dur) {
    camBegin(540, 960, 1.05, 0);

    drawKitchenBackdrop(t);
    drawKitchenCounter(t, 1380);

    if (lt < 3.2) {
      // Cat B in 3/4 heroic profile, swallowing dumpling whole and pointing wise paw up
      const swallowAnim = lt < 0.8 ? 0.3 * Math.sin(lt * TAU * 1.5) : 0;
      drawChonkyCat(540, 1380, 36, {
        boilKey: 'catB_s8',
        pointWisdom: true,
        eyes: 'crescent_moon',
        mouth: lt < 0.8 ? 'chew_stuffed' : 'open_smile',
        sq: swallowAnim
      });

      // Spoken Line: 昨天是昨天的最后，今天是今天的最后！ (Pure calligraphic ink, NO RECT CONTAINER)
      if (lt >= 0.5) {
        const philAge = lt - 0.5;
        const philPop = backOut(clamp(philAge * 3.5));
        push();
        translate(540, 480);
        scale(philPop);
        translate(-540, -480);
        drawCalligString('昨天是昨天的最后，今天是今天的最后！', 540, 480, 48, 1.1, '#FFE79A', null, 'dry', 1.2, 's8_phil', {
          fontFamily: 'ZCOOL KuaiLe',
          outlineCol: '#180E17',
          strokeWidth: 9
        });
        pop();
      }

      // Two contrasting calendar seals painted as pure brushstrokes (NO BOXES):
      // Left seal: `昨天` struck through with bold cinnabar X brushstrokes
      if (lt >= 1.2) {
        const stampAge1 = lt - 1.2;
        const pop1 = backOut(clamp(stampAge1 * 4.5));
        push();
        translate(280, 820);
        scale(pop1);
        rotate(-0.06);
        translate(-280, -820);
        drawCalligStrokes('昨', 230, 820, 92, '#FFFDF6', 'dry', 1.35, 's8_zuo', '#3A4454');
        drawCalligStrokes('天', 330, 820, 92, '#FFFDF6', 'dry', 1.35, 's8_tian1', '#3A4454');
        // Bold cinnabar raw brush X strike directly over the strokes
        inkLine([[200 + jit(1.8), 750 + jit(1.8)], [360 + jit(1.8), 890 + jit(1.8)]], 6.5, '#C83C23', 'dry', 0.2);
        inkLine([[360 + jit(1.8), 750 + jit(1.8)], [200 + jit(1.8), 890 + jit(1.8)]], 6.5, '#C83C23', 'dry', 0.2);
        pop();
      }

      // Right seal: `今天` surrounded by golden dawn sun rays ☀
      if (lt >= 1.8) {
        const stampAge2 = lt - 1.8;
        const pop2 = backOut(clamp(stampAge2 * 4.5));
        glow(760, 820, 220, '#FFDF6C', 0.95);
        push();
        translate(760, 820);
        scale(pop2);
        rotate(0.06);
        translate(-760, -820);
        // Sun rays radiating directly around the characters
        for (let s = 0; s < 10; s++) {
          const a = (s / 10) * TAU + t * 2.2;
          inkLine([[760 + Math.cos(a) * 110 + jit(1.8), 820 + Math.sin(a) * 110 + jit(1.8)],
                   [760 + Math.cos(a) * 155 + jit(1.8), 820 + Math.sin(a) * 155 + jit(1.8)]],
                  4.0, '#FFD868', 'dry', 0);
        }
        drawCalligStrokes('今', 710, 820, 92, '#FFEAA7', 'dry', 1.35, 's8_jin', '#FFDF6C');
        drawCalligStrokes('天', 810, 820, 92, '#FFEAA7', 'dry', 1.35, 's8_tian2', '#FFDF6C');
        pop();
      }
    } else {
      // FINAL TAG (21.2s – 22.0s): Snap cut to Cat A!
      // Cat A jaw drops past the counter; eyes spinning in cartoon spirals (@_@)
      const tagLt = lt - 3.2;
      drawDetectiveCat(540, 1340, 42, {
        boilKey: 'catA_final',
        eyes: 'disbelief_spiral',
        mouth: 'jaw_drop',
        jawDropAmt: 2.4,
        sq: 0.1
      });

      // Final cinnabar red brush slap strikes the frame: 没救了 (NO RECTANGLE/CONTAINER)
      if (tagLt >= 0.15) {
        const sealAge = tagLt - 0.15;
        const sealPop = backOut(clamp(sealAge * 5.5));
        const slapVib = 4.0 * Math.sin(t * 28) * Math.exp(-sealAge * 4);
        // Final raw cinnabar brush slap: 没救了 rendered in authentic Ma Shan Zheng calligraphy
        push();
        translate(540, 720 + slapVib);
        scale(sealPop);
        rotate(-0.12);
        translate(-540, -720);

        // Splatter ink droplets around the stamp
        for (let sp = 0; sp < 6; sp++) {
          const spAngle = (sp / 6) * TAU + 0.3;
          const spDist = 180 + hash(sp * 13) * 60;
          paint(ellPts(540 + Math.cos(spAngle) * spDist, 720 + Math.sin(spAngle) * spDist, 8, 8, 8), {
            wash: '#D42B1A',
            ink: null
          });
        }

        // Pure raw cinnabar calligraphic brush strokes slapped onto the diorama
        drawCalligString('没救了', 540, 720, 155, 1.15, '#E02B18', null, 'dry', 1.5, 'final_meijiule', {
          fontFamily: 'Ma Shan Zheng',
          outlineCol: '#180E17',
          strokeWidth: 22
        });
        pop();

        // Shock flash
        if (sealAge < 0.2) {
          flash(0.6 * (1 - sealAge / 0.2), '#FFD4C4');
        }
      }
    }

    camEnd();

    // Final iris out at 21.6s
    if (lt > dur - 0.4) {
      const irisProg = clamp((lt - (dur - 0.4)) / 0.4);
      iris(540, 960, lerp(1600, 0, easeIn(irisProg)), PAL.ink);
    }
  }

  // Register the 8 comedic shots with accurate anime timings
  shots([
    [0.0, shot1],
    [2.4, shot2],
    [4.8, shot3],
    [6.6, shot4],
    [9.2, shot5],
    [12.0, shot6],
    [15.0, shot7],
    [18.0, shot8]
  ]);
})();
