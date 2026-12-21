'use strict';
/*
 * Local validating proxy for ffmpeg's HTTP(S) traffic.
 *
 * ffmpeg follows redirects itself, so a pre-flight DNS check cannot protect
 * later hops. Instead we route ffmpeg through this loopback-only proxy and
 * validate every host at connect time. `guardedLookup` prefers a public DNS
 * answer and still tolerates the AggregateError case that broke the old
 * pre-flight. LAN mode relaxes only the user-chosen initial host; any later
 * hop back into a private network is rejected.
 */
const http = require('http');
const net = require('net');
const netGuard = require('./net-guard');
const { isPrivateOrLocalHostname, isMetadataHostname, stripAuthHeaders } = netGuard;

const FORBIDDEN = 'HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n';
const HOP_HEADERS = new Set(['connection', 'proxy-connection', 'keep-alive', 'transfer-encoding', 'upgrade']);

function cleanHeaders(headers) {
  const out = {};
  for (const [k, v] of Object.entries(headers || {})) {
    if (!HOP_HEADERS.has(k.toLowerCase())) out[k] = v;
  }
  return out;
}

function hostnameOf(target) {
  try { return new URL(target).hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, ''); }
  catch (_) { return ''; }
}

/**
 * @param {{ initialHost?: string, lan?: boolean }} opts
 *  initialHost: the host the user actually chose. In LAN mode only this host
 *               may resolve to a private address.
 */
function createFfmpegProxy(opts = {}) {
  const initialHost = String(opts.initialHost || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  const lan = !!opts.lan;

  const lookupFor = (host) => {
    const h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (!h || isMetadataHostname(h)) return null;
    // Node skips the `lookup` callback for IP literals, so private literals and
    // private-looking hostnames must be rejected here, before connecting.
    if (isPrivateOrLocalHostname(h)) {
      if (lan && h === initialHost) return netGuard.lanLookup;
      return null;
    }
    if (lan && h === initialHost) return netGuard.lanLookup;
    return netGuard.guardedLookup; // every other hop must still resolve to a public address
  };

  const sockets = new Set();
  const track = (s) => { if (!s) return; sockets.add(s); s.on('close', () => sockets.delete(s)); };
  // Remember the origin of the first hop (HTTP request or HTTPS CONNECT).
  // Comparing only the hostname (old behaviour) forwarded credentials across
  // scheme/port changes on the same host — a real auth-leak regression.
  let firstOrigin = null;
  const noteOrigin = (o) => { if (!firstOrigin) firstOrigin = o; };

  const server = http.createServer((req, res) => {
    let target;
    try { target = new URL(req.url); } catch (_) { res.writeHead(400); res.end(); return; }
    if (target.protocol !== 'http:' && target.protocol !== 'https:') { res.writeHead(403); res.end(); return; }
    const targetHost = String(target.hostname || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    const lookup = lookupFor(targetHost);
    if (!lookup) { res.writeHead(403); res.end(); return; }
    // FFmpeg re-sends -headers on every redirect. Never forward credentials to
    // a different origin (same rule as net-guard.safeGet: scheme+host+port).
    const hopHeaders = cleanHeaders(req.headers);
    noteOrigin(target.origin);
    const outgoingHeaders = target.origin === firstOrigin ? hopHeaders : stripAuthHeaders(hopHeaders);
    const mod = target.protocol === 'https:' ? require('https') : http;
    const upstream = mod.request(target, { method: req.method, headers: outgoingHeaders, lookup }, (ur) => {
      res.writeHead(ur.statusCode || 502, ur.headers);
      ur.pipe(res);
    });
    upstream.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
    upstream.on('socket', track);
    upstream.setTimeout(120000, () => upstream.destroy());
    req.on('aborted', () => upstream.destroy());
    req.pipe(upstream);
  });

  server.on('connect', (req, client, head) => {
    let host = '', port = 443;
    try {
      const u = new URL('https://' + req.url);
      host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
      port = Number(u.port) || 443;
    } catch (_) { client.end(FORBIDDEN); return; }
    const lookup = lookupFor(host);
    if (!lookup) { client.end(FORBIDDEN); return; }
    noteOrigin('https://' + host + (port === 443 ? '' : ':' + port));
    // -headers travel inside the TLS tunnel, so this proxy cannot strip them
    // on HTTPS redirects. The caller must omit sensitive headers for HTTPS
    // streams (see main.js/downloads.js); different CDN hosts are still
    // allowed for real fMP4 playlists (segments live on other origins).
    const upstream = net.connect({ host, port, lookup }, () => {
      client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      if (head && head.length) upstream.write(head);
      upstream.pipe(client);
      client.pipe(upstream);
    });
    track(client); track(upstream);
    upstream.setTimeout(600000, () => upstream.destroy());
    upstream.on('error', () => client.end());
    client.on('error', () => upstream.destroy());
    client.on('close', () => upstream.destroy());
  });

  server.on('error', () => {});
  server.on('connection', (s) => { track(s); s.setTimeout(600000, () => s.destroy()); });

  return {
    listen() {
      return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
          server.removeListener('error', reject);
          server.on('error', () => {});
          resolve(`http://127.0.0.1:${server.address().port}`);
        });
      });
    },
    close() {
      try { server.close(); } catch (_) {}
      for (const s of [...sockets]) { try { s.destroy(); } catch (_) {} }
      sockets.clear();
    },
    // Exposed for behavioral tests only.
    allows(host) { return !!lookupFor(host); },
    get initialHost() { return initialHost; }
  };
}

module.exports = { createFfmpegProxy };
