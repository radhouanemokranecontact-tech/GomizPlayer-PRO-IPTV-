'use strict';
// Behavioral test (Windows): removing a download whose writer still holds the
// output file must not leave a phantom file behind.
//
// Real cause reproduced here: on Windows, fs.unlinkSync() on a file held by a
// child process with an exclusive handle fails with EBUSY. The old remove()
// aborted the writer then unlinked immediately, swallowed EBUSY, and never
// retried — so the bytes stayed on disk forever after the writer exited.
const fs = require('fs'), os = require('os'), path = require('path');
const { EventEmitter } = require('events');
const root = path.resolve(__dirname, '..');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-remove-behavior-'));
  const holderPs1 = path.join(tmp, 'holder.ps1');
  fs.writeFileSync(holderPs1, [
    'param([string]$p, [string]$m, [int]$secs)',
    '$ErrorActionPreference = "Stop"',
    '$fs = [System.IO.File]::Open($p, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)',
    'Set-Content -Path $m -Value "LOCKED"',
    'Start-Sleep -Seconds $secs',
    '$fs.Close()'
  ].join('\n'));

  const realChild = require('child_process');
  const spawnHolder = (out, marker, secs) => realChild.spawn('powershell',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', holderPs1, out, marker, String(secs)],
    { windowsHide: true, stdio: 'ignore' });

  let holder = null, linger = null;
  const fakeSpawn = (bin, args) => {
    const out = args[args.length - 1];
    fs.writeFileSync(out, Buffer.alloc(2048));
    holder = spawnHolder(out, out + '.locked', 20);
    const proc = new EventEmitter();
    proc.stdout = new EventEmitter();
    proc.stderr = new EventEmitter();
    proc.kill = () => {
      // Kill the writer, but keep the file locked by a short-lived second
      // holder — the exact race that makes a single immediate unlink fail on
      // Windows. Emit 'exit' only once that lock is actually in place.
      try { holder.kill(); } catch (_) {}
      linger = spawnHolder(out, out + '.linger', 1);
      const waitForLock = () => {
        if (fs.existsSync(out + '.linger') || !fs.existsSync(out)) {
          proc.emit('exit', 'SIGKILL', 'SIGKILL');
        } else setTimeout(waitForLock, 20);
      };
      waitForLock();
    };
    return proc;
  };

  // The real module checks fs.existsSync on the ffmpeg-static path at require
  // time, so the stub must exist before downloads.js is loaded.
  const fakeFfmpeg = path.join(tmp, 'ffmpeg.exe');
  fs.writeFileSync(fakeFfmpeg, '');

  const Module = require('module');
  const orig = Module._load;
  Module._load = function (req) {
    if (req === 'ffmpeg-static') return fakeFfmpeg;
    if (req === 'child_process') return Object.assign({}, realChild, { spawn: fakeSpawn });
    return orig.apply(this, arguments);
  };
  const dlPath = process.env.GOMIZ_DOWNLOADS_PATH || path.join(root, 'src', 'main', 'downloads.js');
  const { Downloads } = require(dlPath);
  Module._load = orig;

  const store = { dir: tmp, data: {}, settings: {}, save() {}, saveSoon() {} };
  const dl = new Downloads(store, () => {});

  // --- case 1: active writer holds the file (the real Windows bug) ---
  const rec = await dl.add({ title: 'locked-download', url: 'http://example.com/live/index.m3u8', stream: true });
  const out = path.join(dl.dir, rec.id + '.mp4');
  for (let i = 0; i < 60 && !fs.existsSync(out + '.locked'); i += 1) await sleep(100);
  t('writer holds an exclusive handle', fs.existsSync(out + '.locked'), { out });

  const before = dl.remove(rec.id);
  t('remove() drops the record immediately', !before.some((d) => d.id === rec.id), before.length);
  t('file is not yanked while writer still holds it', fs.existsSync(out), { exists: fs.existsSync(out) });

  // abort() killed the writer; the deferred cleanup must retry past the
  // lingering handle and eventually remove the file.
  let gone = false;
  for (let i = 0; i < 50; i += 1) {
    if (!fs.existsSync(out)) { gone = true; break; }
    await sleep(100);
  }
  t('phantom file is removed after writer closes (Windows EBUSY fix)', gone, { exists: fs.existsSync(out) });
  t('pending removal flag is cleared', !dl.pendingRemoval.has(rec.id), [...dl.pendingRemoval]);

  // --- case 2: no regression — inactive removal still deletes immediately ---
  const idleRec = { id: 'idle-test', url: 'http://example.com/idle.bin', state: 'Waiting' };
  dl.records.push(idleRec);
  const idlePath = path.join(dl.dir, idleRec.id + '.mp4');
  fs.writeFileSync(idlePath, Buffer.alloc(64));
  dl.remove(idleRec.id);
  t('inactive removal still deletes files immediately', !fs.existsSync(idlePath), { exists: fs.existsSync(idlePath) });

  for (const child of [holder, linger]) if (child && !child.killed) { try { child.kill(); } catch (_) {} }
  console.log(failed ? 'DOWNLOAD REMOVE BEHAVIOR TESTS FAILED (' + failed + ')' : 'ALL DOWNLOAD REMOVE BEHAVIOR TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('DOWNLOAD_REMOVE_BEHAVIOR_FAIL', e); process.exitCode = 1; });
