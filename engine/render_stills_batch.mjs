import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = '/Users/peterridilla/.gemini/antigravity/brain/c6755b99-5b5c-4071-9722-e206ac2e1ca2/scratch';

const FRAMES = [
  90,   // 01: Hook Challenge
  350,  // 02: Living Tree
  445,  // 03: Morphed 木
  555,  // 04: Split 林 + Orb
  715,  // 05: Stacked 森 + God-rays
  770,  // 06: Striding Traveler
  848,  // 07: Morphed 人
  1010, // 08: Leaning 休 (Rest)
  1080, // 09: Roaring Flame
  1200, // 10: 3 Mountain Peaks
  1345, // 11: Erupting 火山 (Volcano)
  1530, // 12: Blinking Eye
  1605, // 13: Upright 目 (Eye)
  1735, // 14: Hand over Eye 看 (Watch)
  2015, // 15: Payoff Panorama (人休，看森林火山)
  2320, // 16: 看书 Kanshu Reader Card
];

const MORPH_FRAMES = [
  408,  // M1: Tree -> 木 mid-morph
  795,  // M2: Traveler -> 人 mid-morph
  940,  // M3: Traveler leaning on Tree -> 休
  1110, // M4: Flame -> 火 mid-morph
  1248, // M5: Peaks -> 山 mid-morph
  1570, // M6: Eye rotating 90deg -> 目
  1645, // M7: Illustrated Hand shading 目
  1690, // M8: Hand + 目 -> 看 mid-morph
];

async function main() {
  console.log('Bundling Remotion project...');
  const bundleLocation = await bundle({
    entryPoint: path.resolve(__dirname, 'src/index.ts'),
  });

  const browser = await openBrowser('chrome');
  try {
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'DecodeChallengeMaster',
      puppeteerInstance: browser,
    });

    for (let i = 0; i < FRAMES.length; i++) {
      const f = FRAMES[i];
      const outPath = path.join(outDir, `still_${String(i + 1).padStart(2, '0')}_f${f}.png`);
      await renderStill({
        composition,
        serveUrl: bundleLocation,
        output: outPath,
        frame: f,
        puppeteerInstance: browser,
      });
      console.log(`Rendered frame ${f} -> ${outPath}`);
    }

    for (let i = 0; i < MORPH_FRAMES.length; i++) {
      const f = MORPH_FRAMES[i];
      const outPath = path.join(outDir, `morph_${String(i + 1).padStart(2, '0')}_f${f}.png`);
      await renderStill({
        composition,
        serveUrl: bundleLocation,
        output: outPath,
        frame: f,
        puppeteerInstance: browser,
      });
      console.log(`Rendered morph frame ${f} -> ${outPath}`);
    }
  } finally {
    await browser.close({ silent: true });
  }

  // Build three 4x2 contact sheets with ffmpeg
  const part1Inputs = [];
  for (let i = 0; i < 8; i++) {
    part1Inputs.push('-i', path.join(outDir, `still_${String(i + 1).padStart(2, '0')}_f${FRAMES[i]}.png`));
  }
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    ...part1Inputs,
    '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v][6:v][7:v]xstack=inputs=8:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0,scale=1920:-1',
    path.join(outDir, 'decode_sheet_part1.jpg'),
  ]);

  const part2Inputs = [];
  for (let i = 8; i < 16; i++) {
    part2Inputs.push('-i', path.join(outDir, `still_${String(i + 1).padStart(2, '0')}_f${FRAMES[i]}.png`));
  }
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    ...part2Inputs,
    '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v][6:v][7:v]xstack=inputs=8:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0,scale=1920:-1',
    path.join(outDir, 'decode_sheet_part2.jpg'),
  ]);

  const morphInputs = [];
  for (let i = 0; i < 8; i++) {
    morphInputs.push('-i', path.join(outDir, `morph_${String(i + 1).padStart(2, '0')}_f${MORPH_FRAMES[i]}.png`));
  }
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    ...morphInputs,
    '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v][6:v][7:v]xstack=inputs=8:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0,scale=1920:-1',
    path.join(outDir, 'decode_sheet_morph_strip.jpg'),
  ]);

  console.log('Contact sheets generated: decode_sheet_part1.jpg, decode_sheet_part2.jpg, decode_sheet_morph_strip.jpg');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
