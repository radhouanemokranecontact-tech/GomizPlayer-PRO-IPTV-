'use strict';
// Behavioral test for the validating ffmpeg proxy. No mocks of the guard:
// it really connects through the loopback proxy to a local target server.
const http = require('http');
const net = require('net');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const root = require('path').resolve(__dirname, '..');
const { createFfmpegProxy } = require(root + '/src/main/ffmpeg-proxy');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };
const listen = (server, port = 0) => new Promise((res, rej) => { server.once('error', rej); server.listen(port, '127.0.0.1', () => { server.removeListener('error', rej); res(server.address().port); }); });
const close = (server) => new Promise((r) => { try { server.close(r); } catch (_) { r(); } });
const viaProxy = (proxyUrl, targetUrl, extraHeaders = {}) => new Promise((resolve) => {
  const u = new URL(proxyUrl);
  const req = http.request({ host: u.hostname, port: u.port, path: targetUrl, headers: Object.assign({ Host: new URL(targetUrl).host }, extraHeaders) }, (res) => {
    res.resume(); res.on('end', () => resolve(res.statusCode));
  });
  req.on('error', () => resolve(0));
  req.end();
});
const connectViaProxy = (proxyUrl, host, port) => new Promise((resolve) => {
  const u = new URL(proxyUrl);
  const sock = net.connect(u.port, u.hostname, () => {
    sock.write(`CONNECT ${host}:${port} HTTP/1.1\r\nHost: ${host}:${port}\r\n\r\n`);
  });
  let data = '';
  sock.on('data', (d) => { data += d.toString(); sock.destroy(); resolve(data.split('\r\n')[0] || ''); });
  sock.on('error', () => resolve(''));
  setTimeout(() => { sock.destroy(); resolve(data.split('\r\n')[0] || ''); }, 3000);
});

