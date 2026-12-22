'use strict';
// Real provider verification: adds the user-provided free Xtream server,
// loads its real playlist, opens a real channel and records it end-to-end.
// Credentials are public demo credentials supplied by the user; env vars may
// override them. Screenshots: docs/test-screenshots/provider/
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const shots = path.join(root, 'docs', 'test-screenshots', 'provider');
fs.mkdirSync(shots, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-provider-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1,
  settings: {
    consentShown: true, onboarded: true, welcomeDone: true, language: 'en',
    analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false,
    locationAuto: false, recordingsDir: path.join(tmp, 'recordings')
  },
  sources: [], library: {}, schedules: []
}));
const provider = {
  url: process.env.NEXONIC_URL || 'https://nexonic-iptv.shahrukhalid.workers.dev',
  username: process.env.NEXONIC_USER || 'nexonic',
  password: process.env.NEXONIC_PASS || 'free'
};
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  const child = spawn(exe, [root, '--remote-debugging-port=9347', '--user-data-dir=' + userData], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let appStdout = '', appStderr = '';
  child.stdout.on('data', (d) => { appStdout += d.toString(); });
  child.stderr.on('data', (d) => { appStderr += d.toString(); });
  let browser;
  try {
    for (let i = 0; i < 60; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9347'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    if (!page) throw new Error('renderer page not found');
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });

    // Under heavy parallel load the provider API can abort once; retry like a
    // real user before declaring failure.
    let added = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      added = await page.evaluate((p) => window.api.sources.add({ name: 'Nexonic Free IPTV', kind: 'xtream', url: p.url, username: p.username, password: p.password }), provider);
      if (added && added.source && !added.error) break;
      await new Promise((r) => setTimeout(r, 2000));
    }
    console.log('SOURCE_ADD', JSON.stringify(added));
    t('provider source added', !!(added && added.source && !added.error), added);

    await page.evaluate(async () => window.__novaTest.reload());
    await page.waitForFunction(() => window.__novaTest.state.items.length > 1000, null, { timeout: 90000 }).catch(() => {});
    const info = await page.evaluate(() => ({ sources: window.__novaTest.state.sources.length, items: window.__novaTest.state.items.length, live: window.__novaTest.state.items.filter((x) => x.kind === 'live').length }));
    console.log('LIBRARY', JSON.stringify(info));
    t('real provider playlist loaded', info.items > 1000 && info.live > 1000, info);

    await page.evaluate(() => window.__novaTest.navigate('sources'));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(shots, '01-provider-source.png') });
    await page.evaluate(() => window.__novaTest.navigate('home'));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(shots, '02-provider-channels.png') });

    const channel = await page.evaluate(() => window.__novaTest.state.items.find((x) => /Sky News Arabia/i.test(x.name) && !/Vertical/i.test(x.name)) || window.__novaTest.state.items.find((x) => x.kind === 'live'));
    console.log('CHANNEL', JSON.stringify(channel && { name: channel.name, url: channel.url }));
    t('real channel found', !!channel, channel && channel.name);

    await page.evaluate((it) => window.__novaTest.play(it, window.__novaTest.state.items), channel);
    await page.waitForTimeout(5000);
    const player = await page.evaluate(() => { const p = window.__novaTest.player(); return { open: p && p.open, live: p && p.isLive, name: p && p.item && p.item.name, error: p && p.errorBox && !p.errorBox.hidden }; });
    console.log('PLAYER', JSON.stringify(player));
    t('real provider channel opens without error', !!player.open && !!player.live && !player.error, player);
    await page.screenshot({ path: path.join(shots, '03-provider-live-player.png') });

    let list = [];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const started = await page.evaluate((it) => window.api.recording.start(it.url, it.headers || {}, 'Provider ' + it.name, it.key), channel);
      console.log('REC_START', JSON.stringify(started));
      t('recording started on provider channel', !!(started && started.ok && started.path), started);
      if (!started || !started.ok) continue;

      // Stop as soon as real bytes are on disk (max 60s). A live provider can
      // intermittently end the stream early; retry once in that case.
      let during = null;
      for (let i = 0; i < 30; i += 1) {
        await page.waitForTimeout(2000);
        during = await page.evaluate(() => window.api.recording.status());
        const sz = during && during.path && fs.existsSync(during.path) ? fs.statSync(during.path).size : 0;
        if (sz > 100000 || !during.recording) break;
      }
      console.log('REC_DURING', JSON.stringify(during));
      const stopped = await page.evaluate(() => window.api.recording.stop());
      console.log('REC_STOP', JSON.stringify(stopped));
      if (stopped && stopped.path) console.log('REC_FILE', JSON.stringify({ exists: fs.existsSync(stopped.path), size: fs.existsSync(stopped.path) ? fs.statSync(stopped.path).size : 0 }));

      for (let i = 0; i < 30; i += 1) {
        await new Promise((r) => setTimeout(r, 300));
        list = await page.evaluate(() => window.api.recording.list());
        if (list.some((f) => /Provider Sky News Arabia/.test(f.name) && f.size > 0)) break;
      }
      if (list.some((f) => /Provider Sky News Arabia/.test(f.name) && f.size > 0)) break;
    }
    console.log('REC_STATUS', JSON.stringify(await page.evaluate(() => window.api.recording.status())));
    console.log('REC_LIST', JSON.stringify(list));
    t('finished provider recording appears with bytes', list.some((f) => /Provider Sky News Arabia/.test(f.name) && f.size > 0), list);

    await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
    await page.waitForTimeout(500);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('Recordings page shows provider file', /Provider Sky News Arabia/.test(text), text.slice(0, 200));
    await page.screenshot({ path: path.join(shots, '04-provider-recording.png') });
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
  console.log(failed ? 'REAL PROVIDER TESTS FAILED (' + failed + ')' : 'ALL REAL PROVIDER TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
