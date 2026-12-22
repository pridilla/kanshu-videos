// render.mjs: Renders impostor_grid_studio/studio.html in headless Chrome (vertical 1080x1920 @ 30fps).
//
//   Contact sheet:
//     node render.mjs --sheet=0.05,3.8,5.6,8.6,10.4,13.5,15.2,18.2,20.5,25.5,29.1,34.2 --cols=4 --w=360 --out=../content/spot_the_impostor_hanzi_3level/check_sheet.jpg
//   Zoomed reveal detail crops:
//     node render.mjs --reveals --out=../content/spot_the_impostor_hanzi_3level/check_reveals.jpg
//   Direct MP4 clip:
//     node render.mjs --clip --fps=30 --audio=../content/spot_the_impostor_hanzi_3level/audio/master_mix.mp3 --out=../out/spot_the_impostor_hanzi_3level.mp4
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const eq = a.indexOf('=');
  if (eq === -1) return [a.replace(/^--/, ''), true];
  return [a.slice(0, eq).replace(/^--/, ''), a.slice(eq + 1)];
}));

const CHROMES = [
  args.chrome,
  process.env.CHROME_PATH,
  '/Users/peterridilla/Documents/fun/kanshu/videos/engine/node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
];
const CHROME = CHROMES.find(p => p && existsSync(p));
if (!CHROME) {
  console.error('Chrome executable not found');
  process.exit(1);
}

const fps = +(args.fps || 30);
const times = s => String(s).split(',').map(Number);
const span = s => String(s).split(':').map(Number);

const gpu = args['soft-gl']
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  : process.platform === 'darwin'
    ? ['--use-angle=metal']
    : ['--use-gl=angle'];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  pipe: true,
  protocolTimeout: 0,
  args: [
    '--no-sandbox',
    '--allow-file-access-from-files',
    '--ignore-gpu-blocklist',
    ...gpu,
    '--enable-gpu-rasterization',
    '--window-size=1080,1920',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling'
  ]
});

async function openPage(tag = '') {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  page.on('console', m => {
    if (['error', 'warn'].includes(m.type())) console.log(`[page${tag}]`, m.text());
  });
  page.on('pageerror', e => console.log(`[page error${tag}]`, e.message));
  const studioPath = resolve(dirname(new URL(import.meta.url).pathname), 'studio.html');
  await page.goto(pathToFileURL(studioPath).href + '?render', { waitUntil: 'load' });
  await page.waitForFunction('window.ready === true', { timeout: 30000 });
  return page;
}

const frameOf = async (page, t, type = 'image/jpeg', q = 0.95) => {
  const url = await page.evaluate((t, type, q) => window.renderAt(t, type, q), t, type, q);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};

const lengthOf = page => page.evaluate(() => window.DURATION);

if (args.metrics) {
  const page = await openPage();
  const metrics = await page.evaluate(() => window.GLYPH_METRICS);
  console.log(JSON.stringify(metrics, null, 2));
} else if (args.audit) {
  const page = await openPage();
  const ts = typeof args.audit === 'string'
    ? times(args.audit)
    : [0.05, 1.35, 2.95, 3.30, 3.55, 5.10, 6.55, 9.12, 9.45, 9.75, 11.30, 12.80, 16.22, 16.55, 17.50, 19.10, 20.40, 21.80, 23.00, 23.95];
  const report = await page.evaluate(ts => window.auditSafeZoneBounds(ts), ts);
  console.table(report);
  const maxRight = Math.max(...report.map(r => r.xMax));
  const minLeft = Math.min(...report.map(r => r.xMin));
  const minTop = Math.min(...report.map(r => r.yMin));
  const maxBot = Math.max(...report.map(r => r.yMax));
  console.log(`AUDIT SUMMARY: xMin=${minLeft}px (>=176), xMax=${maxRight}px (<=904), yMin=${minTop}px (>=225), yMax=${maxBot}px (<=1460)`);
  if (maxRight > 904 || minLeft < 176 || minTop < 225) {
    console.error(`FAIL: Bounds out of spec! x=[${minLeft}..${maxRight}], yMin=${minTop}`);
    process.exit(1);
  }
} else if (args.reveals || args.v7fixes || args.v8check || args.v9check || args.v10check) {
  const page = await openPage();
  const out = args.out || 'out/check_v10_strokes.jpg';
  mkdirSync(dirname(out), { recursive: true });
  const metrics = await page.evaluate(() => window.GLYPH_METRICS);
  console.log('Measured Glyph Stroke Metrics:', JSON.stringify(metrics, null, 2));
  const { url } = await page.evaluate(() => window.renderV10StrokesInspection());
  writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`wrote V10 strokes & glide inspection sheet -> ${out}`);
} else if (args.sheet || args.strip) {
  const page = await openPage();
  const out = args.out || 'out/sheet.jpg';
  mkdirSync(dirname(out), { recursive: true });
  let ts;
  if (args.strip) {
    const [a, b] = span(args.strip);
    ts = [];
    for (let i = Math.round(a * fps); i <= Math.round(b * fps); i++) ts.push(i / fps);
  } else {
    ts = times(args.sheet);
  }
  const crop = args.crop ? times(args.crop) : null;
  const { url, ms } = await page.evaluate(
    (ts, c, w, crop, showGuides) => window.renderSheet(ts, c, w, crop, showGuides),
    ts,
    +(args.cols || 4),
    +(args.w || 360),
    crop,
    Boolean(args.guides)
  );
  writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`${out} (${ts.length} frames) ms/frame: ${ms.join(' ')}`);
} else if (args.clip) {
  const page = await openPage();
  const len = await lengthOf(page);
  const [a, b] = args.range ? span(args.range) : [0, len];
  const audio = (args['no-audio'] || args.audio === 'none')
    ? ''
    : (args.audio || await page.evaluate(() => window.PROJECT.audio || ''));
  const out = args.out || 'out/clip.mp4';
  mkdirSync(dirname(out), { recursive: true });

  const totalSec = b - a;
  const n = Math.round(totalSec * fps);
  console.log(`Rendering ${n} frames @ ${fps}fps (${totalSec.toFixed(3)}s) -> ${out}`);

  const ffArgs = [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    ...(audio ? ['-ss', String(a), '-t', String(totalSec), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    out
  ];

  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const start = Date.now();
  for (let i = 0; i < n; i++) {
    const t = Math.min(b - 0.0001, a + i / fps);
    const buf = await frameOf(page, t, 'image/jpeg', 0.96);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0 || i === n - 1) {
      const avg = ((Date.now() - start) / (i + 1)).toFixed(1);
      console.log(`frame ${i + 1}/${n} (t=${t.toFixed(2)}s)  ${avg} ms/frame`);
    }
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code !== 0) {
    console.error(`ffmpeg exited with code ${code}`);
    process.exit(code);
  }
  console.log(`wrote ${out}`);
}

await browser.close();
