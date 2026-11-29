'use strict';
// Phase 1 / item 1 — parental PIN brute-force protection.
// Before fix: unlimited attempts, no lock. After fix: progressive delay + lock.
const path = require('path');
const crypto = require('crypto');
const ipcMod = require(path.join(__dirname, '..', 'src', 'main', 'pro', 'ipc.js'));
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync('1234', salt, 64);
  const settings = {
    proParental: { enabled: true, keywords: [], lockedGroups: [], useDefaults: true },
    proParentalPinHash: hash.toString('base64'),
    proParentalPinSalt: salt.toString('base64'),
    proHideDead: false,
    appLockHash: ''
  };
  const store = {
    data: { schedules: [] }, settings,
    sources: () => [], save() {},
    patchSettings(p) { Object.assign(settings, p); return settings; }
  };
  const handlers = {};
  const fakeWin = { isDestroyed: () => false, webContents: { send: () => {} } };
  ipcMod.register({
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; } },
    dialog: { showSaveDialog: async () => ({ canceled: true }) },
    getWin: () => fakeWin,
    assertTrustedSender: () => {},
    store,
    readCache: () => null,
    writeCache: () => {},
    verifyAppLockPin: async () => ({ ok: true }),
    assertSafeUrl: async () => {},
    appVersion: () => '2.0.6',
    startRecording: async () => ({ ok: false }),
    stopRecording: async () => ({ ok: false }),
    isRecording: () => false,
    pinTiming: { base: 1, max: 5, lockAfter: 10, lockMs: 500 }
  });
  const call = (ch, p) => handlers[ch]({}, p || {});

  const results = [];
  for (let i = 0; i < 12; i += 1) results.push(await call('pro:parental:pin:verify', { pin: 'wrong' + i }));
  t('wrong PIN attempts are rate-limited / locked', results.some((r) => r && (r.locked === true || r.retryAfterMs > 0)), results.map((r) => r && r.locked));

  const correct = await call('pro:parental:pin:verify', { pin: '1234' });
  t('correct PIN is blocked while locked', correct && correct.ok === false && correct.locked === true, correct);

  console.log(failed ? 'PIN_RATE_LIMIT_TESTS FAILED (' + failed + ')' : 'PIN_RATE_LIMIT_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('PIN_RATE_LIMIT_FAIL', e); process.exitCode = 1; });