(async () => {
  let hits = 0;
  let lastHeaders = {};
  const target = http.createServer((q, res) => { hits += 1; lastHeaders = q.headers; res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); });
  const targetPort = await listen(target);
  const targetUrl = `http://127.0.0.1:${targetPort}/secret.ts`;

  // Public-only mode: a private destination must be refused at connect time.
  const guarded = createFfmpegProxy({ initialHost: 'example.com', lan: false });
  const guardedUrl = await guarded.listen();
  const st1 = await viaProxy(guardedUrl, targetUrl);
  t('guarded proxy blocks private destination', st1 === 403, st1);
  t('blocked request never reaches the target', hits === 0, hits);
  const conn = await connectViaProxy(guardedUrl, '127.0.0.1', targetPort);
  t('guarded proxy blocks private CONNECT', /403/.test(conn), conn);
  t('metadata hostname is refused', guarded.allows('metadata') === false);
  guarded.close();

  // LAN mode: only the chosen initial host may be private.
  const lan = createFfmpegProxy({ initialHost: '127.0.0.1', lan: true });
  const lanUrl = await lan.listen();
  const st2 = await viaProxy(lanUrl, targetUrl);
  t('LAN proxy allows the chosen initial host', st2 === 200 && hits === 1, { status: st2, hits });
  const st3 = await viaProxy(lanUrl, `http://localhost:${targetPort}/later.ts`);
  t('LAN proxy blocks a different private host on a later hop', st3 === 403, st3);
  t('target was not reached by the blocked hop', hits === 1, hits);
  lan.close();

  // Cross-origin credential stripping: stub guardedLookup so a public-looking
  // redirect target resolves to the local test server, then inspect headers.
  const netGuard = require(root + '/src/main/net-guard.js');
  const realGuardedLookup = netGuard.guardedLookup;
  netGuard.guardedLookup = function (host, opts, cb) {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    if (opts && opts.all) return process.nextTick(() => cb(null, [{ address: '127.0.0.1', family: 4 }]));
    return process.nextTick(() => cb(null, '127.0.0.1', 4));
  };
  let lastHeaders2 = {};
  const target2 = http.createServer((q, res) => { lastHeaders2 = q.headers; res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); });
  const targetPort2 = await listen(target2);
  const cross = createFfmpegProxy({ initialHost: 'a.example', lan: false });
  const crossUrl = await cross.listen();
  const hdrs = { Authorization: 'Bearer secret', Cookie: 'sid=1', 'X-Keep': 'yes', 'X-Auth': 'leak' };
  const st4 = await viaProxy(crossUrl, `http://a.example:${targetPort}/first`, hdrs);
  t('initial same-origin request reaches target', st4 === 200, st4);
  t('same-origin headers preserved', !!lastHeaders.authorization && lastHeaders['x-keep'] === 'yes', lastHeaders);
  const st5 = await viaProxy(crossUrl, `http://b.example:${targetPort2}/second`, hdrs);
  t('cross-origin request reaches target', st5 === 200, st5);
  t('auth/cookie stripped on cross-origin hop', !lastHeaders2.authorization && !lastHeaders2.cookie && !lastHeaders2['x-auth'], lastHeaders2);
  const st6 = await viaProxy(crossUrl, `http://a.example:${targetPort2}/third`, hdrs);
  t('same host + different port strips auth (origin-aware)', st6 === 200 && !lastHeaders2.authorization, { status: st6, headers: lastHeaders2 });
  t('non-sensitive headers preserved', lastHeaders2['x-keep'] === 'yes', lastHeaders2['x-keep']);
  cross.close();
  await close(target2);
  netGuard.guardedLookup = realGuardedLookup;

  // Regression guard for the v2.0.9 failure: ffmpeg needs its internal
  // `httpproxy` protocol in -protocol_whitelist whenever -http_proxy is used.
  const dlSrc = fs.readFileSync(path.join(root, 'src', 'main', 'downloads.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(root, 'src', 'main', 'main.js'), 'utf8');
  const wlDl = (/const wl = '([^']+)'/.exec(dlSrc) || [])[1] || '';
  const wlMain = (/const whitelist = '([^']+)'/.exec(mainSrc) || [])[1] || '';
  t('source whitelists include httpproxy', /httpproxy/.test(wlDl) && /httpproxy/.test(wlMain), { wlDl, wlMain });
  t('HTTPS ffmpeg headers stripped before tunnelling',
    /scheme === 'https'\) headers = stripAuthHeaders\(headers\)/.test(mainSrc)
    && /earlyScheme === 'https'\) headers = stripAuthHeaders\(headers\)/.test(dlSrc));
  t('recording proxy closed per attempt (no cross-recording race)', /closeMyProxy\(\)/.test(mainSrc));

  const ffmpegBin = require(path.join(root, 'node_modules', 'ffmpeg-static'));
  // A single low-bitrate variant: the master playlist opens many variant
  // segments and can legitimately exceed the test window.
  const httpsUrl = 'https://test-streams.mux.dev/x36xhzz/url_2/193039199_mp4_h264_aac_ld_7.m3u8';
  const realProxy = createFfmpegProxy({ initialHost: 'test-streams.mux.dev', lan: false });
  const realProxyUrl = await realProxy.listen();
  const runFfmpeg = (whitelist) => new Promise((resolve) => {
    const p = spawn(ffmpegBin, ['-y', '-nostdin', '-loglevel', 'error', '-protocol_whitelist', whitelist, '-rw_timeout', '10000000',
      '-http_proxy', realProxyUrl, '-i', httpsUrl, '-t', '1', '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    const timer = setTimeout(() => { try { p.kill('SIGKILL'); } catch (_) {} }, 45000);
    p.on('exit', (code, sig) => { clearTimeout(timer); resolve({ code, sig, err }); });
  });
  const badWl = await runFfmpeg(wlDl.replace(',httpproxy', ''));
  t('whitelist without httpproxy reproduces Invalid argument', badWl.code !== 0 && /Invalid argument|httpproxy/i.test(badWl.err), { code: badWl.code, err: badWl.err.slice(-200) });
  // Public CDN edges can transiently fail under heavy parallel test load;
  // retry a real ffmpeg run instead of accepting a single network hiccup.
  let goodWl = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    goodWl = await runFfmpeg(wlDl);
    if (goodWl.code === 0 && !/Invalid argument|httpproxy/i.test(goodWl.err)) break;
  }
  t('real HTTPS ffmpeg works through proxy with source whitelist', goodWl.code === 0 && !/Invalid argument|httpproxy/i.test(goodWl.err), { code: goodWl.code, sig: goodWl.sig, err: goodWl.err.slice(-200) });
  realProxy.close();

  await close(target);
  console.log(failed ? 'FFMPEG_PROXY_TESTS FAILED (' + failed + ')' : 'ALL FFMPEG PROXY TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('FFMPEG_PROXY_FAIL', e); process.exitCode = 1; });
