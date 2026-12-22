'use strict';
// Real regression test for the "recording shows but produces no file" failure.
// It selects the highest HLS quality directly, then records the real provider channel with
// NO retry and a 45s deadline, and verifies video + audio in the output.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const { selectBestVariant } = require(path.join(root, 'src', 'main', 'hls-select'));
const provider = {
  url: process.env.NEXONIC_URL || 'https://nexonic-iptv.shahrukhalid.workers.dev',
  username: process.env.NEXONIC_USER || 'nexonic',
  password: process.env.NEXONIC_PASS || 'free'
};
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
const shots = path.join(root, 'docs', 'test-screenshots', 'run-4');
fs.mkdirSync(shots, { recursive: true });
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const chosen = await selectBestVariant('https://nexonic-iptv.shahrukhalid.workers.dev/live/nexonic/free/982871481.m3u8', {});
  console.log('VARIANT', JSON.stringify(chosen));
  t('highest HLS quality selected directly', !!(chosen && /index__6\.m3u8/.test(chosen.url) && chosen.bandwidth >= 4000000 && /1920x1080/.test(chosen.resolution || '')), chosen);
  t('audio rendition resolved', !!(chosen && /index__1\.m3u8/.test(chosen.audioUrl || '')), chosen && chosen.audioUrl);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-fast-var-'));
  const userData = path.join(tmp, 'user-data');
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
    version: 1,
    settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false, recordingsDir: path.join(tmp, 'recordings') },
    sources: [], library: {}, schedules: []
  }));
  const child = spawn(exe, [root, '--remote-debugging-port=9365', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 60; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9365'); break; } catch (_) { await sleep(250); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    let added = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      added = await page.evaluate((p) => window.api.sources.add({ name: 'Nexonic Free IPTV', kind: 'xtream', url: p.url, username: p.username, password: p.password }), provider);
      if (added && added.source && !added.error) break;
      await sleep(2000);
    }
    t('provider source added under load', !!(added && added.source && !added.error), added);
    await page.evaluate(async () => window.__novaTest.reload());
    await page.waitForFunction(() => window.__novaTest.state.items.length > 100, null, { timeout: 90000 }).catch(() => {});
    const ch = await page.evaluate(() => window.__novaTest.state.items.find((x) => /Sky News Arabia/i.test(x.name) && !/Vertical/i.test(x.name)));
    t('real channel loaded', !!ch, ch && ch.name);

    const t0 = Date.now();
    const started = await page.evaluate((it) => window.api.recording.start(it.url, it.headers || {}, 'Fast Variant', it.key), ch);
    console.log('START', JSON.stringify(started));
    t('recording started without retry', !!(started && started.ok && started.path), started);
    let size = 0;
    for (let i = 0; i < 23; i += 1) {
      await sleep(2000);
      const st = await page.evaluate(() => window.api.recording.status());
      size = st && st.path && fs.existsSync(st.path) ? fs.statSync(st.path).size : 0;
      if (size > 100000 || !st.recording) break;
    }
    const elapsed = Date.now() - t0;
    console.log('BYTES', size, 'ELAPSED_MS', elapsed);
    t('file produced within 45s with no retry', size > 100000, { size, elapsed });
    await page.evaluate(() => window.api.recording.stop());
    await sleep(500);
    const list = await page.evaluate(() => window.api.recording.list());
    t('finished file visible in Recordings', list.some((f) => /Fast Variant/.test(f.name) && f.size > 0), list.slice(0, 2));
    await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
    await sleep(300);
    t('Recordings page shows file', (await page.evaluate(() => document.getElementById('view').innerText)).includes('Fast Variant'));
    await page.screenshot({ path: path.join(shots, '23-fast-variant-recording.png') });

    const out = list.find((f) => /Fast Variant/.test(f.name) && f.size > 0);
    if (out) {
      const ffmpeg = require(path.join(root, 'node_modules', 'ffmpeg-static'));
      const p = spawn(ffmpeg, ['-hide_banner', '-i', out.path, '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      p.stderr.on('data', (d) => { err += d.toString(); });
      await new Promise((r) => p.on('exit', r));
      t('recording keeps high quality with audio', /Video:/.test(err) && /Audio:/.test(err) && /1920x1080/.test(err), err.match(/(Video:|Audio:)[^\n]*/g));
    }
  } catch (e) {
    t('fast variant harness', false, e.message);
  } finally {
    if (browser) await browser.close().catch(() => {});
    try { child.kill(); } catch (_) {}
  }
  console.log(failed ? 'FAST_VARIANT_TESTS FAILED (' + failed + ')' : 'ALL FAST VARIANT TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
