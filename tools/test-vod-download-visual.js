'use strict';
// Direct app test: download a movie/series file and verify it completes in the UI.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const ffmpeg = require('ffmpeg-static');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-vod-visual-'));
const mp4 = path.join(tmp, 'movie.mp4');
spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=15', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '8', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', '-movflags', '+faststart', mp4]);
const data = fs.readFileSync(mp4);
const server = http.createServer((q, r) => {
  const range = String(q.headers.range || '');
  const m = /bytes=(\d+)-/.exec(range);
  if (m) {
    const start = Number(m[1]);
    r.writeHead(206, { 'content-type': 'video/mp4', 'content-range': `bytes ${start}-${data.length - 1}/${data.length}`, 'accept-ranges': 'bytes', 'content-length': data.length - start });
    return r.end(data.slice(start));
  }
  r.writeHead(200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': data.length });
  r.end(data);
});
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/movie.mp4';
  const child = spawn(exe, [root, '--remote-debugging-port=9351', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9351'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    const added = await page.evaluate((u) => window.api.downloads.add({ title: 'Movie Test', url: u }), url);
    t('download accepted', !!(added && added.record && !added.error), added);
    let rec = null;
    for (let i = 0; i < 40; i += 1) {
      await new Promise((r) => setTimeout(r, 250));
      rec = await page.evaluate((id) => window.api.downloads.list().then((l) => l.find((d) => d.id === id)), added.record.id);
      if (rec && ['Complete', 'Failed'].includes(rec.state)) break;
    }
    console.log('FINAL', rec && rec.state, rec && rec.size, rec && rec.error);
    t('movie download completes with bytes', rec && rec.state === 'Complete' && rec.received > 1000, rec);
    await page.evaluate(() => window.__novaTest.navigate('downloads'));
    await page.waitForTimeout(300);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('Downloads page shows the movie', /Movie Test/.test(text) && /Complete/i.test(text), text.slice(0, 160));
    const shot = path.join(root, 'docs', 'test-screenshots', 'run-4', '20-vod-complete.png');
    await page.screenshot({ path: shot });
    console.log('VOD_SHOT', shot);
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} server.close(); }
  console.log(failed ? 'VOD_VISUAL_TESTS FAILED (' + failed + ')' : 'VOD_VISUAL_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
