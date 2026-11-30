# تقرير نتائج اختبار الإصدار 2.0.7

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-11-29T19:02:45Z · **النسخة:** 2.0.7

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 468 ms |
| test:classification | PASS | 441 ms |
| test:secrets:audit | PASS | 430 ms |
| test:backup | PASS | 422 ms |
| test:update-guard | PASS | 423 ms |
| test:manifest-signature | PASS | 458 ms |
| test:epg-stream | PASS | 434 ms |
| test:classification-parity | PASS | 417 ms |
| test:net-guard | PASS | 493 ms |
| test:hardening | PASS | 1221 ms |
| test:pro | PASS | 1679 ms |
| test:pro-ipc | PASS | 4797 ms |
| test:media | PASS | 1772 ms |
| test:player-engine | PASS | 446 ms |
| test:multiview-overlay | PASS | 475 ms |
| test:bugfix | PASS | 442 ms |
| test:secrets | PASS | 589 ms |
| test:ui | PASS | 21757 ms |
| smoke | PASS | 17856 ms |
| test:navigation | PASS | 3966 ms |
| test:scheduled-recording | PASS | 45471 ms |
| test:sidebar | PASS | 1536 ms |
| test:download-progress | PASS | 2975 ms |
| test:update-button | PASS | 2441 ms |
| test:pin-rate-limit | PASS | 966 ms |
| test:pin-visual | PASS | 3647 ms |
| test:ssrf-lan | PASS | 449 ms |
| test:ssrf-visual | PASS | 1649 ms |
| test:recording-integrity | PASS | 429 ms |
| test:recording-visual | PASS | 9645 ms |
| test:audio-delay | PASS | 439 ms |
| test:visual-regression | PASS | 2598 ms |
| test:release-compliance | PASS | 430 ms |
| test:resource-limits | PASS | 615 ms |
| test:privacy-visual | PASS | 1717 ms |
| test:vod-download-visual | PASS | 2104 ms |
| test:manual-recording-visual | PASS | 8188 ms |
| test:full-app-real | PASS | 34842 ms |
| test:source-assessment-fixes | PASS | 1049 ms |
| test:download-remove-behavior | PASS | 3777 ms |

**النتيجة الإجمالية:** 40/40 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.7.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/runs/46298186309
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.7
- Only one release is available on GitHub: v2.0.7 (Latest). No other releases exist.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.7 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-11-29.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 468 ms |
| test:classification | PASS | 441 ms |
| test:secrets:audit | PASS | 430 ms |
| test:backup | PASS | 422 ms |
| test:update-guard | PASS | 423 ms |
| test:manifest-signature | PASS | 458 ms |
| test:epg-stream | PASS | 434 ms |
| test:classification-parity | PASS | 417 ms |
| test:net-guard | PASS | 493 ms |
| test:hardening | PASS | 1221 ms |
| test:pro | PASS | 1679 ms |
| test:pro-ipc | PASS | 4797 ms |
| test:media | PASS | 1772 ms |
| test:player-engine | PASS | 446 ms |
| test:multiview-overlay | PASS | 475 ms |
| test:bugfix | PASS | 442 ms |
| test:secrets | PASS | 589 ms |
| test:ui | PASS | 21757 ms |
| smoke | PASS | 17856 ms |
| test:navigation | PASS | 3966 ms |
| test:scheduled-recording | PASS | 45471 ms |
| test:sidebar | PASS | 1536 ms |
| test:download-progress | PASS | 2975 ms |
| test:update-button | PASS | 2441 ms |
| test:pin-rate-limit | PASS | 966 ms |
| test:pin-visual | PASS | 3647 ms |
| test:ssrf-lan | PASS | 449 ms |
| test:ssrf-visual | PASS | 1649 ms |
| test:recording-integrity | PASS | 429 ms |
| test:recording-visual | PASS | 9645 ms |
| test:audio-delay | PASS | 439 ms |
| test:visual-regression | PASS | 2598 ms |
| test:release-compliance | PASS | 430 ms |
| test:resource-limits | PASS | 615 ms |
| test:privacy-visual | PASS | 1717 ms |
| test:vod-download-visual | PASS | 2104 ms |
| test:manual-recording-visual | PASS | 8188 ms |
| test:full-app-real | PASS | 34842 ms |
| test:source-assessment-fixes | PASS | 1049 ms |
| test:download-remove-behavior | PASS | 3777 ms |

**Total:** 40/40 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.7.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
