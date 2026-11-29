'use strict';
// Phase 4 / item 8 — the non-functional audio-delay control must be removed.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'player.js'), 'utf8');
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

t('no audio delay slider in player UI', !/audioDelayRange/.test(src), (src.match(/audioDelayRange/g) || []).length);
t('no audio delay label in player UI', !/window\.t\('audio_delay'\)/.test(src), (src.match(/audio_delay/g) || []).length);
t('no dead audio delay state field', !/this\.audioDelay/.test(src), (src.match(/this\.audioDelay/g) || []).length);
console.log(failed ? 'AUDIO_DELAY_TESTS FAILED (' + failed + ')' : 'AUDIO_DELAY_TESTS PASSED');
process.exitCode = failed ? 1 : 0;
