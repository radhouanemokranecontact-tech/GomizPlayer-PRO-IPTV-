'use strict';
// Phase 1 visual verification: real app, PRO Tools parental PIN lock.
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-pin-visual-'));
const userData = path.join(tmp, 'user-data');
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, 'gomizplayer.json'), JSON.stringify({
  version: 1, settings: { consentShown: true, onboarded: true, welcomeDone: true, language: 'en', analyticsEnabled: false, telemetryEnabled: false, crashReportingEnabled: false }, sources: [], library: {}, schedules: []
}));
const exe = path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe');
(async () => {
  const env = Object.assign({}, process.env, { GOMIZ_PIN_TEST: '1' });
  const child = spawn(exe, [root, '--remote-debugging-port=9339', '--user-data-dir=' + userData], { cwd: root, env, stdio: 'ignore' });
  let browser;
  try {
    for (let i = 0; i < 40; i += 1) {
      try { browser = await chromium.connectOverCDP('http://127.0.0.1:9339'); break; }
      catch (_) { await new Promise((r) => setTimeout(r, 250)); }
    }
    let page;
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) if (p.url().includes('index.html')) page = p;
    await page.waitForFunction(() => window.__novaReady === true, null, { timeout: 60000 });
    await page.evaluate(() => window.__novaTest.navigate('pro'));
    await page.waitForTimeout(300);

    const card = page.locator('.pro-card').filter({ hasText: 'Parental controls' });
    await card.locator('input[placeholder="New PIN"]').fill('1234');
    await card.locator('button:has-text("Set PIN")').click();
    await page.waitForTimeout(200);
    const pinSet = await page.evaluate(() => window.api.pro.parental.get().then((r) => r.pinSet));
    console.log('PIN_SET', pinSet);

    // The PIN just set must remain usable for the next Save without retyping.
    await card.locator('.switch').first().click();
    await page.waitForTimeout(100);
    await card.locator('button:has-text("Save")').first().click();
    await page.waitForTimeout(150);
    const enabled = await page.evaluate(() => window.api.pro.parental.get().then((r) => r.config.enabled));
    const wrongPinToast = await page.evaluate(() => Array.from(document.querySelectorAll('*')).some((e) => e.children.length === 0 && /Wrong PIN/i.test(e.textContent || '')));
    console.log('PARENTAL_ENABLED', enabled, 'WRONG_PIN_TOAST', wrongPinToast);
    if (!enabled || wrongPinToast) throw new Error('Save right after setting PIN was rejected');

    for (let i = 0; i < 10; i += 1) {
      const cur = card.locator('input[placeholder="Current PIN"]');
      await cur.fill('wrong' + i);
      await card.locator('button:has-text("Save")').first().click();
      await page.waitForTimeout(60);
    }
    const status = await page.evaluate(() => window.api.pro.parental.pinStatus());
    console.log('PIN_STATUS', JSON.stringify(status));
    const toast = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('*')).filter((e) => e.children.length === 0 && /locked|attempts/i.test(e.textContent || ''));
      return nodes.map((e) => e.textContent.trim()).slice(0, 5);
    });
    console.log('VISIBLE_TOAST', JSON.stringify(toast));
    const shot = path.join(root, 'docs', 'test-screenshots', 'run-4', '21-parental-pin.png');
    await page.screenshot({ path: shot });
    console.log('PIN_VISUAL_SHOT', shot);
    const ok = status.locked === true && status.fails >= 10 && toast.length > 0;
    console.log(ok ? 'PIN_VISUAL_PASS' : 'PIN_VISUAL_FAIL');
    process.exitCode = ok ? 0 : 1;
  } catch (e) { console.error('PIN_VISUAL_FAIL', e.message); process.exitCode = 1; }
  finally { if (browser) await browser.close().catch(() => {}); try { child.kill(); } catch (_) {} }
})();
