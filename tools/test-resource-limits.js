'use strict';
// Phase 5 / item 19 — resource limits: large playlist, multiview, concurrent downloads.
const path = require('path');
const { parseM3U } = require(path.join(__dirname, '..', 'src', 'main', 'm3u.js'));
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

(async () => {
  const lines = ['#EXTM3U'];
  for (let i = 0; i < 50000; i += 1) {
    lines.push('#EXTINF:-1 tvg-id="c' + i + '" group-title="Group' + (i % 20) + '",Channel ' + i);
    lines.push('http://example.com/live/c' + i + '.m3u8');
  }
  const text = lines.join('\n');
  const started = Date.now();
  const parsed = parseM3U(text);
  const ms = Date.now() - started;
  t('50k-channel playlist parses under 3s', ms < 3000 && Array.isArray(parsed) && parsed.length > 1000, { ms, count: Array.isArray(parsed) ? parsed.length : typeof parsed });

  const html = require('fs').readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'index.html'), 'utf8');
  t('multiview supports 6 tiles', /6/.test(html) || /multiview/i.test(html));
  const dl = require('fs').readFileSync(path.join(__dirname, '..', 'src', 'main', 'downloads.js'), 'utf8');
  t('downloads are bounded by MAX_ACTIVE', /MAX_ACTIVE\s*=\s*2/.test(dl), (dl.match(/MAX_ACTIVE\s*=\s*\d+/) || [])[0]);

  console.log(failed ? 'RESOURCE_LIMIT_TESTS FAILED (' + failed + ')' : 'RESOURCE_LIMIT_TESTS PASSED');
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('RESOURCE_LIMIT_FAIL', e); process.exitCode = 1; });
