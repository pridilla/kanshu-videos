import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = '/Users/peterridilla/.gemini/antigravity/brain/c6755b99-5b5c-4071-9722-e206ac2e1ca2/scratch';

const FRAMES = [
  0,    // 01: Frame 0 (0:00.0) Immediate Visual Hook
  180,  // 02: Literal Numb Melon on Horse + East-West Compass
  508,  // 03: Host Hand Tapping 麻瓜 on Kanshu Page
  620,  // 04: 麻瓜 = Muggle Transformed + Word Lookup Popover
  814,  // 05: Host Hand Tapping 马上 on Kanshu Page
  910,  // 06: 马上 = Immediately Speed-Lines + Word Lookup Popover
  1060, // 07: 东西 = Things Parcel + Word Lookup Popover
  1320, // 08: Full-Sentence Offline AI Breakdown + Complete Scene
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
      id: 'HarryPotterKanshuWalkthrough',
      puppeteerInstance: browser,
    });

    for (let i = 0; i < FRAMES.length; i++) {
      const f = FRAMES[i];
      const outPath = path.join(outDir, `hp_still_${String(i + 1).padStart(2, '0')}_f${f}.png`);
      await renderStill({
        composition,
        serveUrl: bundleLocation,
        output: outPath,
        frame: f,
        puppeteerInstance: browser,
      });
      console.log(`Rendered frame ${f} -> ${outPath}`);
    }
  } finally {
    await browser.close({ silent: true });
  }

  const inputs = [];
  for (let i = 0; i < 8; i++) {
    inputs.push('-i', path.join(outDir, `hp_still_${String(i + 1).padStart(2, '0')}_f${FRAMES[i]}.png`));
  }
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    ...inputs,
    '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v][6:v][7:v]xstack=inputs=8:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0,scale=1920:-1',
    path.join(outDir, 'hp_walkthrough_sheet.jpg'),
  ]);

  console.log('Generated contact sheet: hp_walkthrough_sheet.jpg');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
