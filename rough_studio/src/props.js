// props.js: Concept #10 Full-Screen Sketchbook World, Rough Notation Marginalia Card,
// and Open Annotated Novel inside the TikTok Safe Zone (x = 64..872, y = 716..1460).

const SENTENCE_WORDS = [
  {
    id: 'w1',
    zh: '猫头鹰',
    py: 'māo tóu yīng',
    en: 'owl',
    lit: '猫头 (cat head) + 鹰 (eagle) → owl',
    row: 0,
    notation: 'box',
  },
  {
    id: 'w2',
    zh: '半夜',
    py: 'bàn yè',
    en: 'at midnight',
    lit: '半 (half) + 夜 (night) → midnight',
    row: 0,
    notation: 'circle',
  },
  {
    id: 'w3',
    zh: '飞过',
    py: 'fēi guò',
    en: 'flew past',
    lit: '飞 (fly) + 过 (cross / pass)',
    row: 0,
    notation: 'underline',
  },
  {
    id: 'w4',
    zh: '窗口，',
    py: 'chuāng kǒu',
    en: 'the window,',
    lit: '窗 (window) + 口 (opening)',
    row: 1,
    notation: 'circle',
  },
  {
    id: 'w5',
    zh: '给哈利',
    py: 'gěi Hā lì',
    en: 'for Harry',
    lit: '给 (for / to) + 哈利 (Harry)',
    row: 1,
    notation: 'box',
  },
  {
    id: 'w6',
    zh: '送来',
    py: 'sòng lái',
    en: 'delivered',
    lit: '送 (deliver) + 来 (come here)',
    row: 1,
    notation: 'underline',
  },
  {
    id: 'w7',
    zh: '一封',
    py: 'yì fēng',
    en: 'a sealed',
    lit: '一 (one) + 封 (wax-sealed)',
    row: 2,
    notation: 'bracket',
  },
  {
    id: 'w8',
    zh: '魔法',
    py: 'mó fǎ',
    en: 'magic',
    lit: '魔 (magic) + 法 (spell / art)',
    row: 2,
    notation: 'box',
  },
  {
    id: 'w9',
    zh: '信。',
    py: 'xìn',
    en: 'letter.',
    lit: '信 (letter / message)',
    row: 2,
    notation: 'circle',
  },
];

// ============================================================================
// 1. FULL-SCREEN ROUGH.JS + PTS.JS SKETCHBOOK WORLD (1080x1920)
// Symmetrically framed within x = 180..900 (cx = 540) and y = 320..1600 (cy = 960)
// ============================================================================
function fullScreenRoughWorld(ctx, gen, t, st, penTracker) {
  const bSeed = boilSeed(10, t, 6);

  // 1A. Cross-Hatched Midnight Sky, Hills, Clouds & British Rowhouses
  sketchNightSkyAndVillage(ctx, gen, t);

  // 1B. Wrought-Iron Victorian Streetlamp with Sunburst Lantern (left perch inside x=180..900)
  sketchVictorianStreetlamp(ctx, gen, 275, 745, t);

  // 1C. 半夜 (Midnight): Cross-Hatched Crescent Moon & Pts.js Astrolabe Clock
  sketchMoonAndAstrolabeClock(ctx, gen, 355, 412, t, st.w2 || 0, penTracker);

  // 1D. Number 4 Privet Drive, Hinged Shutters, Harry, Wax Seal, Pts.js Astrolabe & Scroll
  sketchPrivetDriveAndHarry(ctx, gen, 748, 632, t, st, penTracker);

  // 1E. 猫头鹰 (Cat Head + Eagle -> Hedwig) & Pts.Curve.catmullRom Flight Spline
  sketchCatEagleOwlMorph(ctx, gen, 275, 745, t, st, penTracker);

  // 1F. Cross-Hatched Walnut Study Tabletop Ledge behind the Open Book (y = 1145..1920)
  const deskY = 1145;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(-20, deskY, W + 40, H - deskY + 20, opts),
    1.0,
    '#2A1B15',
    {
      fill: '#472F24',
      fillStyle: 'hachure',
      fillWeight: 1.8,
      hachureAngle: -8,
      hachureGap: 14,
      stroke: PAL.ink,
      strokeWidth: 3.5,
      roughness: 1.0,
      seed: bSeed + 99,
    }
  );
  // Double-inked wooden table edge trim
  const trimD = gen.line(0, deskY + 8, W, deskY + 8, {
    stroke: '#8C624C',
    strokeWidth: 2.5,
    roughness: 0.9,
    seed: bSeed + 100,
  });
  drawRoughProgressive(ctx, trimD, 1.0);
}

