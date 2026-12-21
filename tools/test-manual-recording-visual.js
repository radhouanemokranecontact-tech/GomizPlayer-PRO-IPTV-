'use strict';
// Direct app test: manual recording from the player button (the path that produced AggregateError).
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const ffmpeg = require('ffmpeg-static');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-rec-manual-'));
const ts = path.join(tmp, 'feed.ts');
spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=15', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '15', '-c:v', 'mpeg2video', '-c:a', 'mp2', '-f', 'mpegts', ts]);
const server = http.createServer((q, r) => {
  r.writeHead(200, { 'content-type': 'video/mp2t' });
  const p = spawn(ffmpeg, ['-re', '-i', ts, '-c', 'copy', '-f', 'mpegts', 'pipe:1'], { stdio: ['ignore', 'pipe', 'ignore'] });
  p.stdout.pipe(r);
  q.on('close', () => { try { p.kill(); } catch (_) {} });
});
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false, recordingsDir: path.join(tmp, 'recordings') }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/live.ts';
  const child = spawn(exe, [root, '--remote-debugging-port=9353', '--user-data-dir=' + userData], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let appLog = '';
  child.stdout.on('data', (d) => { appLog += d.toString(); });
  child.stderr.on('data', (d) => { appLog += d.toString(); });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9353'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    await page.evaluate((u) => {
      window.__novaTest.play({ key: 'manual-live', name: 'Manual Channel', kind: 'live', group: 'Test', url: u }, []);
    }, url);
    await page.waitForTimeout(500);
    const started = await page.evaluate((u) => window.api.recording.start(u, {}, 'Manual Channel', 'manual-live'), url);
    console.log('START_RESULT', JSON.stringify(started));
    await page.waitForTimeout(2500);
    const during = await page.evaluate(() => window.api.recording.status());
    console.log('DURING', JSON.stringify(during));
    console.log('FILE_DURING', during && during.path ? fs.existsSync(during.path) && fs.statSync(during.path).size : 'n/a');
    t('recording started from player button', !!(during && during.recording), during);
    t('no AggregateError toast', !(await page.evaluate(() => document.body.innerText.includes('Unsafe recording URL'))));
    // Stop through the real IPC (the error overlay can cover the button in headless).
    await page.evaluate(() => window.api.recording.stop());
    await page.waitForTimeout(600);
    let list = [];
    for (let i = 0; i < 12; i += 1) {
      await new Promise((r) => setTimeout(r, 250));
      list = await page.evaluate(() => window.api.recording.list());
      if (list.some((f) => /Manual Channel/.test(f.name) && f.size > 0)) break;
    }
    console.log('RECORDINGS', JSON.stringify(list));
    console.log('APP_LOG', appLog.slice(-1200));
    console.log('STATUS_AFTER', JSON.stringify(await page.evaluate(() => window.api.recording.status())));
    t('recording file saved', Array.isArray(list) && list.some((f) => /Manual Channel/.test(f.name) && f.size > 0), list);
    await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
    await page.waitForTimeout(400);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('Recordings page shows the file', /Manual Channel/.test(text), text.slice(0, 160));
    const shot = path.join(root, 'docs', 'test-screenshots', 'run-4', '19-manual-recording.png');
    await page.screenshot({ path: shot });
    console.log('MANUAL_REC_SHOT', shot);
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} server.close(); }
  console.log(failed ? 'MANUAL_RECORDING_TESTS FAILED (' + failed + ')' : 'MANUAL_RECORDING_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
