// HarryPotterStageScene.ts
// Animated Top Stage for the Kanshu Book Walkthrough ("Harry Potter in Chinese: Literal vs. Real")
// Starts immediately at Frame 0 (0:00.0) in full motion to eliminate 0:01 scroll-away drop-offs.

import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  hash,
  lerp,
} from '../decode_challenge/MorphEngine';
import { drawEnergyShockwave } from '../decode_challenge/PictographActors';

export function drawHarryPotterStageScene(ctx: CanvasRenderingContext2D, frame: number) {
  const stageLeft = 44;
  const stageTop = 122;
  const stageW = 992;
  const stageH = 780;
  const cx = stageLeft + stageW / 2;
  const cy = stageTop + stageH / 2 + 25;

  // Key transition frames synced to hp_narration_alignment.json:
  // f508 (8.47s): Tap 1 -> "麻瓜" (Numb Melon -> Muggle)
  // f814 (13.58s): Tap 2 -> "马上" (On a Horse -> Immediately)
  // f981 (16.36s): Tap 3 -> "东西" (East-West -> Things)
  // f1166 (19.44s): Tap 4 -> Full Sentence Offline AI Breakdown
  const tMuggle = easeOutBack(clamp((frame - 508) / 28), 1.35);
  const tImmediate = easeOutBack(clamp((frame - 814) / 28), 1.35);
  const tThings = easeOutBack(clamp((frame - 981) / 28), 1.35);
  const tFullScene = easeInOutCubic(clamp((frame - 1166) / 34));

  ctx.save();

  // ==========================================================================
  // 1. STAGE CARD FRAME & WARM MAGIC-ALLEY STORYBOOK BACKDROP
  // ==========================================================================
  ctx.beginPath();
  ctx.roundRect(stageLeft, stageTop, stageW, stageH, 36);
  ctx.clip();

  // Rich enchanted evening sky gradient (Warm amber-violet when decoded, whimsical teal-indigo in literal mode)
  const skyGrad = ctx.createLinearGradient(cx, stageTop, cx, stageTop + stageH);
  skyGrad.addColorStop(0, tFullScene > 0.5 ? '#1E1B4B' : '#172554');
  skyGrad.addColorStop(0.55, '#312E81');
  skyGrad.addColorStop(1, '#4C1D95');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(stageLeft, stageTop, stageW, stageH);

  // Warm golden streetlamp glow in center stage
  const lampGlow = ctx.createRadialGradient(cx, cy - 30, 30, cx, cy - 30, 460);
  lampGlow.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
  lampGlow.addColorStop(0.55, 'rgba(245, 158, 11, 0.12)');
  lampGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(stageLeft, stageTop, stageW, stageH);

  // Enchanted Diagon-style gabled roof silhouettes in background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.beginPath();
  ctx.moveTo(stageLeft, stageTop + stageH);
  ctx.lineTo(stageLeft, stageTop + 420);
  ctx.lineTo(stageLeft + 115, stageTop + 290);
  ctx.lineTo(stageLeft + 220, stageTop + 410);
  ctx.lineTo(stageLeft + 330, stageTop + 260);
  ctx.lineTo(stageLeft + 440, stageTop + 430);
  ctx.lineTo(stageLeft + 680, stageTop + 430);
  ctx.lineTo(stageLeft + 785, stageTop + 275);
  ctx.lineTo(stageLeft + 895, stageTop + 400);
  ctx.lineTo(stageLeft + 960, stageTop + 310);
  ctx.lineTo(stageLeft + stageW, stageTop + 395);
  ctx.lineTo(stageLeft + stageW, stageTop + stageH);
  ctx.closePath();
  ctx.fill();

  // Glowing cottage windows in silhouettes
  ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
  for (const [wx, wy] of [
    [stageLeft + 100, stageTop + 365],
    [stageLeft + 315, stageTop + 340],
    [stageLeft + 770, stageTop + 350],
    [stageLeft + 935, stageTop + 365],
  ]) {
    ctx.beginPath();
    ctx.roundRect(wx, wy, 26, 36, 6);
    ctx.fill();
  }

  // Cobblestone alley floor at bottom of stage
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.ellipse(cx, stageTop + stageH + 35, 620, 155, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, stageTop + stageH + 35, 590, 145, 0, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Floating magic sparkles
  for (let i = 0; i < 20; i++) {
    const sx = stageLeft + 50 + ((hash(i * 19) * 890 + frame * (0.4 + hash(i * 7) * 0.5)) % 890);
    const sy = stageTop + 90 + hash(i * 37) * 520 + Math.sin(frame * 0.06 + i) * 14;
    const r = 2 + hash(i * 53) * 3.5;
    ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#38BDF8';
    ctx.globalAlpha = 0.35 + 0.45 * Math.sin(frame * 0.08 + i);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // ==========================================================================
  // 2. KINETIC SPEED-LINES WHEN "马上 (IMMEDIATELY)" IS TAPPED (f814+)
  // ==========================================================================
  if (tImmediate > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(tImmediate) * (tFullScene > 0.5 ? 0.35 : 0.75);
    ctx.strokeStyle = '#FBBF24';
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const ly = stageTop + 210 + i * 38;
      const len = 140 + (i % 3) * 90;
      const lx = stageLeft + ((frame * 28 + i * 173) % (stageW + 200)) - 100;
      ctx.lineWidth = i % 2 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - len, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 3. HORSE ("马上" LITERAL) vs. HIGH-SPEED DASH ("马上" = IMMEDIATELY)
  // ==========================================================================
  const gallopPhase = frame * 0.28;
  const horseBob = (1 - clamp(tImmediate)) * Math.sin(gallopPhase) * 16;
  const horsePitch = (1 - clamp(tImmediate)) * Math.cos(gallopPhase) * 0.07;

  // Draw the Galloping Chestnut Horse before tImmediate completes
  const horseAlpha = 1 - clamp(tImmediate / 0.75);
  if (horseAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = horseAlpha;
    ctx.translate(cx - 25, cy + 125 + horseBob);
    ctx.rotate(horsePitch);

    //Galloping legs (4 articulated legs)
    const legSwing = Math.sin(gallopPhase) * 42;
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Back left leg
    ctx.moveTo(-115, 25);
    ctx.lineTo(-155 - legSwing, 125);
    // Front left leg
    ctx.moveTo(95, 20);
    ctx.lineTo(145 + legSwing, 115);
    ctx.stroke();

    ctx.strokeStyle = '#9A3412';
    ctx.beginPath();
    // Back right leg
    ctx.moveTo(-95, 25);
    ctx.lineTo(-115 + legSwing * 0.8, 130);
    // Front right leg
    ctx.moveTo(110, 20);
    ctx.lineTo(175 - legSwing * 0.8, 105);
    ctx.stroke();

    // Flowing horse tail
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.moveTo(-135, -25);
    ctx.quadraticCurveTo(-235, -55 + legSwing * 0.4, -245, 25);
    ctx.quadraticCurveTo(-185, 35, -135, 5);
    ctx.closePath();
    ctx.fill();

    // Horse body barrel
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-145, -48, 275, 96, 46);
    ctx.fill();
    ctx.stroke();

    // Saddle blanket
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-55, -52, 110, 56, 14);
    ctx.fill();
    ctx.stroke();

    // Horse neck & head
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(85, -25);
    ctx.lineTo(145, -135);
    ctx.lineTo(215, -105);
    ctx.lineTo(195, -65);
    ctx.lineTo(145, -75);
    ctx.lineTo(125, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Horse mane & eye
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.moveTo(85, -35);
    ctx.quadraticCurveTo(105, -105, 145, -138);
    ctx.lineTo(130, -75);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(162, -108, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(164, -108, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==========================================================================
  // 4. PROTAGONIST: LITERAL "NUMB MELON (麻瓜)" -> REAL "MUGGLE (麻瓜)"
  // ==========================================================================
  const actorX = cx - 25 + (tImmediate > 0.1 ? Math.sin(frame * 0.25) * 10 : 0);
  const actorY = lerp(cy - 15 + horseBob, cy + 55, clamp(tImmediate));

  // 4A. Literal Green Striped Watermelon/Melon Character ("麻瓜 = Numb Melon") [Frames 0 - 525]
  const melonAlpha = 1 - clamp(tMuggle / 0.65);
  if (melonAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = melonAlpha;
    ctx.translate(actorX, actorY);
    ctx.rotate(horsePitch * 0.8);

    // Little cartoon arms & legs riding the horse
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Legs gripping saddle
    ctx.moveTo(-35, 95);
    ctx.lineTo(-55, 155);
    ctx.moveTo(35, 95);
    ctx.lineTo(55, 155);
    ctx.stroke();

    // Big Plump Green Melon Body
    const melonGrad = ctx.createRadialGradient(-25, -25, 15, 0, 0, 125);
    melonGrad.addColorStop(0, '#4ADE80');
    melonGrad.addColorStop(0.7, '#16A34A');
    melonGrad.addColorStop(1, '#14532D');
    ctx.fillStyle = melonGrad;
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(22, 163, 74, 0.45)';
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.ellipse(0, 0, 105, 118, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Dark green vertical melon stripes
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 10;
    for (const sx of [-58, -20, 20, 58]) {
      ctx.beginPath();
      ctx.moveTo(sx * 0.5, -110);
      ctx.quadraticCurveTo(sx * 1.35, 0, sx * 0.5, 110);
      ctx.stroke();
    }

    // "Numb / Dizzy" electric tingle sparks around the Numb Melon (麻 = numb/tingling!)
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      const a = frame * 0.12 + (i * Math.PI) / 2;
      const zx = Math.cos(a) * 132;
      const zy = Math.sin(a) * 125;
      ctx.beginPath();
      ctx.moveTo(zx - 10, zy - 8);
      ctx.lineTo(zx + 4, zy - 2);
      ctx.lineTo(zx - 4, zy + 6);
      ctx.lineTo(zx + 10, zy + 10);
      ctx.stroke();
    }

    // Big startled cartoon eyes on the Melon
    for (const ex of [-34, 34]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ex, -15, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Jittery startled pupils
      const px = Math.sin(frame * 0.35) * 4;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(ex + px, -15, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + px - 4, -19, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wavy "numb/startled" mouth
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-28, 32);
    ctx.quadraticCurveTo(-14, 20, 0, 32);
    ctx.quadraticCurveTo(14, 44, 28, 32);
    ctx.stroke();

    // Cute British Bowler Hat perched on top of the Melon!
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -112, 78, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -115, 52, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // 4B. Real Decoded Character: Startled British Muggle in Trenchcoat ("麻瓜 = Muggle!") [Frames 515+]
  const muggleAlpha = clamp((tMuggle - 0.25) / 0.65);
  if (muggleAlpha > 0.01) {
    const mScale = lerp(0.75, 1.0, easeOutBack(muggleAlpha, 1.4));
    ctx.save();
    ctx.globalAlpha = muggleAlpha;
    ctx.translate(actorX, actorY);
    ctx.scale(mScale, mScale);

    // Legs (running fast once 马上 is tapped!)
    const runSwing = tImmediate > 0.1 ? Math.sin(frame * 0.38) * 38 : 0;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, 95);
    ctx.lineTo(-42 - runSwing, 195);
    ctx.moveTo(24, 95);
    ctx.lineTo(42 + runSwing, 195);
    ctx.stroke();

    // Tan British Muggle Trenchcoat
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-58, -45);
    ctx.lineTo(58, -45);
    ctx.lineTo(78, 115);
    ctx.lineTo(-78, 115);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shirt & Red Tie
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(-22, -45);
    ctx.lineTo(22, -45);
    ctx.lineTo(0, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-6, -35);
    ctx.lineTo(6, -35);
    ctx.lineTo(10, 28);
    ctx.lineTo(0, 42);
    ctx.lineTo(-10, 28);
    ctx.closePath();
    ctx.fill();

    // Trenchcoat lapels
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -45);
    ctx.lineTo(-42, 25);
    ctx.lineTo(-12, 35);
    ctx.moveTo(24, -45);
    ctx.lineTo(42, 25);
    ctx.lineTo(12, 35);
    ctx.stroke();

    // Muggle Head (Startled expression - 吃了一惊!)
    ctx.fillStyle = '#FDE68A';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-48, -135, 96, 94, 42);
    ctx.fill();
    ctx.stroke();

    // Wide startled eyes looking at the floating magic wand
    for (const ex of [-20, 20]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(ex, -92, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(ex - 3, -94, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neat mustache & "O" startled gasp mouth (吃了一惊!)
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.ellipse(-12, -68, 14, 5, -0.15, 0, Math.PI * 2);
    ctx.ellipse(12, -68, 14, 5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, -55, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Classic British Bowler Hat
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -132, 68, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -135, 45, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Startled shock rays ("吃了一惊 = Startled!")
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4;
    for (const a of [-2.4, -1.9, -1.2, -0.7]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 78, -110 + Math.sin(a) * 78);
      ctx.lineTo(Math.cos(a) * 104, -110 + Math.sin(a) * 104);
      ctx.stroke();
    }

    // Muggle Arms & Hands (Reaching out to hold the prop, then pulling it inside coat at f1190+!)
    const armHide = easeInOutCubic(clamp((frame - 1190) / 55));
    const rightHandX = lerp(118, 36, armHide);
    const rightHandY = lerp(5, 18, armHide);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Left arm raised in startled defense toward the magic wand
    ctx.moveTo(-54, -22);
    ctx.quadraticCurveTo(-92, -38, -98, -72);
    // Right arm holding/hiding the parcel
    ctx.moveTo(54, -18);
    ctx.quadraticCurveTo(lerp(92, 74, armHide), 22, rightHandX, rightHandY);
    ctx.stroke();

    // Left Hand
    ctx.fillStyle = '#FDE68A';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-98, -74, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Right Hand
    ctx.beginPath();
    ctx.arc(rightHandX, rightHandY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 5. OBJECT IN HAND: LITERAL "E ↔ W COMPASS (东西)" -> REAL "THINGS (东西)" HIDDEN AWAY
  // ==========================================================================
  // As Full Sentence decodes ("把东西藏起来 = hid the things away"), the parcel tucks toward the Muggle's coat!
  const hideProgress = easeInOutCubic(clamp((frame - 1190) / 55));
  const propX = lerp(actorX + 165, actorX + 52, hideProgress);
  const propY = lerp(actorY - 5, actorY + 18, hideProgress);
  const propScale = lerp(1.0, 0.68, hideProgress);
  const propAlpha = 1;

  // 5A. Literal "East-West" Directional Signpost/Compass ("东西 = East & West?!") [Frames 0 - 995]
  const compassAlpha = (1 - clamp(tThings / 0.65)) * propAlpha;
  if (compassAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = compassAlpha;
    ctx.translate(propX, propY + horseBob * 0.6);
    ctx.rotate(Math.sin(frame * 0.14) * 0.12);

    // Compass dial
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Horizontal East <-> West glowing arrow
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-62, 0);
    ctx.lineTo(-36, -18);
    ctx.lineTo(-36, -7);
    ctx.lineTo(36, -7);
    ctx.lineTo(36, -18);
    ctx.lineTo(62, 0);
    ctx.lineTo(36, 18);
    ctx.lineTo(36, 7);
    ctx.lineTo(-36, 7);
    ctx.lineTo(-36, 18);
    ctx.closePath();
    ctx.fill();

    // W (西) and E (东) labels
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('西 W', -32, -26);
    ctx.fillText('东 E', 32, -26);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '800 20px "Inter", sans-serif';
    ctx.fillText('EAST • WEST', 0, 44);

    ctx.restore();
  }

  // 5B. Real Decoded Object: Glowing Magical Parcel & Scroll ("东西 = Things!") [Frames 985+]
  const parcelAlpha = clamp((tThings - 0.25) / 0.65) * propAlpha;
  if (parcelAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = parcelAlpha;
    ctx.translate(propX, propY);
    ctx.scale(
      propScale * easeOutBack(clamp((tThings - 0.2) / 0.7), 1.35),
      propScale * easeOutBack(clamp((tThings - 0.2) / 0.7), 1.35)
    );

    // Glowing mystery parcel box tied with golden ribbon + rolled spell scroll
    ctx.fillStyle = '#7C2D12';
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.65)';
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.roundRect(-56, -42, 112, 88, 16);
    ctx.fill();
    ctx.stroke();

    // Golden ribbon cross + bow
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(-10, -42, 20, 88);
    ctx.fillRect(-56, -8, 112, 16);

    // Rolled parchment scroll sticking out of top
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-42, -68, 84, 28, 14);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 6. FLOATING WIZARD WAND ON LEFT (Triggers the Muggle's "吃了一惊 / Startled!")
  // ==========================================================================
  ctx.save();
  const wandY = cy - 95 + Math.sin(frame * 0.11) * 14;
  ctx.translate(stageLeft + 165, wandY);
  ctx.rotate(-0.35 + Math.sin(frame * 0.08) * 0.08);

  // Wand shaft
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-75, 45);
  ctx.lineTo(55, -35);
  ctx.stroke();

  // Wand tip golden starlight burst
  ctx.fillStyle = '#FEF08A';
  ctx.shadowColor = '#FBBF24';
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(62, -40, 14 + Math.sin(frame * 0.3) * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ==========================================================================
  // 7. SHOCKWAVES ON EACH KANSHU TAP (f508, f814, f981, f1166)
  // ==========================================================================
  if (frame >= 508 && frame <= 542) {
    drawEnergyShockwave(ctx, actorX, actorY, (frame - 508) / 34, '#34D399', 260);
  }
  if (frame >= 814 && frame <= 848) {
    drawEnergyShockwave(ctx, actorX, actorY + 60, (frame - 814) / 34, '#FBBF24', 280);
  }
  if (frame >= 981 && frame <= 1015) {
    drawEnergyShockwave(ctx, propX, propY, (frame - 981) / 34, '#38BDF8', 240);
  }
  if (frame >= 1166 && frame <= 1206) {
    drawEnergyShockwave(ctx, cx, cy, (frame - 1166) / 40, '#F59E0B', 420);
  }

  // ==========================================================================
  // 8. TOP STAGE PROGRESSIVE STATUS BANNER (Updates LIVE on every Kanshu tap!)
  // ==========================================================================
  ctx.save();
  const isAllDecoded = frame >= 1166;
  const anyDecoded = frame >= 508;
  ctx.fillStyle = isAllDecoded
    ? 'rgba(6, 78, 59, 0.94)'
    : anyDecoded
    ? 'rgba(15, 23, 42, 0.94)'
    : 'rgba(15, 23, 42, 0.90)';
  ctx.strokeStyle = isAllDecoded ? '#34D399' : anyDecoded ? '#38BDF8' : '#F59E0B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(stageLeft + 28, stageTop + 20, stageW - 56, 118, 24);
  ctx.fill();
  ctx.stroke();

  let bannerLabel = 'WORD-FOR-WORD LITERAL TRANSLATION (CHAOS MODE):';
  let topQuote = '"That [numb melon] [got on a horse] & hid [East and West]?!"';
  if (frame >= 1166) {
    bannerLabel = 'KANSHU OFFLINE AI — FULL SENTENCE UNLOCKED:';
    topQuote = '"The Muggle was startled & immediately hid the things!"';
  } else if (frame >= 981) {
    bannerLabel = 'KANSHU WORD TAP (3/3 WORDS DECODED):';
    topQuote = '"That [MUGGLE] [IMMEDIATELY] hid [THE THINGS]!"';
  } else if (frame >= 814) {
    bannerLabel = 'KANSHU WORD TAP (2/3 WORDS DECODED):';
    topQuote = '"That [MUGGLE] [IMMEDIATELY] hid [East and West]?!"';
  } else if (frame >= 508) {
    bannerLabel = 'KANSHU WORD TAP (1/3 WORDS DECODED):';
    topQuote = '"That [MUGGLE] [got on a horse] & hid [East and West]?!"';
  }

  ctx.textAlign = 'center';
  ctx.font = '800 21px "Inter", sans-serif';
  ctx.fillStyle = isAllDecoded ? '#6EE7B7' : anyDecoded ? '#38BDF8' : '#FBBF24';
  ctx.fillText(bannerLabel, cx, stageTop + 56);

  ctx.font = '900 31px "Inter", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(topQuote, cx, stageTop + 106);
  ctx.restore();

  // Floating Mini Concept Pills along bottom of Top Stage showing live decoded status of the 3 words (No monochrome emojis!)
  const pills = [
    {
      hanzi: '麻瓜',
      literal: 'Numb Melon',
      real: 'Muggle',
      unlocked: frame >= 508,
      x: stageLeft + 185,
      color: '#34D399',
    },
    {
      hanzi: '马上',
      literal: 'On a Horse',
      real: 'Immediately',
      unlocked: frame >= 814,
      x: cx,
      color: '#FBBF24',
    },
    {
      hanzi: '东西',
      literal: 'East & West',
      real: 'Things / Stuff',
      unlocked: frame >= 981,
      x: stageLeft + stageW - 185,
      color: '#38BDF8',
    },
  ];

  for (const p of pills) {
    ctx.save();
    ctx.translate(p.x, stageTop + stageH - 52);
    ctx.fillStyle = p.unlocked ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = p.unlocked ? p.color : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = p.unlocked ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(-146, -32, 292, 64, 18);
    ctx.fill();
    ctx.stroke();

    // Status dot on left of pill
    ctx.fillStyle = p.unlocked ? p.color : '#EF4444';
    ctx.beginPath();
    ctx.arc(-118, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = '900 22px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillStyle = p.unlocked ? p.color : '#E2E8F0';
    ctx.fillText(`${p.hanzi} = ${p.unlocked ? p.real : p.literal}`, 10, 8);
    ctx.restore();
  }

  // Outer Stage Border
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(stageLeft, stageTop, stageW, stageH, 36);
  ctx.stroke();

  ctx.restore();
}
