'use strict';
// Radical real-app verification: real Electron, real sample channels, real UI clicks.
// No stubs, no mocks, no installer build. Screenshots are saved to docs/test-screenshots/.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const shots = path.join(root, 'docs', 'test-screenshots', 'run-3');
fs.mkdirSync(shots, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-full-real-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false, locationAuto: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
const results = [];
const errors = [];
const step = async (page, name, action) => {
  try {
    const detail = await action();
    results.push({ name, ok: true, detail });
    console.log('PASS ' + name + (detail ? ' :: ' + JSON.stringify(detail).slice(0, 200) : ''));
  } catch (e) {
    results.push({ name, ok: false, error: e.message });
    console.log('FAIL ' + name + ' :: ' + e.message);
  }
};
(async () => {
  const child = spawn(exe, [root, '--remote-debugging-port=9361', '--user-data-dir=' + userData], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let appLog = '';
  child.stdout.on('data', (d) => { appLog += d.toString(); });
  child.stderr.on('data', (d) => { appLog += d.toString(); });
  let browser;
  try {
    for (let i = 0; i < 60; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9361'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    if (!page) throw new Error('renderer page not found');
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });

    const shot = (name) => page.screenshot({ path: path.join(shots, name + '.png') });

    await step(page, 'home renders', async () => { await shot('01-home'); return await page.evaluate(() => document.getElementById('view').innerText.slice(0, 80)); });

    await step(page, 'load real sample channels', async () => {
      await page.evaluate(() => window.__novaTest.navigate('sources'));
      await page.waitForTimeout(300);
      const btn = page.locator('button').filter({ hasText: /Sample playlist|قائمة تجريبية|demo/i }).first();
      await btn.click();
      await page.waitForTimeout(4000);
      const info = await page.evaluate(() => ({ sources: window.__novaTest.state.sources.length, items: window.__novaTest.state.items.length }));
      await shot('02-sources-real-playlist');
      return info;
    });

    await step(page, 'home shows real channels', async () => {
      await page.evaluate(() => window.__novaTest.navigate('home'));
      await page.waitForTimeout(500);
      const info = await page.evaluate(() => ({ items: window.__novaTest.state.items.length, live: window.__novaTest.state.items.filter((x) => x.kind === 'live').length }));
      await shot('03-home-real-channels');
      return info;
    });

    await step(page, 'open real live channel', async () => {
      const item = await page.evaluate(() => window.__novaTest.state.items.find((x) => String(x.url).includes('getaj.net')) || window.__novaTest.state.items.find((x) => x.kind === 'live'));
      if (!item) throw new Error('no live channel in playlist');
      await page.evaluate((it) => window.__novaTest.play(it, window.__novaTest.state.items), item);
      await page.waitForTimeout(3500);
      const p = await page.evaluate(() => { const p = window.__novaTest.player(); return { open: p && p.open, live: p && p.isLive, name: p && p.item && p.item.name }; });
      await shot('04-player-real-live');
      return p;
    });

    await step(page, 'player drawer + channels', async () => {
      await page.click('#drawerBtn');
      await page.waitForTimeout(500);
      const visible = await page.isVisible('#channelDrawer.open');
      await shot('05-player-channel-drawer');
      await page.click('#drawerClose');
      return { visible };
    });

    await step(page, 'player next/prev', async () => {
      const before = await page.evaluate(() => { const p = window.__novaTest.player(); return p && p.item && p.item.key; });
      await page.click('#nextCh');
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => { const p = window.__novaTest.player(); return p && p.item && p.item.key; });
      return { before, after };
    });

    await step(page, 'close player', async () => {
      await page.click('#playerBack');
      await page.waitForTimeout(300);
      return await page.evaluate(() => !!(window.__novaTest.player() && window.__novaTest.player().open));
    });

    await step(page, 'open real VOD (HLS)', async () => {
      const item = await page.evaluate(() => window.__novaTest.state.items.find((x) => String(x.url).includes('x36xhzz')));
      if (!item) throw new Error('no VOD item');
      await page.evaluate((it) => window.__novaTest.play(it, window.__novaTest.state.items), item);
      await page.waitForTimeout(3000);
      const st = await page.evaluate(() => { const p = window.__novaTest.player(); return { open: p && p.open, live: p && p.isLive, engine: p && (p.hls ? 'hls' : 'native') }; });
      await shot('06-player-real-vod');
      await page.evaluate(() => window.__novaTest.player().close());
      return st;
    });

    for (const [route, file] of [['live', '07-live-receiver'], ['guide', '08-guide'], ['favorites', '09-favorites'], ['downloads', '10-downloads'], ['recordings', '11-recordings']]) {
      await step(page, 'navigate ' + route, async () => {
        await page.evaluate((r) => window.__novaTest.navigate(r), route);
        await page.waitForTimeout(500);
        await shot(file);
        if (route === 'guide') await page.keyboard.press('Escape');
        return await page.evaluate(() => document.getElementById('view').innerText.slice(0, 60));
      });
    }

    await step(page, 'multiview overlay', async () => {
      await page.evaluate(() => window.__novaTest.openMultiview());
      await page.waitForTimeout(600);
      await shot('12-multiview');
      const open = await page.evaluate(() => !!(window.GomizMultiview && window.GomizMultiview.isOpen()));
      await page.keyboard.press('Escape');
      return { open };
    });

    await step(page, 'PRO tools scan button', async () => {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      if (!(await page.evaluate(() => document.getElementById('modalRoot').hidden))) {
        await page.locator('#modalRoot button[data-close], #modalRoot .modal-close').first().click().catch(() => {});
      }
      await page.evaluate(() => window.__novaTest.navigate('pro'));
      await page.waitForTimeout(400);
      await shot('13-pro-tools');
      const btn = page.locator('button').filter({ hasText: /Scan channels|افحص القنوات/ }).first();
      await btn.click();
      await page.waitForTimeout(1200);
      await shot('14-pro-scan');
      return await page.evaluate(() => document.getElementById('view').innerText.slice(0, 100));
    });

    const tabs = ['general', 'home', 'player', 'subtitles', 'storage', 'system', 'about'];
    for (const tab of tabs) {
      await step(page, 'settings tab ' + tab, async () => {
        await page.evaluate((t) => { window.__novaTest.navigate('settings'); window.__novaTest.state.settingsTab = t; window.__novaTest.render(); }, tab);
        await page.waitForTimeout(350);
        await shot('15-settings-' + tab);
        return await page.evaluate(() => document.getElementById('view').innerText.slice(0, 70));
      });
    }

    await step(page, 'language toggle', async () => {
      await page.click('#langBtn');
      await page.waitForTimeout(400);
      await shot('16-language-ar');
      const lang = await page.evaluate(() => document.documentElement.lang);
      await page.click('#langBtn');
      return { lang };
    });

    await step(page, 'search real channels', async () => {
      await page.evaluate(() => window.__novaTest.navigate('home'));
      await page.waitForTimeout(200);
      await page.fill('.searchbox input', 'Al Jazeera');
      await page.waitForTimeout(500);
      await shot('17-search');
      const n = await page.evaluate(() => window.__novaTest.state.items.filter((x) => /Jazeera/i.test(x.name)).length);
      await page.fill('.searchbox input', '');
      return { matches: n };
    });

    await step(page, 'exercise safe buttons across pages', async () => {
      const dangerous = /remove|delete|reset|clear|factory|forget|sign out|install|update|download|scan|backup|export|import|snapshot|إزالة|حذف|مسح|تصفير|إعادة تعيين/i;
      const clicked = [], skipped = [];
      for (const r of ['home', 'sources', 'settings', 'pro', 'downloads', 'recordings']) {
        await page.evaluate((route) => window.__novaTest.navigate(route), r);
        await page.waitForTimeout(200);
        const labels = await page.evaluate(() => Array.from(document.querySelectorAll('#view button, .topbar button'))
          .map((b) => ({ label: (b.innerText || b.title || '').trim(), disabled: !!b.disabled }))
          .filter((x) => x.label && !x.disabled).map((x) => x.label));
        for (const label of labels.slice(0, 20)) {
          if (dangerous.test(label)) { skipped.push(r + ':' + label); continue; }
          try {
            await page.evaluate((t) => {
              const b = Array.from(document.querySelectorAll('#view button, .topbar button')).find((x) => (x.innerText || x.title || '').trim() === t);
              if (b && !b.disabled) b.click();
            }, label);
            clicked.push(r + ':' + label);
            await page.waitForTimeout(120);
            await page.keyboard.press('Escape');
          } catch (_) {}
        }
      }
      await shot('18-buttons-exercised');
      return { clicked: clicked.length, skipped: skipped.length, sample: clicked.slice(0, 20) };
    });

    const appErrors = errors.filter((e) => !/Failed to load resource|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|status of 4\d\d|status of 5\d\d/i.test(e));
    results.push({ name: 'js-errors', ok: appErrors.length === 0, errors: appErrors.slice(0, 20), networkErrors: errors.length - appErrors.length });
    console.log(appErrors.length ? 'FAIL js-errors :: ' + JSON.stringify(appErrors.slice(0, 5)) : 'PASS js-errors (network errors: ' + (errors.length - appErrors.length) + ')');
  } catch (e) {
    console.error('FATAL', e);
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(shots, 'results.json'), JSON.stringify({ generatedAt: new Date().toISOString(), results, errors, appLogTail: appLog.slice(-2000) }, null, 2), 'utf8');
    if (browser) await browser.close().catch(() => {});
    try { child.kill(); } catch (_) {}
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log('SUMMARY ' + (results.length - failed) + '/' + results.length + ' steps ok');
  process.exitCode = failed ? 1 : 0;
})();
