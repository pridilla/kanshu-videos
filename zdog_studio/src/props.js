// props.js: Full-Screen Zdog 3D Diorama World, 3D-Beveled Active Word Callout Card,
// and 3D Open Hardcover Novel inside the TikTok Safe Zone (x = 56..880, y = 711..1504).

const SENTENCE_WORDS = [
  {
    id: 'w1',
    zh: '猫头鹰',
    py: 'māo tóu yīng',
    en: 'owl',
    lit: '猫头 (cat head) + 鹰 (eagle) → owl',
    row: 0,
  },
  {
    id: 'w2',
    zh: '半夜',
    py: 'bàn yè',
    en: 'at midnight',
    lit: '半 (half) + 夜 (night) → midnight',
    row: 0,
  },
  {
    id: 'w3',
    zh: '飞过',
    py: 'fēi guò',
    en: 'flew past',
    lit: '飞 (fly) + 过 (cross / pass)',
    row: 0,
  },
  {
    id: 'w4',
    zh: '窗口，',
    py: 'chuāng kǒu',
    en: 'the window,',
    lit: '窗 (window) + 口 (opening)',
    row: 1,
  },
  {
    id: 'w5',
    zh: '给哈利',
    py: 'gěi Hā lì',
    en: 'for Harry',
    lit: '给 (for / to) + 哈利 (Harry)',
    row: 1,
  },
  {
    id: 'w6',
    zh: '送来',
    py: 'sòng lái',
    en: 'delivered',
    lit: '送 (deliver) + 来 (come here)',
    row: 1,
  },
  {
    id: 'w7',
    zh: '一封',
    py: 'yì fēng',
    en: 'a sealed',
    lit: '一 (one) + 封 (wax-sealed)',
    row: 2,
  },
  {
    id: 'w8',
    zh: '魔法',
    py: 'mó fǎ',
    en: 'magic',
    lit: '魔 (magic) + 法 (spell / art)',
    row: 2,
  },
  {
    id: 'w9',
    zh: '信。',
    py: 'xìn',
    en: 'letter.',
    lit: '信 (letter / message)',
    row: 2,
  },
];

