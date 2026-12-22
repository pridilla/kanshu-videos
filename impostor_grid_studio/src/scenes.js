// scenes.js: V10 Final Pass Choreography (24.059s zero-dip RMS-audited cut)
// 1. Interior Level 1 `(r2, c1)` + DELETED persistent bottom `LVL 1 | LVL 2 | BOSS` stepper bar from EVERY scene!
// 2. Smooth `0.32s` continuous tile-glide zoom from the spotlighted winning tile directly into the right-hand hero slot!
// 3. Pure razor-sharp MakeMeAHanzi `Path2D` strokes (ZERO floating brackets, ZERO blurry smudge on `玉`, ZERO black tips!).
// 4. Single uncluttered `3.7s` Climax Frame (`20.336 -> 24.059s`, `<= 2` text blocks: `6 WORDS UNLOCKED` + 3-row Trophy Board + `BEAT LEVEL 3? / DROP 1, 2, OR 3`).

const GRID_LAYOUTS = {
  4: {
    boardCy: 796,
    cols: 4,
    rows: 4,
    tileW: 148,
    tileH: 158,
    gapX: 20,
    gapY: 18
  },
  5: {
    boardCy: 796,
    cols: 5,
    rows: 5,
    tileW: 118,
    tileH: 126,
    gapX: 15.5,
    gapY: 14
  }
};

function getTileCenter(gridSize, row, col) {
  const L = GRID_LAYOUTS[gridSize];
  const totalW = L.cols * L.tileW + (L.cols - 1) * L.gapX; // 652px (`x = 214..866`)
  const totalH = L.rows * L.tileH + (L.rows - 1) * L.gapY; // 686px (`y = 453..1139`)
  const startX = SAFE.cx - totalW / 2 + L.tileW / 2;
  const startY = L.boardCy - totalH / 2 + L.tileH / 2;
  return {
    x: startX + col * (L.tileW + L.gapX),
    y: startY + row * (L.tileH + L.gapY),
    totalW,
    totalH
  };
}

/**
 * Post-"Go!" 1:1 Clock & Burning Fuse State (stays 100% alive to `0!` at `lvl.revealStart`)
 */
function getPostGoClockState(t, lvl) {
  const [t0, t1, t2] = lvl.ticks;
  const zeroT = lvl.zeroFlashStart || (lvl.revealStart - 0.08);

  let tickPop = 0;
  const tickRipples = [];
  for (const tk of lvl.ticks) {
    if (t >= tk - 0.001) {
      if (t < lvl.revealStart) tickPop = Math.max(tickPop, pulseDecay(Math.max(0, t - tk), 0.020, 0.24));
      const rp = (t - tk) / 0.68;
      if (rp >= 0 && rp <= 1) tickRipples.push(rp);
    }
  }

  if (t >= zeroT) {
    return { mode: 'zero', label: '0!', drainFrac: 0, tickPop: 0.48, tickRipples };
  }
  if (t < t0) {
    const readyPulse = 0.075 * (0.5 + 0.5 * Math.sin(t * 9.5));
    return {
      mode: 'pre',
      label: '3',
      drainFrac: 1.0,
      tickPop: readyPulse,
      tickRipples
    };
  }

  const activeDur = Math.max(0.01, zeroT - t0);
  const linearDrain = clamp(1.0 - (t - t0) / activeDur);
  let digit = '3';
  if (t >= t2) digit = '1';
  else if (t >= t1) digit = '2';

  return {
    mode: 'count',
    label: digit,
    drainFrac: linearDrain,
    tickPop,
    tickRipples
  };
}

/**
 * Pure-Typography Top Header strictly inside `y >= 232px` (`yMin >= 225px` on EVERY frame, ZERO upward exit slide!)
 */
function drawPureHeroHeader(ctx, t, cfg) {
  const isBoss = Boolean(cfg.isBoss);
  const scanAlpha = clamp(cfg.scanAlpha ?? 0);
  const pillAlpha = clamp(cfg.pillAlpha ?? 0);

  if (scanAlpha > 0.005) {
    const hasSub = Boolean(cfg.scanSubPill);
    const barW = hasSub ? 712 : 668;
    const barH = hasSub ? 66 : 74;
    const barX = 540 - barW / 2;
    const barY = hasSub ? 232 : 240; // Strictly `y >= 232px` (`>= 225px`)!

    ctx.save();
    ctx.globalAlpha = scanAlpha;
    const sc = lerp(0.96, 1.0, scanAlpha);
    ctx.translate(540, barY + barH / 2);
    ctx.scale(sc, sc);
    ctx.translate(-540, -(barY + barH / 2));

    const bgG = ctx.createLinearGradient(barX, barY, barX + barW, barY + barH);
    if (isBoss) {
      bgG.addColorStop(0, 'rgba(58, 12, 20, 0.95)');
      bgG.addColorStop(1, 'rgba(28, 6, 10, 0.95)');
    } else {
      bgG.addColorStop(0, 'rgba(12, 36, 40, 0.94)');
      bgG.addColorStop(1, 'rgba(6, 20, 23, 0.94)');
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.60)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = bgG;
    roundRectPath(ctx, barX, barY, barW, barH, 22);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = isBoss ? 'rgba(255, 114, 86, 0.78)' : 'rgba(240, 189, 86, 0.70)';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, barX, barY, barW, barH, 22);
    ctx.stroke();

    const fontPx = cfg.scanFontSize || 49;
    ctx.font = `900 ${fontPx}px ${FONTS.latin}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFDF8';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 8;
    ctx.fillText(cfg.scanText, 540, barY + barH / 2 + 2, barW - 36);
    ctx.shadowBlur = 0;

    if (hasSub) {
      ctx.font = `900 32px ${FONTS.latin}`;
      const subTextW = ctx.measureText(cfg.scanSubPill).width;
      const subW = Math.min(540, Math.round(subTextW + 64));
      const subH = 46;
      const subX = 540 - subW / 2;
      const subY = barY + barH + 7; // 305..351

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = isBoss ? '#330A12' : '#0E292D';
      roundRectPath(ctx, subX, subY, subW, subH, subH / 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isBoss ? '#FF7A5E' : '#F5C45A';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, subX, subY, subW, subH, subH / 2);
      ctx.stroke();

      ctx.fillStyle = isBoss ? '#FFDCB0' : '#FFEC9E';
      ctx.fillText(cfg.scanSubPill, 540, subY + subH / 2 + 1.5);
    }

    ctx.restore();
  }

  if (pillAlpha > 0.005) {
    const compW = cfg.compactWidth || 332;
    const compH = cfg.compactHeight || 64;
    const compX = SAFE.cx - compW / 2;
    const compY = cfg.compactY || 236; // Strictly `y >= 236px` (`>= 225px`)!

    ctx.save();
    ctx.globalAlpha = pillAlpha;
    const sc = lerp(0.94, 1.0, pillAlpha);
    ctx.translate(540, compY + compH / 2);
    ctx.scale(sc, sc);
    ctx.translate(-540, -(compY + compH / 2));

    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 5;

    const pg = ctx.createLinearGradient(compX, compY, compX, compY + compH);
    pg.addColorStop(0, isBoss ? '#3A0E16' : '#102D31');
    pg.addColorStop(1, isBoss ? '#1D060A' : '#08181B');
    ctx.fillStyle = pg;
    roundRectPath(ctx, compX, compY, compW, compH, compH / 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = isBoss ? '#FF785E' : PAL.gold;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, compX, compY, compW, compH, compH / 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${cfg.compactFontSize || 38}px ${FONTS.latin}`;
    ctx.fillStyle = cfg.compactColor || '#FFFDF8';
    ctx.fillText(cfg.compactText, SAFE.cx, compY + compH / 2 + 2, compW - 56);
    ctx.restore();
  }
}

