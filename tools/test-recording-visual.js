'use strict';
// Phase 3 visual verification: overlapping schedules show "Waiting", not silent failure.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const ffmpeg = require('ffmpeg-static');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-rec-visual-'));
const ts = path.join(tmp, 'feed.ts');
spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '12', '-c:v', 'mpeg2video', '-c:a', 'mp2', '-f', 'mpegts', ts]);
const server = http.createServer((q, r) => {
  r.writeHead(200, { 'content-type': 'video/mp2t' });
  const p = spawn(ffmpeg, ['-re', '-i', ts, '-c', 'copy', '-f', 'mpegts', 'pipe:1'], { stdio: ['ignore', 'pipe', 'ignore'] });
  p.stdout.pipe(r);
  q.on('close', () => { try { p.kill(); } catch (_) {} });
});
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/live.ts';
  const child = spawn(exe, [root, '--remote-debugging-port=9343', '--user-data-dir=' + userData], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let appLog = '';
  child.stdout.on('data', (d) => { appLog += d.toString(); });
  child.stderr.on('data', (d) => { appLog += d.toString(); });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9343'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    const start = Date.now() + 500;
    await page.evaluate(({ url, start }) => {
      return Promise.all([
        window.api.pro.sched.add({ name: 'Rec-A', url, startAt: start, endAt: start + 9000 }),
        window.api.pro.sched.add({ name: 'Rec-B', url, startAt: start + 500, endAt: start + 8500 })
      ]);
    }, { url, start });
    await new Promise((r) => setTimeout(r, 8000));
    const states = await page.evaluate(() => window.api.pro.sched.list().then((r) => r.items.map((x) => [x.name, x.state, x.error])));
    console.log('SCHEDULE_STATES', JSON.stringify(states));
    console.log('APP_LOG', appLog.slice(-800));
    await page.evaluate(() => window.__novaTest.navigate('pro'));
    await page.waitForTimeout(300);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    const visibleWaiting = /Waiting/.test(text) || /بانتظار/.test(text);
    const shot = path.join(tmp, 'recording-states.png');
    await page.screenshot({ path: shot });
    console.log('REC_VISUAL_SHOT', shot);
    const ok = states.some((x) => x[1] === 'queued') && visibleWaiting;
    console.log(ok ? 'REC_VISUAL_PASS' : 'REC_VISUAL_FAIL');
    process.exitCode = ok ? 0 : 1;
  } catch (e) { console.error('REC_VISUAL_FAIL', e.message); process.exitCode = 1; }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} server.close(); }
})();