// ============================================================================
// 1. FULL-SCREEN ZDOG 3D LIVING DIORAMA WORLD (1080x1920)
// ============================================================================
function fullScreenZdogWorld(ctx, t, st) {
  // 1A. Deep Midnight Velvet Sky Gradient (Full 1080x1920)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0.00, '#070C1D');
  skyGrad.addColorStop(0.30, '#101C3B');
  skyGrad.addColorStop(0.58, '#1B2D57');
  skyGrad.addColorStop(0.78, '#172342');
  skyGrad.addColorStop(1.00, '#0E1528');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // 1B. Atmospheric Volumetric 2D Halos behind the 3D Zdog models
  // Golden Moon Halo (upper-left)
  const moonGlowR = lerp(180, 265, st.w2 || 0);
  drawGlow(ctx, 310, 355, moonGlowR, 'rgba(250, 204, 21, 0.34)', 'rgba(250, 204, 21, 0)');
  // Victorian Streetlamp Warm Lantern Halo (left-mid)
  drawGlow(ctx, 260, 535, 145, 'rgba(245, 158, 11, 0.28)', 'rgba(245, 158, 11, 0)');
  // Privet Drive Bedroom Window Golden Spill (upper-right)
  const winGlowAlpha = lerp(0.24, 0.48, Math.max(st.w4 || 0, st.w5 || 0, st.fullRead || 0));
  drawGlow(ctx, 725, 585, 230, `rgba(253, 224, 71, ${winGlowAlpha})`, 'rgba(253, 224, 71, 0)');

  // 1C. Build and Render the Full Zdog 3D World Scene
  // Symmetrically centered at x = 540, y = 580 with 0.88x scale so it sits cleanly inside x=180..900, y=320..820
  const camRy = (st.camYaw || 0) + Math.sin(t * 0.55) * 0.04;
  const camRx = (st.camPitch || -0.06) + Math.cos(t * 0.45) * 0.02;
  const camScale = (st.camZoom || 1.0) * 0.88;

  const world = new Zdog.Anchor({
    translate: { x: 540, y: 580 },
    rotate: { x: camRx, y: camRy, z: st.camRoll || 0 },
    scale: camScale,
  });

  // Distant 3D British rowhouses, hills, clouds & 3D stars
  addDistantVillage3D(world, t);

  // 3D Crescent Moon & Midnight Clock Mechanics (upper-left)
  addMoonClock3D(world, -250, -230, -80, t, st.w2 || 0);

  // 3D Victorian Iron Streetlamp (left-mid perch)
  addVictorianStreetlamp3D(world, -300, 120, 25, t);

  // 3D Number Four Privet Drive Brick Gable, Hinged Shutters, Harry & 3D Magic Letter (right)
  addPrivetDriveAndHarry3D(world, 195, 36, 0, t, st);

  // 3D Cat-Headed Eagle → Hedwig Morphing Owl (perched on streetlamp, then soaring across to window)
  addCatHeadedEagleOwl3D(world, -300, -68, 45, t, st);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  world.updateGraph();
  world.renderGraphCanvas(ctx);
  ctx.restore();

  // 1D. Cozy Foreground Study Tabletop Ledge behind the Open Book (y = 1145..1920)
  const deskY = 1145;
  const deskGrad = ctx.createLinearGradient(0, deskY, 0, H);
  deskGrad.addColorStop(0.00, '#2C1D18');
  deskGrad.addColorStop(0.08, '#3B261F');
  deskGrad.addColorStop(0.45, '#251713');
  deskGrad.addColorStop(1.00, '#140C0A');
  ctx.fillStyle = deskGrad;
  ctx.fillRect(0, deskY, W, H - deskY);

  // Tactile 3D wood rim highlight strip along desk horizon
  ctx.fillStyle = '#5C3B2E';
  ctx.fillRect(0, deskY, W, 8);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
  ctx.fillRect(0, deskY, W, 3);

  // Warm ambient lamp glow on the desk surface under the centered book
  drawGlow(ctx, 540, 1290, 440, 'rgba(255, 180, 110, 0.16)', 'rgba(255, 180, 110, 0)');
}

