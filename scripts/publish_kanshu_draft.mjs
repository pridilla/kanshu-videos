#!/usr/bin/env node
/**
 * Publishes out/spot_the_impostor_hanzi_3level.mp4 live on @kanshu.app TikTok Studio
 * with verified Draft.js caption injection, screenshots, and live URL capture.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

function parseArgs(argv) {
  const opts = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) opts[a.slice(2, eq)] = a.slice(eq + 1);
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) opts[a.slice(2)] = argv[++i];
      else opts[a.slice(2)] = true;
    }
  }
  return opts;
}

const expandHome = (p) => (p && p.startsWith('~/') ? join(homedir(), p.slice(2)) : resolve(p));
const normalizeHandle = (h) => String(h || '').trim().replace(/^@/, '').toLowerCase();

function loadPuppeteer(repoDir) {
  for (const pkg of [
    join(repoDir, 'watercolor_studio', 'package.json'),
    join(repoDir, 'papercraft_studio', 'package.json'),
    join(repoDir, 'engine', 'package.json'),
  ]) {
    if (existsSync(pkg)) {
      try {
        return createRequire(pkg)('puppeteer-core');
      } catch {}
    }
  }
  throw new Error('Could not resolve puppeteer-core');
}

function verifyVpnCountry(cfg) {
  const expectedCodes = ((cfg.tiktok && cfg.tiktok.vpn_country_codes) || []).map((c) => c.toUpperCase());
  const raw = execFileSync('curl', ['-sS', '--max-time', '8', 'https://ipinfo.io/json'], { encoding: 'utf8' });
  const info = JSON.parse(raw);
  const actual = String(info.country || '').toUpperCase();
  if (expectedCodes.length > 0 && !expectedCodes.includes(actual)) {
    throw new Error(`VPN country mismatch: IP ${info.ip} (${actual}) not in ${JSON.stringify(expectedCodes)}`);
  }
  return info;
}

async function main() {
  const opts = parseArgs(process.argv);
  const cfgPath = resolve(opts.config || 'studio.json');
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const repoDir = dirname(cfgPath);
  const puppeteer = loadPuppeteer(repoDir);
  const browserBin = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
  const profileDir = expandHome(cfg.tiktok.profile_dir);
  const expectedHandle = cfg.tiktok.expected_handle;
  const videoPath = resolve(opts.video || 'out/spot_the_impostor_hanzi_3level.mp4');
  const captionText = readFileSync(resolve(opts['caption-file']), 'utf8').trim();
  const outDir = resolve(opts['out-dir'] || 'analytics/runs/spot_the_impostor_hanzi_3level');
  mkdirSync(outDir, { recursive: true });

  const vpnInfo = verifyVpnCountry(cfg);
  const browser = await puppeteer.launch({
    executablePath: browserBin,
    userDataDir: profileDir,
    headless: false,
    defaultViewport: { width: 1360, height: 920 },
    protocolTimeout: 120000,
    ignoreDefaultArgs: ['--enable-automation', '--use-mock-keychain', '--password-store=basic'],
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1360,960',
    ],
  });

  try {
    const page = (await browser.pages())[0] || (await browser.newPage());

    console.error('[1] Checking @kanshu.app on TikTok Studio...');
    await page.goto('https://www.tiktok.com/tiktokstudio', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 4500));
    const exp = normalizeHandle(expectedHandle);
    const verified = await page.evaluate((target) => {
      const txt = (document.body && document.body.innerText) || '';
      const handles = new Set();
      for (const a of document.querySelectorAll('a[href*="/@"]')) {
        const mm = (a.getAttribute('href') || '').match(/\/@([A-Za-z0-9._-]+)/);
        if (mm) handles.add(mm[1].toLowerCase());
      }
      for (const mm of txt.match(/@[A-Za-z0-9._]{3,30}/g) || []) handles.add(mm.slice(1).toLowerCase());
      return { ok: handles.has(target) || txt.toLowerCase().includes('kanshu.app'), detected: Array.from(handles), url: location.href };
    }, exp);
    if (!verified.ok) {
      console.log(JSON.stringify({ ok: false, code: 'HANDLE_CHECK_FAILED', verified, expectedHandle }, null, 2));
      process.exitCode = 3;
      return;
    }

    console.error('[2] Uploading MP4 on /tiktokstudio/upload...');
    await page.goto('https://www.tiktok.com/tiktokstudio/upload', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 4500));

    const fileInput = await page.waitForSelector('input[type="file"]', { timeout: 30000 });
    await fileInput.uploadFile(videoPath);

    console.error('[3] Waiting for caption editor...');
    await page.waitForSelector('[contenteditable="true"]', { timeout: 60000 });
    await new Promise((r) => setTimeout(r, 3000));

    const deadline = Date.now() + 60000;
    while (Date.now() < deadline) {
      const uploaded = await page.evaluate(() => /已上传|uploaded/i.test((document.body && document.body.innerText) || ''));
      if (uploaded) break;
      await new Promise((r) => setTimeout(r, 2000));
    }
    await new Promise((r) => setTimeout(r, 1500));

    console.error('[4] Injecting caption into Draft.js (fresh DOM focus)...');
    // Re-query fresh DOM node (never reuse stale ElementHandle across upload!)
    await page.evaluate(() => {
      const el = document.querySelector('[contenteditable="true"]');
      if (!el) return;
      el.scrollIntoView({ block: 'center' });
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    });
    await new Promise((r) => setTimeout(r, 250));
    await page.keyboard.press('Backspace');
    await new Promise((r) => setTimeout(r, 300));

    const cdp = await page.createCDPSession();
    const lines = captionText.split('\n');
    for (let idx = 0; idx < lines.length; idx++) {
      if (lines[idx]) await cdp.send('Input.insertText', { text: lines[idx] });
      if (idx < lines.length - 1) await page.keyboard.press('Enter');
      await new Promise((r) => setTimeout(r, 60));
    }
    await new Promise((r) => setTimeout(r, 1200));

    const currentCaption = await page.evaluate(() => (document.querySelector('[contenteditable="true"]')?.innerText || '').trim());
    console.error('[4b] Caption populated:', currentCaption.length, 'chars | preview:', currentCaption.slice(0, 70));

    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 700));

    const beforeShot = join(outDir, 'publish_before.png');
    await page.screenshot({ path: beforeShot, fullPage: true });
    console.error('[5] Clicking Post / 发布...');

    // 4. Click Post / 发布
    const postRes = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find((el) => /^(post|publish|发布)$/i.test((el.innerText || '').trim()));
      if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') {
        b.scrollIntoView({ block: 'center' });
        b.click();
        return { clicked: true, label: (b.innerText || '').trim() };
      }
      return { clicked: false, buttons: btns.map((el) => (el.innerText || '').trim()).filter(Boolean) };
    });

    await new Promise((r) => setTimeout(r, 4000));

    // Handle optional "Post now" / "继续发布" confirmation modal
    const modalConfirmed = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('[role="dialog"] button, [class*="modal"] button, [class*="TUXModal"] button'));
      const b = btns.find((el) => /^(post now|post|publish|continue|继续发布|立即发布|发布|确认)$/i.test((el.innerText || '').trim()));
      if (b && !b.disabled) {
        b.click();
        return (b.innerText || '').trim();
      }
      return null;
    });

    await new Promise((r) => setTimeout(r, 9000));

    const afterShot = join(outDir, 'publish_after.png');
    await page.screenshot({ path: afterShot, fullPage: true });

    // 5. Inspect /tiktokstudio/content to capture live video URL
    await page.goto('https://www.tiktok.com/tiktokstudio/content', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 5500));
    const latestVideo = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href*="/video/"], a[href*="/tiktokstudio/analytics/"]'));
      for (const a of links) {
        const href = a.href || a.getAttribute('href') || '';
        const mm = href.match(/(\d{16,22})/);
        if (mm) return { video_id: mm[1], href };
      }
      return null;
    });

    const listShot = join(outDir, 'publish_content_list.png');
    await page.screenshot({ path: listShot, fullPage: true });

    console.log(JSON.stringify({
      ok: true,
      account: expectedHandle,
      vpn: { ip: vpnInfo.ip, country: vpnInfo.country, city: vpnInfo.city },
      caption_len: currentCaption.length,
      caption_preview: currentCaption.slice(0, 140),
      post_clicked: postRes,
      modal_confirmed: modalConfirmed,
      final_url: page.url(),
      latest_video: latestVideo,
      screenshots: { beforeShot, afterShot, listShot },
    }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
});
