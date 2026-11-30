'use strict';
// Phase 5 / items 10-19 — release, privacy and reality compliance.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '';
let failed = 0;
const t = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(x))); if (!c) failed++; };

const app = read('src/renderer/app.js');
const privacy = read('PRIVACY.md');
const report = read('REPORT_TEST_RESULTS_AR.md');

t('IP geolocation is opt-in via locationAuto', /locationAuto/.test(app) && !/fetch\('https:\/\/ipwho\.is\/'\)/.test(app.split('locationAuto')[1] || ''), /locationAuto/.test(app));
t('privacy doc explains IP geolocation consent', /ipwho\.is/.test(privacy) && /موافقة|consent|اختياري|opt-in/.test(privacy));
t('test report states results are local, not provider compatibility', /محلية|local/i.test(report) && /DRM/.test(report));
t('local vs CI signed manifest is documented', /غير موقّع|unsigned/.test(report) && /latest\.yml/.test(report));
t('Windows Authenticode limitation is documented', /Authenticode/.test(report));
t('weekly dependency audit workflow exists', fs.existsSync(path.join(root, '.github/workflows/dependency-audit.yml')));
t('resource limit test exists', fs.existsSync(path.join(root, 'tools/test-resource-limits.js')));
t('release workflow restores blockMapUrl for differential updates', /blockMapUrl/.test(read('.github/workflows/release-draft.yml')));
const mv = read('src/main/manifest-verify.js');
t('manifest signature covers blockMapUrl', /blockMapUrl/.test(mv));

console.log(failed ? 'RELEASE_COMPLIANCE_TESTS FAILED (' + failed + ')' : 'RELEASE_COMPLIANCE_TESTS PASSED');
process.exitCode = failed ? 1 : 0;