// ============================================================================
// 2. ACTIVE WORD 3D CALLOUT RIBBON (Symmetric Margins: x=180..900, y=830..972)
// ============================================================================
function activeWordRibbon3D(ctx, wordObj, enterK, t) {
  if (!wordObj || enterK <= 0.01) return;
  const k = easeBack(clamp(enterK), 1.35);

  const rx = 180;
  const ry = 830 + (1 - k) * 24;
  const rw = 720;
  const rh = 142;

  ctx.save();
  ctx.globalAlpha = clamp(enterK * 1.35);

  // Soft 3D drop shadow under the floating ribbon
  ctx.fillStyle = 'rgba(10, 16, 36, 0.42)';
  drawRoundedRectPath(ctx, rx + 6, ry + 12, rw, rh, 26);
  ctx.fill();

  // 3D Bottom Extrusion Bevel (Tactile Toy Card Thickness)
  ctx.fillStyle = '#D9C3A8';
  drawRoundedRectPath(ctx, rx, ry + 8, rw, rh, 24);
  ctx.fill();

  // Main Warm Cream Card Body
  ctx.fillStyle = PAL.cream;
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
  ctx.fill();

  // Crisp Coral 3D Rim Border
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.coral;
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
  ctx.stroke();

  // Left Zdog 3D Rotating Emblem Medallion inside the Callout Card
  const badgeX = rx + 60;
  const badgeY = ry + 71;
  const badgeIllo = new Zdog.Anchor({
    translate: { x: badgeX, y: badgeY },
    rotate: {
      y: Math.sin(t * 2.4) * 0.48,
      x: Math.cos(t * 1.8) * 0.22,
      z: (1 - k) * 0.8,
    },
    scale: 0.78 * k,
  });

  // 3D Coral Wax-Style Coin Base
  new Zdog.Cylinder({
    addTo: badgeIllo,
    diameter: 82,
    length: 14,
    color: PAL.coral,
    backface: PAL.coralDk,
    frontFace: PAL.coral,
  });
  // 3D Gold Inner Ring
  new Zdog.Ellipse({
    addTo: badgeIllo,
    diameter: 66,
    translate: { z: 9 },
    stroke: 5,
    color: PAL.goldLt,
  });
  // 3D Gold Star Diamond in center
  new Zdog.Polygon({
    addTo: badgeIllo,
    radius: 20,
    sides: 4,
    translate: { z: 12 },
    rotate: { z: TAU / 8 + t * 0.8 },
    stroke: 6,
    fill: true,
    color: PAL.gold,
  });
  badgeIllo.updateGraph();
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  badgeIllo.renderGraphCanvas(ctx);
  ctx.restore();

  // Top Row: Large Chinese Word + Bold Pinyin + Bold English Meaning
  const textLeft = rx + 114;
  const topRowY = ry + 56;

  // Chinese Word (44px Bold Noto Serif SC)
  ctx.font = '900 44px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = PAL.inkDk;
  ctx.textBaseline = 'middle';
  ctx.fillText(wordObj.zh, textLeft, topRowY);
  const zhW = ctx.measureText(wordObj.zh).width;

  // Pinyin Pill Badge (27px Bold Plus Jakarta Sans)
  const pyX = textLeft + zhW + 16;
  ctx.font = '800 27px "Plus Jakarta Sans", -apple-system, sans-serif';
  const pyW = ctx.measureText(wordObj.py).width;
  ctx.fillStyle = PAL.coralLt;
  drawRoundedRectPath(ctx, pyX, topRowY - 22, pyW + 24, 42, 13);
  ctx.fill();
  ctx.fillStyle = PAL.coralDk;
  ctx.fillText(wordObj.py, pyX + 12, topRowY - 1);

  // English Gloss (29px ExtraBold Teal on Right of Top Row)
  const enText = `“${wordObj.en}”`;
  ctx.font = '800 29px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = PAL.tealDk;
  ctx.textAlign = 'right';
  ctx.fillText(enText, rx + rw - 26, topRowY - 1);
  ctx.textAlign = 'left';

  // Subtle horizontal divider
  ctx.strokeStyle = '#EDE0CE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(textLeft, ry + 88);
  ctx.lineTo(rx + rw - 26, ry + 88);
  ctx.stroke();

  // Bottom Row: Literal Radical / Etymology Breakdown (24px Bold)
  ctx.font = '700 23.5px "Plus Jakarta Sans", "Noto Serif SC", sans-serif';
  ctx.fillStyle = '#57433E';
  ctx.fillText(wordObj.lit, textLeft, ry + 115);

  ctx.restore();
}

