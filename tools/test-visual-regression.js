'use strict';
// Phase 4 / item 15 — direct visual regression across main screens.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-visual-reg-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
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
    const scenes = [
      ['home', () => window.__novaTest.navigate('home'), /Live TV|Home/],
      ['about', () => { window.__novaTest.navigate('settings'); window.__novaTest.state.settingsTab = 'about'; window.__novaTest.render(); }, /GomizPlayer PRO IPTV|About/],
      ['pro', () => window.__novaTest.navigate('pro'), /PRO Tools|Parental controls/],
      ['downloads', () => window.__novaTest.navigate('downloads'), /Downloads/]
    ];
    for (const [name, fn, pattern] of scenes) {
      await page.evaluate(fn);
      await page.waitForTimeout(250);
      const text = await page.evaluate(() => document.getElementById('view').innerText);
      const shot = path.join(tmp, name + '.png');
      await page.screenshot({ path: shot });
      const bytes = fs.statSync(shot).size;
      t(name + ' screen renders with expected text', pattern.test(text), text.slice(0, 80));
      t(name + ' screenshot captured', bytes > 5000, bytes);
    }
    console.log('VISUAL_SHOTS', tmp);
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
  console.log(failed ? 'VISUAL_REGRESSION_TESTS FAILED (' + failed + ')' : 'VISUAL_REGRESSION_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
