'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { pipeline } = require('stream/promises');
const { safeGet, isPrivateOrLocalHostname, isMetadataHostname, stripAuthHeaders } = require('./net-guard');
const { createFfmpegProxy } = require('./ffmpeg-proxy');
let ffmpegPath = null;
try { ffmpegPath = require('ffmpeg-static'); } catch (_) { ffmpegPath = null; }
// Resolve to the unpacked location when running inside an asar archive
if (ffmpegPath && ffmpegPath.includes('app.asar')) {
  ffmpegPath = ffmpegPath.replace('app.asar', 'app.asar.unpacked');
}
// Verify the path actually exists on disk
if (ffmpegPath && !require('fs').existsSync(ffmpegPath)) {
  ffmpegPath = null;
}

const MAX_ACTIVE = 2;

class Downloads {
  constructor(store, onUpdate) {
    this.store = store;
    this.onUpdate = onUpdate || (() => {});
    this.legacyDir = path.join(store.dir, 'downloads');
    this.file = path.join(store.dir, 'downloads.json');
    this.active = new Map();
    this.pendingRemoval = new Set();
    this.queue = [];
    this.timer = null;
    this._saveTimer = null;
    this.records = this.load();
    this.ensureDir();
    let resumed = false;
    for (const rec of this.list()) {
      if (rec.state === 'Downloading' || rec.state === 'Waiting') {
        rec.state = 'Waiting';
        resumed = true;
      }
    }
    if (resumed) {
      this.persistNow();
      setTimeout(() => this.pump(), 500);
    }
  }

