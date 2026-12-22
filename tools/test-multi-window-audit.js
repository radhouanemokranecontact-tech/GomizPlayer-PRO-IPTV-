'use strict';
// Comprehensive multi-window technical + visual audit.
// Three independent Electron windows run in parallel with real code, real UI
// and real provider/network. Every route, safe button, PIN flow, playback,
// recording and diagnostics is exercised. Screenshots + results are saved to
// docs/test-screenshots/multi-window/. No mocks; no version bump; no build.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const shots = path.join(root, 'docs', 'test-screenshots', 'multi-window');
fs.mkdirSync(shots, { recursive: true });
const provider = {
  url: process.env.NEXONIC_URL || 'https://nexonic-iptv.shahrukhalid.workers.dev',
  username: process.env.NEXONIC_USER || 'nexonic',
  password: process.env.NEXONIC_PASS || 'free'
};
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
const results = [];
const allErrors = [];
const shot = (page, name) => page.screenshot({ path: path.join(shots, name + '.png') }).catch(() => {});
const record = (win, name, ok, detail) => {
  results.push({ win, name, ok: !!ok, detail: detail == null ? null : (typeof detail === 'string' ? detail.slice(0, 500) : detail) });
  console.log((ok ? 'PASS ' : 'FAIL ') + win + '/' + name + (detail == null ? '' : ' :: ' + JSON.stringify(detail).slice(0, 300)));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openWindow(win, port, extraSettings = {}, envExtra = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-mw-' + win + '-'));
  const userData = path.join(tmp, 'user-data');
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
    version: 1,
    settings: Object.assign({
      consentShown: true, onboarded: true, welcomeDone: true, language: 'en',
      analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false,
      locationAuto: false, recordingsDir: path.join(tmp, 'recordings')
    }, extraSettings),
    sources: [], library: {}, schedules: []
  }));
  const env = Object.assign({}, process.env, envExtra);
  const logStream = fs.createWriteStream(path.join(shots, win + '.log'));
  const child = spawn(exe, [root, '--remote-debugging-port=' + port, '--user-data-dir=' + userData], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', (d) => logStream.write(d));
  child.stderr.on('data', (d) => logStream.write(d));
  let browser;
  for (let i = 0; i < 80; i += 1) {
    try { browser = await chromium.connectOverCDP('http://127.0.0.1:' + port); break; }
    catch (_) { await sleep(250); }
  }
  if (!browser) throw new Error(win + ': CDP connect failed');
  let page;
  for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
  if (!page) throw new Error(win + ': renderer page not found');
  page.on('console', (m) => { if (m.type() === 'error') allErrors.push({ win, type: 'console', text: m.text() }); });
  page.on('pageerror', (e) => allErrors.push({ win, type: 'pageerror', text: e.message }));
  await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
  return { win, page, browser, child, logStream };
}

async function windowProvider(ctx) {
  const { win, page } = ctx;
  // Under heavy parallel load the provider API can abort once; retry like a
  // real user would, but still fail if all attempts fail.
  let added = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    added = await page.evaluate((p) => window.api.sources.add({ name: 'Nexonic Free IPTV', kind: 'xtream', url: p.url, username: p.username, password: p.password }), provider);
    if (added && added.source && !added.error) break;
    await sleep(2000);
  }
  record(win, 'xtream source added', !!(added && added.source && !added.error), added);
  await page.evaluate(async () => window.__novaTest.reload());
  await sleep(3000);
  const lib = await page.evaluate(() => ({ sources: window.__novaTest.state.sources.length, items: window.__novaTest.state.items.length, live: window.__novaTest.state.items.filter((x) => x.kind === 'live').length }));
  record(win, 'real provider channels loaded', lib.items > 1000 && lib.live > 1000, lib);
  await page.evaluate(() => window.__novaTest.navigate('home'));
  await sleep(500);
  await shot(page, 'A-01-provider-home');

  const ch = await page.evaluate(() => window.__novaTest.state.items.find((x) => /Sky News Arabia/i.test(x.name) && !/Vertical/i.test(x.name)) || window.__novaTest.state.items.find((x) => x.kind === 'live'));
  record(win, 'real channel selected', !!ch, ch && ch.name);
  await page.evaluate((it) => window.__novaTest.play(it, window.__novaTest.state.items), ch);
  await sleep(5000);
  const pl = await page.evaluate(() => { const p = window.__novaTest.player(); return { open: p && p.open, live: p && p.isLive, name: p && p.item && p.item.name, error: p && p.errorBox && !p.errorBox.hidden }; });
  record(win, 'provider live playback', !!pl.open && !!pl.live && !pl.error, pl);
  await shot(page, 'A-02-provider-player');

  const started = await page.evaluate((it) => window.api.recording.start(it.url, it.headers || {}, 'Audit Provider', it.key), ch);
  record(win, 'provider recording started', !!(started && started.ok && started.path), started);
  let size = 0;
  for (let i = 0; i < 30; i += 1) {
    await sleep(2000);
    const st = await page.evaluate(() => window.api.recording.status());
    size = st && st.path && require('fs').existsSync(st.path) ? require('fs').statSync(st.path).size : 0;
    if (size > 100000 || !st.recording) break;
  }
  const stopped = await page.evaluate(() => window.api.recording.stop());
  let list = [];
  for (let i = 0; i < 20; i += 1) { await sleep(300); list = await page.evaluate(() => window.api.recording.list()); if (list.some((f) => /Audit Provider/.test(f.name) && f.size > 0)) break; }
  record(win, 'provider recording file visible', list.some((f) => /Audit Provider/.test(f.name) && f.size > 0), { stopped: !!stopped.ok, size, list: list.slice(0, 2) });
  await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
  await sleep(500);
  record(win, 'recordings page shows file', (await page.evaluate(() => document.getElementById('view').innerText)).includes('Audit Provider'));
  await shot(page, 'A-03-provider-recordings');
}