/**
 * Scan-Only Lower-Third `3 -> 2 -> 1 -> 0!` Arcade Medallion + Burning Fuse Bar (`y = 1238..1318px`, `x = 184..894`):
 * ZERO persistent bottom `LVL 1 | LVL 2 | BOSS` stepper bar!
 */
function drawIntegratedArcadeFuseBar(ctx, t, lvl, cd, alpha = 1) {
  if (alpha <= 0.01) return;

  const isBoss = Boolean(lvl.isBoss);
  const dialCx = 224;
  const dialCy = 1278;
  const dialR = 39;

  const fuseStart = 248;
  const fuseEnd = 888;
  const fuseMaxW = fuseEnd - fuseStart;
  const fuseH = 26;
  const fuseY = dialCy - fuseH / 2;

  ctx.save();
  ctx.globalAlpha *= alpha;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = isBoss ? 'rgba(34, 7, 12, 0.92)' : 'rgba(7, 23, 26, 0.90)';
  roundRectPath(ctx, fuseStart, fuseY, fuseMaxW, fuseH, 13);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = isBoss ? 'rgba(255, 112, 86, 0.44)' : 'rgba(240, 189, 86, 0.40)';
  ctx.lineWidth = 2.0;
  roundRectPath(ctx, fuseStart, fuseY, fuseMaxW, fuseH, 13);
  ctx.stroke();

  const frac = clamp(cd.drainFrac);
  if (frac > 0.006) {
    const fillW = Math.max(24, fuseMaxW * frac);
    const fg = ctx.createLinearGradient(fuseStart, fuseY, fuseStart + fillW, fuseY);
    if (isBoss) {
      fg.addColorStop(0, '#C41E14');
      fg.addColorStop(0.75, '#FF5132');
      fg.addColorStop(1, '#FFE8A6');
    } else {
      fg.addColorStop(0, '#C2821C');
      fg.addColorStop(0.75, '#F7BD42');
      fg.addColorStop(1, '#FFF9DA');
    }
    ctx.save();
    ctx.shadowColor = isBoss ? 'rgba(255, 72, 46, 0.72)' : 'rgba(247, 198, 84, 0.68)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = fg;
    roundRectPath(ctx, fuseStart, fuseY, fillW, fuseH, 13);
    ctx.fill();

    if (cd.mode === 'pre') {
      ctx.save();
      roundRectPath(ctx, fuseStart, fuseY, fillW, fuseH, 13);
      ctx.clip();
      const shimX = fuseStart + ((t * 620) % (fuseMaxW + 180)) - 90;
      const sg = ctx.createLinearGradient(shimX - 80, fuseY, shimX + 80, fuseY);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sg.addColorStop(0.5, 'rgba(255, 255, 240, 0.55)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(fuseStart, fuseY, fillW, fuseH);
      ctx.restore();
    }
    ctx.restore();

    const tipX = Math.min(885, fuseStart + fillW);
    const tipY = dialCy;
    const emberR = (cd.mode === 'pre' ? 10.5 : 14) + 2.8 * Math.sin(t * 26.0);
    const eg = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, emberR * 1.4);
    eg.addColorStop(0, '#FFFFFF');
    eg.addColorStop(0.35, '#FFE885');
    eg.addColorStop(0.7, isBoss ? 'rgba(255, 72, 42, 0.62)' : 'rgba(245, 178, 48, 0.58)');
    eg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(tipX, tipY, emberR * 1.4, 0, TAU);
    ctx.fill();

    const sparkCount = cd.mode === 'pre' ? 5 : 11;
    for (let i = 0; i < sparkCount; i++) {
      const cycle = ((t * (3.4 + (i % 4) * 0.55) + i * 0.27) % 1.0);
      const ang = -Math.PI * 0.85 + (Math.sin(i * 17.3) * 0.5 + 0.5) * Math.PI * 0.95;
      const spd = (cd.mode === 'pre' ? 12 : 20) + (i % 5) * 8;
      const sx = Math.min(894, tipX + Math.cos(ang) * spd * cycle);
      const sy = tipY + Math.sin(ang) * spd * cycle + 28 * cycle * cycle;
      const sr = (1 - cycle) * (2.0 + (i % 3) * 0.8);
      if (sr > 0.4) {
        ctx.fillStyle = (i % 2 === 0)
          ? `rgba(255, 244, 180, ${(1 - cycle).toFixed(2)})`
          : `rgba(255, 110, 64, ${(1 - cycle).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, TAU);
        ctx.fill();
      }
    }
  }

  const tickPop = cd.tickPop || 0;
  ctx.save();
  ctx.translate(dialCx, dialCy);
  const dialScale = 1 + 0.08 * tickPop;
  ctx.scale(dialScale, dialScale);

  if (tickPop > 0.12 && cd.mode !== 'pre') {
    ctx.save();
    const rr = dialR + (1 - tickPop) * 9;
    ctx.strokeStyle = isBoss
      ? `rgba(255, 98, 74, ${(0.78 * tickPop).toFixed(2)})`
      : `rgba(255, 214, 102, ${(0.78 * tickPop).toFixed(2)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(42, rr), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = isBoss ? '#2C0910' : '#091E22';
  ctx.beginPath();
  ctx.arc(0, 0, dialR, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.arc(0, 0, dialR - 4.8, 0, TAU);
  ctx.stroke();

  if (frac > 0.004) {
    const urgent = cd.label === '1' || cd.mode === 'zero';
    const arcCol = isBoss
      ? (urgent ? '#FF3B2F' : '#FF7847')
      : (urgent ? '#FF9E2C' : '#F7C654');
    ctx.save();
    ctx.strokeStyle = arcCol;
    ctx.shadowColor = arcCol;
    ctx.shadowBlur = 9;
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, dialR - 4.8, -Math.PI / 2, -Math.PI / 2 + TAU * frac);
    ctx.stroke();
    ctx.restore();
  } else if (cd.mode === 'zero') {
    ctx.strokeStyle = '#FF5E45';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.arc(0, 0, dialR - 4.8, 0, TAU);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = cd.mode === 'zero' ? `900 34px ${FONTS.latin}` : `900 42px ${FONTS.latin}`;
  ctx.fillStyle = cd.mode === 'zero' ? '#FF8B75' : (isBoss ? '#FFE0D6' : '#FFF3C4');
  const numScale = 1 + 0.17 * tickPop;
  ctx.scale(numScale, numScale);
  ctx.fillText(cd.label, 0, 2);
  ctx.restore();

  ctx.restore();
}

/**
 * Bold Centered Lacquer Insight Banner (`y = 1158..1254px`, `cy = 1206`, `cx = 540`, `40px` bold)
 */
function drawFullCanvasInsightBanner(ctx, t, lvl, uiAlpha) {
  if (uiAlpha <= 0.01) return;
  const cy = 1206;
  const h = 96;
  const ignited = t >= lvl.rightSwitchTime;
  const popPulse = 1 + 0.045 * pulseDecay(t - lvl.rightSwitchTime, 0.03, 0.26)
                    + 0.035 * pulseDecay(t - (lvl.impostorWord || 999), 0.03, 0.24);

  ctx.save();
  ctx.globalAlpha *= uiAlpha;
  ctx.translate(540, cy);
  ctx.scale(popPulse, popPulse);
  ctx.translate(-540, -cy);

  if (lvl.level === 1 || lvl.level === 2) {
    if (!ignited) {
      const pw = 548;
      const x = 540 - pw / 2;
      const y = cy - h / 2;
      ctx.fillStyle = 'rgba(10, 31, 34, 0.86)';
      roundRectPath(ctx, x, y, pw, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(240, 189, 86, 0.48)';
      ctx.lineWidth = 2.4;
      roundRectPath(ctx, x, y, pw, h, h / 2);
      ctx.stroke();

      ctx.font = `900 34px ${FONTS.latin}`;
      ctx.fillStyle = '#FFE8A3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lvl.poisedBannerText, 540, cy + 2);
    } else {
      const isJade = lvl.insightMode === 'jade_ruby';
      const pillW = isJade ? 468 : 488;
      const x = 540 - pillW / 2;
      const y = cy - h / 2;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 7;
      const bg = ctx.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, '#320D12');
      bg.addColorStop(1, '#180508');
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, pillW, h, h / 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isJade ? '#FF6E58' : '#FF5E47';
      ctx.lineWidth = 3.0;
      roundRectPath(ctx, x, y, pillW, h, h / 2);
      ctx.stroke();

      ctx.font = `900 40px ${FONTS.latin}`;
      ctx.fillStyle = '#FFF5D4';
      ctx.textBaseline = 'middle';

      if (isJade) {
        const tw = ctx.measureText(lvl.insightText).width;
        const gemW = 30, gap = 16;
        const gx0 = 540 - (gemW + gap + tw) / 2;
        drawVectorJadeDiamond(ctx, gx0 + gemW / 2, cy, 14);
        ctx.textAlign = 'left';
        ctx.fillText(lvl.insightText, gx0 + gemW + gap, cy + 2);
      } else {
        ctx.textAlign = 'center';
        ctx.fillText(lvl.insightText, 540, cy + 2);
      }
    }
  } else {
    const expandP = easeInOutCubic(seg(t, lvl.rightSwitchTime, lvl.rightSwitchTime + 0.24));
    const pillW = lerp(360, 704, expandP);
    const x = 540 - pillW / 2;
    const y = cy - h / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 7;
    const bg = ctx.createLinearGradient(x, y, x + pillW, y + h);
    bg.addColorStop(0, '#2B1608');
    bg.addColorStop(1, expandP > 0.3 ? '#300B11' : '#1A0C04');
    ctx.fillStyle = bg;
    roundRectPath(ctx, x, y, pillW, h, h / 2);
    ctx.fill();
    ctx.restore();

    const borderG = ctx.createLinearGradient(x, y, x + pillW, y);
    borderG.addColorStop(0, '#E59500');
    borderG.addColorStop(1, expandP > 0.2 ? '#FF5A45' : '#E59500');
    ctx.strokeStyle = borderG;
    ctx.lineWidth = 3.0;
    roundRectPath(ctx, x, y, pillW, h, h / 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (expandP < 0.45) {
      ctx.globalAlpha *= (1 - expandP / 0.45);
      ctx.font = `900 40px ${FONTS.latin}`;
      ctx.fillStyle = '#FFE28A';
      ctx.fillText(lvl.insightTextEarly, 540, cy + 2);
    } else {
      ctx.globalAlpha *= (expandP - 0.45) / 0.55;
      ctx.font = `900 38px ${FONTS.latin}`;
      const leftStr = 'WIDE BASE';
      const sepStr = '  ·  ';
      const rightStr = 'WIDE SHOULDERS';
      const wL = ctx.measureText(leftStr).width;
      const wS = ctx.measureText(sepStr).width;
      const wR = ctx.measureText(rightStr).width;
      const sx0 = 540 - (wL + wS + wR) / 2;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFD86E';
      ctx.fillText(leftStr, sx0, cy + 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.fillText(sepStr, sx0 + wL, cy + 2);
      ctx.fillStyle = '#FFB6A6';
      ctx.fillText(rightStr, sx0 + wL + wS, cy + 2);
    }
  }

  ctx.restore();
}

/**
 * SMOOTH `0.32s` CONTINUOUS TILE-GLIDE ZOOM FROM WINNING GRID CELL INTO LUXURY REVEAL (`y = 236..1254px`)!
 * - Winning tile (`本`, `玉`, `士`) glides & scales with `0.00px` discontinuity from its exact spotlighted grid position
 *   `(winStartX, winStartY, winStartW, winStartH)` straight into `(cx = 718, cy = 582, 336x456)`!
 * - Matching base tile (`木`, `王`, `土`) smoothly glides in from the left into `(cx = 362, cy = 582)`!
 */
function renderContinuousGlideLuxuryReveal(ctx, t, lvl, winStart, boardSheenOffset) {
  const isBoss = Boolean(lvl.isBoss);
  const heroW = 336;
  const heroH = 456;

  const glideRaw = seg(t, lvl.glideStart, lvl.glideStart + (lvl.glideDur || 0.32));
  const gp = easeInOutCubic(glideRaw);
  const baseEnterRaw = seg(t, lvl.glideStart + 0.08, lvl.glideStart + 0.34);
  const gpBase = easeOutCubic(baseEnterRaw);
  const uiAlpha = easeOutCubic(seg(t, lvl.glideStart + 0.16, lvl.glideStart + 0.34));

  const revElapsed = Math.max(0, t - (lvl.glideStart + 0.32));
  const revSpan = Math.max(0.5, lvl.revealEnd - (lvl.glideStart + 0.32));
  const slowZoom = 1.0 + 0.022 * clamp(revElapsed / revSpan);
  const floatL = Math.sin(t * 2.8) * 5.0 * gpBase;
  const floatR = Math.sin(t * 2.8 + 0.85) * 5.0 * gp;
  const baseCy = 582; // `582 - 228 = 354` top, `582 + 228 + 18 = 828` bottom!

  const switchP = easeInOutCubic(seg(t, lvl.rightSwitchTime, lvl.rightSwitchTime + 0.24));
  const leftActive = gpBase * (1 - switchP);
  const rightActive = switchP;

  const baseWordPop = 1 + 0.018 * pulseDecay(t - (lvl.baseWordStart || lvl.tuHighlightStart || 0), 0.03, 0.24);
  const impCuePop = 1 + 0.018 * pulseDecay(t - lvl.strokeStart, 0.03, 0.24)
                      + 0.018 * pulseDecay(t - (lvl.impostorWord || 999), 0.03, 0.26);

  // Left Base Tile glides cleanly inside safe zone (`x >= 194px`) into `cx = 362` as a 100%-solid tile emerging from nocturnal veil!
  const leftCx = lerp(322, 362, gpBase);
  const leftCy = baseCy + floatL - 6 * leftActive + (1 - gpBase) * 20;
  const leftW = lerp(228, heroW * slowZoom * baseWordPop, gpBase);
  const leftH = lerp(308, heroH * slowZoom * baseWordPop, gpBase);
  const leftShow = t >= lvl.glideStart + 0.06;
  const leftEntryVeil = (1 - gpBase) * 0.62;

  // Right Winning Tile glides CONTINUOUSLY from exact `(winStart.x, winStart.y, winStart.w, winStart.h)` -> `(718, baseCy, heroW, heroH)`!
  const targetRightCy = baseCy + floatR - 6 * rightActive;
  const rightCx = lerp(winStart.x, 718, gp);
  const rightCy = lerp(winStart.y, targetRightCy, gp);
  const rightW = lerp(winStart.w, heroW * slowZoom * impCuePop, gp);
  const rightH = lerp(winStart.h, heroH * slowZoom * impCuePop, gp);
  // Smoothly transition spotlight gold rim (`1.0` at `gp=0`) -> poised (`0.0` at `gp=1`) -> active cinnabar-gold (`rightActive`)!
  const rightGlow = Math.max((1 - gp) * 0.95, rightActive);

  const leftHl = lvl.level === 3 ? seg(t, lvl.tuHighlightStart, lvl.tuHighlightStart + (lvl.tuHighlightDur || 0.26)) : 0;
  const rightHl = seg(t, lvl.strokeStart, lvl.strokeStart + (lvl.strokeDur || 0.26));

  const rightSparkAges = [t - (lvl.strokeStart + 0.12)];
  if (lvl.impostorWord && Math.abs(lvl.impostorWord - lvl.strokeStart) > 0.35) {
    rightSparkAges.push(t - lvl.impostorWord);
  }

  const drawLeft = () => {
    if (!leftShow) return;
    drawMahjongTile(ctx, leftCx, leftCy, leftW, leftH, lvl.base.hanzi, {
      opacity: 1.0,
      dimVeil: leftEntryVeil,
      exactVeil: true,
      bossVeil: isBoss,
      glyphScale: 0.65,
      highlightProgress: leftHl,
      sparkBurstAge: lvl.level === 3 ? (t - (lvl.tuHighlightStart + 0.12)) : -1,
      heroGlow: leftActive,
      boardSheenOffset,
      time: t
    });
  };

  const drawRight = () => {
    drawMahjongTile(ctx, rightCx, rightCy, rightW, rightH, lvl.impostor.hanzi, {
      opacity: 1.0,
      glyphScale: 0.65,
      highlightProgress: rightHl,
      sparkBurstAges: rightSparkAges,
      heroGlow: rightGlow,
      rimColor: rightActive > 0.5 ? '#FF785A' : '#F7C654',
      rimGlowColor: rightActive > 0.5 ? 'rgba(255, 106, 78, 0.85)' : 'rgba(247, 198, 84, 0.82)',
      boardSheenOffset,
      time: t
    });
  };

  // While gliding (`gp < 0.85`) or when right side is active, keep winning tile in front!
  if (gp < 0.85 || rightActive >= 0.5) {
    drawLeft();
    drawRight();
  } else {
    drawRight();
    drawLeft();
  }

  // Direct Bold Typography Pedestal Beneath Each Hero Tile (`y = 874..1102px`, `x = 180..900`, `cx = 540`)
  if (uiAlpha > 0.01) {
    const pedX = 180, pedY = 874 + (1 - uiAlpha) * 16, pedW = 720, pedH = 228;
    ctx.save();
    ctx.globalAlpha *= uiAlpha;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.60)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    const pg = ctx.createLinearGradient(pedX, pedY, pedX, pedY + pedH);
    pg.addColorStop(0, isBoss ? 'rgba(44, 12, 19, 0.90)' : 'rgba(12, 36, 40, 0.88)');
    pg.addColorStop(1, isBoss ? 'rgba(22, 6, 10, 0.92)' : 'rgba(6, 20, 23, 0.90)');
    ctx.fillStyle = pg;
    roundRectPath(ctx, pedX, pedY, pedW, pedH, 28);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = isBoss ? 'rgba(255, 126, 98, 0.64)' : 'rgba(240, 189, 86, 0.62)';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, pedX, pedY, pedW, pedH, 28);
    ctx.stroke();

    const leftWordAlpha = lerp(0.68, 1.0, 1 - switchP);
    ctx.save();
    ctx.globalAlpha *= leftWordAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 56px ${FONTS.latin}`;
    ctx.fillStyle = (1 - switchP) > 0.5 ? '#FFFFFF' : PAL.warmIvoryGloss;
    ctx.fillText(lvl.base.pinyin, 360, pedY + 76);

    ctx.font = `800 40px ${FONTS.latin}`;
    ctx.fillStyle = (1 - switchP) > 0.5 ? '#FFE89E' : PAL.warmIvoryGloss;
    ctx.fillText(lvl.base.gloss, 360, pedY + 150);

    if ((1 - switchP) > 0.1) {
      const la = 1 - switchP;
      ctx.fillStyle = `rgba(247, 198, 84, ${(0.85 * la).toFixed(2)})`;
      roundRectPath(ctx, 360 - 72 * la, pedY + 194, 144 * la, 5, 2.5);
      ctx.fill();
    }
    ctx.restore();

    const arrowScale = 1 + 0.18 * Math.sin(clamp(rightActive * 1.25) * Math.PI);
    ctx.save();
    ctx.translate(540, pedY + 114);
    ctx.scale(arrowScale, arrowScale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 52px ${FONTS.latin}`;
    ctx.fillStyle = rightActive > 0.1 ? '#FFE89E' : 'rgba(240, 189, 86, 0.72)';
    ctx.shadowColor = 'rgba(247, 198, 84, 0.65)';
    ctx.shadowBlur = 10 * rightActive;
    ctx.fillText('→', 0, 0);
    ctx.restore();

    const rightWordAlpha = lerp(0.68, 1.0, rightActive);
    ctx.save();
    ctx.globalAlpha *= rightWordAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 56px ${FONTS.latin}`;
    ctx.fillStyle = rightActive > 0.5 ? '#FFFFFF' : PAL.warmIvoryGloss;
    ctx.fillText(lvl.impostor.pinyin, 720, pedY + 76);

    ctx.font = `800 40px ${FONTS.latin}`;
    ctx.fillStyle = rightActive > 0.5 ? '#FFB6A6' : PAL.warmIvoryGloss;
    ctx.fillText(lvl.impostor.gloss, 720, pedY + 150);

    if (rightActive > 0.1) {
      ctx.fillStyle = `rgba(255, 110, 84, ${(0.88 * rightActive).toFixed(2)})`;
      roundRectPath(ctx, 720 - 76 * rightActive, pedY + 194, 152 * rightActive, 5, 2.5);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  drawFullCanvasInsightBanner(ctx, t, lvl, uiAlpha);
}

/**
 * Renders Level 1, Level 2, or Level 3 Stage (ZERO bottom stepper bar anywhere!)
 */
function renderLevelStage(ctx, t, lvl) {
  const L = GRID_LAYOUTS[lvl.gridSize];
  const isBoss = Boolean(lvl.isBoss);
  const inReveal = t >= lvl.revealStart;
  const inGlide = t >= lvl.glideStart;

  const cd = getPostGoClockState(t, lvl);

  const scanDur = lvl.revealStart - lvl.scanStart;
  const scanProgress = clamp((t - lvl.scanStart) / scanDur);
  const scanTensionZoom = 1.0 + 0.045 * scanProgress + (isBoss && !inReveal ? 0.004 * cd.tickPop : 0);

  const dtScan = t - lvl.scanStart;
  const boardSheenOffset = -180 + ((t * 540) % 1950);

  let tremorX = 0, tremorY = 0;
  if (isBoss && !inReveal && t >= lvl.escalationStart) {
    const esc = seg(t, lvl.escalationStart, lvl.revealStart);
    tremorX = Math.sin(t * 78.0) * 1.8 * esc;
    tremorY = Math.cos(t * 91.0) * 1.8 * esc;
  }

  const spotInP = inReveal ? easeSpring(seg(t, lvl.revealStart, lvl.revealStart + 0.20), 1.12) : 0;
  // Non-impostor dimmed tiles dissolve smoothly to `0%` over the first `0.16s` of the tile-glide!
  const otherFadeP = inGlide ? easeOutCubic(seg(t, lvl.glideStart, lvl.glideStart + 0.16)) : 0;
  const gridNonImpAlpha = 1.0 - otherFadeP;

  const spotCamZoom = 1.060;
  const camZoom = inReveal
    ? lerp(scanTensionZoom, spotCamZoom, clamp(spotInP)) * lerp(1.0, 0.97, otherFadeP)
    : scanTensionZoom;

  const impPos = getTileCenter(lvl.gridSize, lvl.impostorRow, lvl.impostorCol);
  // Exact screen-space start box of the spotlighted winning tile when `t === lvl.glideStart` (`0.00px` jump!)
  const winStart = {
    x: SAFE.cx + (impPos.x - SAFE.cx) * spotCamZoom,
    y: L.boardCy + (impPos.y - L.boardCy) * spotCamZoom,
    w: L.tileW * spotCamZoom * 1.18,
    h: L.tileH * spotCamZoom * 1.18
  };

  if (gridNonImpAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha *= gridNonImpAlpha;

    const baseCenterX = SAFE.cx;
    const baseCenterY = L.boardCy;

    ctx.translate(baseCenterX + tremorX, baseCenterY + tremorY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-baseCenterX, -baseCenterY);

    drawBoardAmbientShadow(ctx, baseCenterX, baseCenterY, impPos.totalW, impPos.totalH, 1.0);

    if (isBoss && t >= lvl.scanStart && t < lvl.scanStart + 0.44) {
      const sp = seg(t, lvl.scanStart, lvl.scanStart + 0.44);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 118, 84, ${((1 - sp) * 0.82).toFixed(2)})`;
      ctx.lineWidth = 9 * (1 - sp) + 2;
      ctx.beginPath();
      ctx.arc(baseCenterX, baseCenterY, 60 + easeOutCubic(sp) * 280, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    if (!inReveal) {
      const maxDiag = (L.rows - 1) + (L.cols - 1);
      for (let r = 0; r < L.rows; r++) {
        for (let c = 0; c < L.cols; c++) {
          const pos = getTileCenter(lvl.gridSize, r, c);
          const ch = (r === lvl.impostorRow && c === lvl.impostorCol)
            ? lvl.impostor.hanzi
            : lvl.base.hanzi;

          let rotY = 0;
          let scale = 1;
          if (dtScan < lvl.flipWaveDur) {
            const diagFrac = (r + c) / Math.max(1, maxDiag);
            const delay = diagFrac * 0.11;
            const dur = 0.17;
            const fp = easeOutCubic(seg(dtScan, delay, delay + dur));
            if (lvl.level === 1) {
              rotY = (1 - fp) * (Math.PI * 0.25);
              scale = lerp(0.91, 1.0, easeSpring(fp, 1.16));
            } else {
              rotY = (1 - fp) * Math.PI;
              scale = 1 + 0.05 * Math.sin(fp * Math.PI);
            }
          }

          drawMahjongTile(ctx, pos.x, pos.y, L.tileW, L.tileH, ch, {
            rotY,
            scaleX: scale,
            scaleY: scale,
            opacity: 1,
            dimVeil: 0,
            heroGlow: 0,
            highlightProgress: 0,
            showSpark: false,
            boardSheenOffset,
            time: t
          });
        }
      }
    } else {
      // Spotlight Hold (`revealStart .. glideStart`) + non-impostor dissolve (`glideStart .. glideStart + 0.16s`)
      const holdP = easeOutCubic(clamp(seg(t, lvl.revealStart, lvl.revealStart + 0.16)));
      for (let r = 0; r < L.rows; r++) {
        for (let c = 0; c < L.cols; c++) {
          if (r === lvl.impostorRow && c === lvl.impostorCol) continue;
          const pos = getTileCenter(lvl.gridSize, r, c);
          drawMahjongTile(ctx, pos.x, pos.y, L.tileW, L.tileH, lvl.base.hanzi, {
            opacity: 1.0,
            dimVeil: 0.80 * holdP,
            exactVeil: true,
            bossVeil: isBoss,
            heroGlow: 0,
            highlightProgress: 0,
            showSpark: false,
            boardSheenOffset,
            time: t
          });
        }
      }

      // Draw spotlighted winning tile inside grid ONLY BEFORE `glideStart` (at `t >= glideStart`, it glides out seamlessly!)
      if (!inGlide) {
        const heroScale = 1 + 0.18 * clamp(spotInP);
        drawMahjongTile(ctx, impPos.x, impPos.y, L.tileW, L.tileH, lvl.impostor.hanzi, {
          scaleX: heroScale,
          scaleY: heroScale,
          opacity: 1.0,
          dimVeil: 0,
          heroGlow: holdP,
          highlightProgress: 0,
          showSpark: false,
          boardSheenOffset,
          time: t
        });

        const dtSpot = t - lvl.revealStart;
        const popW = L.tileW * heroScale;
        const popH = L.tileH * heroScale;
        const baseRad = Math.min(popW, popH) * 0.16;

        ctx.save();
        for (let k = 0; k < 2; k++) {
          const pulseAge = dtSpot - (0.02 + k * 0.17);
          if (pulseAge > 0 && pulseAge < 0.38) {
            const pp = pulseAge / 0.38;
            const expand = 3 + easeOutCubic(pp) * 15;
            ctx.strokeStyle = `rgba(255, 226, 132, ${((1 - pp) * 0.88).toFixed(2)})`;
            ctx.shadowColor = 'rgba(255, 200, 72, 0.72)';
            ctx.shadowBlur = 10 * (1 - pp);
            ctx.lineWidth = 4.2 * (1 - pp) + 1.4;
            roundRectPath(
              ctx,
              impPos.x - popW / 2 - expand,
              impPos.y - popH / 2 - expand - 2,
              popW + expand * 2,
              popH + expand * 2 + 6,
              baseRad + expand * 0.55
            );
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Scan-only lower-third fuse timer stays alive to `lvl.revealStart`, then exits cleanly (`ZERO` bottom stepper!)
  const scanExitP = seg(t, lvl.revealStart, lvl.revealStart + 0.08);
  const scanHudAlpha = 1 - easeInCubic(scanExitP);
  if (scanHudAlpha > 0.005) {
    drawIntegratedArcadeFuseBar(ctx, t, lvl, cd, scanHudAlpha);
  }

  // Continuous Tile-Glide Reveal Layer (`t >= lvl.glideStart`)
  if (inGlide) {
    renderContinuousGlideLuxuryReveal(ctx, t, lvl, winStart, boardSheenOffset);
  }

  const pillEnterP = easeOutCubic(seg(t, lvl.revealStart + 0.09, lvl.revealStart + 0.21));
  drawPureHeroHeader(ctx, t, {
    scanText: lvl.scanHeadline,
    scanSubPill: lvl.scanSubPill,
    scanFontSize: lvl.scanFontSize,
    scanAlpha: scanHudAlpha,
    compactText: lvl.compactHeadline,
    compactWidth: lvl.isBoss ? 344 : 312,
    compactFontSize: 38,
    pillAlpha: pillEnterP,
    isBoss
  });
}

/**
 * Helper for Climax Trophy Board rows (`[116x126 Mini Tile + 46px Pinyin / 36px Gloss]`)
 */
function drawClimaxWordUnit(ctx, unitCx, unitCy, word, tileOpts, glossColor) {
  const tileW = 114;
  const tileH = 124;
  const gap = 14;
  const maxTextW = 138;

  const pinyinFont = `800 46px ${FONTS.latin}`;
  const glossFont = `700 35px ${FONTS.latin}`;

  ctx.save();
  ctx.font = pinyinFont;
  const pw = ctx.measureText(word.pinyin).width;
  ctx.font = glossFont;
  const gw = ctx.measureText(word.gloss).width;
  const textW = Math.min(maxTextW, Math.max(pw, gw));

  const totalUnitW = tileW + gap + textW;
  const tileCx = unitCx - totalUnitW / 2 + tileW / 2;
  const textX = tileCx + tileW / 2 + gap;

  drawMahjongTile(ctx, tileCx, unitCy, tileW, tileH, word.hanzi, tileOpts);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = pinyinFont;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(word.pinyin, textX, unitCy - 5, maxTextW);

  ctx.font = glossFont;
  ctx.fillStyle = glossColor;
  ctx.fillText(word.gloss, textX, unitCy + 36, maxTextW);
  ctx.restore();
}

/**
 * SINGLE UNCLUTTERED `3.7s` CLIMAX FRAME (`20.3361 -> 24.0588s`, `<= 2` TEXT BLOCKS TOTAL!):
 * 1. Top Header (`y = 246..310px`): Crisp `40px` bold antique gold `6 WORDS UNLOCKED`
 * 2. Unified 3-Row Trophy Board (`y = 352..940px`, `x = 178..902`): Rapid `0.22s` staccato spring cascade (`20.34, 20.56, 20.78s`)
 * 3. ONE Uncluttered High-Impact Bottom Prompt (`y = 1005..1235px`, `x = 180..900`):
 *    Bold `54px` ivory `BEAT LEVEL 3?` directly above `48px` glowing gold `DROP 1, 2, OR 3`!
 * ZERO redundant `1/3 · 2/3 · 3/3` score cards, ZERO bottom stepper bar, ZERO emojis, ZERO app mention!
 */
function renderSingleClimaxFinale(ctx, t) {
  const P = PROJECT.payoff;
  const dt = Math.max(0, t - P.start);
  const enterP = easeSpring(seg(dt, 0, 0.18), 1.14);
  const boardSheenOffset = -180 + ((t * 540) % 1950);

  ctx.save();
  const sc = lerp(0.94, 1.0, enterP);
  ctx.translate(540, 750);
  ctx.scale(sc, sc);
  ctx.translate(-540, -750);

  // 1. Top Header (`y = 246..310px`): Crisp `40px` bold antique gold `6 WORDS UNLOCKED`
  drawPureHeroHeader(ctx, t, {
    scanAlpha: 0,
    compactText: '6 WORDS UNLOCKED',
    compactWidth: 520,
    compactY: 246,
    compactHeight: 64,
    compactFontSize: 40,
    compactColor: '#FFE89E',
    pillAlpha: 1.0,
    isBoss: false
  });

  // 2. Unified 3-Row Trophy Board (`y = 352..940px`, `h = 588px`, `x = 178..902`)
  const floatY = Math.sin(t * 2.6) * 2.0;
  const bx = SAFE.left;
  const bw = SAFE.width;
  const by = 352 + floatY;
  const bh = 588;
  const rowH = bh / 3; // 196px per row

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 9;
  const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
  bg.addColorStop(0, 'rgba(14, 40, 44, 0.96)');
  bg.addColorStop(0.5, 'rgba(9, 27, 30, 0.97)');
  bg.addColorStop(1, 'rgba(6, 18, 21, 0.97)');
  ctx.fillStyle = bg;
  roundRectPath(ctx, bx, by, bw, bh, 30);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(242, 194, 92, 0.74)';
  ctx.lineWidth = 2.8;
  roundRectPath(ctx, bx, by, bw, bh, 30);
  ctx.stroke();

  for (let d = 1; d <= 2; d++) {
    const divY = Math.round(by + d * rowH) + 0.5;
    const dg = ctx.createLinearGradient(bx + 32, divY, bx + bw - 32, divY);
    dg.addColorStop(0, 'rgba(240, 189, 86, 0)');
    dg.addColorStop(0.18, 'rgba(240, 189, 86, 0.38)');
    dg.addColorStop(0.82, 'rgba(240, 189, 86, 0.38)');
    dg.addColorStop(1, 'rgba(240, 189, 86, 0)');
    ctx.strokeStyle = dg;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(bx + 32, divY);
    ctx.lineTo(bx + bw - 32, divY);
    ctx.stroke();
  }

  const rows = [
    {
      tPop: P.rowPopTimes[0],
      left: { hanzi: '木', pinyin: 'mù', gloss: 'Tree', hl: 0 },
      right: { hanzi: '本', pinyin: 'běn', gloss: 'Root', hl: 1 }
    },
    {
      tPop: P.rowPopTimes[1],
      left: { hanzi: '王', pinyin: 'wáng', gloss: 'King', hl: 0 },
      right: { hanzi: '玉', pinyin: 'yù', gloss: 'Jade', hl: 1 }
    },
    {
      tPop: P.rowPopTimes[2],
      left: { hanzi: '土', pinyin: 'tǔ', gloss: 'Earth', hl: 1 },
      right: { hanzi: '士', pinyin: 'shì', gloss: 'Warrior', hl: 1 }
    }
  ];

  rows.forEach((row, idx) => {
    const rcy = by + (idx + 0.5) * rowH;

    if (t < row.tPop - 0.002) {
      ctx.save();
      ctx.strokeStyle = 'rgba(240, 189, 86, 0.14)';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, bx + 28, rcy - 68, bw - 56, 136, 20);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const popP = easeSpring(seg(t, row.tPop, row.tPop + 0.18), 1.22);
    const traceP = seg(t, row.tPop + 0.01, row.tPop + 0.22);
    const clackPulse = pulseDecay(t - row.tPop, 0.025, 0.22);

    const rowScale = lerp(0.86, 1.0, popP) * (1 + 0.018 * clackPulse);
    const rowAlpha = clamp(seg(t, row.tPop, row.tPop + 0.07));

    ctx.save();
    ctx.globalAlpha *= rowAlpha;
    ctx.translate(540, rcy);
    ctx.scale(rowScale, rowScale);
    ctx.translate(-540, -rcy);

    drawClimaxWordUnit(ctx, 348, rcy, row.left, {
      glyphScale: 0.68,
      highlightProgress: row.left.hl * traceP,
      heroGlow: row.left.hl ? (0.55 * traceP) : (0.28 * clackPulse),
      showSpark: false,
      boardSheenOffset,
      time: t
    }, row.left.hl ? '#FFE494' : PAL.warmIvoryGloss);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 42px ${FONTS.latin}`;
    ctx.fillStyle = PAL.goldLight;
    ctx.fillText('→', 540, rcy);

    drawClimaxWordUnit(ctx, 732, rcy, row.right, {
      glyphScale: 0.68,
      highlightProgress: row.right.hl * traceP,
      sparkBurstAge: t - (row.tPop + 0.12),
      heroGlow: 0.68 * traceP + 0.22 * clackPulse,
      rimColor: '#FF785A',
      rimGlowColor: 'rgba(255, 102, 76, 0.78)',
      showSpark: true,
      boardSheenOffset,
      time: t
    }, '#FFB6A6');

    ctx.restore();
  });

  // 3. ONE Uncluttered High-Impact Bottom Prompt (`y = 1005..1235px`, `x = 180..900`, `cx = 540`):
  //    Bold `54px` ivory `BEAT LEVEL 3?` directly above `48px` glowing gold `DROP 1, 2, OR 3`!
  const px = 190, py = 1005, pw = 700, ph = 230;
  let dropPulse = pulseDecay(t - P.ctaPromptIn, 0.04, 0.28) * 0.8;
  for (const dpT of P.dropPulses) {
    dropPulse = Math.max(dropPulse, pulseDecay(t - dpT, 0.03, 0.24));
  }

  ctx.save();
  const promptScale = 1 + 0.024 * dropPulse;
  ctx.translate(540, py + ph / 2);
  ctx.scale(promptScale, promptScale);
  ctx.translate(-540, -(py + ph / 2));

  ctx.save();
  ctx.shadowColor = dropPulse > 0.15
    ? `rgba(248, 200, 88, ${(0.30 + 0.35 * dropPulse).toFixed(2)})`
    : 'rgba(0, 0, 0, 0.70)';
  ctx.shadowBlur = 24 + 10 * dropPulse;
  ctx.shadowOffsetY = 8;
  const pg = ctx.createLinearGradient(px, py, px, py + ph);
  pg.addColorStop(0, '#163C41');
  pg.addColorStop(1, '#091B1E');
  ctx.fillStyle = pg;
  roundRectPath(ctx, px, py, pw, ph, 30);
  ctx.fill();
  ctx.restore();

  // Subtle travelling golden shimmer across the prompt on `"Drop one, two, or three!"` (`22.4–23.9s`)
  if (t >= 22.40) {
    ctx.save();
    roundRectPath(ctx, px, py, pw, ph, 30);
    ctx.clip();
    const sweepP = seg(t, 22.50, 23.90);
    const sx = lerp(px - 120, px + pw + 120, sweepP);
    const sg = ctx.createLinearGradient(sx - 130, py, sx + 130, py + ph);
    sg.addColorStop(0, 'rgba(255, 236, 160, 0)');
    sg.addColorStop(0.5, 'rgba(255, 238, 170, 0.18)');
    sg.addColorStop(1, 'rgba(255, 236, 160, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();
  }

  ctx.strokeStyle = dropPulse > 0.2 ? '#FFF0B5' : PAL.goldLight;
  ctx.lineWidth = 3.0 + 1.0 * dropPulse;
  roundRectPath(ctx, px, py, pw, ph, 30);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 10;
  ctx.font = `900 54px ${FONTS.latin}`;
  ctx.fillStyle = '#FFFDF8';
  ctx.fillText('BEAT LEVEL 3?', 540, py + 78, pw - 40);

  ctx.font = `900 48px ${FONTS.latin}`;
  ctx.fillStyle = dropPulse > 0.2 ? '#FFF3B0' : '#FFE484';
  ctx.shadowColor = 'rgba(247, 194, 68, 0.55)';
  ctx.shadowBlur = 12 + 8 * dropPulse;
  ctx.fillText('DROP 1, 2, OR 3', 540, py + 156, pw - 40);
  ctx.shadowBlur = 0;

  ctx.restore();
  ctx.restore();
}

/**
 * Master Scene Director for timestamp `t` (`0.000s .. 24.059s`)
 */
function renderSceneAt(ctx, t) {
  const L1 = PROJECT.levels[1];
  const L2 = PROJECT.levels[2];
  const L3 = PROJECT.levels[3];
  const P = PROJECT.payoff;

  let bossAmt = 0;
  let bossTickPulse = 0;
  let bossEscalation = 0;
  const activeLv = t < L1.revealEnd ? L1 : (t < L2.revealEnd ? L2 : (t < L3.revealEnd ? L3 : null));

  const tickRipples = [];
  if (activeLv) {
    activeLv.ticks.forEach(tickT => {
      const rp = (t - tickT) / 0.68;
      if (rp >= 0 && rp <= 1) tickRipples.push(rp);
    });
  }

  if (t >= L3.scanStart && t < P.start) {
    bossAmt = easeOutCubic(seg(t, L3.scanStart, L3.scanStart + 0.30));
    for (const tickT of L3.ticks) {
      if (t >= tickT && t < L3.revealStart) {
        bossTickPulse = Math.max(bossTickPulse, pulseDecay(t - tickT, 0.02, 0.28));
      }
    }
    if (t >= L3.escalationStart && t < L3.revealStart) {
      bossEscalation = seg(t, L3.escalationStart, L3.revealStart);
    }
  } else if (t >= P.start && t < P.start + 0.18) {
    bossAmt = 1 - easeOutCubic(seg(t, P.start, P.start + 0.18));
  }

  drawTableBackground(ctx, t, bossAmt, bossTickPulse, tickRipples, bossEscalation);

  if (t < L1.revealEnd) {
    renderLevelStage(ctx, t, L1);
  } else if (t < L2.revealEnd) {
    renderLevelStage(ctx, t, L2);
  } else if (t < L3.revealEnd) {
    renderLevelStage(ctx, t, L3);
  } else {
    renderSingleClimaxFinale(ctx, t);
  }

  ctx.drawImage(GRAIN_CACHE, 0, 0);
}