// ============================================================================
// 2. ROUGH NOTATION LITERARY MARGINALIA CARD
// Symmetric Horizontal Margins: x = 180..900 (w = 720, centered at x = 540)
// Symmetric Vertical Stage: y = 830..972 (h = 142)
// ============================================================================
function marginaliaNoteCard(ctx, gen, wordObj, enterK, t) {
  if (!wordObj || enterK <= 0.01) return;
  const bSeed = boilSeed(1100, t, 8);
  const k = easeBack(clamp(enterK), 1.25);

  const rx = 180;
  const ry = 830 + (1 - k) * 22;
  const rw = 720;
  const rh = 142;

  ctx.save();
  ctx.globalAlpha = clamp(enterK * 1.35);

  // Soft ink drop shadow
  ctx.fillStyle = 'rgba(12, 21, 40, 0.42)';
  drawRoundedRectPath(ctx, rx + 6, ry + 10, rw, rh, 18);
  ctx.fill();

  // Warm Sketchbook Index Card Base + Rough.js Double-Tracked Fountain Pen Border
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(rx, ry, rw, rh, opts),
    1.0,
    '#FFFDF7',
    {
      fill: '#EDE0CE',
      fillStyle: 'hachure',
      fillWeight: 1.0,
      hachureAngle: -25,
      hachureGap: 18,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 1.05,
      seed: bSeed + 1,
    }
  );

  // Left & Right Rough Notation Editorial Brackets in Red Pencil
  drawRoughNotation(ctx, gen, 'bracket', rx + 14, ry + 14, rw - 28, rh - 28, enterK, {
    color: PAL.coral,
    strokeWidth: 3.2,
    bracketWidth: 16,
    seed: bSeed + 2,
  });

  // Curved Red-Pencil Marginalia Arrow along the left margin linking Book -> Note Card
  drawRoughNotation(ctx, gen, 'arrow', rx - 6, ry + rh + 22, rx + 8, ry + 74, enterK, {
    color: PAL.coral,
    strokeWidth: 3.0,
    arcHeight: -24,
    seed: bSeed + 20,
  });

  // Top Row: Large Chinese Word + Hand-Drawn Red-Pencil Arrow + Pinyin Highlight + English Gloss
  const textLeft = rx + 38;
  const topRowY = ry + 52;

  // Chinese Word (44px ExtraBold Noto Serif SC)
  ctx.font = '900 44px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = PAL.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(wordObj.zh, textLeft, topRowY);
  const zhW = ctx.measureText(wordObj.zh).width;

  // Rough Notation Double Red-Pencil Underline under the active Chinese word
  drawRoughNotation(ctx, gen, 'underline', textLeft - 2, topRowY - 24, zhW + 4, 48, enterK, {
    color: PAL.coral,
    strokeWidth: 3.0,
    seed: bSeed + 3,
  });

  // Hand-drawn curved red-pencil marginalia arrow from Chinese word to Pinyin
  const arrowStartX = textLeft + zhW + 10;
  const arrowEndX = arrowStartX + 40;
  drawRoughNotation(ctx, gen, 'arrow', arrowStartX, topRowY + 2, arrowEndX, topRowY - 2, enterK, {
    color: PAL.coral,
    strokeWidth: 2.6,
    arcHeight: 14,
    seed: bSeed + 4,
  });

  // Pinyin with Rough Notation Watercolor Highlighter Swipe
  const pyX = arrowEndX + 10;
  ctx.font = '800 27px "Plus Jakarta Sans", -apple-system, sans-serif';
  const pyW = ctx.measureText(wordObj.py).width;
  drawRoughNotation(ctx, gen, 'highlight', pyX - 7, topRowY - 20, pyW + 14, 40, enterK, {
    color: '#FDE047',
    alpha: 0.65,
    seed: bSeed + 5,
  });
  ctx.fillStyle = '#9E2B1B';
  ctx.fillText(wordObj.py, pyX, topRowY);

  // English Meaning on Right of Top Row (28px ExtraBold Teal)
  const enText = `“${wordObj.en}”`;
  ctx.font = '800 28px "Plus Jakarta Sans", -apple-system, sans-serif';
  const enW = ctx.measureText(enText).width;
  ctx.fillStyle = PAL.teal;
  ctx.textAlign = 'right';
  ctx.fillText(enText, rx + rw - 38, topRowY);
  ctx.textAlign = 'left';

  // Rough Notation Teal Underline under English Meaning
  drawRoughNotation(
    ctx,
    gen,
    'underline',
    rx + rw - 38 - enW,
    topRowY - 20,
    enW,
    40,
    seg(enterK, 0.25, 1.0),
    { color: PAL.tealBright, strokeWidth: 2.5, seed: bSeed + 6 }
  );

  // Sketchy Ink Divider Line
  const divD = gen.line(textLeft, ry + 88, rx + rw - 38, ry + 88, {
    stroke: '#C8B496',
    strokeWidth: 1.8,
    roughness: 0.9,
    seed: bSeed + 7,
  });
  drawRoughProgressive(ctx, divD, 1.0);

  // Bottom Row: Literal Radical / Etymology Marginalia Note (Centered horizontally!)
  ctx.font = '700 23.5px "Plus Jakarta Sans", "Noto Serif SC", sans-serif';
  ctx.fillStyle = PAL.inkSoft;
  ctx.textAlign = 'center';
  ctx.fillText(`✎  ${wordObj.lit}`, rx + rw / 2, ry + 115);
  ctx.textAlign = 'left';

  ctx.restore();
}

