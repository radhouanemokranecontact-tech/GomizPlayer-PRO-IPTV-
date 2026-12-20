'use strict';
// Phase 2 / items 2,4,9 — SSRF and LAN guard rules.
// Pre-fix: net-guard has no redirect category check and downloads uses guard='none'.
const fs = require('fs'), path = require('path');
const ng = require(path.join(__dirname, '..', 'src', 'main', 'net-guard.js'));
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  t('redirect policy helper exists', typeof ng.isRedirectAllowed === 'function', typeof ng.isRedirectAllowed);
  const allow = (from, to, guard, initialHop = false) => typeof ng.isRedirectAllowed === 'function' ? ng.isRedirectAllowed(from, to, guard, initialHop) : false;

  t('public -> localhost redirect blocked', allow('https://example.com/a', 'http://127.0.0.1/secret', 'all') === false);
  t('public -> metadata redirect blocked', allow('https://example.com/a', 'http://169.254.169.254/latest/meta-data', 'all') === false);
  t('LAN -> metadata redirect blocked', allow('http://192.168.1.5/a', 'http://169.254.169.254/latest', 'lan') === false);
  t('LAN initial redirect to LAN allowed', allow('http://192.168.1.5/a', 'http://192.168.1.6/b', 'lan', true) === true);
  t('LAN later redirect back into LAN blocked', allow('https://example.com/a', 'http://192.168.1.6/b', 'lan', false) === false);
  t('LAN initial redirect to metadata blocked', allow('http://192.168.1.5/a', 'http://169.254.169.254/latest', 'lan', true) === false);
  t('LAN -> public redirect allowed', allow('http://192.168.1.5/a', 'https://example.com/b', 'lan', true) === true);
  t('public -> public redirect allowed', allow('https://example.com/a', 'https://cdn.example.com/b', 'all') === true);

  const dl = fs.readFileSync(path.join(__dirname, '..', 'src', 'main', 'downloads.js'), 'utf8');
  const fp = fs.readFileSync(path.join(__dirname, '..', 'src', 'main', 'ffmpeg-proxy.js'), 'utf8');
  t('downloads routes ffmpeg through the validating proxy', /createFfmpegProxy/.test(dl) && /'-http_proxy'/.test(dl));
  t('proxy validates every host before connecting', /lookupFor\(/.test(fp) && /guardedLookup/.test(fp));

  console.log(failed ? 'SSRF_LAN_TESTS FAILED (' + failed + ')' : 'SSRF_LAN_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('SSRF_LAN_FAIL', e.message); process.exitCode = 1; });
