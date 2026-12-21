'use strict';
// Real-app visual test: record a public live HLS channel, stop, and verify the
// finished file appears in the Recordings page. No stubs or fake timers.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-real-live-rec-'));
const userData = path.join(tmp, 'user-data');
const shots = path.join(root, 'docs', 'test-screenshots', 'run-4');
fs.mkdirSync(userData, { recursive: true });
fs.mkdirSync(shots, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1,
  settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false, recordingsDir: path.join(tmp, 'recordings') },
  sources: [], library: {}, schedules: []
}));
// A single low-bitrate variant: the master playlist first enumerates many
// variants/segments and can produce no bytes inside a short test window.
const url = 'https://test-streams.mux.dev/x36xhzz/url_2/193039199_mp4_h264_aac_ld_7.m3u8';
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  const child = spawn(exe, [root, '--remote-debugging-port=9345', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9345'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });

    const started = await page.evaluate((u) => window.api.recording.start(u, {}, 'Real HLS Recording', 'real-hls-rec'), url);
    console.log('START_RESULT', JSON.stringify(started));
    t('real live recording started', !!(started && started.ok && started.path), started);
    let during = null;
    let sizeDuring = 0;
    for (let i = 0; i < 25; i += 1) {
      await page.waitForTimeout(2000);
      during = await page.evaluate(() => window.api.recording.status());
      sizeDuring = during && during.path && fs.existsSync(during.path) ? fs.statSync(during.path).size : 0;
      if (sizeDuring > 100000 || !during.recording) break;
    }
    console.log('DURING', JSON.stringify(during));
    t('recording process is active', !!(during && during.recording), during);
    console.log('SIZE_DURING', sizeDuring);

    const stopped = await page.evaluate(() => window.api.recording.stop());
    console.log('STOP_RESULT', JSON.stringify(stopped));
    let list = [];
    for (let i = 0; i < 20; i += 1) {
      await new Promise((r) => setTimeout(r, 250));
      list = await page.evaluate(() => window.api.recording.list());
      if (list.some((f) => /Real HLS Recording/.test(f.name) && f.size > 0)) break;
    }
    console.log('RECORDINGS', JSON.stringify(list));
    t('finished live recording appears in list', list.some((f) => /Real HLS Recording/.test(f.name) && f.size > 0), list);

    await page.evaluate(async () => { window.__novaTest.navigate('recordings'); await window.__novaTest.reload(); });
    await page.waitForTimeout(400);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('Recordings page shows finished file', /Real HLS Recording/.test(text), text.slice(0, 200));
    const shot = path.join(shots, '22-real-live-recording.png');
    await page.screenshot({ path: shot });
    console.log('REAL_LIVE_SHOT', shot);
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
  console.log(failed ? 'REAL LIVE RECORDING TESTS FAILED (' + failed + ')' : 'ALL REAL LIVE RECORDING TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