async function windowUI(ctx) {
  const { win, page } = ctx;
  const routes = ['home', 'live', 'guide', 'movies', 'series', 'favorites', 'search', 'history', 'recordings', 'downloads', 'multiview', 'pro', 'sources', 'settings'];
  for (let i = 0; i < routes.length; i += 1) {
    const r = routes[i];
    await page.evaluate((route) => window.__novaTest.navigate(route), r);
    await sleep(350);
    const txt = await page.evaluate(() => document.getElementById('view').innerText.slice(0, 120));
    record(win, 'route ' + r, !!txt, txt);
    await shot(page, 'B-' + String(i + 1).padStart(2, '0') + '-' + r);

    const labels = await page.evaluate(() => Array.from(document.querySelectorAll('#view button, .topbar button'))
      .map((b) => ({ label: (b.innerText || b.title || '').trim(), disabled: !!b.disabled }))
      .filter((x) => x.label && !x.disabled).map((x) => x.label));
    const dangerous = /remove|delete|reset|clear|factory|forget|sign out|backup|export|import|scan/i;
    let clicked = 0;
    for (const label of labels.slice(0, 14)) {
      if (dangerous.test(label)) continue;
      try {
        await page.evaluate((t) => {
          const b = Array.from(document.querySelectorAll('#view button, .topbar button')).find((x) => (x.innerText || x.title || '').trim() === t);
          if (b && !b.disabled) b.click();
        }, label);
        clicked += 1;
        await sleep(80);
        await page.keyboard.press('Escape');
      } catch (_) {}
    }
    record(win, 'safe buttons ' + r, true, { clicked });
  }
  // The safe-button sweep can open the XMLTV guide modal; close it exactly as
  // the UI does ([data-close] / Escape) before touching the settings menu.
  for (let i = 0; i < 3; i += 1) {
    await page.evaluate(() => {
      const m = document.getElementById('modalRoot');
      if (m && !m.hidden) {
        const x = m.querySelector('[data-close]') || m.querySelector('button');
        if (x) x.click();
      }
    });
    await page.keyboard.press('Escape');
    await sleep(150);
    if (!(await page.evaluate(() => { const m = document.getElementById('modalRoot'); return !!m && !m.hidden; }))) break;
  }
  record(win, 'modal closed before settings', await page.evaluate(() => { const m = document.getElementById('modalRoot'); return !m || m.hidden; }));
  await page.evaluate(() => window.__novaTest.navigate('settings'));
  await sleep(400);
  await page.waitForSelector('.settings-menu button', { timeout: 8000 }).catch(() => {});
  const tabButtons = page.locator('.settings-menu button');
  const tabCount = await tabButtons.count();
  record(win, 'settings menu present', tabCount >= 7, tabCount);
  for (let i = 0; i < Math.min(tabCount, 7); i += 1) {
    try {
      const label = (await tabButtons.nth(i).innerText()).trim();
      await tabButtons.nth(i).click({ timeout: 3000 });
      await sleep(250);
      record(win, 'settings tab ' + label, true);
      await shot(page, 'B-settings-' + String(i + 1).padStart(2, '0') + '-' + label.replace(/[^\w]/g, ''));
    } catch (e) { record(win, 'settings tab #' + i, false, e.message.slice(0, 120)); }
  }
  await page.evaluate(() => window.__novaTest.setLanguage('ar'));
  await sleep(300);
  record(win, 'language toggle ar', (await page.evaluate(() => window.__novaTest.state.settings.language)) === 'ar');
  await shot(page, 'B-language-ar');
  await page.evaluate(() => window.__novaTest.setLanguage('en'));
  await sleep(200);
}

