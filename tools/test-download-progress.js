'use strict';
// Deterministic progress test: a fake ffmpeg process emits real -progress
// lines over time. Verifies stream downloads get a non-zero total and a moving
// percentage instead of a frozen 0%.
const fs = require('fs'), os = require('os'), path = require('path');
const { EventEmitter } = require('events');
const root = path.resolve(__dirname, '..');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-dl-progress-'));
  const fakeBin = path.join(tmp, 'ffmpeg.exe');
  fs.writeFileSync(fakeBin, '');
  const realChild = require('child_process');
  const fakeSpawn = (bin, args) => {
    const proc = new EventEmitter();
    proc.stdout = new EventEmitter();
    proc.stderr = new EventEmitter();
    proc.kill = () => {};
    const out = args[args.length - 1];
    const emit = (stream, text) => stream.emit('data', Buffer.from(text));
    const progress = (bitrate, total, ms, done) =>
      `bitrate= ${bitrate}kbits/s\ntotal_size=${total}\nout_time_ms=${ms}\nprogress=${done ? 'end' : 'continue'}\n`;
    setTimeout(() => emit(proc.stderr, 'Duration: 00:00:10.00, start: 0.000000, bitrate: 0 kb/s\n'), 10);
    setTimeout(() => emit(proc.stdout, progress('0.0', 0, 1000000, false)), 250);
    setTimeout(() => emit(proc.stdout, progress('200.0', 0, 5000000, false)), 600);
    setTimeout(() => {
      try { fs.writeFileSync(out, Buffer.alloc(250000)); } catch (_) {}
      emit(proc.stdout, progress('200.0', 250000, 10000000, true));
      proc.emit('exit', 0, null);
    }, 1000);
    return proc;
  };

  const Module = require('module');
  const orig = Module._load;
  Module._load = function (req) {
    if (req === 'ffmpeg-static') return fakeBin;
    if (req === 'child_process') return Object.assign({}, realChild, { spawn: fakeSpawn });
    return orig.apply(this, arguments);
  };
  const { Downloads } = require(path.join(root, 'src', 'main', 'downloads.js'));
  Module._load = orig;

  const store = { dir: tmp, data: {}, settings: {}, save() {}, saveSoon() {} };
  const updates = [];
  const dl = new Downloads(store, (list) => updates.push(JSON.parse(JSON.stringify(list))));
  const rec = await dl.add({ title: 'progress', url: 'http://example.com/live/index.m3u8', stream: true });
  t('stream download accepted', !!rec && ['Waiting', 'Downloading'].includes(rec.state), rec && rec.state);

  const samples = [];
  for (let i = 0; i < 30; i += 1) {
    await sleep(120);
    const cur = dl.list().find((x) => x.id === rec.id);
    if (cur) samples.push({ state: cur.state, total: Number(cur.total) || 0, received: Number(cur.received) || 0 });
    if (cur && cur.state === 'Complete') break;
  }
  const mid = samples.filter((s) => s.state === 'Downloading');
  t('ffmpeg progress estimates a non-zero total while downloading', mid.some((s) => s.total > 0), mid.slice(0, 6));
  const received = mid.map((s) => s.received);
  t('received estimate increases while downloading', received.length > 1 && Math.max(...received) > Math.min(...received), received.slice(0, 8));
  const pcts = mid.filter((s) => s.total > 0).map((s) => Math.round((s.received / s.total) * 100));
  t('percentage is greater than zero before completion', pcts.some((p) => p > 0), pcts.slice(0, 8));
  t('renderer updates carry progress', updates.some((list) => list.some((r) => r.id === rec.id && (Number(r.total) || 0) > 0)), updates.length);

  const finalRec = dl.list().find((x) => x.id === rec.id);
  t('download completes', !!finalRec && finalRec.state === 'Complete', finalRec && finalRec.state + ' ' + finalRec.error);
  if (finalRec && finalRec.state === 'Complete') {
    t('final total equals received', Number(finalRec.total) === Number(finalRec.received), { total: finalRec.total, received: finalRec.received });
  }
  console.log(failed ? 'DOWNLOAD PROGRESS TESTS FAILED (' + failed + ')' : 'ALL DOWNLOAD PROGRESS TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('DOWNLOAD_PROGRESS_FAIL', e); process.exitCode = 1; });
