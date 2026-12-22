// render.mjs: 9:16 vertical renderer driving studio.html in headless Chromium/Brave
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, statSync, renameSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  })
);

const CHROME = args.chrome || (process.platform === 'darwin'
  ? '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
  : 'C:/Program Files/Google/Chrome/Application/chrome.exe');

const DUR = 24.0;
const fps = +(args.fps || 24);
const FRAMES_DIR = 'out/frames';

const run = (cmd, a) => new Promise((ok, bad) => {
  const p = spawn(cmd, a, { stdio: 'inherit' });
  p.on('close', c => c ? bad(new Error(`${cmd} exited ${c}`)) : ok());
});

if (args.encode) {
  const out = args.out || resolve('../final_reel_bangzhu_masterpiece.mp4');
  const audio = args.audio || resolve('../cinematic_soundtrack.mp3');
  const n = readdirSync(FRAMES_DIR).filter(f => f.endsWith('.jpg')).length;
  console.log(`Encoding ${n} frames + audio (${audio}) → ${out}`);
  await run('ffmpeg', [
    '-y', '-loglevel', 'info', '-stats',
    '-framerate', String(fps),
    '-i', `${FRAMES_DIR}/f%05d.jpg`,
    '-i', audio,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '17',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '256k',
    '-movflags', '+faststart',
    '-shortest',
    out
  ]);
  console.log(`Successfully encoded master video → ${out}`);
  process.exit(0);
}

// Puppeteer Browser Launch
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 0,
  args: [
    '--allow-file-access-from-files',
    '--ignore-gpu-blocklist',
    '--enable-gpu-rasterization',
    '--window-size=1080,1920',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling'
  ]
});

async function openPage(tag = '') {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(0);
  page.setDefaultTimeout(0);
  page.on('console', m => {
    if (['error', 'warn'].includes(m.type())) console.log(`[page${tag}]`, m.text());
  });
  page.on('pageerror', e => console.log(`[page error${tag}]`, e.message));
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(resolve('studio.html')).href + '?render', {
    waitUntil: 'domcontentloaded'
  });
  await page.waitForFunction('window.ready === true', { timeout: 0 });
  return page;
}

const frameOf = async (page, t, type = 'image/jpeg', q = 0.94) => {
  const url = await page.evaluate((t, type, q) => window.renderAt(t, type, q), t, type, q);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};

const times = s => String(s).split(',').map(Number);

if (args.sheet) {
  const page = await openPage();
  const out = args.out || 'out/sheet.jpg';
  mkdirSync(dirname(out), { recursive: true });
  const { url, ms } = await page.evaluate(
    (ts, c, w) => window.renderSheet(ts, c, w),
    times(args.sheet),
    +(args.cols || 3),
    +(args.w || 360)
  );
  writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`${out}  ms/frame: ${ms.join(' ')}`);
  await browser.close();
} else if (args.stills) {
  const page = await openPage();
  const out = args.out || 'out/stills';
  mkdirSync(out, { recursive: true });
  for (const s of times(args.stills)) {
    const t0 = Date.now();
    const buf = await frameOf(page, s, 'image/png');
    const f = `${out}/t${s.toFixed(2).replace('.', '_')}.png`;
    writeFileSync(f, buf);
    console.log(`${f}  ${Date.now() - t0} ms`);
  }
  await browser.close();
} else if (args.frames) {
  const [a, b] = String(args.frames).split(':').map(Number);
  const workers = +(args.workers || 4);
  mkdirSync(FRAMES_DIR, { recursive: true });
  const first = Math.round(a * fps);
  const last = Math.min(Math.ceil(DUR * fps) - 1, Math.round(b * fps) - 1);
  const todo = [];
  for (let i = first; i <= last; i++) {
    const f = `${FRAMES_DIR}/f${String(i).padStart(5, '0')}.jpg`;
    if (!existsSync(f) || statSync(f).size < 1000) todo.push(i);
  }
  console.log(`${todo.length} frames to render (${last - first + 1 - todo.length} cached), ${workers} workers`);
  let next = 0, done = 0;
  const start = Date.now();

  const work = async w => {
    await new Promise(r => setTimeout(r, w * 500));
    const page = await openPage('#' + w);
    while (next < todo.length) {
      const i = todo[next++];
      const f = `${FRAMES_DIR}/f${String(i).padStart(5, '0')}.jpg`;
      const buf = await frameOf(page, i / fps, 'image/jpeg', 0.94);
      writeFileSync(f + '.tmp', buf);
      renameSync(f + '.tmp', f);
      done++;
      if (done % 48 === 0 || done === todo.length) {
        const el = (Date.now() - start) / 1000;
        console.log(`frame ${done}/${todo.length} (${((done / todo.length) * 100).toFixed(1)}%)  ` +
          `${(el / done * 1000).toFixed(0)} ms/frame  ` +
          `eta ${(((todo.length - done) * el) / done / 60).toFixed(1)} min`);
      }
    }
  };
  await Promise.all(Array.from({ length: workers }, (_, w) => work(w)));
  await browser.close();
  console.log(`Finished rendering frames in ${((Date.now() - start) / 1000).toFixed(1)}s`);
}
