// props.js: Hand-painted sets, dreamy storybook sky backdrop, open hardcover Chinese novel,
// scalloped daydream cloud, Privet Drive vignette, and Kanshu translucent vellum bookmark slips.

// ---------- 1A. COZY SUNLIT CAFÉ / BOOKSHOP NOOK BACKDROP (SHOTS 1 & 6) ----------
function cafeBackdrop(t) {
  boilSeed(11);
  // Warm plaster wall wash
  paint(rectPts(0, 0, W, 1180, 2), {
    wash: '#F7EFE4', washOp: 225, fill: PAL.coralLt, fillOp: 85, bleed: 0.22, tex: 0.5, ink: null
  });
  // Lower café wainscoting (warm rose-taupe #BEA6A1 with vertical beadboard hatching)
  paint(rectPts(0, 1020, W, 420, 2), {
    wash: '#E9DDD3', washOp: 245, fill: PAL.taupe, fillOp: 110, bleed: 0.14,
    hatch: 18, hatchAngle: 90, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.2
  });
  inkLine([[0, 1020], [W, 1020]], 1.8, PAL.ink, 'ink', 0.1);
  flushBrush();

  // Tall Arched Café Window on the Left (x = 64..404, y = 190..950)
  const wx = 64, wy = 190, ww = 340, wh = 760;
  const archPts = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    archPts.push([wx + ww / 2 + Math.cos(a) * (ww / 2), wy + ww / 2 + Math.sin(a) * (ww / 2)]);
  }
  archPts.push([wx + ww, wy + wh], [wx, wy + wh]);
  paint(archPts, { wash: PAL.sky, washOp: 248, fill: PAL.tealLt, fillOp: 135, bleed: 0.16, tex: 0.45, ink: PAL.ink, sw: 1.5, curv: 0.2 });
  flushBrush();

  // Soft outside foliage & sunlit clouds visible through window
  paint(ellPts(wx + 110, wy + 580, 95, 70, 14), { wash: PAL.sage, washOp: 155, fill: PAL.sageDk, fillOp: 70, bleed: 0.22, ink: null });
  paint(ellPts(wx + 250, wy + 620, 110, 85, 14), { wash: PAL.sage, washOp: 145, fill: PAL.ochre, fillOp: 80, bleed: 0.22, ink: null });
  flushBrush();
  inkLine([[wx + ww / 2, wy + 4], [wx + ww / 2, wy + wh]], 1.4, PAL.ink, 'ink', 0.1);
  inkLine([[wx + 4, wy + 360], [wx + ww - 4, wy + 360]], 1.4, PAL.ink, 'ink', 0.1);
  inkLine([[wx + 4, wy + 580], [wx + ww - 4, wy + 580]], 1.4, PAL.ink, 'ink', 0.1);
  paint(rrPts(wx - 14, wy + wh - 6, ww + 28, 22, 5), { wash: PAL.wood, washOp: 250, ink: PAL.ink, sw: 1.2 });

  // Wooden Bookshelf on the Right (x = 700..1010, y = 240..960)
  const bx = 700, by = 240, bw = 310, bh = 720;
  paint(rectPts(bx, by, bw, bh, 2), { wash: '#DFC7AF', washOp: 248, fill: PAL.wood, fillOp: 110, tex: 0.5, ink: PAL.ink, sw: 1.4 });
  flushBrush();

  const shelves = [by + 220, by + 450, by + 680];
  const bookCols = [PAL.coral, PAL.teal, PAL.ochre, PAL.tealDk, PAL.sage, PAL.coralDk, PAL.taupe];
  shelves.forEach((sy, sIdx) => {
    let curX = bx + 20;
    for (let k = 0; k < 6; k++) {
      const kw = 26 + ((k * 13 + sIdx * 7) % 16);
      const kh = 115 + ((k * 23 + sIdx * 11) % 48);
      const col = bookCols[(k + sIdx * 3) % bookCols.length];
      if (k === 5 && sIdx < 2) {
        push();
        translate(curX + 18, sy);
        rotate(-0.20);
        paint(rrPts(0, -kh, kw, kh, 3), { wash: col, washOp: 250, fill: col, fillOp: 130, ink: PAL.ink, sw: 1.0 });
        pop();
      } else {
        paint(rrPts(curX, sy - kh, kw, kh, 3), { wash: col, washOp: 250, fill: PAL.ink, fillOp: 45, ink: PAL.ink, sw: 1.0 });
        inkLine([[curX + 5, sy - kh + 14], [curX + kw - 5, sy - kh + 14]], 0.8, PAL.cream, 'inkfine', 0);
      }
      curX += kw + 4;
    }
    paint(rectPts(bx + 6, sy, bw - 12, 16, 1), { wash: PAL.woodDk, washOp: 252, ink: PAL.ink, sw: 1.1 });
  });
  flushBrush();

  drawCornerVines(t);
  glow(260, 480, 420, PAL.ochre, 0.18);
  glow(540, 1180, 480, PAL.coral, 0.10);
}

// ---------- 1B. DREAMY STORYBOOK SKY BACKDROP (SHOTS 2, 3, 4, 5) ----------
// Clean atmospheric watercolor washes + botanical corner leaves so the Daydream Cloud and Privet Drive
// stage have zero distracting café window/bookshelf lines behind them!
function storySkyBackdrop(t, warm = false) {
  boilSeed(15);
  paint(rectPts(0, 0, W, 1340, 2), {
    wash: warm ? '#FAF2E6' : '#F6F8F9', washOp: 225,
    fill: warm ? PAL.coralLt : PAL.tealLt, fillOp: 70,
    bleed: 0.04, tex: 0.35, ink: null
  });
  // Soft atmospheric watercolor clouds in the upper corners
  paint(ellPts(190, 320, 280, 180, 18), {
    wash: PAL.coralLt, washOp: 105, fill: PAL.ochreLt, fillOp: 65, bleed: 0.06, ink: null
  });
  paint(ellPts(890, 380, 290, 190, 18), {
    wash: PAL.tealLt, washOp: 110, fill: PAL.coralLt, fillOp: 60, bleed: 0.06, ink: null
  });
  flushBrush();
}

function drawCornerVines(t) {
  const drawVine = (vx, vy, dir) => {
    const sway = Math.sin(t * 1.8 + vx * 0.01) * 7;
    const stem = [[vx, vy], [vx + dir * 26 + sway * 0.4, vy + 88], [vx + dir * 12 + sway, vy + 195]];
    inkLine(stem, 1.3, PAL.sageDk, 'ink', 0.4);
    for (let i = 0; i < 4; i++) {
      const u = (i + 0.5) / 4;
      const lx = lerp(vx, vx + dir * 16 + sway, u) + (i % 2 ? 22 : -20);
      const ly = vy + u * 185;
      push();
      translate(lx, ly);
      rotate((i % 2 ? 0.45 : -0.45) + sway * 0.01);
      paint(ellPts(0, 0, 21, 12, 12), { wash: PAL.sage, washOp: 248, fill: PAL.sageDk, fillOp: 110, bleed: 0.04, ink: PAL.ink, sw: 0.9 });
      inkLine([[-14, 0], [14, 0]], 0.7, PAL.cream, 'inkfine', 0.2);
      pop();
    }
  };
  drawVine(58, 0, 1);
  drawVine(1022, 0, -1);
}

// ---------- 2. CAFÉ OAK TABLETOP & STEAMING CERAMIC LATTE MUG ----------
function cafeTableAndMug(t, tableY = 1280, showMug = true) {
  flushBrush();
  boilSeed(23);
  // Soft warm honey-oak tabletop without heavy dark hatching or harsh edge lines
  paint(rectPts(-40, tableY, W + 80, H - tableY + 60, 2), {
    wash: '#EAD1B5', washOp: 245, fill: PAL.wood, fillOp: 80, bleed: 0.04, tex: 0.35,
    ink: '#B89F8D', sw: 1.0
  });
  for (const gy of [tableY + 60, tableY + 185, tableY + 340]) {
    inkLine(through([[-20, gy], [360, gy + 6], [740, gy - 5], [W + 20, gy + 4]]), 0.7, '#C4AA97', 'inkfine', 0.3);
  }
  flushBrush();

  if (showMug) {
    const mx = 915, my = tableY + 78;
    paint(ellPts(mx, my + 42, 72, 19, 16), { wash: PAL.coralLt, washOp: 252, fill: PAL.taupe, fillOp: 120, ink: PAL.ink, sw: 1.2 });
    inkLine(through([[mx + 44, my - 18], [mx + 74, my - 10], [mx + 72, my + 24], [mx + 40, my + 28]]), 3.0, PAL.tealDk, 'ink', 0.45);
    paint(rrPts(mx - 50, my - 36, 100, 78, 18), {
      wash: PAL.teal, washOp: 254, fill: PAL.tealDk, fillOp: 130, bleed: 0.14, tex: 0.48,
      ink: PAL.ink, sw: 1.35
    });
    flushBrush();
    paint(ellPts(mx, my - 34, 48, 13, 16), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.1 });
    paint(ellPts(mx, my - 34, 41, 9, 14), { wash: '#C98E60', washOp: 250, ink: null });
    paint(ellPts(mx, my - 34, 13, 5, 10), { wash: PAL.cream, washOp: 255, ink: null });

    for (let s = 0; s < 2; s++) {
      const ph = (t * 0.9 + s * 0.5) % 1;
      const sy0 = my - 52 - ph * 36;
      const sx0 = mx - 12 + s * 24 + Math.sin(t * 3 + s) * 7;
      inkLine(through([
        [sx0, sy0 + 24], [sx0 - 9, sy0 + 8], [sx0 + 9, sy0 - 10], [sx0 - 4, sy0 - 28]
      ]), 1.1 * (1 - ph * 0.55), PAL.cream, 'inkfine', 0.45);
    }
    flushBrush();
  }
}

