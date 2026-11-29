'use strict';
// Phase 2 visual verification: real app rejects a LAN stream that redirects to metadata.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-ssrf-visual-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
(async () => {
  const server = http.createServer((q, res) => { res.writeHead(302, { Location: 'http://169.254.169.254/latest/meta-data/' }); res.end(); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/redirect';
  const child = spawn(exe, [root, '--remote-debugging-port=9341', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9341'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    const added = await page.evaluate((u) => window.api.downloads.add({ title: 'SSRF test', url: u, stream: true }), url);
    console.log('ADDED', JSON.stringify(added));
    if (!added || !added.record) throw new Error('download not added: ' + JSON.stringify(added));
    let rec = null;
    for (let i = 0; i < 30; i += 1) {
      await new Promise((r) => setTimeout(r, 200));
      rec = await page.evaluate((id) => window.api.downloads.list().then((l) => l.find((d) => d.id === id)), added.record.id);
      if (rec && ['Failed', 'Complete'].includes(rec.state)) break;
    }
    console.log('DOWNLOAD_STATE', rec && rec.state, rec && rec.error);
    await page.evaluate(() => window.__novaTest.navigate('downloads'));
    await page.waitForTimeout(300);
    const visible = await page.evaluate(() => document.getElementById('view').innerText.includes('Unsafe stream URL'));
    console.log('VISIBLE_ERROR', visible);
    const shot = path.join(tmp, 'ssrf-block.png');
    await page.screenshot({ path: shot });
    console.log('SSRF_VISUAL_SHOT', shot);
    const ok = rec && rec.state === 'Failed' && /Unsafe stream URL|Unsafe redirect|Local\/private/.test(rec.error || '') && visible;
    console.log(ok ? 'SSRF_VISUAL_PASS' : 'SSRF_VISUAL_FAIL');
    process.exitCode = ok ? 0 : 1;
  } catch (e) { console.error('SSRF_VISUAL_FAIL', e.message); process.exitCode = 1; }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} server.close(); }
})();
