'use strict';
// Real visual proof: record Sky News Arabia for a full 60 seconds in the real
// app, then open the finished file from the Recordings page and verify playback.
// No mocks. Screenshots: docs/test-screenshots/record-replay/.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const shots = path.join(root, 'docs', 'test-screenshots', 'record-replay');
fs.mkdirSync(shots, { recursive: true });
const provider = {
  url: process.env.NEXONIC_URL || 'https://nexonic-iptv.shahrukhalid.workers.dev',
  username: process.env.NEXONIC_USER || 'nexonic',
  password: process.env.NEXONIC_PASS || 'free'
};
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-record-replay-'));
  const userData = path.join(tmp, 'user-data');
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
    version: 1,
    settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false, recordingsDir: path.join(tmp, 'recordings') },
    sources: [], library: {}, schedules: []
  }));
  const child = spawn(exe, [root, '--remote-debugging-port=9367', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 80; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9367'); break; } catch (_) { await sleep(250); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const added = await page.evaluate((p) => window.api.sources.add({ name: 'Nexonic Free IPTV', kind: 'xtream', url: p.url, username: p.username, password: p.password }), provider);
      if (added && added.source && !added.error) break;
      await sleep(2000);
    }
    await page.evaluate(async () => window.__novaTest.reload());
    await page.waitForFunction(() => window.__novaTest.state.items.length > 100, null, { timeout: 90000 }).catch(() => {});
    const ch = await page.evaluate(() => window.__novaTest.state.items.find((x) => /Sky News Arabia/i.test(x.name) && !/Vertical/i.test(x.name)));
    t('Sky News Arabia loaded', !!ch, ch && ch.name);
    await page.evaluate((it) => window.__novaTest.play(it, window.__novaTest.state.items), ch);
    await sleep(4000);
    const player = await page.evaluate(() => { const p = window.__novaTest.player(); return { open: p && p.open, name: p && p.item && p.item.name, error: p && p.errorBox && !p.errorBox.hidden }; });
    t('live channel opens without error', !!player.open && !player.error, player);
    await page.screenshot({ path: path.join(shots, '01-live-before-record.png') });
    // Close the live player so its overlay cannot block the Recordings UI.
    await page.evaluate(() => window.__novaTest.player().close());
    await sleep(400);
    t('live player closed before recording', await page.evaluate(() => document.getElementById('playerRoot').hidden));

    const started = await page.evaluate((it) => window.api.recording.start(it.url, it.headers || {}, 'One Minute Sky', it.key), ch);
    t('one-minute recording started', !!(started && started.ok && started.path), started);
    t('highest quality HLS variant selected', !!(started && started.target && /index__6\.m3u8/.test(started.target.variant || '') && /1920x1080/.test(started.target.resolution || '')), started && started.target);
    const t0 = Date.now();
    const sizes = [];
    for (let i = 0; i < 12; i += 1) {
      await sleep(5000);
      const st = await page.evaluate(() => window.api.recording.status());
      const sz = st && st.path && fs.existsSync(st.path) ? fs.statSync(st.path).size : 0;
      sizes.push(sz);
      console.log('TICK', (Date.now() - t0) / 1000 + 's', sz);
    }
    const elapsed = Date.now() - t0;
    t('recorded for a full 60 seconds', elapsed >= 60000, elapsed);
    t('file has real bytes at the end of the minute', sizes[sizes.length - 1] > 100000, sizes);
    const stopped = await page.evaluate(() => window.api.recording.stop());
    await sleep(800);
    const file = started && started.path;
    const size = file && fs.existsSync(file) ? fs.statSync(file).size : 0;
    console.log('FILE', JSON.stringify({ path: file, size, stop: stopped && stopped.ok }));
    t('finished file exists with real bytes', size > 100000, { size });

    await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
    await sleep(400);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('Recordings page shows the file', text.includes('One Minute Sky'), text.slice(0, 180));
    await page.screenshot({ path: path.join(shots, '02-recordings-list.png') });

    const row = page.locator('#view .dl-row').filter({ hasText: 'One Minute Sky' }).first();
    await row.locator('button').first().click();
    let play = null;
    for (let i = 0; i < 30; i += 1) {
      await sleep(1000);
      play = await page.evaluate(() => {
        const p = window.__novaTest.player();
        const v = document.getElementById('video');
        return {
          open: !!(p && p.open), name: p && p.item && p.item.name,
          error: !!(p && p.errorBox && !p.errorBox.hidden),
          ready: v ? v.readyState : -1, time: v ? Number(v.currentTime || 0) : 0,
          paused: v ? v.paused : true, src: v ? String(v.currentSrc || '').slice(-60) : ''
        };
      });
      if (play.ready >= 2 && play.time > 0) break;
    }
    console.log('REPLAY', JSON.stringify(play));
    t('recorded file replays in the app', !!play.open && /One Minute Sky/.test(play.name || '') && !play.error && play.ready >= 2 && play.time > 0, play);
    await page.screenshot({ path: path.join(shots, '03-recorded-playback.png') });

    const after = file && fs.existsSync(file) ? fs.statSync(file).size : 0;
    t('file unchanged by replay', after === size, { before: size, after });
    if (file) {
      const ffmpeg = require(path.join(root, 'node_modules', 'ffmpeg-static'));
      const p = spawn(ffmpeg, ['-hide_banner', '-i', file, '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      p.stderr.on('data', (d) => { err += d.toString(); });
      await new Promise((r) => p.on('exit', r));
      const streams = err.match(/(Video:|Audio:)[^\n]*/g) || [];
      t('recorded file is high quality with audio', /1920x1080/.test(err) && /Audio:/.test(err), streams);
    }
  } catch (e) {
    t('record-replay harness', false, e.message);
  } finally {
    if (browser) await browser.close().catch(() => {});
    try { child.kill(); } catch (_) {}
  }
  console.log(failed ? 'RECORD_REPLAY_TESTS FAILED (' + failed + ')' : 'ALL RECORD REPLAY TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