// ---------- 3. THE OPEN CHINESE HARDCOVER NOVEL (WITH AUTHENTIC PASSAGE & PINYIN) ----------
function openNovel(cx, cy, w, h, t, o = {}) {
  flushBrush();
  boilSeed(31);
  const {
    hlWord = null,
    hlProg = 1,
    tilt = -0.012
  } = o;

  push();
  translate(cx, cy);
  rotate(tilt);

  const hw = w / 2, hh = h / 2;
  // Soft drop shadow on the oak table
  paint(rrPts(-hw - 10, -hh + 14, w + 24, h + 16, 18), {
    wash: PAL.woodDk, washOp: 140, bleed: 0.22, ink: null
  });

  // Hardcover Book Cloth Binding (#008197 Kanshu Dark Teal)
  paint(rrPts(-hw - 14, -hh - 10, w + 28, h + 24, 14), {
    wash: PAL.tealDk, washOp: 254, fill: PAL.inkDk, fillOp: 120, bleed: 0.1, tex: 0.45,
    ink: PAL.ink, sw: 1.6
  });

  // Stacked cream paper block along bottom
  paint([
    [-hw - 4, hh - 4], [0, hh + 6], [hw + 4, hh - 4],
    [hw + 6, hh + 12], [0, hh + 18], [-hw - 6, hh + 12]
  ], { wash: PAL.pageDk, washOp: 254, fill: PAL.taupe, fillOp: 100, ink: PAL.ink, sw: 1.2, curv: 0.2 });

  // Open Left & Right Curved Cream Pages (opaque cream wash completely covers table grain lines!)
  const pageArch = [
    [-hw, -hh], [-hw * 0.48, -hh - 12], [0, -hh + 4],
    [hw * 0.48, -hh - 12], [hw, -hh],
    [hw, hh], [hw * 0.48, hh - 10], [0, hh + 6],
    [-hw * 0.48, hh - 10], [-hw, hh]
  ];
  paint(pageArch, {
    wash: PAL.page, washOp: 255, fill: PAL.cream, fillOp: 195, bleed: 0.12, tex: 0.35,
    ink: PAL.ink, sw: 1.45, curv: 0.25
  });
  flushBrush();

  // Center spine crease + coral silk ribbon bookmark
  paint([[-6, -hh + 5], [6, -hh + 5], [6, hh + 5], [-6, hh + 5]], {
    wash: PAL.pageDk, washOp: 175, ink: null
  });
  inkLine([[0, -hh + 4], [0, hh + 6]], 1.1, PAL.taupe, 'inkfine', 0.1);
  paint([[-5, hh + 4], [7, hh + 4], [18, hh + 44], [6, hh + 36], [-4, hh + 46]], {
    wash: PAL.coral, washOp: 252, fill: PAL.coralDk, fillOp: 120, ink: PAL.ink, sw: 1.0, curv: 0.2
  });
  flushBrush();

  const row1Y = -hh * 0.36;
  const row2Y =  hh * 0.06;
  const row3Y =  hh * 0.48;

  const boxes = {
    mashang: { x: -hw * 0.58 - 46, y: row2Y - 24, w: 92,  h: 34, col: PAL.teal,  lt: PAL.tealLt },
    dongxi:  { x:  hw * 0.32 - 64, y: row2Y - 24, w: 98,  h: 34, col: PAL.coral, lt: PAL.coralLt },
    magua:   { x:  hw * 0.18 - 46, y: row3Y - 24, w: 92,  h: 34, col: PAL.coral, lt: PAL.coralLt },
  };

  const drawWordWash = (key, k, forceCol) => {
    if (k <= 0.02) return;
    const b = boxes[key];
    const bw = b.w * easeOut(k);
    paint(rrPts(b.x - 4, b.y, bw + 8, b.h, 10), {
      wash: forceCol || b.lt, washOp: 245, fill: b.col, fillOp: 95,
      bleed: 0.06, tex: 0.35, ink: null
    });
    inkLine([
      [b.x - 2, b.y + b.h + 3],
      [b.x + bw * 0.5, b.y + b.h + 5 + jit(0.8)],
      [b.x + bw + 2, b.y + b.h + 2]
    ], 2.4, b.col, 'charcoal', 0.35);
  };

  if (hlWord === 'magua') drawWordWash('magua', hlProg);
  else if (hlWord === 'mashang') {
    drawWordWash('magua', 1, PAL.coralLt);
    drawWordWash('mashang', hlProg);
  } else if (hlWord === 'dongxi') {
    drawWordWash('magua', 1, PAL.coralLt);
    drawWordWash('mashang', 1, PAL.tealLt);
    drawWordWash('dongxi', hlProg);
  } else if (hlWord === 'all_literal') {
    drawWordWash('mashang', clamp(hlProg * 2.2));
    drawWordWash('dongxi', clamp((hlProg - 0.25) * 2.2));
    drawWordWash('magua', clamp((hlProg - 0.5) * 2.2));
  } else if (hlWord === 'all') {
    for (const ry of [row1Y, row2Y, row3Y]) {
      paint(rrPts(-hw * 0.80, ry - 24, w * 0.80 * easeOut(hlProg), 34, 10), {
        wash: PAL.ochreLt, washOp: 215, fill: PAL.coralLt, fillOp: 90, bleed: 0.08, ink: null
      });
    }
    drawWordWash('mashang', 1);
    drawWordWash('dongxi', 1);
    drawWordWash('magua', 1);
  }
  flushBrush();

  worldOverlay(ctx => {
    ctx.fillStyle = '#8C756F';
    ctx.font = '600 17px "Noto Serif SC", serif';
    ctx.textAlign = 'left';
    ctx.fillText('《哈利·波特与魔法石》 · 第一章', -hw * 0.82, -hh * 0.74);
    ctx.textAlign = 'right';
    ctx.font = 'italic 600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('p. 14', hw * 0.82, -hh * 0.74);

    const tokens = [
      { row: row1Y, x: -hw * 0.68, py: 'Pèi nī',     zh: '佩妮' },
      { row: row1Y, x: -hw * 0.42, py: 'yí mā',      zh: '姨妈' },
      { row: row1Y, x: -hw * 0.16, py: 'cháng shuō', zh: '常说，' },
      { row: row1Y, x:  hw * 0.18, py: 'Dé sī lǐ',   zh: '德思礼' },
      { row: row1Y, x:  hw * 0.54, py: 'xiān sheng', zh: '先生' },

      { row: row2Y, x: -hw * 0.58, py: 'mǎ shàng',   zh: '马上', key: 'mashang' },
      { row: row2Y, x: -hw * 0.14, py: 'yào qù mǎi', zh: '要去买' },
      { row: row2Y, x:  hw * 0.32, py: 'dōng xi',    zh: '东西，', key: 'dongxi' },

      { row: row3Y, x: -hw * 0.50, py: 'bù néng ràng nà xiē', zh: '不能让那些' },
      { row: row3Y, x:  hw * 0.18, py: 'má guā',     zh: '麻瓜', key: 'magua' },
      { row: row3Y, x:  hw * 0.58, py: 'kàn jiàn',   zh: '看见。' },
    ];

    ctx.textAlign = 'center';
    for (const tk of tokens) {
      const isLit = (hlWord === tk.key) || (hlWord === 'all') || (hlWord === 'all_literal') ||
        (hlWord === 'mashang' && tk.key === 'magua') ||
        (hlWord === 'dongxi' && (tk.key === 'magua' || tk.key === 'mashang'));

      ctx.font = `${isLit ? '700' : '500'} 18px "Inter", system-ui, sans-serif`;
      ctx.fillStyle = isLit ? (tk.key === 'mashang' ? PAL.tealDk : PAL.coralDk) : '#7D6761';
      ctx.fillText(tk.py, tk.x, tk.row - 36);

      ctx.font = `${isLit ? '700' : '600'} 42px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillStyle = isLit ? PAL.inkDk : PAL.ink;
      ctx.fillText(tk.zh, tk.x, tk.row + 12);
    }
  });

  const toWorld = (lx, ly) => {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    return [cx + lx * c - ly * s, cy + lx * s + ly * c];
  };
  const anchors = {
    mashang: toWorld(-hw * 0.58, row2Y + 8),
    dongxi:  toWorld( hw * 0.32, row2Y + 8),
    magua:   toWorld( hw * 0.18, row3Y + 8),
    center:  [cx, cy]
  };

  pop();
  // Flush book typography right now so any foreground hand or arrow sits cleanly OVER the book page!
  flushOverlays();
  return anchors;
}

// ---------- 4. SCALLOPED WATERCOLOR DAYDREAM THOUGHT CLOUD ----------
function thoughtCloud(cx, cy, rx, ry, t, openK = 1) {
  if (openK <= 0.02) return;
  flushBrush();
  boilSeed(37);
  const k = easeOut(openK);
  push();
  translate(cx, cy);
  scale(k);

  for (const [px, py, pr, delay] of [[-55, ry + 115, 20, 0], [-22, ry + 72, 30, 0.08], [18, ry + 32, 42, 0.15]]) {
    const pk = clamp((openK - delay) / 0.5);
    if (pk > 0) {
      paint(ellPts(px, py, pr * pk, pr * 0.78 * pk, 14), {
        wash: PAL.cream, washOp: 254, fill: PAL.coralLt, fillOp: 110, ink: PAL.ink, sw: 1.25
      });
    }
  }
  flushBrush();

  const pts = [], lobes = 18;
  for (let i = 0; i < lobes * 3; i++) {
    const u = i / (lobes * 3), a = u * TWO_PI;
    const bump = 1 + 0.10 * Math.abs(Math.sin(u * lobes * Math.PI + t * 0.8));
    pts.push([Math.cos(a) * rx * bump, Math.sin(a) * ry * bump]);
  }
  paint(pts, {
    wash: PAL.cream, washOp: 255, fill: PAL.page, fillOp: 180, bleed: 0.18, tex: 0.45,
    ink: PAL.ink, sw: 1.55, curv: 0.45
  });
  flushBrush();

  paint(ellPts(0, -10, rx * 0.84, ry * 0.78, 20), {
    wash: PAL.sky, washOp: 135, fill: PAL.ochreLt, fillOp: 95, bleed: 0.28, ink: null
  });
  flushBrush();
  pop();
}

// ---------- 5. PRIVET DRIVE STORYBOOK VIGNETTE (SHOTS 3, 4, 5) ----------
function privetDriveStage(cx, cy, rx, ry, t, o = {}) {
  flushBrush();
  boilSeed(41);
  const { houseK = 1, glowK = 0 } = o;
  push();
  translate(cx, cy);

  const pts = [], lobes = 20;
  for (let i = 0; i < lobes * 3; i++) {
    const u = i / (lobes * 3), a = u * TWO_PI;
    const bump = 1 + 0.055 * Math.abs(Math.sin(u * lobes * Math.PI));
    pts.push([Math.cos(a) * rx * bump, Math.sin(a) * ry * bump]);
  }
  paint(pts, {
    wash: PAL.cream, washOp: 255, fill: glowK > 0 ? PAL.ochreLt : PAL.sky, fillOp: 165,
    bleed: 0.18, tex: 0.45, ink: PAL.ink, sw: 1.5, curv: 0.4
  });
  flushBrush();

  // Cobblestone sidewalk
  paint(rrPts(-rx * 0.84, ry * 0.40, rx * 1.68, ry * 0.38, 28), {
    wash: '#E2D6C5', washOp: 252, fill: PAL.taupe, fillOp: 115, bleed: 0.14, ink: PAL.ink, sw: 1.2
  });
  for (let gx = -rx * 0.65; gx <= rx * 0.65; gx += 78) {
    inkLine([[gx, ry * 0.56], [gx + 42, ry * 0.56]], 0.95, PAL.ink, 'inkfine', 0.2);
  }
  flushBrush();

  if (houseK > 0.05) {
    push();
    scale(easeOut(houseK));
    const hx = -rx * 0.65, hy = -ry * 0.50, hw = 238, hh = 280;
    paint(rectPts(hx + hw - 52, hy - 76, 30, 56), { wash: '#B85D49', washOp: 252, ink: PAL.ink, sw: 1.1 });
    paint(rectPts(hx, hy, hw, hh, 2), {
      wash: '#DC7D68', washOp: 254, fill: PAL.coralDk, fillOp: 110, bleed: 0.15, tex: 0.5,
      hatch: 12, hatchAngle: 0, hatchCol: PAL.ink,
      ink: PAL.ink, sw: 1.35
    });
    paint([[hx - 16, hy], [hx + hw / 2, hy - 84], [hx + hw + 16, hy]], {
      wash: '#52484C', washOp: 254, fill: PAL.inkDk, fillOp: 140, ink: PAL.ink, sw: 1.4
    });
    flushBrush();

    for (const wx of [hx + 30, hx + 140]) {
      paint(rectPts(wx, hy + 36, 64, 76, 1), { wash: PAL.ochreLt, washOp: 254, fill: PAL.ochre, fillOp: 130, ink: PAL.ink, sw: 1.15 });
      inkLine([[wx + 32, hy + 36], [wx + 32, hy + 112]], 1.0, PAL.ink, 'inkfine', 0);
      inkLine([[wx, hy + 74], [wx + 64, hy + 74]], 1.0, PAL.ink, 'inkfine', 0);
    }
    paint(rrPts(hx + 30, hy + 148, 64, 132, 6), { wash: PAL.tealDk, washOp: 254, bleed: 0.05, ink: PAL.ink, sw: 1.25 });
    paint(rrPts(hx + 106, hy + 162, 120, 44, 8), { wash: PAL.ochre, washOp: 254, bleed: 0.05, ink: PAL.ink, sw: 1.1 });
    flushBrush();

    worldOverlay(ctx => {
      ctx.font = '700 15px "Inter", system-ui, sans-serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.textAlign = 'center';
      ctx.fillText('PRIVET DR · 4', hx + 166, hy + 190);
    });
    flushOverlays();

    // Privet hedges flanking the house & streetlamp
    const lx = rx * 0.58, ly = hy + hh;
    for (const [bx, bw] of [[hx - 32, 52], [lx - 48, 56], [lx + 24, 48]]) {
      paint(ellPts(bx, hy + hh - 16, bw, 34, 14), {
        wash: PAL.sage, washOp: 254, fill: PAL.sageDk, fillOp: 125, bleed: 0.14, ink: PAL.ink, sw: 1.2
      });
    }
    inkLine([[lx, ly], [lx, ly - 245]], 3.2, PAL.inkDk, 'ink', 0.1);
    paint([[-22 + lx, ly - 245], [22 + lx, ly - 245], [14 + lx, ly - 286], [-14 + lx, ly - 286]], {
      wash: PAL.ochreLt, washOp: 254, fill: PAL.ochre, fillOp: 160, ink: PAL.ink, sw: 1.2
    });
    paint(ellPts(lx, ly - 308, 16, 22, 12), { wash: PAL.cream, washOp: 254, fill: PAL.taupe, fillOp: 95, ink: PAL.ink, sw: 1.0 });
    paint(ellPts(lx - 5, ly - 314, 3, 3, 6), { wash: PAL.ochre, washOp: 255, ink: PAL.ink, sw: 0.7 });
    paint(ellPts(lx + 5, ly - 314, 3, 3, 6), { wash: PAL.ochre, washOp: 255, ink: PAL.ink, sw: 0.7 });
    flushBrush();
    pop();
  }
  pop();
}

// ---------- 6. KANSHU TRANSLUCENT VELLUM BOOKMARK SLIP (LEARNING INSIGHT) ----------
function vellumInsightSlip(cx, cy, w, h, t, data, openK = 1) {
  if (openK <= 0.02) return;
  flushBrush();
  boilSeed(47);
  const k = easeBack(openK, 1.25);
  const accent = data.accent || PAL.coral;
  const hw = w / 2, hh = h / 2;

  push();
  translate(cx, cy + (1 - k) * 28);
  scale(0.92 + 0.08 * k, k);

  paint(rrPts(-hw + 6, -hh + 10, w, h, 22), {
    wash: PAL.taupe, washOp: 120, bleed: 0.2, ink: null
  });
  paint(rrPts(-hw, -hh, w, h, 20), {
    wash: PAL.cream, washOp: 255, fill: PAL.page, fillOp: 175, bleed: 0.1, tex: 0.35,
    ink: PAL.ink, sw: 1.45
  });
  flushBrush();

  paint(rrPts(-hw + 14, -hh + 18, 10, h - 36, 5), {
    wash: accent, washOp: 254, fill: accent, fillOp: 200, ink: null
  });
  paint(rrPts(hw - 192, -hh + 18, 168, 34, 17), {
    wash: PAL.coralLt, washOp: 250, fill: PAL.coral, fillOp: 75, ink: PAL.coral, sw: 1.0
  });
  flushBrush();

  worldOverlay(ctx => {
    ctx.textAlign = 'left';
    ctx.font = '700 16px "Inter", system-ui, sans-serif';
    ctx.fillStyle = accent;
    ctx.letterSpacing = '2px';
    ctx.fillText(data.tag || 'WORD INSIGHT', -hw + 42, -hh + 40);
    ctx.letterSpacing = '0px';

    ctx.textAlign = 'center';
    ctx.font = '700 14px "Inter", system-ui, sans-serif';
    ctx.fillStyle = PAL.coralDk;
    ctx.fillText('✦ KANSHU AI', hw - 108, -hh + 40);

    if (data.mode === 'sentence') {
      ctx.textAlign = 'left';
      ctx.font = 'italic 600 31px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText(data.line1, -hw + 42, -hh + 92);
      ctx.fillStyle = PAL.coralDk;
      ctx.font = 'italic 700 31px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(data.line2, -hw + 42, -hh + 134);

      ctx.font = '500 19px "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#7A625D';
      ctx.fillText(data.note, -hw + 42, -hh + 176);
    } else {
      ctx.textAlign = 'left';
      ctx.font = '700 48px "Noto Serif SC", serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText(data.zh, -hw + 42, -hh + 104);

      const zhW = ctx.measureText(data.zh).width;
      ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = accent;
      ctx.fillText(data.py, -hw + 42 + zhW + 18, -hh + 98);

      ctx.font = '700 28px "Inter", system-ui, sans-serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText(data.meaning, -hw + 42, -hh + 150);

      ctx.font = '500 20px "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#7A625D';
      ctx.fillText(data.literalNote, -hw + 42, -hh + 186);
    }
  });
  pop();
  flushOverlays();
}

// ---------- 7. HAND-DRAWN KANSHU CORAL CURVED ARROW + FINGER PAINT CALLOUT ----------
function kanshuArrow(x0, y0, x1, y1, label = '', col = PAL.coral, k = 1) {
  if (k <= 0.02) return;
  flushBrush();
  boilSeed(83);
  const mx = (x0 + x1) * 0.5 + (y1 - y0) * 0.22;
  const my = (y0 + y1) * 0.5 - (x1 - x0) * 0.15;
  const curve = through([[x0, y0], [mx, my], [x1, y1]], 10);
  const n = Math.max(2, Math.floor(curve.length * clamp(k)));
  const sub = curve.slice(0, n);
  inkLine(sub, 2.6, col, 'charcoal', 0.35);

  if (k > 0.75) {
    const [tx, ty] = sub[sub.length - 1];
    const [px, py] = sub[Math.max(0, sub.length - 3)];
    const a = Math.atan2(ty - py, tx - px);
    inkLine([
      [tx - Math.cos(a - 0.55) * 20, ty - Math.sin(a - 0.55) * 20],
      [tx, ty],
      [tx - Math.cos(a + 0.55) * 20, ty - Math.sin(a + 0.55) * 20]
    ], 2.6, col, 'charcoal', 0.2);
  }
  if (label && k > 0.25) {
    // Paint a small cream pill behind the Finger Paint label so it's 100% legible
    paint(rrPts(x0 - 135, y0 - 44, 270, 44, 22), {
      wash: PAL.cream, washOp: 248, fill: PAL.coralLt, fillOp: 95, ink: col, sw: 0.9
    });
    flushBrush();
    worldOverlay(ctx => {
      ctx.save();
      ctx.translate(x0, y0 - 15);
      ctx.font = '400 28px "Finger Paint", cursive';
      ctx.textAlign = 'center';
      ctx.fillStyle = col;
      ctx.fillText(label, 0, 0);
      ctx.restore();
    });
    flushOverlays();
  }
}

// ---------- 8. AUTHENTIC KANSHU BRAND EMBLEM (看书 + kanshu in Finger Paint) ----------
function kanshuBrandLockup(cx, cy, sc = 1, k = 1) {
  if (k <= 0.02) return;
  flushBrush();
  boilSeed(91);
  const e = easeBack(k, 1.2);
  push();
  translate(cx, cy);
  scale(sc * e);

  // Opaque warm cream watercolor cloud behind brand lockup
  paint(rrPts(-395, -165, 790, 330, 68), {
    wash: PAL.cream, washOp: 255, fill: PAL.page, fillOp: 215, bleed: 0.16, tex: 0.4,
    ink: PAL.ink, sw: 1.45
  });
  flushBrush();

  push();
  translate(-205, -66);
  paint(rrPts(-46, -46, 92, 92, 24), {
    wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 130, bleed: 0.1, ink: PAL.ink, sw: 1.4
  });
  flushBrush();
  paint([[-29, -18], [-3, -12], [-3, 22], [-29, 15]], { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.1 });
  paint([[29, -18], [3, -12], [3, 22], [29, 15]], { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.1 });
  flushBrush();
  pop();

  paint(rrPts(-185, 58, 370, 66, 33), {
    wash: PAL.coral, washOp: 254, fill: PAL.coralDk, fillOp: 130, bleed: 0.1, ink: PAL.ink, sw: 1.35
  });
  flushBrush();

  worldOverlay(ctx => {
    ctx.textAlign = 'left';
    ctx.font = '400 66px "Finger Paint", cursive';
    ctx.fillStyle = PAL.inkDk;
    ctx.fillText('kanshu', -132, -46);

    ctx.font = '400 44px "ZCOOL KuaiLe", "Noto Serif SC", sans-serif';
    ctx.fillStyle = PAL.coral;
    ctx.fillText('看书', 135, -50);

    ctx.textAlign = 'center';
    ctx.font = 'italic 600 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = PAL.ink;
    ctx.fillText('Read real Chinese books — one tap at a time.', 0, 26);

    ctx.font = '700 26px "Inter", system-ui, sans-serif';
    ctx.fillStyle = PAL.cream;
    ctx.fillText('Try free at kanshu.app →', 0, 99);
  });
  pop();
  flushOverlays();
}

// ============================================================================
// 9. PROGRESSIVE LIVING STORYBOOK STAGE (Builds word-by-word from w1..w9!)
// ============================================================================
function progressiveStoryStage(cx, cy, rx, ry, t, st = {}) {
  flushBrush();
  boilSeed(41);
  push();
  translate(cx, cy);

  // Soft, level rounded storybook frame with gentle watercolor sky wash inside
  paint(rrPts(-rx, -ry, rx * 2, ry * 2, 56, 6, 0.3), {
    wash: st.fullGlow > 0 ? '#FDF4E3' : '#F4F9FB', washOp: 252,
    ink: '#B29B94', sw: 1.15
  });
  flushBrush();

  // Soft stage ground line / cobblestone path (appears with w1 and unrolls cobblestone dashes on w5!)
  if ((st.w1 || 0) > 0.02) {
    const fk = easeOut(clamp(st.w1));
    const px0 = -rx * 0.84, pw = rx * 1.68 * fk;
    paint(rrPts(px0, ry * 0.44, Math.max(120, pw), ry * 0.32, 24, 5, 0.3), {
      wash: '#E6DBD0', washOp: 252, ink: PAL.ink, sw: 1.15
    });
    if ((st.w5 || 0) > 0.05) {
      // Cobblestone dashes appear when w5 (要去买 — going to buy) is tapped
      const ck = clamp(st.w5);
      for (let gx = -rx * 0.68; gx <= rx * 0.62 * ck; gx += 72) {
        inkLine([[gx, ry * 0.59], [gx + 36, ry * 0.59]], 1.1, PAL.ink, 'inkfine', 0);
      }
    }
    flushBrush();
  }

  // Left Backdrop: Privet Drive Window behind Aunt Petunia (appears with w1 佩妮姨妈)
  if ((st.w1 || 0) > 0.02) {
    const wk = easeBack(clamp(st.w1));
    push();
    translate(-315, -138);
    scale(wk);
    paint(rrPts(-74, -104, 148, 164, 10, 4, 0.3), {
      wash: '#DC7D68', washOp: 245,
      hatch: 11, hatchAngle: 0, hatchCol: PAL.ink, ink: PAL.ink, sw: 1.2
    });
    paint(rectPts(-48, -80, 96, 104, 0.4), {
      wash: PAL.ochreLt, washOp: 254, ink: PAL.ink, sw: 1.1
    });
    inkLine([[0, -80], [0, 24]], 1.0, PAL.ink, 'inkfine', 0);
    inkLine([[-48, -28], [48, -28]], 1.0, PAL.ink, 'inkfine', 0);
    flushBrush();
    pop();
  }

  // Center-Top Backdrop: Cute Striped Market Awning (`SHOP · 杂货`) when w5 (要去买) is tapped!
  if ((st.w5 || 0) > 0.02) {
    const ak = easeBack(clamp(st.w5));
    push();
    translate(15, -236);
    scale(ak);
    paint(rrPts(-118, -36, 236, 62, 14, 4, 0.3), {
      wash: PAL.cream, washOp: 254, ink: PAL.ink, sw: 1.25
    });
    for (let s = -2; s <= 2; s += 2) {
      paint(rrPts(s * 42 - 21, -36, 42, 24, 4, 3, 0.25), { wash: PAL.coral, washOp: 252, ink: PAL.ink, sw: 0.9 });
    }
    flushBrush();
    worldOverlay(ctx => {
      ctx.font = '700 26px "Noto Serif SC", "Inter", serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('SHOP · 杂货', 0, 17);
    });
    pop();
  }

  pop();

  // ---- CHARACTERS IN WORLD SPACE ----
  // 1. Aunt Petunia on Left (w1: 佩妮姨妈, w2: 常说 talking mouth, w7: 不能让 shushing)
  if ((st.w1 || 0) > 0.02) {
    auntPetunia(cx - 275, cy + 132, 1.16, t, {
      popK: easeBack(clamp(st.w1)),
      talking: clamp(st.w2 || 0),
      shushing: clamp(st.w7 || 0),
      takeTime: st.w1Take
    });
  }

  // 2. Mr. Dursley in Center (w3: 德思礼先生, w4: 马上, w5: 要去买, w6: 东西, w7: 不能让, w9: 看见)
  if ((st.w3 || 0) > 0.02) {
    mrDursleyProgressive(cx + 12, cy + 124, 1.12, t, {
      popK: easeBack(clamp(st.w3)),
      horseMorph: st.horseMorph || 0,
      speed: clamp(st.w4 || 0),
      buying: clamp(st.w5 || 0),
      compassMorph: st.compassMorph || 0,
      parcels: clamp(st.w6 || 0),
      secretive: clamp(st.w7 || 0),
      spotted: clamp(st.w9 || 0)
    });
  }

  // 3. Those Muggles on Right behind Privet Hedge (w8: 那些麻瓜, w9: 看见)
  if ((st.w8 || 0) > 0.02) {
    muggleNeighbors(cx + 305, cy + 135, 1.04, t, {
      appearK: clamp(st.w8),
      morphK: st.melonMorph || 0,
      seeing: clamp(st.w9 || 0)
    });
  }
}

// ============================================================================
// ============================================================================
// 9B. FULL-SCREEN LIVING WATERCOLOR WORLD (1080x1920 Full-Bleed PDoomVideo Brush Style!)
// Rich watercolor pigment bleed, HB pencil brick & wood hatching, botanical corner vines,
// Number 4 Privet Drive brick architecture, Victorian streetlamp, oak desk, and curved hardcover novel!
// ============================================================================
function fullScreenOwlWorld(t, st = {}) {
  flushBrush();
  boilSeed(67);

  // 1. Multi-Layered Watercolor Sky Wash (0..1080 x 0..920)
  const midK = clamp(st.w2 || 0);
  paint(rectPts(0, 0, W, 940, 2), {
    wash: midK > 0.3 ? '#E2EDF2' : '#F6EFE4', washOp: 235,
    fill: midK > 0.3 ? PAL.tealLt : PAL.coralLt, fillOp: 95,
    bleed: 0.16, tex: 0.45, ink: null
  });
  // Lush wet-in-wet watercolor sky clouds
  paint(ellPts(230, 270, 310, 165, 18, 0.8), {
    wash: PAL.tealLt, washOp: 165, fill: PAL.sky, fillOp: 120, bleed: 0.22, tex: 0.48, ink: null
  });
  paint(ellPts(780, 310, 320, 175, 18, 0.8), {
    wash: PAL.coralLt, washOp: 155, fill: PAL.ochreLt, fillOp: 115, bleed: 0.22, tex: 0.48, ink: null
  });
  if ((st.fullGlow || 0) > 0.02) {
    paint(ellPts(480, 420, 440, 270, 18, 0.8), {
      wash: PAL.ochreLt, washOp: Math.round(180 * clamp(st.fullGlow)),
      fill: PAL.coralLt, fillOp: Math.round(110 * clamp(st.fullGlow)),
      bleed: 0.24, ink: null
    });
  }
  flushBrush();

  // 2. Distant British Village Slate Rooftops & Brick Chimneys along Horizon (y = 580..720)
  paint([
    [-20, 740], [-20, 645], [95, 590], [210, 648], [345, 600], [485, 655], [560, 655], [560, 740]
  ], {
    wash: '#7A6E72', washOp: 225, fill: PAL.inkDk, fillOp: 110,
    bleed: 0.12, tex: 0.45, hatch: 14, hatchAngle: 35, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.25, curv: 0.08
  });
  for (const cxPot of [95, 345]) {
    paint(rrPts(cxPot - 16, 552, 32, 46, 4, 3, 0.5), {
      wash: '#C86D58', washOp: 245, fill: PAL.coralDk, fillOp: 115, bleed: 0.10,
      ink: PAL.ink, sw: 1.15
    });
    paint(rrPts(cxPot - 20, 546, 40, 10, 3, 3, 0.4), {
      wash: PAL.ink, washOp: 245, ink: PAL.inkDk, sw: 1.0
    });
  }
  // Cobblestone lane & garden wall base (y = 665..845)
  paint(rectPts(-20, 668, W + 40, 185, 1.5), {
    wash: '#E2D6C5', washOp: 252, fill: PAL.taupe, fillOp: 120, bleed: 0.14, tex: 0.45,
    ink: PAL.ink, sw: 1.35
  });
  for (let gx = 30; gx <= 480; gx += 86) {
    inkLine([[gx, 706], [gx + 46, 706]], 1.15, PAL.ink, 'inkfine', 0.2);
  }
  flushBrush();

  // 3. Right-Side Number 4 Privet Drive Brick House & Slate Roof (x = 515..1080, y = 175..855)
  // Tall red-brick chimney on the roof (positioned cleanly between roof peak x=735 and right vine x=1022)
  paint(rectPts(835, 132, 54, 130, 1.2), {
    wash: '#B85D49', washOp: 254, fill: PAL.coralDk, fillOp: 130, bleed: 0.12,
    hatch: 10, hatchAngle: 0, hatchCol: PAL.ink, ink: PAL.ink, sw: 1.35
  });
  paint(rrPts(827, 122, 70, 16, 4, 3, 0.5), {
    wash: '#52484C', washOp: 254, fill: PAL.inkDk, fillOp: 140, ink: PAL.ink, sw: 1.25
  });
  // Curling wisp of evening chimney smoke
  const smOff = Math.sin(t * 2.2) * 8;
  inkLine(through([[862, 116], [852 + smOff, 84], [872 - smOff, 52], [858 + smOff, 22]]), 1.6, PAL.taupe, 'charcoal', 0.45);
  flushBrush();

  // Main Terracotta Brick House Facade with HB Pencil Brick-Course Hatching!
  paint([
    [520, 860], [520, 295], [735, 175], [1095, 295], [1095, 860]
  ], {
    wash: '#DC7D68', washOp: 254, fill: PAL.coralDk, fillOp: 115,
    bleed: 0.15, tex: 0.50,
    hatch: 12, hatchAngle: 0, hatchCol: PAL.ink,
    ink: PAL.ink, sw: 1.5, curv: 0.04
  });
  // Pitched Dark Slate Roof Gable with diagonal slate hatching
  paint([
    [495, 312], [735, 158], [1105, 312], [1092, 342], [735, 192], [508, 342]
  ], {
    wash: '#52484C', washOp: 254, fill: PAL.inkDk, fillOp: 150,
    bleed: 0.12, hatch: 9, hatchAngle: 35, hatchCol: PAL.inkDk,
    ink: PAL.ink, sw: 1.55, curv: 0.04
  });
  flushBrush();

  // Brass "PRIVET DR · 4" Plaque & Quoins on the brick wall
  paint(rrPts(865, 595, 168, 48, 8, 4, 0.5), {
    wash: PAL.ochre, washOp: 254, fill: PAL.woodDk, fillOp: 95, bleed: 0.08,
    ink: PAL.ink, sw: 1.25
  });
  flushBrush();
  worldOverlay(ctx => {
    ctx.font = '700 17px "Inter", system-ui, sans-serif';
    ctx.fillStyle = PAL.inkDk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRIVET DR · 4', 949, 619);
  });
  flushOverlays();

  // Lush two-tone Privet Hedges along the base of the house and streetlamp
  for (const [hx, hy, hrw, hrh] of [[80, 672, 68, 42], [295, 676, 64, 38], [535, 674, 72, 44], [965, 680, 82, 46]]) {
    paint(ellPts(hx, hy, hrw, hrh, 16, 0.8), {
      wash: PAL.sage, washOp: 254, fill: PAL.sageDk, fillOp: 135,
      bleed: 0.15, tex: 0.48, hatch: 11, hatchAngle: 30, hatchCol: PAL.sageDk,
      ink: PAL.ink, sw: 1.35
    });
  }
  flushBrush();

  // 4. Left-Side Ornate Wrought-Iron Victorian Streetlamp & Perch (x = 195, y = 515..735)
  glow(154, 566, 220, PAL.ochre, 0.25);
  // Wrought-iron post + base plinth
  paint(rrPts(178, 668, 34, 64, 6, 4, 0.5), {
    wash: '#3E3330', washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.inkDk, sw: 1.4
  });
  paint(rrPts(186, 515, 18, 165, 5, 4, 0.5), {
    wash: '#463C39', washOp: 254, fill: PAL.inkDk, fillOp: 155, ink: PAL.inkDk, sw: 1.35
  });
  // Decorative wrought-iron scroll bracket
  inkLine(through([[186, 558], [164, 542], [168, 524], [186, 524]]), 1.8, PAL.inkDk, 'ink', 0.4);
  inkLine(through([[204, 558], [232, 542], [226, 524], [204, 524]]), 1.8, PAL.inkDk, 'ink', 0.4);
  // Horizontal wrought-iron owl perch crossbar (`x = 138..292, y = 518`)
  paint(rrPts(138, 516, 154, 13, 5, 4, 0.4), {
    wash: '#463C39', washOp: 254, fill: PAL.inkDk, fillOp: 155, ink: PAL.inkDk, sw: 1.35
  });
  // Glowing warm amber multi-pane streetlamp lantern hanging from left crossbar (`x = 152, y = 532..598`)
  paint(ellPts(154, 566, 44, 44, 16, 0.8), {
    wash: PAL.ochreLt, washOp: 215, fill: PAL.ochre, fillOp: 120, bleed: 0.22, ink: null
  });
  paint([[-22 + 154, 540], [22 + 154, 540], [16 + 154, 594], [-16 + 154, 594]], {
    wash: PAL.ochreLt, washOp: 254, fill: PAL.ochre, fillOp: 165, bleed: 0.12,
    ink: PAL.ink, sw: 1.3
  });
  inkLine([[154, 540], [154, 594]], 1.0, PAL.ink, 'inkfine', 0);
  paint([[-26 + 154, 540], [154, 522], [26 + 154, 540]], {
    wash: '#3E3330', washOp: 254, fill: PAL.inkDk, fillOp: 160, ink: PAL.ink, sw: 1.25
  });
  flushBrush();

  // 5. Top Botanical Eucalyptus Corner Vines (Signature PDoomVideo / Kanshu framing!)
  drawCornerVines(t);
  flushBrush();

  // 6. w2 (半夜 — at midnight · lit. "half night" 半 + 夜):
  // Detailed Crescent Half-Moon + Antique Brass Midnight Clock (12:00) & Twinkling Stars
  if (midK > 0.02) {
    const mk = easeBack(midK);
    push();
    translate(230, 245);
    scale(mk);
    // Warm golden half-moon (`半`) with watercolor glow & crater shading
    paint(ellPts(-48, 0, 58, 58, 18, 0.8), {
      wash: PAL.ochreLt, washOp: 185, fill: PAL.ochre, fillOp: 95, bleed: 0.24, ink: null
    });
    paint([
      [-34, -44], [-68, -30], [-78, 0], [-68, 30], [-34, 44],
      [-48, 22], [-52, 0], [-48, -22]
    ], {
      wash: PAL.ochre, washOp: 255, fill: PAL.coral, fillOp: 105,
      bleed: 0.12, tex: 0.45, ink: PAL.ink, sw: 1.45, curv: 0.42
    });

    // Ornate Brass Midnight Pocket-Watch / Clock (`12:00` — `夜`)
    paint(ellPts(40, -40, 10, 8, 10, 0.4), { wash: PAL.ochre, washOp: 254, ink: PAL.ink, sw: 1.15 });
    paint(ellPts(40, 2, 40, 40, 18, 0.6), {
      wash: PAL.ochre, washOp: 254, fill: PAL.woodDk, fillOp: 110, bleed: 0.10, ink: PAL.ink, sw: 1.45
    });
    paint(ellPts(40, 2, 32, 32, 16, 0.4), {
      wash: PAL.cream, washOp: 255, fill: PAL.page, fillOp: 150, bleed: 0.06, ink: PAL.ink, sw: 1.1
    });
    for (let a = 0; a < TWO_PI; a += HALF_PI) {
      inkLine([[40 + Math.cos(a) * 24, 2 + Math.sin(a) * 24], [40 + Math.cos(a) * 29, 2 + Math.sin(a) * 29]], 1.2, PAL.ink, 'inkfine', 0);
    }
    // Both clock hands pointing up to 12:00 midnight!
    inkLine([[40, 4], [40, -21]], 2.5, PAL.inkDk, 'ink', 0);
    inkLine([[40, 4], [45, -17]], 2.1, PAL.coralDk, 'ink', 0);
    // Small cream ribbon pill below moon & clock for "半夜 12:00"
    paint(rrPts(-68, 46, 136, 34, 14, 4, 0.4), {
      wash: PAL.cream, washOp: 252, fill: PAL.tealLt, fillOp: 115, bleed: 0.08, ink: PAL.tealDk, sw: 1.15
    });
    flushBrush();
    worldOverlay(ctx => {
      ctx.font = '700 16px Georgia, serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('12', 40, -21);
      ctx.font = '700 20px "Noto Serif SC", sans-serif';
      ctx.fillStyle = PAL.tealDk;
      ctx.fillText('半夜 12:00', 0, 63);
    });
    flushOverlays();
    pop();

    // Twinkling watercolor stars across the upper sky
    for (const [sx, sy, sr] of [[105, 215, 15], [375, 200, 17], [485, 250, 14], [610, 195, 16]]) {
      const tw = 0.75 + 0.25 * Math.sin(t * 5 + sx);
      paint(starPts(sx, sy, sr * mk * tw, 0.38, 4, 0.2), {
        wash: PAL.ochre, washOp: 254, fill: PAL.coral, fillOp: 115, bleed: 0.10, ink: PAL.ink, sw: 0.95
      });
    }
    flushBrush();
  }

  // 7. w8 (魔法 — magic): Floating Lit Hogwarts Candles in the Upper Sky!
  if ((st.w8 || 0) > 0.02) {
    const ck = easeBack(clamp(st.w8));
    for (const [cxC, cyC, ph] of [[345, 265, 0.0], [445, 222, 1.4], [545, 262, 2.8]]) {
      const bob = Math.sin(t * 4.2 + ph) * 7;
      push();
      translate(cxC, cyC + bob);
      scale(ck);
      paint(ellPts(0, -26, 20, 24, 12, 0.6), {
        wash: PAL.ochreLt, washOp: 205, fill: PAL.ochre, fillOp: 115, bleed: 0.22, ink: null
      });
      paint(rrPts(-9, -14, 18, 46, 4, 3, 0.4), {
        wash: PAL.cream, washOp: 255, fill: PAL.pageDk, fillOp: 120, bleed: 0.08, ink: PAL.ink, sw: 1.25
      });
      // Wax drip line
      inkLine([[-4, -12], [-4, 6]], 1.1, PAL.taupe, 'inkfine', 0.2);
      paint([[0, -36], [8, -20], [0, -14], [-8, -20]], {
        wash: PAL.ochre, washOp: 255, fill: PAL.coral, fillOp: 140, bleed: 0.10, ink: PAL.coralDk, sw: 1.0, curv: 0.3
      });
      pop();
    }
    flushBrush();
  }

  // 8. Right Window + Harry Potter + Sealed Envelope + Unfolded Magic Letter (x = 724, y = 442)
  harryAtWindow(724, 442, 1.14, t, {
    winOpen: st.w4 || 0,
    harryK: st.w5 || 0,
    deliverK: st.w6 || 0,
    sealK: st.w7 || 0,
    magicK: st.w8 || 0,
    letterK: st.w9 || 0
  });

  // 9. Hedwig the Cat-Headed Eagle Owl (starts at x = 225, y = 450 on the perch, flies across to x = 357!)
  catHeadedEagleOwl(225, 450, 1.24, t, {
    appearK: st.w1 || 0,
    morphK: st.owlMorph !== undefined ? st.owlMorph : 1,
    flying: st.w3 || 0,
    delivering: st.w6 || 0,
    happy: st.w9 || 0
  });

  // 10. Lower Foreground: Richly Hatched Warm Honey-Oak Reading Tabletop (y = 835..1920)
  // Matches the exact original PDoomVideo wood-grain table aesthetic from still_01_cafe.jpg..still_04_tap_mashang.jpg!
  paint(rectPts(-40, 835, W + 80, H - 835 + 60, 2), {
    wash: '#E5C6A4', washOp: 250, fill: PAL.wood, fillOp: 115,
    bleed: 0.14, tex: 0.48,
    hatch: 11, hatchAngle: -18, hatchCol: PAL.woodDk,
    ink: PAL.ink, sw: 1.55
  });
  for (const gy of [910, 1080, 1280, 1490, 1690]) {
    inkLine(through([[-20, gy], [360, gy + 8], [740, gy - 6], [W + 20, gy + 5]]), 1.0, PAL.woodDk, 'inkfine', 0.3);
  }
  flushBrush();

  // Steaming Kanshu Teal Ceramic Mug on Coral Saucer resting on the oak table (lower-left foreground, x = 165, y = 1615)
  const mx = 165, my = 1615;
  paint(ellPts(mx, my + 42, 74, 20, 16, 0.8), {
    wash: PAL.coralLt, washOp: 252, fill: PAL.coral, fillOp: 110, bleed: 0.12, ink: PAL.ink, sw: 1.3
  });
  inkLine(through([[mx + 44, my - 18], [mx + 74, my - 10], [mx + 72, my + 24], [mx + 40, my + 28]]), 3.2, PAL.tealDk, 'ink', 0.45);
  paint(rrPts(mx - 50, my - 36, 100, 78, 18, 4, 0.8), {
    wash: PAL.teal, washOp: 254, fill: PAL.tealDk, fillOp: 135, bleed: 0.14, tex: 0.48,
    ink: PAL.ink, sw: 1.4
  });
  flushBrush();
  paint(ellPts(mx, my - 34, 48, 13, 16, 0.5), { wash: PAL.cream, washOp: 255, ink: PAL.ink, sw: 1.15 });
  paint(ellPts(mx, my - 34, 41, 9, 14, 0.4), { wash: '#C98E60', washOp: 250, ink: null });
  for (let s = 0; s < 2; s++) {
    const ph = (t * 0.9 + s * 0.5) % 1;
    const sy0 = my - 52 - ph * 38;
    const sx0 = mx - 12 + s * 24 + Math.sin(t * 3 + s) * 7;
    inkLine(through([
      [sx0, sy0 + 24], [sx0 - 9, sy0 + 8], [sx0 + 9, sy0 - 10], [sx0 - 4, sy0 - 28]
    ]), 1.2 * (1 - ph * 0.55), PAL.cream, 'inkfine', 0.45);
  }
  flushBrush();
}

// ============================================================================
// 10. ACTIVE WORD CALLOUT TAB (Vellum Insight Slip Style — TikTok Safe Zone!)
// ============================================================================
function activeWordRibbon(cx, cy, w, h, wordInfo, k = 1) {
  if (!wordInfo || k <= 0.02) return;
  flushBrush();
  boilSeed(49);
  const e = easeBack(clamp(k), 1.12);
  const hw = w / 2, hh = h / 2;
  const col = wordInfo.col || PAL.coral;

  push();
  translate(cx, cy + (1 - e) * 12);
  scale(0.96 + 0.04 * e, e);

  // Soft watercolor drop shadow
  paint(rrPts(-hw + 5, -hh + 8, w, h, 26, 5, 0.6), {
    wash: PAL.taupe, washOp: 125, fill: PAL.woodDk, fillOp: 85, bleed: 0.18, ink: null
  });
  // Warm vellum parchment card with subtle paper texture
  paint(rrPts(-hw, -hh, w, h, 24, 5, 0.6), {
    wash: PAL.cream, washOp: 255, fill: PAL.page, fillOp: 175,
    bleed: 0.08, tex: 0.38,
    ink: PAL.ink, sw: 1.55
  });
  // Left watercolor accent bar
  paint(rrPts(-hw + 14, -hh + 14, 12, h - 28, 6, 4, 0.4), {
    wash: col, washOp: 254, fill: col, fillOp: 195, bleed: 0.10, ink: null
  });
  flushBrush();

  worldOverlay(ctx => {
    ctx.textBaseline = 'middle';
    if (wordInfo.isHook) {
      ctx.textAlign = 'center';
      ctx.font = 'italic 700 35px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText('Read Harry Potter in Chinese — word by word', 0, 0, w - 56);
    } else if (wordInfo.isFull) {
      ctx.textAlign = 'center';
      ctx.font = 'italic 700 29px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText('“At midnight, the owl flies past the window', 0, -20, w - 56);
      ctx.fillStyle = PAL.coralDk;
      ctx.fillText('and delivers a sealed magic letter to Harry.”', 0, 21, w - 56);
    } else if (wordInfo.lit) {
      const yTop = -20;
      ctx.textAlign = 'left';
      ctx.font = '700 44px "Noto Serif SC", serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText(wordInfo.zh, -hw + 38, yTop);

      const zhW = ctx.measureText(wordInfo.zh).width;
      ctx.font = '700 31px "Inter", system-ui, sans-serif';
      ctx.fillStyle = col === PAL.teal ? PAL.tealDk : PAL.coralDk;
      ctx.fillText(wordInfo.py, -hw + 54 + zhW, yTop);

      const pyW = ctx.measureText(wordInfo.py).width;
      ctx.font = '700 31px Georgia, serif';
      ctx.fillStyle = PAL.ink;
      ctx.fillText(`—  ${wordInfo.en}`, -hw + 70 + zhW + pyW, yTop, w - (96 + zhW + pyW));

      ctx.font = 'italic 700 27px Georgia, "Cormorant Garamond", serif';
      ctx.fillStyle = '#6E554F';
      ctx.fillText(`Literal: ${wordInfo.lit}`, -hw + 38, 24, w - 64);
    } else {
      ctx.textAlign = 'left';
      ctx.font = '700 46px "Noto Serif SC", serif';
      ctx.fillStyle = PAL.inkDk;
      ctx.fillText(wordInfo.zh, -hw + 38, 0);

      const zhW = ctx.measureText(wordInfo.zh).width;
      ctx.font = '700 33px "Inter", system-ui, sans-serif';
      ctx.fillStyle = col === PAL.teal ? PAL.tealDk : PAL.coralDk;
      ctx.fillText(wordInfo.py, -hw + 56 + zhW, 0);

      const pyW = ctx.measureText(wordInfo.py).width;
      ctx.font = '700 33px Georgia, serif';
      ctx.fillStyle = PAL.ink;
      ctx.fillText(`—  ${wordInfo.en}`, -hw + 74 + zhW + pyW, 0, w - (96 + zhW + pyW));
    }
  });

  pop();
  flushOverlays();
}

// ============================================================================
// 11. FOREGROUND CURVED HARDCOVER NOVEL SPREAD (TikTok Safe Zone: x = 56..880!)
// Matches the exact original PDoomVideo curved hardcover book aesthetic!
// ============================================================================
const SENTENCE_WORDS = [
  { key: 'w1', rowIdx: 0, colIdx: 0, x: -252, zh: '猫头鹰', py: 'māo tóu yīng', en: 'the owl',     bw: 210, col: '#FF6F59', lt: '#FFE0DA', lit: '“cat-headed eagle” (猫 cat + 头 head + 鹰 eagle)' },
  { key: 'w2', rowIdx: 0, colIdx: 1, x:    4, zh: '半夜',   py: 'bàn yè',       en: 'at midnight', bw: 156, col: '#00B8CD', lt: '#D8F4F8', lit: '“half night” (半 half + 夜 night)' },
  { key: 'w3', rowIdx: 0, colIdx: 2, x:  252, zh: '飞过',   py: 'fēi guò',      en: 'flies past',  bw: 156, col: '#FF6F59', lt: '#FFE0DA' },

  { key: 'w4', rowIdx: 1, colIdx: 0, x: -252, zh: '窗口，', py: 'chuāng kǒu',   en: 'the window',  bw: 176, col: '#00B8CD', lt: '#D8F4F8', lit: '“window mouth” (窗 window + 口 mouth)' },
  { key: 'w5', rowIdx: 1, colIdx: 1, x:    4, zh: '给哈利', py: 'gěi Hā lì',    en: 'to Harry',    bw: 204, col: '#FF6F59', lt: '#FFE0DA' },
  { key: 'w6', rowIdx: 1, colIdx: 2, x:  252, zh: '送来',   py: 'sòng lái',     en: 'delivers',    bw: 156, col: '#00B8CD', lt: '#D8F4F8' },

  { key: 'w7', rowIdx: 2, colIdx: 0, x: -252, zh: '一封',   py: 'yī fēng',      en: 'a sealed',    bw: 156, col: '#FF6F59', lt: '#FFE0DA', lit: '“one wax-sealed” (封 wax-seal stamp)' },
  { key: 'w8', rowIdx: 2, colIdx: 1, x:    4, zh: '魔法',   py: 'mó fǎ',        en: 'magic',       bw: 156, col: '#00B8CD', lt: '#D8F4F8', lit: '“spirit art” (魔 magic spirit + 法 art)' },
  { key: 'w9', rowIdx: 2, colIdx: 2, x:  252, zh: '信。',   py: 'xìn',          en: 'letter',      bw: 136, col: '#FF6F59', lt: '#FFE0DA', lit: '“person + words” (亻person + 言 words)' },
];

function openNovelLarge(cx, cy, w, h, t, o = {}) {
  flushBrush();
  boilSeed(31);
  const {
    wordProgs = {},
    activeKey = null,
    fullSweep = 0,
    tilt = -0.008
  } = o;

  push();
  translate(cx, cy);
  rotate(tilt);

  const hw = w / 2, hh = h / 2;

  // Soft watercolor drop shadow on the honey-oak table
  paint(rrPts(-hw - 8, -hh + 14, w + 20, h + 16, 20, 5, 0.8), {
    wash: PAL.woodDk, washOp: 145, fill: PAL.inkDk, fillOp: 85, bleed: 0.20, ink: null
  });

  // Hardcover Book Cloth Binding (#008197 Kanshu Dark Teal)
  paint(rrPts(-hw - 12, -hh - 8, w + 24, h + 20, 18, 5, 0.7), {
    wash: PAL.tealDk, washOp: 254, fill: PAL.inkDk, fillOp: 120,
    bleed: 0.10, tex: 0.45,
    ink: PAL.ink, sw: 1.65
  });

  // Stacked cream paper block along the bottom edge
  paint([
    [-hw - 4, hh - 4], [0, hh + 6], [hw + 4, hh - 4],
    [hw + 6, hh + 12], [0, hh + 18], [-hw - 6, hh + 12]
  ], {
    wash: PAL.pageDk, washOp: 254, fill: PAL.taupe, fillOp: 105,
    bleed: 0.08, ink: PAL.ink, sw: 1.3, curv: 0.2
  });

  // Curved Open Cream Pages (opaque cream wash covers oak table grain cleanly!)
  const pageArch = [
    [-hw, -hh], [-hw * 0.48, -hh - 10], [0, -hh + 2],
    [hw * 0.48, -hh - 10], [hw, -hh],
    [hw, hh], [hw * 0.48, hh - 8], [0, hh + 4],
    [-hw * 0.48, hh - 8], [-hw, hh]
  ];
  paint(pageArch, {
    wash: PAL.page, washOp: 255, fill: PAL.cream, fillOp: 195,
    bleed: 0.10, tex: 0.35,
    ink: PAL.ink, sw: 1.5, curv: 0.22
  });
  flushBrush();

  // Subtle left page deckle margin & coral silk ribbon bookmark at bottom spine
  inkLine([[-hw + 22, -hh + 14], [-hw + 22, hh - 14]], 1.0, PAL.taupe, 'inkfine', 0.1);
  paint([[-6, hh + 2], [8, hh + 2], [18, hh + 42], [6, hh + 34], [-5, hh + 44]], {
    wash: PAL.coral, washOp: 252, fill: PAL.coralDk, fillOp: 125,
    bleed: 0.08, ink: PAL.ink, sw: 1.1, curv: 0.2
  });
  flushBrush();

  // Three generously spaced rows inside the 656px-tall foreground book
  const rowsY = [-hh * 0.36, hh * 0.14, hh * 0.64];

  if (fullSweep > 0.02) {
    for (const ry of rowsY) {
      paint(rrPts(-hw + 38, ry - 40, (w - 68) * easeOut(clamp(fullSweep)), 54, 14, 4, 0.5), {
        wash: PAL.ochreLt, washOp: 215, fill: PAL.coralLt, fillOp: 95, bleed: 0.12, ink: null
      });
    }
    flushBrush();
  }

  for (const wDef of SENTENCE_WORDS) {
    const p = clamp(wordProgs[wDef.key] || 0);
    if (p <= 0.02) continue;
    const ry = rowsY[wDef.rowIdx];
    const bw = wDef.bw * easeOut(p);
    const bx = wDef.x - wDef.bw * 0.5;
    const isAct = activeKey === wDef.key;

    // Wet watercolor highlighter brushstroke + organic charcoal underline!
    paint(rrPts(bx, ry - 40, bw, 54, 14, 4, 0.6), {
      wash: wDef.lt, washOp: isAct ? 250 : 225,
      fill: wDef.col, fillOp: isAct ? 115 : 85,
      bleed: 0.12, tex: 0.42, ink: null
    });
    inkLine([
      [bx + 4, ry + 16],
      [bx + bw * 0.5, ry + 18 + jit(0.8)],
      [bx + bw - 4, ry + 15]
    ], isAct ? 3.2 : 2.3, wDef.col, 'charcoal', 0.35);
  }
  flushBrush();

  inkLine([[-235, -hh + 38], [-145, -hh + 38]], 1.15, PAL.taupe, 'inkfine', 0);
  inkLine([[145, -hh + 38], [235, -hh + 38]], 1.15, PAL.taupe, 'inkfine', 0);
  flushBrush();

  worldOverlay(ctx => {
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#6E5650';
    ctx.font = '700 28px Georgia, "Cormorant Garamond", serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.fillText('HARRY POTTER', 0, -hh + 47);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    for (const wDef of SENTENCE_WORDS) {
      const p = clamp(wordProgs[wDef.key] || 0);
      const ry = rowsY[wDef.rowIdx];
      const isLit = p > 0.05;
      const isAct = activeKey === wDef.key;

      if (p > 0.02) {
        ctx.save();
        ctx.globalAlpha = easeOut(p);
        ctx.font = `700 26px "Inter", system-ui, sans-serif`;
        ctx.fillStyle = wDef.col === '#00B8CD' ? PAL.tealDk : PAL.coralDk;
        ctx.fillText(wDef.py, wDef.x, ry - 48);
        ctx.restore();
      }

      ctx.font = `${isLit ? '700' : '600'} 58px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillStyle = isLit ? PAL.inkDk : '#5C4742';
      ctx.fillText(wDef.zh, wDef.x, ry + 9);

      if (p > 0.08) {
        ctx.save();
        ctx.globalAlpha = easeOut(clamp((p - 0.08) / 0.92));
        ctx.font = `italic 700 27px Georgia, "Cormorant Garamond", serif`;
        ctx.fillStyle = isAct ? PAL.inkDk : '#5E4944';
        ctx.fillText(wDef.en, wDef.x, ry + 50);
        ctx.restore();
      }
    }
  });

  const toWorld = (lx, ly) => {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    return [cx + lx * c - ly * s, cy + lx * s + ly * c];
  };
  const anchors = {};
  for (const wDef of SENTENCE_WORDS) {
    const ry = rowsY[wDef.rowIdx];
    anchors[wDef.key] = toWorld(wDef.x, ry);
  }

  pop();
  flushOverlays();
  return anchors;
}