// ============================================================================
// 3. FULL SENTENCE MARGINALIA CARD (During Full Read-Through: 21.58s .. 28.0s)
// Symmetric Horizontal Margins: x = 180..900 (w = 720, centered at x = 540)
// ============================================================================
function fullSentenceMarginaliaCard(ctx, gen, enterK, activeWordObj, t) {
  if (enterK <= 0.01) return;
  const bSeed = boilSeed(1200, t, 8);
  const k = easeBack(clamp(enterK), 1.25);

  const rx = 180;
  const ry = 830 + (1 - k) * 22;
  const rw = 720;
  const rh = 142;

  ctx.save();
  ctx.globalAlpha = clamp(enterK * 1.35);

  ctx.fillStyle = 'rgba(12, 21, 40, 0.42)';
  drawRoundedRectPath(ctx, rx + 6, ry + 10, rw, rh, 18);
  ctx.fill();

  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(rx, ry, rw, rh, opts),
    1.0,
    '#FFFDF5',
    {
      fill: '#FEF08A',
      fillStyle: 'hachure',
      fillWeight: 1.1,
      hachureAngle: -25,
      hachureGap: 16,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 1.0,
      seed: bSeed + 1,
    }
  );

  drawRoughNotation(ctx, gen, 'bracket', rx + 14, ry + 14, rw - 28, rh - 28, enterK, {
    color: '#D97706',
    strokeWidth: 3.4,
    bracketWidth: 16,
    seed: bSeed + 2,
  });

  // Top Row: Complete Chinese Sentence Centered Horizontally with Spoken Word Highlight
  ctx.font = '900 30px "Noto Serif SC", "Songti SC", serif';
  ctx.textBaseline = 'middle';
  let totalSentenceW = 0;
  const wordWidths = SENTENCE_WORDS.map((w) => {
    const ww = ctx.measureText(w.zh).width;
    totalSentenceW += ww + 2;
    return ww;
  });
  totalSentenceW -= 2;

  let curX = rx + (rw - totalSentenceW) / 2;
  SENTENCE_WORDS.forEach((w, i) => {
    const ww = wordWidths[i];
    const isSpoken = activeWordObj && activeWordObj.id === w.id;
    if (isSpoken) {
      drawRoughNotation(ctx, gen, 'highlight', curX - 3, ry + 24, ww + 6, 44, 1.0, {
        color: '#FDE047',
        alpha: 0.75,
        seed: bSeed + 10,
      });
      drawRoughNotation(ctx, gen, 'underline', curX - 2, ry + 24, ww + 4, 42, 1.0, {
        color: PAL.coral,
        strokeWidth: 3.0,
        seed: bSeed + 11,
      });
    }
    ctx.fillStyle = isSpoken ? PAL.coral : PAL.ink;
    ctx.fillText(w.zh, curX, ry + 48);
    curX += ww + 2;
  });

  const divD = gen.line(rx + 36, ry + 84, rx + rw - 36, ry + 84, {
    stroke: '#C8B496',
    strokeWidth: 1.8,
    roughness: 0.9,
    seed: bSeed + 3,
  });
  drawRoughProgressive(ctx, divD, 1.0);

  // Bottom Row: Full English Translation Centered Horizontally
  ctx.font = '800 18.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = '#006B7D';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    '“At midnight, an owl flew past the window and brought Harry a magic letter.”',
    rx + rw / 2,
    ry + 112,
    rw - 72
  );
  ctx.textAlign = 'left';

  ctx.restore();
}

