'use strict';
// Phase 5 visual verification: IP geolocation opt-in toggle in Settings.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-privacy-visual-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', locationAuto: false, analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
(async () => {
  const child = spawn(exe, [root, '--remote-debugging-port=9347', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9347'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    await page.evaluate(() => { window.__novaTest.navigate('settings'); window.__novaTest.state.settingsTab = 'general'; window.__novaTest.render(); });
    await page.waitForTimeout(350);
    const text = await page.evaluate(() => document.getElementById('view').innerText);
    t('location opt-in toggle visible', /Detect location via IP/.test(text), text.slice(0, 200));
    const setting = await page.evaluate(() => window.api.settings.get().then((s) => s.locationAuto));
    t('location auto is off by default', setting === false, setting);
    const shot = path.join(tmp, 'privacy.png');
    await page.screenshot({ path: shot });
    console.log('PRIVACY_SHOT', shot);
  } catch (e) { t('visual harness', false, e.message); }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
  console.log(failed ? 'PRIVACY_VISUAL_TESTS FAILED (' + failed + ')' : 'PRIVACY_VISUAL_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})();
