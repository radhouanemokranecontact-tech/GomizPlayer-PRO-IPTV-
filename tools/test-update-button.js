'use strict';
// Real-app check of the About page update controls (check/status).
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-update-btn-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', autoUpdate: false, analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
(async () => {
  const child = spawn(exe, [root, '--remote-debugging-port=9337', '--user-data-dir=' + userData], { cwd: root, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9337'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    const result = await page.evaluate(async () => {
      const events = [];
      const off = window.api.updates.onStatus((s) => events.push(s && s.status));
      const check = await window.api.updates.check();
      await new Promise((r) => setTimeout(r, 1200));
      const status = await window.api.updates.status();
      off();
      return { check, status, events };
    });
    console.log('CHECK_RESULT', JSON.stringify(result));
    const ok = !!(result.check && (result.check.ok === true || typeof result.check.reason === 'string'));
    console.log(ok ? 'UPDATE_BUTTON_ALIVE' : 'UPDATE_BUTTON_DEAD');
    process.exitCode = ok ? 0 : 1;
  } catch (e) { console.error('UPDATE_BUTTON_FAIL', e.message); process.exitCode = 1; }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
})();
