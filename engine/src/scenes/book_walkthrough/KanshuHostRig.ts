// KanshuHostRig.ts
// Studio-Grade 2D Animated Scholar-Wizard Host Character Rig for Kanshu Book Walkthroughs
// Features:
// - Warm peach-ivory shaded face with sculpted nose bridge, ears, and cheek blush
// - Multi-layered dark-espresso tousled hair with individual locks and golden rim light
// - Expressive anime/editorial eyes with upper/lower lashes, warm amber-brown iris gradient, and pupil tracking
// - Round gold-rimmed spectacles with animated lens reflection
// - Hand holding a glowing Kanshu stylus/wand in the corner + a floating tactile tap-cursor & magic arc
//   that taps words on the Kanshu page without stretching a long arm across the text!

import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp } from '../decode_challenge/MorphEngine';

export type HostExpression = 'shocked_hook' | 'smirk_point' | 'aha_explain' | 'mind_blown' | 'proud_cta';

export interface HostTargetTap {
  x: number;
  y: number;
  tapFrame: number;
  active: boolean;
}

export function drawExpressiveHostCharacter(
  ctx: CanvasRenderingContext2D,
  frame: number,
  isSpeaking: boolean,
  expression: HostExpression,
  tapTarget: HostTargetTap | null
) {
  const baseX = 905;
  const baseY = 1585;

  const breath = Math.sin(frame * 0.08) * 4;
  const speakBounce = isSpeaking ? Math.abs(Math.sin(frame * 0.36)) * -6 : 0;
  const headTilt =
    expression === 'shocked_hook'
      ? Math.sin(frame * 0.14) * 0.06 - 0.05
      : expression === 'smirk_point'
      ? -0.07
      : expression === 'aha_explain'
      ? 0.06
      : expression === 'mind_blown'
      ? Math.sin(frame * 0.18) * 0.05
      : -0.03;

  ctx.save();

  // ==========================================================================
  // 1. FLOATING TACTILE TAP CURSOR & GOLDEN WAND ARC ON THE KANSHU PAGE
  // ==========================================================================
  const wandTipX = baseX - 118;
  const wandTipY = baseY - 108 + breath;

  if (tapTarget && tapTarget.active) {
    const dt = frame - tapTarget.tapFrame;
    const travelP = easeInOutCubic(clamp((dt + 14) / 14));
    const fadeOut = 1 - clamp((dt - 28) / 14);

    if (fadeOut > 0.01) {
      const curX = lerp(wandTipX, tapTarget.x, travelP);
      const curY = lerp(wandTipY, tapTarget.y + 12, travelP);
      const pressScale =
        dt >= -2 && dt <= 8
          ? 1 - 0.18 * Math.sin(clamp((dt + 2) / 10) * Math.PI)
          : 1;

      // Golden magic arc connecting host's wand to the tapped word
      ctx.save();
      ctx.globalAlpha = fadeOut * 0.65;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(wandTipX, wandTipY);
      ctx.quadraticCurveTo(
        (wandTipX + curX) * 0.5,
        Math.min(wandTipY, curY) - 65,
        curX,
        curY
      );
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Expanding golden touch ripple on the word at tapFrame
      if (dt >= 0 && dt <= 28) {
        const rp = dt / 28;
        ctx.save();
        ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - rp) * 0.95})`;
        ctx.fillStyle = `rgba(251, 191, 36, ${(1 - rp) * 0.30})`;
        ctx.lineWidth = 4.5 * (1 - rp * 0.5);
        ctx.beginPath();
        ctx.arc(tapTarget.x, tapTarget.y, lerp(14, 72, easeOutCubic(rp)), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Crisp Tactile Pointing Hand Cursor Icon at (curX, curY)
      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.translate(curX, curY);
      ctx.scale(pressScale, pressScale);
      ctx.rotate(-0.28);

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
      ctx.shadowBlur = 16;

      // Index finger pointing up + rounded palm
      ctx.beginPath();
      ctx.roundRect(-8, -32, 16, 30, 8);
      ctx.roundRect(-18, -10, 38, 32, 12);
      ctx.fill();
      ctx.stroke();

      // Golden fingertip tap indicator
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, -26, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ==========================================================================
  // 2. CIRCULAR STUDIO PORTRAIT FRAME & TORSO
  // ==========================================================================
  ctx.save();
  ctx.translate(baseX, baseY + breath);

  // Outer glowing portrait ring
  const bgGrad = ctx.createRadialGradient(0, -72, 15, 0, -72, 138);
  bgGrad.addColorStop(0, '#312E81');
  bgGrad.addColorStop(0.65, '#1E1B4B');
  bgGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = bgGrad;
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(0, -72, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner subtle gold ring
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -72, 120, 0, Math.PI * 2);
  ctx.stroke();

  // Back hair silhouette (drawn behind head & shoulders)
  ctx.save();
  ctx.translate(0, -112 + speakBounce * 0.5);
  ctx.rotate(headTilt);
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(0, -12, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Shoulders & Scholar Cloak/Jacket
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -72, 127, 0, Math.PI);
  ctx.lineTo(-160, -320);
  ctx.lineTo(160, -320);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-105, 65);
  ctx.quadraticCurveTo(-92, -36, -42, -48);
  ctx.lineTo(42, -48);
  ctx.quadraticCurveTo(92, -36, 105, 65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm cream shirt collar & crimson tie
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(-24, -48);
  ctx.lineTo(24, -48);
  ctx.lineTo(0, -8);
  ctx.closePath();
  ctx.fill();

  // Cozy Burgundy & Gold Wizard-Scholar Scarf
  ctx.fillStyle = '#991B1B';
  ctx.strokeStyle = '#450A0A';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-58, -56, 116, 40, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(-36, -54, 11, 36);
  ctx.fillRect(22, -54, 11, 36);

  // Scarf tail with subtle breeze
  const scarfWave = Math.sin(frame * 0.12) * 4;
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(24, -22);
  ctx.quadraticCurveTo(46 + scarfWave, 15, 38 + scarfWave, 46);
  ctx.lineTo(10 + scarfWave * 0.6, 42);
  ctx.quadraticCurveTo(16, 12, 8, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // end torso clip

  // ==========================================================================
  // 3. SCULPTED STUDIO-ANIME HEAD, EARS, EYES, GLASSES & HAIR
  // ==========================================================================
  ctx.save();
  ctx.translate(0, -112 + speakBounce * 0.6);
  ctx.rotate(headTilt);

  // Neck with warm shadow
  ctx.fillStyle = '#E5B89B';
  ctx.fillRect(-18, 36, 36, 28);

  // Sculpted Left & Right Ears
  ctx.fillStyle = '#FCD5B5';
  ctx.strokeStyle = '#9A5B3E';
  ctx.lineWidth = 3.2;
  for (const ex of [-56, 56]) {
    ctx.beginPath();
    ctx.ellipse(ex, -4, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted Face (Warm peach-ivory with soft chin taper)
  const faceGrad = ctx.createLinearGradient(0, -68, 0, 52);
  faceGrad.addColorStop(0, '#FFE4D0');
  faceGrad.addColorStop(1, '#F7C6A3');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = '#8C4A2F';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-54, -46);
  ctx.quadraticCurveTo(-56, 12, -36, 36);
  ctx.quadraticCurveTo(0, 58, 36, 36);
  ctx.quadraticCurveTo(56, 12, 54, -46);
  ctx.quadraticCurveTo(0, -72, -54, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft warm cheek blush
  ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-34, 8, 12, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(34, 8, 12, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural Eye Blink & Gaze Tracking
  const blinkCycle = frame % 96;
  const eyeOpen = blinkCycle < 6 ? 1 - Math.sin((blinkCycle / 6) * Math.PI) * 0.92 : 1;
  const lookX = tapTarget && tapTarget.active ? -5 : 0;
  const lookY = tapTarget && tapTarget.active ? 2 : 0;

  for (const [idx, ex] of [-24, 24].entries()) {
    ctx.save();
    ctx.translate(ex, -10);

    // Sclera
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 15 * eyeOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    if (eyeOpen > 0.22) {
      // Rich Amber-Brown Iris Gradient
      const irisGrad = ctx.createRadialGradient(lookX, lookY - 2, 2, lookX, lookY, 9.5);
      irisGrad.addColorStop(0, '#451A03');
      irisGrad.addColorStop(0.65, '#B45309');
      irisGrad.addColorStop(1, '#292524');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(lookX, lookY, 9.2 * Math.min(1, eyeOpen), 0, Math.PI * 2);
      ctx.fill();

      // Deep Pupil
      ctx.fillStyle = '#0C0A09';
      ctx.beginPath();
      ctx.arc(lookX, lookY, 4.5 * Math.min(1, eyeOpen), 0, Math.PI * 2);
      ctx.fill();

      // Dual anime specular catchlights
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(lookX - 3.5, lookY - 3.8, 3.4, 0, Math.PI * 2);
      ctx.arc(lookX + 3.2, lookY + 3.2, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    //Thick expressive upper lash arch
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Subtle lower eyelid line
    ctx.strokeStyle = 'rgba(140, 74, 47, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 12, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted Nose Bridge & Tip Highlight
  ctx.strokeStyle = '#9A5B3E';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.lineTo(-4, 6);
  ctx.lineTo(2, 8);
  ctx.stroke();

  // Round Gold-Rimmed Scholar Glasses
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(-24, -10, 19.5, 0, Math.PI * 2);
  ctx.moveTo(-4.5, -10);
  ctx.lineTo(4.5, -10);
  ctx.arc(24, -10, 19.5, 0, Math.PI * 2);
  ctx.stroke();

  // Lens sheen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-24, -10, 15.5, -Math.PI * 0.78, -Math.PI * 0.48);
  ctx.arc(24, -10, 15.5, -Math.PI * 0.78, -Math.PI * 0.48);
  ctx.stroke();

  // Expressive Eyebrows
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  const browLift =
    expression === 'shocked_hook' || expression === 'mind_blown'
      ? -7
      : expression === 'aha_explain'
      ? -4
      : 0;
  const leftTilt = expression === 'smirk_point' ? -3.5 : 0;
  const rightTilt = expression === 'smirk_point' ? 3 : 0;

  ctx.beginPath();
  ctx.moveTo(-38, -33 + browLift + leftTilt);
  ctx.quadraticCurveTo(-24, -40 + browLift, -10, -33 + browLift - leftTilt);
  ctx.moveTo(10, -33 + browLift - rightTilt);
  ctx.quadraticCurveTo(24, -40 + browLift, 38, -33 + browLift + rightTilt);
  ctx.stroke();

  // Phoneme-Driven Mouth
  ctx.save();
  ctx.translate(0, 24);
  if (isSpeaking) {
    const mouthOpen = 0.22 + 0.78 * Math.abs(Math.sin(frame * 0.44));
    const mouthW = 13 + 5 * Math.cos(frame * 0.3);
    ctx.fillStyle = '#881337';
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-mouthW, -8 * mouthOpen, mouthW * 2, 17 * mouthOpen + 4, 8);
    ctx.fill();
    ctx.stroke();

    // Upper teeth bar
    if (mouthOpen > 0.35) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-mouthW * 0.7, -7 * mouthOpen, mouthW * 1.4, 3.5);
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(0, 5 * mouthOpen, mouthW * 0.55, 4 * mouthOpen, 0, 0, Math.PI);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -4, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // Multi-Layered Tousled Dark-Espresso Hair with Individual Forehead Locks & Golden Rim Light
  ctx.fillStyle = '#1C1917';
  ctx.strokeStyle = '#0C0A09';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.quadraticCurveTo(-64, -76, -4, -82);
  ctx.quadraticCurveTo(58, -82, 60, -18);
  // Sculpted bangs / locks across forehead
  ctx.quadraticCurveTo(44, -46, 28, -26);
  ctx.quadraticCurveTo(18, -52, 4, -24);
  ctx.quadraticCurveTo(-12, -52, -26, -26);
  ctx.quadraticCurveTo(-42, -46, -58, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm amber hair highlight arc
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -24, 58, -Math.PI * 0.78, -Math.PI * 0.25);
  ctx.stroke();

  ctx.restore(); // end head

  // ==========================================================================
  // 4. CORNER HAND HOLDING GLOWING KANSHU STYLUS / WAND (Natural Proportion!)
  // ==========================================================================
  const waveAngle =
    tapTarget && tapTarget.active
      ? -0.45 + Math.sin((frame - tapTarget.tapFrame) * 0.35) * 0.22
      : -0.2 + Math.sin(frame * 0.1) * 0.08;

  ctx.save();
  ctx.translate(-92, -55);
  ctx.rotate(waveAngle);

  // Golden Kanshu Stylus / Wand
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15, 22);
  ctx.lineTo(-34, -46);
  ctx.stroke();

  // Glowing wand tip
  ctx.fillStyle = '#FEF08A';
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(-36, -49, 8 + (tapTarget?.active ? 4 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Hand holding the wand
  ctx.fillStyle = '#FFE4D0';
  ctx.strokeStyle = '#8C4A2F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-14, -8, 28, 24, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // end base

  // Host Nameplate Pill
  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(baseX - 96, baseY + 40, 192, 36, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.font = '900 18px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('看书 KANSHU AI', baseX, baseY + 64);
  ctx.restore();

  ctx.restore();
}
