'use strict';
// Phase 3 / items 3,5,6,7,14,16 — scheduler and recording integrity.
const path = require('path');
const { Scheduler, validateScheduleInput } = require(path.join(__dirname, '..', 'src', 'main', 'pro', 'scheduler.js'));
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  let store = [], now = 1000, stopCalls = 0, logged = [];
  const base = {
    load: () => store, save: (v) => { store = v; },
    now: () => now,
    startFn: async () => ({ ok: true, path: '/rec/a.ts' }),
    stopFn: async () => { stopCalls += 1; },
    onError: (e) => logged.push(String(e && e.message || e))
  };

  // Item 3: restart recovery must not mark a missing file as done.
  store = [{ id: 'r1', state: 'recording', url: 'http://x/live.ts', file: '/missing/a.ts', startAt: 0, endAt: 500, name: 'r1' }];
  now = 600;
  new Scheduler(base).recoverAfterRestart();
  t('missing recording file is not marked done', store[0].state !== 'done' && !!store[0].error, store[0]);

  // Item 5: stop failure must not silently become done.
  store = [{ id: 'r2', state: 'recording', url: 'http://x/live.ts', file: '/rec/r2.ts', startAt: 0, endAt: 500, name: 'r2' }];
  now = 600; stopCalls = 0;
  const s2 = new Scheduler(Object.assign({}, base, { stopFn: async () => { stopCalls += 1; throw new Error('kill failed'); } }));
  await s2.tick();
  t('stop failure is not silently marked done', store[0].state !== 'done', store[0]);

  // Item 6: overlapping entry should be queued, not silently failed.
  store = [
    { id: 'a', state: 'recording', url: 'http://x/a.ts', file: '/rec/a.ts', startAt: 0, endAt: 2000, name: 'a' },
    { id: 'b', state: 'scheduled', url: 'http://x/b.ts', startAt: 100, endAt: 1500, name: 'b' }
  ];
  now = 300;
  const s3 = new Scheduler(Object.assign({}, base, { isActive: () => true }));
  s3.activeId = 'a';
  await s3.tick();
  const b = store.find((x) => x.id === 'b');
  t('overlapping schedule is queued, not failed', b.state === 'queued' && !b.error, b);

  // Item 7: dynamic tick delay near an event.
  const s4 = new Scheduler(base);
  t('scheduler exposes a dynamic next-tick delay', typeof s4.nextTickDelay === 'function' && s4.nextTickDelay() <= 2000, typeof s4.nextTickDelay === 'function' ? s4.nextTickDelay() : 'missing');

  // Item 14: tick errors are reported through onError.
  logged = [];
  const s5 = new Scheduler(Object.assign({}, base, { load: () => { throw new Error('boom'); } }));
  await s5.tick();
  t('tick errors are logged', logged.length > 0, logged);

  // Item 16: shared validation helper exists.
  t('shared schedule validator is exported', typeof validateScheduleInput === 'function', typeof validateScheduleInput);

  console.log(failed ? 'RECORDING_INTEGRITY_TESTS FAILED (' + failed + ')' : 'RECORDING_INTEGRITY_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('RECORDING_INTEGRITY_FAIL', e); process.exitCode = 1; });