// ============================================================================
// 4. OPEN ANNOTATED SKETCHBOOK NOVEL
// Symmetric Horizontal Margins: x = 180..900 (w = 720, centered at x = 540)
// Symmetric Vertical Stage: y = 996..1536 (h = 540, bottom margin = 384px)
// Symmetric Inner Page Margins: padX = 56px left/right, padY = 30px top/bottom
// ============================================================================
function openSketchbookNovel(ctx, gen, bx, by, bw, bh, t, st, penTracker) {
  const bSeed = boilSeed(1300, t, 6);
  const cx = bx + bw / 2;
  const bookBreathY = Math.sin(t * 1.3) * 2.0;
  const py = by + bookBreathY;

  ctx.save();

  // 4A. Hardcover Burgundy Cross-Hatched Binding Board
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(bx - 12, py - 8, bw + 24, bh + 22, opts),
    1.0,
    '#6E261A',
    {
      fill: '#3B110A',
      fillStyle: 'cross-hatch',
      fillWeight: 1.8,
      hachureGap: 8,
      stroke: PAL.ink,
      strokeWidth: 3.6,
      roughness: 1.05,
      seed: bSeed + 1,
    }
  );

  // Stacked Cream Page Block Thickness
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(bx - 4, py - 2, bw + 8, bh + 10, opts),
    1.0,
    '#E6D7C0',
    {
      fill: '#B8A386',
      fillStyle: 'hachure',
      fillWeight: 1.2,
      hachureAngle: 5,
      hachureGap: 6,
      stroke: PAL.ink,
      strokeWidth: 2.8,
      roughness: 0.9,
      seed: bSeed + 2,
    }
  );

  // Hanging Hand-Sketched Coral Bookmark Ribbon at bottom of center spine
  const ribSway = Math.sin(t * 2.1) * 7;
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) =>
      g.polygon(
        [
          [cx - 9, py + bh + 4],
          [cx + 9, py + bh + 4],
          [cx + 11 + ribSway, py + bh + 52],
          [cx + ribSway, py + bh + 40],
          [cx - 11 + ribSway, py + bh + 52],
        ],
        opts
      ),
    1.0,
    '#FF6F59',
    {
      fill: '#9E2B1B',
      fillStyle: 'hachure',
      fillWeight: 1.5,
      hachureGap: 5,
      stroke: PAL.ink,
      strokeWidth: 2.6,
      seed: bSeed + 3,
    }
  );

  // 4B. Open Cream Cotton-Rag Book Pages + Center Spine Crease
  drawGouacheAndRough(
    ctx,
    gen,
    (g, opts) => g.rectangle(bx, py, bw, bh, opts),
    1.0,
    '#FCF7EC',
    {
      fill: '#E8DAC3',
      fillStyle: 'hachure',
      fillWeight: 0.9,
      hachureAngle: -30,
      hachureGap: 22,
      stroke: PAL.ink,
      strokeWidth: 3.2,
      roughness: 0.95,
      seed: bSeed + 4,
    }
  );

  // Center Spine Crease Shading & Inked Line
  const spineGrad = ctx.createLinearGradient(cx - 40, py, cx + 40, py);
  spineGrad.addColorStop(0.0, 'rgba(214, 194, 165, 0)');
  spineGrad.addColorStop(0.5, 'rgba(130, 102, 74, 0.34)');
  spineGrad.addColorStop(1.0, 'rgba(214, 194, 165, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(cx - 40, py + 4, 80, bh - 8);

  const spineLine = gen.line(cx, py + 4, cx, py + bh - 4, {
    stroke: '#8C735B',
    strokeWidth: 2.2,
    roughness: 0.85,
    seed: bSeed + 5,
  });
  drawRoughProgressive(ctx, spineLine, 1.0);

  // Inner Marginalia Frame Border (symmetric 18px inset on all 4 sides)
  const innerFrame = gen.rectangle(bx + 18, py + 18, bw - 36, bh - 36, {
    stroke: '#C8B496',
    strokeWidth: 1.6,
    roughness: 0.85,
    seed: bSeed + 6,
  });
  drawRoughProgressive(ctx, innerFrame, 1.0);

  // 4C. Running Headers: "HARRY POTTER" (left) & "CHAPTER I · 魔法石" (right) with symmetric 60px margins
  const padX = 60;
  ctx.font = '800 19.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#786153';
  ctx.letterSpacing = '2.5px';
  ctx.fillText('HARRY POTTER', bx + padX, py + 48);

  ctx.textAlign = 'right';
  ctx.fillText('CHAPTER I · 魔法石', bx + bw - padX, py + 48);
  ctx.textAlign = 'left';
  ctx.letterSpacing = '0px';

  const ruleD = gen.line(bx + padX, py + 64, bx + bw - padX, py + 64, {
    stroke: '#B8A386',
    strokeWidth: 1.8,
    roughness: 0.85,
    seed: bSeed + 7,
  });
  drawRoughProgressive(ctx, ruleD, 1.0);

  // 4D. Render the 9 Interactive Word Tiles — Narrower & Centered with Symmetric Margins!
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

      // Hand taps at the lower-right corner of the Chinese characters so it never covers the row below
      wordCenters[w.id] = { x: wcx + 48, y: wy + 66, word: w };

      const unlockK = clamp(st[w.id] || 0);
      const isCurrent = st.activeWordId === w.id;
      const isFullRead = (st.fullRead || 0) > 0.05;
      const fullReadSweep = clamp(((st.fullReadProg || 0) * 9) - w.idx);

      // 1. Rough Notation Highlighter Swipe when unlocked or during Full Read-Through
      if (isFullRead && fullReadSweep > 0.05) {
        drawRoughNotation(ctx, gen, 'highlight', wx + 6, wy + 8, ww - 12, wh - 16, fullReadSweep, {
          color: '#FACC15',
          alpha: 0.55,
          seed: bSeed + 20 + w.idx,
        });
      } else if (isCurrent) {
        drawRoughNotation(ctx, gen, 'highlight', wx + 6, wy + 8, ww - 12, wh - 16, unlockK, {
          color: '#FADBD4',
          alpha: 0.68,
          seed: bSeed + 20 + w.idx,
        });
      } else if (unlockK > 0.05) {
        drawRoughNotation(ctx, gen, 'highlight', wx + 6, wy + 8, ww - 12, wh - 16, unlockK, {
          color: '#EFE4D2',
          alpha: 0.52,
          seed: bSeed + 20 + w.idx,
        });
      }

      // 2. Live Rough Notation Literary Annotation (box, circle, underline, bracket)
      if (unlockK > 0.02) {
        const noteColor = isCurrent
          ? PAL.coral
          : isFullRead && fullReadSweep > 0.1
          ? '#D97706'
          : PAL.teal;
        const noteStroke = isCurrent ? 3.4 : 2.2;

        if (w.notation === 'circle') {
          drawRoughNotation(ctx, gen, 'circle', wx - 10, wy - 7, ww + 20, wh + 14, unlockK, {
            color: noteColor,
            strokeWidth: noteStroke,
            seed: bSeed + 40 + w.idx,
          });
        } else if (w.notation === 'underline') {
          drawRoughNotation(ctx, gen, 'underline', wx + 16, wy + 2, ww - 32, wh - 2, unlockK, {
            color: noteColor,
            strokeWidth: noteStroke,
            seed: bSeed + 40 + w.idx,
          });
          drawRoughNotation(ctx, gen, 'box', wx + 2, wy + 2, ww - 4, wh - 4, unlockK, {
            color: isCurrent ? PAL.coral : '#C8B496',
            strokeWidth: isCurrent ? 2.5 : 1.5,
            seed: bSeed + 60 + w.idx,
          });
        } else if (w.notation === 'bracket') {
          drawRoughNotation(ctx, gen, 'bracket', wx + 4, wy + 2, ww - 8, wh - 4, unlockK, {
            color: noteColor,
            strokeWidth: noteStroke + 0.4,
            bracketWidth: 18,
            seed: bSeed + 40 + w.idx,
          });
        } else {
          drawRoughNotation(ctx, gen, 'box', wx + 2, wy + 2, ww - 4, wh - 4, unlockK, {
            color: noteColor,
            strokeWidth: noteStroke,
            seed: bSeed + 40 + w.idx,
          });
        }
      }

      // 3. Pinyin above Chinese (appears once tapped)
      if (unlockK > 0.02) {
        ctx.save();
        ctx.globalAlpha = clamp(unlockK * 1.25);
        ctx.font = '800 19.5px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillStyle = isCurrent ? '#B91C1C' : '#007285';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.py, wcx, wy + 22);
        ctx.restore();
      }

      // 4. Main Chinese Characters (45px ExtraBold Noto Serif SC — clean, centered & proportioned)
      ctx.save();
      ctx.font = '900 45px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isCurrent
        ? '#B91C1C'
        : unlockK > 0.5
        ? PAL.ink
        : '#5C4742';
      ctx.fillText(w.zh, wcx, wy + 58);
      ctx.restore();

      // 5. English Gloss underneath Chinese (appears once tapped)
      if (unlockK > 0.02) {
        ctx.save();
        ctx.globalAlpha = clamp(unlockK * 1.25);
        ctx.font = '700 18px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillStyle = isCurrent ? '#9E2B1B' : '#57433E';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.en, wcx, wy + 92);
        ctx.restore();
      }
    });
  }

  ctx.restore();
  return { wordCenters };
}
