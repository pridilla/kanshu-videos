import React, { useEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

// Deterministic pseudo-random number generator
const lcg = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

export interface TactilePaperCanvasProps {
  width?: number;
  height?: number;
  isDarkMode?: boolean;
  boilFps?: number;
  showFibers?: boolean;
  showVignette?: boolean;
  intensity?: number;
}

export const TactilePaperCanvas: React.FC<TactilePaperCanvasProps> = ({
  width = 1080,
  height = 1920,
  isDarkMode = false,
  boilFps = 12, // 12 FPS anime boiling cadence as in PDoomVideo
  showFibers = true,
  showVignette = true,
  intensity = 1.0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Boiling frame seed: changes at boilFps (e.g. 12 times per second)
  const boilFrame = Math.floor((frame / fps) * boilFps);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Seeded generator for background paper splotches (static seed for stable paper base)
    const baseRnd = lcg(42);

    // 1. Base paper wash
    if (isDarkMode) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height);

      // Dark moody watercolor clouds
      for (let i = 0; i < 35; i++) {
        const x = baseRnd() * width;
        const y = baseRnd() * height;
        const r = 180 + baseRnd() * 400;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        const alpha = (0.04 + baseRnd() * 0.05) * intensity;
        grad.addColorStop(0, `rgba(30, 41, 59, ${alpha})`);
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    } else {
      ctx.fillStyle = '#FAF7F0'; // Warm tactile Japanese/Chinese mulberry parchment
      ctx.fillRect(0, 0, width, height);

      // Warm tea / parchment watercolor pools
      for (let i = 0; i < 45; i++) {
        const x = baseRnd() * width;
        const y = baseRnd() * height;
        const r = 160 + baseRnd() * 380;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        const alpha = (0.035 + baseRnd() * 0.05) * intensity;
        grad.addColorStop(0, `rgba(180, 142, 95, ${alpha})`);
        grad.addColorStop(1, 'rgba(250, 247, 240, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    // 2. Mulberry paper fibers (Static placement, subtle boiling displacement)
    if (showFibers) {
      const fiberRnd = lcg(108);
      const boilRnd = lcg(1000 + boilFrame * 17);

      ctx.lineWidth = 1.2;
      for (let i = 0; i < 380; i++) {
        const baseX = fiberRnd() * width;
        const baseY = fiberRnd() * height;
        const len = 8 + fiberRnd() * 24;
        const angle = fiberRnd() * Math.PI * 2;

        // Subtle 12fps boiling micro-jitter
        const jitX = (boilRnd() * 2 - 1) * 0.8 * intensity;
        const jitY = (boilRnd() * 2 - 1) * 0.8 * intensity;

        const x = baseX + jitX;
        const y = baseY + jitY;

        ctx.strokeStyle = isDarkMode
          ? `rgba(148, 163, 184, ${0.03 + fiberRnd() * 0.045})`
          : `rgba(120, 95, 65, ${0.04 + fiberRnd() * 0.06})`;

        ctx.beginPath();
        ctx.moveTo(x, y);
        const ctrlX = x + Math.cos(angle + 0.5) * len * 0.5;
        const ctrlY = y + Math.sin(angle + 0.5) * len * 0.5;
        const endX = x + Math.cos(angle) * len;
        const endY = y + Math.sin(angle) * len;
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.stroke();
      }
    }

    // 3. Floating gold & ink paper specks that drift dynamically
    const driftRnd = lcg(777);
    for (let i = 0; i < 28; i++) {
      const seedX = driftRnd() * width;
      const seedY = driftRnd() * height;
      const speed = 0.4 + driftRnd() * 0.8;
      const curY = (seedY + frame * speed) % height;
      const curX = seedX + Math.sin((frame * 0.02) + i) * 15;
      const size = 1.5 + driftRnd() * 3.5;

      ctx.fillStyle = isDarkMode
        ? `rgba(255, 200, 55, ${0.15 + driftRnd() * 0.2})` // Golden sparkles
        : `rgba(180, 83, 9, ${0.12 + driftRnd() * 0.18})`; // Amber gold flecks

      ctx.beginPath();
      ctx.arc(curX, curY, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Subtle Radial Vignette
    if (showVignette) {
      const vigGrad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        height * 0.35,
        width / 2,
        height / 2,
        height * 0.85
      );
      if (isDarkMode) {
        vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vigGrad.addColorStop(1, 'rgba(5, 10, 20, 0.45)');
      } else {
        vigGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        vigGrad.addColorStop(1, 'rgba(120, 85, 45, 0.16)');
      }
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, width, height);
    }
  }, [frame, width, height, isDarkMode, boilFps, showFibers, showVignette, intensity, fps]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};