  load() {
    try {
      if (fs.existsSync(this.file)) {
        const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.downloads)) return raw.downloads;
      }
    } catch (_) {}
    // migrate from store if present
    try {
      const fromStore = this.store && this.store.data && Array.isArray(this.store.data.downloads) ? this.store.data.downloads : [];
      if (fromStore.length) {
        this.records = fromStore.slice();
        try { this.store.data.downloads = []; this.store.save(); } catch (_) {}
        try { this.persistNow(); } catch (_) {}
        return this.records;
      }
    } catch (_) {}
    return [];
  }

  get dir() {
    const custom = String((this.store.settings && this.store.settings.downloadsDir) || '').trim();
    return custom || this.legacyDir;
  }

  ensureDir() {
    try { fs.mkdirSync(this.dir, { recursive: true }); } catch (_) {}
    try { fs.mkdirSync(this.legacyDir, { recursive: true }); } catch (_) {}
  }

  list() {
    return this.records;
  }

  fileFor(rec) {
    const preferredMp4 = path.join(this.dir, rec.id + '.mp4');
    if (fs.existsSync(preferredMp4)) return preferredMp4;
    const legacy = path.join(this.legacyDir, rec.id + '.mp4');
    if (fs.existsSync(legacy)) return legacy;
    const old = path.join(this.dir, rec.id + '.video');
    if (fs.existsSync(old)) return old;
    return preferredMp4;
  }

  partFor(rec) {
    const preferred = path.join(this.dir, rec.id + '.part');
    if (fs.existsSync(preferred)) return preferred;
    const legacy = path.join(this.legacyDir, rec.id + '.part');
    if (fs.existsSync(legacy)) return legacy;
    return preferred;
  }

  /** Every file that may belong to a record (deduplicated). */
  _removalPaths(rec) {
    const out = new Set();
    const add = (p) => { if (p) out.add(p); };
    add(this.fileFor(rec)); add(this.partFor(rec));
    if (rec.dir) {
      add(path.join(rec.dir, rec.id + '.mp4'));
      add(path.join(rec.dir, rec.id + '.video'));
      add(path.join(rec.dir, rec.id + '.part'));
    }
    return [...out];
  }

  /**
   * Windows refuses to unlink a file while a writer (ffmpeg / WriteStream)
   * still holds it (EBUSY). Defer deletion until the operation's finally,
   * then retry briefly because the OS may release the handle just after exit.
   */
  async _flushRemoval(rec) {
    if (!this.pendingRemoval.has(rec.id)) return;
    const paths = this._removalPaths(rec);
    for (let i = 0; i < 20; i += 1) {
      for (const p of paths) { try { fs.unlinkSync(p); } catch (_) {} }
      if (!paths.some((p) => fs.existsSync(p))) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    this.pendingRemoval.delete(rec.id);
  }

  async add({ title, url, headers, logo, group, stream }) {
    const existing = this.list().find((d) => d.url === url && d.state !== 'Failed');
    if (existing) return existing;
    this.ensureDir();
    const rec = {
      id: (crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex')),
      title: title || url,
      url,
      headers: headers || {},
      logo: logo || '',
      group: group || '',
      total: 0,
      received: 0,
      state: 'Waiting',
      error: '',
      addedAt: Date.now(),
      dir: this.dir,
      stream: !!stream || /\.(m3u8|mpd)(\?|$)/i.test(String(url || ''))
    };
    this.list().unshift(rec);
    this.persistNow();
    this.pump();
    return rec;
  }

  pause(id) {
    const rec = this.list().find((d) => d.id === id);
    if (!rec) return null;
    const ctl = this.active.get(id);
    if (ctl) {
      rec.state = 'Paused';
      ctl.abort();
    } else {
      rec.state = 'Paused';
      this.queue = this.queue.filter((x) => x !== id);
    }
    this.persist();
    return rec;
  }

  resume(id) {
    const rec = this.list().find((d) => d.id === id);
    if (!rec || rec.state === 'Complete') return null;
    rec.state = 'Waiting';
    rec.error = '';
    this.persist();
    this.pump();
    return rec;
  }

  remove(id) {
    const active = this.active.has(id);
    const ctl = this.active.get(id);
    if (ctl) ctl.abort();
    const rec = this.list().find((d) => d.id === id);
    if (rec) {
      if (active) {
        // Writer still holds the file: unlinking now fails with EBUSY on
        // Windows and is never retried. Defer to the operation's finally.
        this.pendingRemoval.add(id);
      } else {
        for (const p of this._removalPaths(rec)) { try { fs.unlinkSync(p); } catch (_) {} }
      }
    }
    this.records = this.list().filter((d) => d.id !== id);
    this.queue = this.queue.filter((x) => x !== id);
    this.persist();
    return this.list();
  }

  persistNow() {
    try {
      if (this._saveTimer) { clearTimeout(this._saveTimer); this._saveTimer = null; }
      const tmp = this.file + '.tmp';
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify(this.records, null, 2), 'utf8');
      fs.renameSync(tmp, this.file);
    } catch (_) {}
    this.onUpdate(this.list());
  }

  async shutdownForReset() {
    try {
      for (const [id, ctl] of Array.from(this.active.entries())) {
        try { ctl.abort(); } catch (_) {}
        const rec = this.list().find((d) => d.id === id);
        if (rec && rec.state !== 'Complete') rec.state = 'Paused';
      }
      this.active.clear();
      this.queue = [];
    } catch (_) {}
    this.persistNow();
  }

  persist() {
    this.onUpdate(this.list());
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      this.persistNow();
    }, 1500);
  }

  pump() {
    if (this.active.size >= MAX_ACTIVE) return;
    const next = this.list().find((d) => d.state === 'Waiting' && !this.active.has(d.id));
    if (!next) return;
    this.run(next);
    this.pump();
  }

  async run(rec) {
    if (rec.stream || /\.(m3u8|mpd)(\?|$)/i.test(String(rec.url || ''))) {
      return this.runStream(rec);
    }
    const abort = new AbortController();
    this.active.set(rec.id, { abort: () => abort.abort() });
    rec.state = 'Downloading';
    rec.error = '';
    this.ensureDir();
    this.persist();

    const targetDir = rec.dir || this.dir;
    try { fs.mkdirSync(targetDir, { recursive: true }); } catch (_) {}
    let part = path.join(targetDir, rec.id + '.part');
    const finalPath = path.join(targetDir, rec.id + '.mp4');
    let existing = 0;
    try { existing = fs.statSync(part).size; } catch (_) {
      try {
        const legacyPart = path.join(this.legacyDir, rec.id + '.part');
        const sz = fs.statSync(legacyPart).size;
        if (sz > 0) { existing = sz; part = legacyPart; }
      } catch (_) { existing = 0; }
    }
    const headers = { ...(rec.headers || {}) };
    if (existing > 0) headers.Range = `bytes=${existing}-`;
    let capped = false;

    try {
      // Public origins: every redirect hop and the connected address must stay public (anti-SSRF).
      // User-chosen LAN/localhost origins use 'lan': private is allowed for the
      // initial host only, while metadata/link-local and unsafe redirects stay blocked.
      let originHost = '';
      try { originHost = new URL(rec.url).hostname; } catch (_) {}
      const guard = isPrivateOrLocalHostname(originHost) ? 'lan' : 'all';
      const res = await safeGet(rec.url, { headers, signal: abort.signal, guard, timeoutMs: 60000 });
      if (res.status !== 200 && res.status !== 206) { try { res.stream.destroy(); } catch (_) {} throw new Error('HTTP ' + res.status); }

      const contentType = String((res.headers && res.headers['content-type']) || '').toLowerCase();
      const body = res.stream;
      // An extensionless/signed URL can still serve an HLS/DASH playlist.
      // Sniff the first bytes and promote to the ffmpeg path; otherwise the
      // playlist text was saved as an .mp4 and marked Complete (corrupt file).
      const firstBytes = await new Promise((resolve) => {
        let done = false;
        let guard = null;
        const finish = (b) => {
          if (done) return;
          done = true;
          if (guard) clearTimeout(guard);
          body.removeListener('data', onData);
          resolve(b || Buffer.alloc(0));
        };
        const onData = (c) => { try { body.pause(); body.unshift(c); } catch (_) {} finish(c); };
        body.once('data', onData);
        body.once('end', () => finish());
        guard = setTimeout(() => finish(), 3000);
      });
      const head = firstBytes.toString('utf8', 0, 512);
      const isPlaylist = /mpegurl|dash\+xml/i.test(contentType)
        || /^\s*#EXTM3U|^\s*#EXTM-X-TARGETDURATION|^\s*<\?xml[\s\S]{0,200}[<:]MPD/i.test(head);
      if (isPlaylist) {
        try { body.destroy(); } catch (_) {}
        this.active.delete(rec.id);
        return this.runStream(rec);
      }

      const isResume = res.status === 206 && existing > 0;
      // content-length of a decoded (gzip) body is unreliable; only trust it for identity encoding
      const enc = String(res.headers['content-encoding'] || '').toLowerCase();
      const len = enc && enc !== 'identity' ? 0 : Number(res.headers['content-length'] || 0);
      rec.received = isResume ? existing : 0;
      rec.total = isResume ? rec.received + len : len;

      const out = fs.createWriteStream(part, { flags: isResume ? 'a' : 'w' });
      let lastSave = 0;
      body.on('data', (chunk) => {
        rec.received += chunk.length;
        // F-12: stop a hostile/broken server from filling the disk.
        if (rec.received > 10 * 1024 * 1024 * 1024) { capped = true; abort.abort(); }
        const now = Date.now();
        if (now - lastSave > 700) {
          lastSave = now;
          this.onUpdate(this.list());
        }
        if (this.store && typeof this.store.saveSoon === 'function') this.store.saveSoon(3000);
      });
      await pipeline(body, out);

      if (rec.total > 0 && rec.received < rec.total) {
        throw new Error('incomplete');
      }
      fs.renameSync(part, finalPath);
      // Verify the output is actually usable before marking Complete
      let vstOk = false;
      try {
        const vst = fs.statSync(finalPath);
        vstOk = vst.isFile() && vst.size > 0;
      } catch (_) {}
      if (vstOk) {
        rec.state = 'Complete';
        rec.total = rec.received;
        rec.dir = targetDir;
        rec.file = finalPath;
      } else {
        rec.state = 'Failed';
        rec.error = 'Downloaded file is empty or missing';
        try { fs.unlinkSync(finalPath); } catch (_) {}
      }
    } catch (err) {
      if (capped) {
        rec.state = 'Failed';
        rec.error = 'exceeded 10 GB limit';
        try { fs.unlinkSync(part); } catch (_) {}
      } else if (abort.signal.aborted) {
        if (rec.state !== 'Paused') rec.state = 'Paused';
      } else {
        rec.state = 'Failed';
        rec.error = err && err.message ? err.message : 'download failed';
      }
    } finally {
      this.active.delete(rec.id);
      await this._flushRemoval(rec);
      this.persist();
      this.pump();
    }
  }

  async runStream(rec) {
    if (!ffmpegPath) {
      rec.state = 'Failed';
      rec.error = 'ffmpeg unavailable';
      this.persist();
      this.pump();
      return;
    }
    const targetDir = rec.dir || this.dir;
    try { fs.mkdirSync(targetDir, { recursive: true }); } catch (_) {}
    const finalPath = path.join(targetDir, rec.id + '.mp4');
    let headers = rec.headers || {};
    // Stability fix: let ffmpeg handle redirects. The old preflight caused
    // DNS AggregateError failures on valid public channels. Keep only a
    // literal-hostname check (no DNS, no HTTP request).
    const preCtl = new AbortController();
    let preAborted = false;
    rec.state = 'Downloading';
    rec.error = '';
    this.active.set(rec.id, { abort: () => { preAborted = true; preCtl.abort(); } });
    const sourceUrl = String(rec.url);
    let initialHost = '';
    try {
      const u = new URL(sourceUrl);
      const host = String(u.hostname || '').toLowerCase().replace(/^\[|\]$/, '').replace(/\.$/, '');
      initialHost = host;
      if (isMetadataHostname(host) || /^0\./.test(host)) {
        throw new Error('local/private stream URL blocked');
      }
    } catch (err) {
      this.active.delete(rec.id);
      rec.state = 'Failed';
      rec.error = 'Unsafe stream URL: ' + (err && err.message ? err.message : String(err));
      this.persist();
      this.pump();
      return;
    }
    // Route ffmpeg's HTTP(S) traffic through a validating loopback proxy so
    // redirect hops cannot reach a private network (no fragile DNS preflight).
    let proxy = null;
    let proxyUrl = '';
    const earlyScheme = (() => { try { return new URL(sourceUrl).protocol.replace(':', ''); } catch (_) { return ''; } })();
    if (earlyScheme !== 'http' && earlyScheme !== 'https') {
      this.active.delete(rec.id);
      rec.state = 'Failed';
      rec.error = 'Only http/https streams are supported';
      this.persist(); this.pump();
      return;
    }
    // HTTPS -headers sit inside the CONNECT tunnel, so the proxy cannot strip
    // them when ffmpeg follows a cross-CDN redirect. Drop sensitive headers.
    if (earlyScheme === 'https') headers = stripAuthHeaders(headers);
    if (earlyScheme === 'http' || earlyScheme === 'https') {
      proxy = createFfmpegProxy({ initialHost, lan: isPrivateOrLocalHostname(initialHost) });
      try { proxyUrl = await proxy.listen(); } catch (err) {
        proxy.close();
        this.active.delete(rec.id);
        rec.state = 'Failed';
        rec.error = 'Could not start validated proxy: ' + (err && err.message ? err.message : String(err));
        this.persist(); this.pump();
        return;
      }
    }
    if (preAborted) {
      if (proxy) proxy.close();
      this.active.delete(rec.id);
      if (rec.state !== 'Paused') rec.state = 'Paused';
      this.persist(); this.pump();
      return;
    }
    const args = ['-y', '-nostdin', '-loglevel', 'info', '-progress', 'pipe:1'];
    const clean = (x) => String(x == null ? '' : x).replace(/[\r\n\0]+/g, ' ').trim();
    const saneHeaders = Object.entries(headers)
      .map(([k, v]) => [clean(k).replace(/[:\s]+/g, '-'), clean(v)])
      .filter(([k, v]) => k && v);
    if (saneHeaders.length) {
      const hstr = saneHeaders.map(([k, v]) => k + ': ' + v).join('\r\n') + '\r\n';
      args.push('-headers', hstr);
    }
    // Restrict ffmpeg to network protocols only: a remote playlist must never pull file:, concat:, subfile:, etc.
    // ffmpeg routes -http_proxy through its internal `httpproxy` protocol;
    // omitting it from the whitelist makes every proxied stream fail with
    // "Error opening input files: Invalid argument".
    const wl = 'http,https,tcp,tls,crypto,httpproxy';
    args.push('-protocol_whitelist', wl, '-rw_timeout', '30000000');
    if (proxyUrl) args.push('-http_proxy', proxyUrl);
    // Output-side size cap: must appear after -i (ffmpeg option scoping).
    args.push('-i', sourceUrl, '-fs', String(10 * 1024 * 1024 * 1024), '-c', 'copy', '-bsf:a', 'aac_adtstoasc', '-movflags', '+faststart', finalPath);

    rec.state = 'Downloading';
    rec.error = '';
    rec.received = 0;
    rec.total = 0;
    this.persist();

    let proc = null;
    try {
      proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    } catch (err) {
      if (proxy) proxy.close();
      this.active.delete(rec.id); // never leave a phantom slot after a failed spawn
      rec.state = 'Failed';
      rec.error = err && err.message ? err.message : 'ffmpeg start failed';
      this.persist();
      this.pump();
      return;
    }

    this.active.set(rec.id, { abort: () => { preCtl.abort(); try { proc.kill('SIGKILL'); } catch (_) {} if (proxy) proxy.close(); } });
    let aborted = false;
    let lastSave = 0;
    let stderrTail = '';
    let stdoutTail = '';
    let estimatedReceived = 0;
    const tick = () => {
      let fileSize = 0;
      try { fileSize = fs.statSync(finalPath).size; } catch (_) {}
      // With -movflags +faststart the output file can stay empty until ffmpeg
      // finalises it. Use ffmpeg's out_time/duration ratio as a real progress
      // estimate so the counter moves during the download.
      const ratio = (rec.durationMs > 0 && rec.outTimeMs > 0)
        ? Math.min(1, rec.outTimeMs / rec.durationMs) : 0;
      if (rec.total > 0 && ratio > 0) estimatedReceived = Math.max(estimatedReceived, Math.round(rec.total * ratio));
      rec.received = Math.max(fileSize, estimatedReceived, Number(rec.received) || 0);
      const now = Date.now();
      if (now - lastSave > 1000) { lastSave = now; this.onUpdate(this.list()); }
    };
    if (proc.stderr) proc.stderr.on('data', (data) => {
      stderrTail = (stderrTail + data.toString()).slice(-4000);
      // VOD playlists report Duration; use it with ffmpeg progress to estimate total.
      const dm = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderrTail);
      if (dm) rec.durationMs = ((Number(dm[1]) * 3600) + (Number(dm[2]) * 60) + Number(dm[3])) * 1000;
      tick();
    });
    // ffmpeg -progress gives an estimated final size (total_size) and elapsed
    // output time. Without this, stream downloads had total=0 and the UI showed 0%.
    if (proc.stdout) proc.stdout.on('data', (data) => {
      stdoutTail = (stdoutTail + data.toString()).slice(-8192);
      for (const line of stdoutTail.split(/\r?\n/)) {
        const s = line.trim();
        const size = /^total_size=(\d+)/.exec(s);
        if (size) {
          const n = Number(size[1]);
          if (Number.isFinite(n) && n > 0) rec.total = Math.max(Number(rec.total) || 0, n);
        }
        const outTime = /^out_time_ms=(\d+)/.exec(s);
        if (outTime) rec.outTimeMs = Number(outTime[1]) / 1000; // ffmpeg reports microseconds
        const bitrate = /^bitrate=\s*([\d.]+)\s*kbits\/s/.exec(s);
        if (bitrate && rec.durationMs > 0) {
          // kbits/s -> bytes over the full duration
          const estimate = Math.round(Number(bitrate[1]) * 125 * (rec.durationMs / 1000));
          if (estimate > 0) rec.total = Math.max(Number(rec.total) || 0, estimate);
        }
      }
      tick();
    });
    const timer = setInterval(tick, 1500);

    await new Promise((resolve) => {
      let settled = false;
      proc.on('error', (err) => {
        if (settled) return;
        settled = true; aborted = true;
        rec.state = 'Failed'; rec.error = err && err.message ? err.message : 'ffmpeg error';
        resolve();
      });
      proc.on('exit', (code, signal) => {
        if (settled) return;
        settled = true;
        if (signal === 'SIGKILL' || rec.state === 'Paused') aborted = true;
        if (!aborted && code === 0) {
          let ok = false;
          try {
            const st = fs.statSync(finalPath);
            ok = st.isFile() && st.size > 0;
          } catch (_) {}
          if (ok) {
            rec.received = fs.statSync(finalPath).size;
            rec.total = rec.received;
            rec.state = 'Complete';
            rec.dir = targetDir;
            rec.file = finalPath;
          } else {
            rec.state = 'Failed';
            const tail = String(stderrTail || '').trim().split(/\r?\n/).slice(-3).join(' | ');
            rec.error = tail
              ? 'FFmpeg finished but produced no usable file: ' + tail
              : 'FFmpeg finished but produced no usable file';
            try { fs.unlinkSync(finalPath); } catch (_) {}
          }
        } else if (aborted) {
          if (rec.state !== 'Paused') rec.state = 'Paused';
          try { fs.unlinkSync(finalPath); } catch (_) {}
        } else {
          rec.state = 'Failed';
          const tail = String(stderrTail || '').trim().split(/\r?\n/).slice(-3).join(' | ');
          rec.error = tail ? ('FFmpeg failed: ' + tail).slice(0, 500) : ('ffmpeg exited with code ' + code);
          try { fs.unlinkSync(finalPath); } catch (_) {}
        }
        resolve();
      });
    });

    clearInterval(timer);
    if (proxy) proxy.close();
    this.active.delete(rec.id);
    await this._flushRemoval(rec);
    this.persist();
    this.pump();
  }
}

module.exports = { Downloads };