async function windowPIN(ctx) {
  const { win, page } = ctx;
  await page.evaluate(() => window.__novaTest.navigate('pro'));
  await sleep(400);
  const card = page.locator('.pro-card').filter({ hasText: 'Parental controls' });
  await card.locator('input[placeholder="New PIN"]').fill('4321');
  await card.locator('button:has-text("Set PIN")').click();
  await sleep(200);
  const pinSet = await page.evaluate(() => window.api.pro.parental.get().then((r) => r.pinSet));
  record(win, 'PIN set via real UI', !!pinSet, pinSet);
  await card.locator('.switch').first().click();
  await sleep(100);
  await card.locator('button:has-text("Save")').first().click();
  await sleep(200);
  const enabled = await page.evaluate(() => window.api.pro.parental.get().then((r) => r.config.enabled));
  const wrongToast = await page.evaluate(() => Array.from(document.querySelectorAll('*')).some((e) => e.children.length === 0 && /Wrong PIN/i.test(e.textContent || '')));
  record(win, 'save right after PIN set', !!enabled && !wrongToast, { enabled, wrongToast });
  await shot(page, 'C-01-parental-enabled');

  for (let i = 0; i < 10; i += 1) {
    const cur = card.locator('input[placeholder="Current PIN"]');
    await cur.fill('bad' + i);
    await card.locator('button:has-text("Save")').first().click();
    await sleep(50);
  }
  const st = await page.evaluate(() => window.api.pro.parental.pinStatus());
  record(win, 'PIN lockout after 10 failures', !!st.locked && st.fails >= 10, st);
  await shot(page, 'C-02-parental-lockout');

  await page.evaluate(() => window.__novaTest.navigate('settings'));
  await sleep(300);
  const sys = page.locator('#view button').filter({ hasText: /System/i }).first();
  try { await sys.click({ timeout: 2000 }); await sleep(200); record(win, 'settings system tab', true); } catch (e) { record(win, 'settings system tab', false, e.message.slice(0, 100)); }
  await shot(page, 'C-03-settings-system');
  await page.evaluate(() => window.__novaTest.navigate('downloads'));
  await sleep(300);
  record(win, 'downloads window renders', (await page.evaluate(() => document.getElementById('view').innerText)).includes('Downloads'));
  await shot(page, 'C-04-downloads');
}

(async () => {
  const windows = [];
  try {
    windows.push(await openWindow('A-provider', 9401));
    windows.push(await openWindow('B-ui', 9402));
    windows.push(await openWindow('C-pin', 9403, {}, { GOMIZ_PIN_TEST: '1' }));
    await Promise.allSettled([
      windowProvider(windows[0]).catch((e) => record('A-provider', 'harness', false, e.message)),
      windowUI(windows[1]).catch((e) => record('B-ui', 'harness', false, e.message)),
      windowPIN(windows[2]).catch((e) => record('C-pin', 'harness', false, e.message))
    ]);
  } catch (e) {
    record('harness', 'startup', false, e.message);
  } finally {
    const appErrors = allErrors.filter((e) => !/Failed to load resource|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|status of 4\d\d|status of 5\d\d|ERR_ABORTED|net::/i.test(e.text));
    record('ALL', 'application JS errors', appErrors.length === 0, appErrors.slice(0, 10));
    const payload = {
      generatedAt: new Date().toISOString(),
      windows: windows.map((w) => w.win),
      total: results.length,
      passed: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
      errors: { all: allErrors, application: appErrors },
      results
    };
    fs.writeFileSync(path.join(shots, 'results.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
    for (const w of windows) { try { await w.browser.close(); } catch (_) {} try { w.child.kill(); } catch (_) {} try { w.logStream.end(); } catch (_) {} }
    console.log('MULTI_WINDOW_RESULT ' + payload.passed + '/' + payload.total + ' pass, ' + appErrors.length + ' app errors');
    process.exitCode = payload.failed || appErrors.length ? 1 : 0;
  }
})();