// ============================================================================
// 3. 3D OPEN HARDCOVER NOVEL IN FOREGROUND (Symmetric Margins: x=180..900, y=996..1536)
// ============================================================================
function openNovel3D(ctx, bx, by, bw, bh, t, st) {
  const cx = bx + bw / 2;
  const cy = by + bh / 2;

  // Subtle 3D breathing & tap-reactive tilt on the physical book
  const bookBreathY = Math.sin(t * 1.4) * 2.5;
  const tapTiltX = (st.bookPulse || 0) * 0.025;

  // 3A. Zdog 3D Hardcover Base, Layered Page Block & 3D Spine Ribbon
  const bookIllo = new Zdog.Anchor({
    translate: { x: cx, y: cy + bookBreathY },
    rotate: { x: 0.08 + tapTiltX, y: Math.sin(t * 0.7) * 0.012 },
  });

  // 3D Hardcover Burgundy/Coral-Brown Binding Board
  new Zdog.Box({
    addTo: bookIllo,
    width: bw + 28,
    height: bh + 24,
    depth: 26,
    translate: { y: 12, z: -18 },
    color: '#6E261A',
    bottomFace: '#47160E',
    leftFace: '#541B12',
    rightFace: '#873223',
    topFace: '#873223',
  });

  // 3D Gold Corner Brass Bosses on Hardcover
  for (const [gx, gy] of [
    [-bw / 2 - 8, -bh / 2 - 4],
    [bw / 2 + 8, -bh / 2 - 4],
    [-bw / 2 - 8, bh / 2 + 16],
    [bw / 2 + 8, bh / 2 + 16],
  ]) {
    new Zdog.Box({
      addTo: bookIllo,
      width: 22,
      height: 22,
      depth: 28,
      translate: { x: gx, y: gy, z: -17 },
      color: PAL.goldWarm,
      bottomFace: PAL.goldDk,
    });
  }

  // 3D Cream Page-Block Step Stack (Thick gilded-edge pages)
  new Zdog.Box({
    addTo: bookIllo,
    width: bw + 8,
    height: bh + 8,
    depth: 20,
    translate: { y: 6, z: -8 },
    color: PAL.pageEdge,
    bottomFace: '#C2AC8C',
    leftFace: '#DFCCB0',
    rightFace: '#DFCCB0',
  });

  // 3D Center Spine Binding Cylinder + Hanging Coral & Gold Bookmark Ribbon
  new Zdog.Cylinder({
    addTo: bookIllo,
    diameter: 28,
    length: bh + 22,
    translate: { y: 10, z: -12 },
    rotate: { x: TAU / 4 },
    color: '#4F1910',
    backface: '#36100A',
  });

  // 3D Hanging Coral Silk Bookmark Ribbon at bottom of spine
  const ribSway = Math.sin(t * 2.2) * 8;
  new Zdog.Shape({
    addTo: bookIllo,
    path: [
      { x: 0, y: bh / 2 + 6, z: 6 },
      { x: ribSway * 0.5, y: bh / 2 + 32, z: 14 },
      { x: ribSway, y: bh / 2 + 52, z: 18 },
    ],
    closed: false,
    stroke: 16,
    color: PAL.coral,
  });
  new Zdog.Shape({
    addTo: bookIllo,
    translate: { x: ribSway, y: bh / 2 + 54, z: 20 },
    stroke: 12,
    color: PAL.gold,
  });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  bookIllo.updateGraph();
  bookIllo.renderGraphCanvas(ctx);
  ctx.restore();

  // 3B. Open Cream Parchment Spread Surface (Left & Right Pages with Center Spine Crease)
  const py = by + bookBreathY;
  ctx.save();

  // Main Cream Page Spread
  ctx.fillStyle = PAL.page;
  drawRoundedRectPath(ctx, bx, py, bw, bh, 18);
  ctx.fill();

  // Subtle Inner Page Shading near Center Spine
  const spineGrad = ctx.createLinearGradient(cx - 44, py, cx + 44, py);
  spineGrad.addColorStop(0.0, 'rgba(214, 194, 165, 0)');
  spineGrad.addColorStop(0.46, 'rgba(168, 142, 110, 0.26)');
  spineGrad.addColorStop(0.50, 'rgba(120, 95, 70, 0.42)');
  spineGrad.addColorStop(0.54, 'rgba(168, 142, 110, 0.24)');
  spineGrad.addColorStop(1.0, 'rgba(214, 194, 165, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(cx - 44, py + 4, 88, bh - 8);

  // Outer Page Border & Decorative Inner Frame (Symmetric 18px inset)
  ctx.strokeStyle = PAL.pageEdge;
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, bx, py, bw, bh, 18);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(190, 166, 140, 0.45)';
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, bx + 18, py + 18, bw - 36, bh - 36, 12);
  ctx.stroke();

  // 3C. Book Running Headers with Symmetric 60px Inner Margins
  const padX = 60;
  ctx.font = '800 19.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#8C7365';
  ctx.letterSpacing = '2.5px';
  ctx.fillText('HARRY POTTER', bx + padX, py + 48);

  ctx.textAlign = 'right';
  ctx.fillText('CHAPTER I · 魔法石', bx + bw - padX, py + 48);
  ctx.textAlign = 'left';
  ctx.letterSpacing = '0px';

  // Header ornamental rule
  ctx.strokeStyle = 'rgba(190, 166, 140, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx + padX, py + 64);
  ctx.lineTo(bx + bw - padX, py + 64);
  ctx.stroke();

  // 3D. Render the 9 Interactive Word Tiles — Narrower & Centered with Symmetric Margins!
  const rows = [[], [], []];
  SENTENCE_WORDS.forEach((w, idx) => {
    rows[w.row].push({ ...w, idx });
  });

  const rowY = [py + 153, py + 293, py + 433];
  const wordCenters = {};
  const gridW = bw - padX * 2;

  for (let r = 0; r < 3; r++) {
    const rWords = rows[r];
    const colW = gridW / rWords.length;

    rWords.forEach((w, cIdx) => {
      const wx = bx + padX + cIdx * colW + 10;
      const ww = colW - 20;
      const wy = rowY[r] - 58;
      const wh = 116;
      const wcx = wx + ww / 2;

      // Tap target on the lower-right of the tile so 3D finger never covers the English gloss
      wordCenters[w.id] = { x: wcx + 46, y: wy + wh - 8, word: w };

      const unlockK = clamp(st[w.id] || 0);
      const isCurrent = st.activeWordId === w.id;
      const isFullRead = (st.fullRead || 0) > 0.05;
      const fullReadSweep = clamp(((st.fullReadProg || 0) * 9) - w.idx);

      // Word Tile Background Pill (3D tactile raised button feel when unlocked or active)
      if (isCurrent || unlockK > 0.05) {
        const lift = isCurrent ? 5 : 2;
        ctx.fillStyle = isCurrent ? PAL.coralDk : (fullReadSweep > 0.2 ? '#D97706' : '#DFCBB2');
        drawRoundedRectPath(ctx, wx, wy + lift, ww, wh, 16);
        ctx.fill();

        if (isCurrent) {
          ctx.fillStyle = '#FFF0EC';
        } else if (isFullRead && fullReadSweep > 0.1) {
          ctx.fillStyle = '#FEF9C3';
        } else {
          ctx.fillStyle = '#FFFDF9';
        }
        drawRoundedRectPath(ctx, wx, wy, ww, wh, 16);
        ctx.fill();

        ctx.lineWidth = isCurrent ? 3.5 : 2;
        ctx.strokeStyle = isCurrent
          ? PAL.coral
          : (isFullRead && fullReadSweep > 0.1 ? PAL.goldWarm : '#E5D3BC');
        drawRoundedRectPath(ctx, wx, wy, ww, wh, 16);
        ctx.stroke();
      }

      // 1. Pinyin above Chinese
      if (unlockK > 0.02) {
        ctx.save();
        ctx.globalAlpha = clamp(unlockK * 1.25);
        ctx.font = '800 19.5px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillStyle = isCurrent ? PAL.coralDk : '#007A8C';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.py, wcx, wy + 22);
        ctx.restore();
      }

      // 2. Main Chinese Characters (45px ExtraBold Serif — clean, centered & proportioned)
      ctx.save();
      ctx.font = '900 45px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isCurrent
        ? PAL.coralDk
        : (unlockK > 0.5 ? PAL.inkDk : '#5C4742');
      ctx.fillText(w.zh, wcx, wy + 58);
      ctx.restore();

      // 3. English Gloss underneath Chinese
      if (unlockK > 0.02) {
        ctx.save();
        ctx.globalAlpha = clamp(unlockK * 1.25);
        ctx.font = '700 18px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillStyle = isCurrent ? '#9E2B1B' : '#6B564E';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.en, wcx, wy + 94);
        ctx.restore();
      }
    });
  }

  ctx.restore();
  return { wordCenters };
}

