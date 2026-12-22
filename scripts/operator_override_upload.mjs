#!/usr/bin/env node
/**
 * Explicit operator-override upload wrapper for @kanshu.app TikTok Studio.
 * Preserves ALL safety guards from .hermes-core/cli/tiktok_studio_ops.mjs:
 *  - Verifies London VPN country match (GB/UK) BEFORE opening Brave
 *  - Uses isolated persistent Brave profile (~/.hermes-studio/profiles/kanshu)
 *  - Hard @kanshu.app identity assertion guard (abort on mismatch)
 *  - Never bypasses login walls or CAPTCHAs (exits cleanly with status)
 * Does NOT alter inner_critic_report.json (honest audit trail preserved).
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

async function inspectAuth(page, expectedHandle) {
  const exp = normalizeHandle(expectedHandle);
  const state = await page.evaluate(() => {
    const bodyText = (document.body && document.body.innerText) || '';
    const lower = bodyText.toLowerCase();
    const isLogin =
      location.pathname.includes('/login') ||
      lower.includes('log in to tiktok') ||
      lower.includes('use qr code') ||
      lower.includes('continue with google');
    const isCaptcha =
      lower.includes('verify to continue') ||
      lower.includes('drag the slider') ||
      lower.includes('select 2 objects') ||
      Boolean(document.querySelector('[id*="captcha"], [class*="captcha-verify"]'));
    const handles = new Set();
    for (const a of document.querySelectorAll('a[href*="/@"]')) {
      const m = (a.getAttribute('href') || '').match(/\/@([A-Za-z0-9._-]+)/);
      if (m) handles.add(m[1].toLowerCase());
    }
    for (const m of bodyText.match(/@[A-Za-z0-9._]{3,30}/g) || []) {
      handles.add(m.slice(1).toLowerCase());
    }
    return { url: location.href, isLogin, isCaptcha, detectedHandles: Array.from(handles) };
  });
  if (state.isCaptcha) return { status: 'CAPTCHA_GATE', ...state };
  if (state.isLogin) return { status: 'LOGIN_REQUIRED', ...state };
  if (state.detectedHandles.includes(exp)) return { status: 'VERIFIED', verifiedHandle: `@${exp}`, ...state };
  const others = state.detectedHandles.filter((h) => h !== exp && !h.includes('tiktok'));
  if (others.length > 0 && state.detectedHandles.length === 1) {
    return { status: 'ACCOUNT_MISMATCH', expectedHandle: `@${exp}`, detectedHandles: state.detectedHandles };
  }
  return { status: 'UNCONFIRMED_HANDLE', expectedHandle: `@${exp}`, ...state };
}

async function main() {
  const opts = parseArgs(process.argv);
  if (!opts['operator-override']) throw new Error('Must pass --operator-override explicitly.');
  const cfgPath = resolve(opts.config || 'studio.json');
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const repoDir = dirname(cfgPath);
  const puppeteer = loadPuppeteer(repoDir);
  const browserBin = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
  const profileDir = expandHome(cfg.tiktok.profile_dir);
  const expectedHandle = cfg.tiktok.expected_handle;
  const videoPath = resolve(opts.video);
  const captionText = readFileSync(resolve(opts['caption-file']), 'utf8').trim();
  const outDir = resolve(opts['out-dir'] || 'analytics/runs/spot_the_impostor_hanzi_3level');
  const mode = String(opts.mode || cfg.tiktok.scheduled_upload_mode || 'draft');

  const vpnInfo = verifyVpnCountry(cfg);
  mkdirSync(profileDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: browserBin,
    userDataDir: profileDir,
    headless: false,
    defaultViewport: { width: 1360, height: 900 },
    protocolTimeout: 120000,
    ignoreDefaultArgs: ['--enable-automation', '--use-mock-keychain', '--password-store=basic'],
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1360,940',
    ],
  });

  try {
    const page = (await browser.pages())[0] || (await browser.newPage());
    await page.goto('https://www.tiktok.com/tiktokstudio', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 4500));
    let auth = await inspectAuth(page, expectedHandle);
    if (auth.status === 'UNCONFIRMED_HANDLE') {
      await page.goto('https://www.tiktok.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
      await new Promise((r) => setTimeout(r, 3500));
      const href = await page.evaluate(() => {
        const el = document.querySelector('[data-e2e="nav-profile"]') || document.querySelector('a[href^="/@"]');
        return el ? el.getAttribute('href') : null;
      });
      if (href) {
        const m = href.match(/\/@([A-Za-z0-9._-]+)/);
        if (m) {
          const actual = normalizeHandle(m[1]);
          auth = actual === normalizeHandle(expectedHandle)
            ? { status: 'VERIFIED', verifiedHandle: `@${actual}`, source: 'nav-profile' }
            : { status: 'ACCOUNT_MISMATCH', expectedHandle, actualHandle: `@${actual}` };
        }
      }
    }

    if (auth.status !== 'VERIFIED') {
      console.log(JSON.stringify({ ok: false, code: auth.status, vpn: vpnInfo, ...auth }, null, 2));
      process.exitCode = auth.status === 'ACCOUNT_MISMATCH' ? 3 : 2;
      return;
    }

    await page.goto('https://www.tiktok.com/tiktokstudio/upload', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 5000));

    const fileInput = await page.waitForSelector('input[type="file"]', { timeout: 30000 });
    await fileInput.uploadFile(videoPath);

    // Wait for upload editor ([contenteditable="true"]) to mount (can take 10-30s for 24MB MP4 over VPN)
    const editor = await page.waitForSelector('[contenteditable="true"]', { timeout: 90000 });
    await new Promise((r) => setTimeout(r, 3000));

    // Wait until upload finishes (check for "已上传" / "Uploaded" / enabled Post or Draft button)
    const uploadDeadline = Date.now() + 90000;
    while (Date.now() < uploadDeadline) {
      const ready = await page.evaluate(() => {
        const txt = (document.body && document.body.innerText) || '';
        const hasUploaded = /已上传|uploaded|100%/i.test(txt);
        const btns = Array.from(document.querySelectorAll('button'));
        const actionBtn = btns.find((el) => /save draft|保存草稿|存草稿|^(post|publish|发布)$/i.test((el.innerText || '').trim()));
        return hasUploaded || Boolean(actionBtn && !actionBtn.disabled && actionBtn.getAttribute('aria-disabled') !== 'true');
      });
      if (ready) break;
      await new Promise((r) => setTimeout(r, 2000));
    }

    // Clear default filename caption and type our clean pure-value caption
    await editor.click();
    await page.keyboard.down('Meta');
    await page.keyboard.press('a');
    await page.keyboard.up('Meta');
    await page.keyboard.press('Backspace');
    await new Promise((r) => setTimeout(r, 400));
    await page.keyboard.sendCharacter(captionText);
    await new Promise((r) => setTimeout(r, 2500));

    const shotPath = join(outDir, `upload_preview_${mode}.png`);
    await page.screenshot({ path: shotPath, fullPage: true });

    let actionClicked = false;
    let clickedLabel = null;
    if (mode === 'draft') {
      const res = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const b = btns.find((el) => /save draft|保存草稿|存草稿|草稿/i.test((el.innerText || '').trim()));
        if (b && !b.disabled) {
          b.scrollIntoView({ block: 'center' });
          b.click();
          return { clicked: true, label: (b.innerText || '').trim() };
        }
        return { clicked: false, allButtons: btns.map((el) => (el.innerText || '').trim()).filter(Boolean) };
      });
      actionClicked = res.clicked;
      clickedLabel = res.label || res.allButtons;
      await new Promise((r) => setTimeout(r, 4000));
      // Handle optional confirmation modal ("Save" / "保存")
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('[role="dialog"] button, [class*="modal"] button'));
        const confirmBtn = btns.find((el) => /^(save|save draft|confirm|保存|确认|确定)$/i.test((el.innerText || '').trim()));
        if (confirmBtn && !confirmBtn.disabled) confirmBtn.click();
      });
      await new Promise((r) => setTimeout(r, 4000));
    } else if (mode === 'post') {
      const res = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const b = btns.find((el) => /^(post|publish|发布)$/i.test((el.innerText || '').trim()));
        if (b && !b.disabled) {
          b.scrollIntoView({ block: 'center' });
          b.click();
          return { clicked: true, label: (b.innerText || '').trim() };
        }
        return { clicked: false, allButtons: btns.map((el) => (el.innerText || '').trim()).filter(Boolean) };
      });
      actionClicked = res.clicked;
      clickedLabel = res.label || res.allButtons;
      await new Promise((r) => setTimeout(r, 7000));
    }

    const postShot = join(outDir, `upload_after_${mode}.png`);
    await page.screenshot({ path: postShot, fullPage: true });

    console.log(JSON.stringify({
      ok: true,
      operator_override: true,
      account: expectedHandle,
      vpn: { ip: vpnInfo.ip, country: vpnInfo.country, city: vpnInfo.city },
      mode,
      action_clicked: actionClicked,
      clicked_label: clickedLabel,
      final_url: page.url(),
      preview_screenshot: shotPath,
      after_screenshot: postShot,
    }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
});