// ============================================================================
// 4. FULL SENTENCE 3D CALLOUT RIBBON (Symmetric Margins: x=180..900, y=830..972)
// ============================================================================
function fullSentenceRibbon3D(ctx, enterK, activeWordObj, t) {
  if (enterK <= 0.01) return;
  const k = easeBack(clamp(enterK), 1.25);

  const rx = 180;
  const ry = 830 + (1 - k) * 24;
  const rw = 720;
  const rh = 142;

  ctx.save();
  ctx.globalAlpha = clamp(enterK * 1.35);

  // Soft 3D drop shadow
  ctx.fillStyle = 'rgba(10, 16, 36, 0.42)';
  drawRoundedRectPath(ctx, rx + 6, ry + 12, rw, rh, 26);
  ctx.fill();

  // 3D Bottom Extrusion Bevel
  ctx.fillStyle = '#D97706';
  drawRoundedRectPath(ctx, rx, ry + 8, rw, rh, 24);
  ctx.fill();

  // Warm Golden-Cream Card Body
  ctx.fillStyle = '#FFFDF5';
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
  ctx.fill();

  // Crisp Gold-Amber 3D Rim Border
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.goldWarm;
  drawRoundedRectPath(ctx, rx, ry, rw, rh, 24);
  ctx.stroke();

  // Left Zdog 3D Rotating Gold Star Medallion
  const badgeX = rx + 58;
  const badgeY = ry + 71;
  const badgeIllo = new Zdog.Anchor({
    translate: { x: badgeX, y: badgeY },
    rotate: {
      y: t * 1.8,
      x: Math.sin(t * 1.5) * 0.25,
    },
    scale: 0.76 * k,
  });
  new Zdog.Cylinder({
    addTo: badgeIllo,
    diameter: 78,
    length: 14,
    color: PAL.goldWarm,
    backface: '#B45309',
    frontFace: PAL.gold,
  });
  new Zdog.Polygon({
    addTo: badgeIllo,
    radius: 22,
    sides: 4,
    translate: { z: 11 },
    rotate: { z: TAU / 8 + t * 1.2 },
    stroke: 6,
    fill: true,
    color: PAL.coral,
  });
  badgeIllo.updateGraph();
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  badgeIllo.renderGraphCanvas(ctx);
  ctx.restore();

  // Top Row: Full Chinese Sentence with active spoken word highlighted in Coral
  const textLeft = rx + 112;
  ctx.font = '900 28.5px "Noto Serif SC", "Songti SC", serif';
  ctx.textBaseline = 'middle';
  let curX = textLeft;
  for (const w of SENTENCE_WORDS) {
    const isSpoken = activeWordObj && activeWordObj.id === w.id;
    ctx.fillStyle = isSpoken ? PAL.coralDk : PAL.inkDk;
    ctx.fillText(w.zh, curX, ry + 48);
    curX += ctx.measureText(w.zh).width + 2;
  }

  // Divider line
  ctx.strokeStyle = '#EDE0CE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(textLeft, ry + 82);
  ctx.lineTo(rx + rw - 24, ry + 82);
  ctx.stroke();

  // Bottom Row: Full English Translation
  ctx.font = '800 17.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = '#006B7D';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    '“At midnight, an owl flew past the window and brought Harry a magic letter.”',
    textLeft,
    ry + 112,
    rw - 134
  );

  ctx.restore();
}

