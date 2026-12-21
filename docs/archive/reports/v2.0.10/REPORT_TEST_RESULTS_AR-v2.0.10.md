# تقرير نتائج اختبار الإصدار 2.0.10

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-12-21T21:56:43Z · **النسخة:** 2.0.10

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 408 ms |
| test:classification | PASS | 366 ms |
| test:secrets:audit | PASS | 352 ms |
| test:backup | PASS | 359 ms |
| test:update-guard | PASS | 368 ms |
| test:manifest-signature | PASS | 374 ms |
| test:epg-stream | PASS | 367 ms |
| test:classification-parity | PASS | 357 ms |
| test:net-guard | PASS | 410 ms |
| test:hardening | PASS | 939 ms |
| test:pro | PASS | 1619 ms |
| test:pro-ipc | PASS | 4709 ms |
| test:media | PASS | 1632 ms |
| test:player-engine | PASS | 355 ms |
| test:multiview-overlay | PASS | 355 ms |
| test:bugfix | PASS | 367 ms |
| test:secrets | PASS | 519 ms |
| test:ui | PASS | 21518 ms |
| smoke | PASS | 17664 ms |
| test:navigation | PASS | 3810 ms |
| test:scheduled-recording | PASS | 45311 ms |
| test:sidebar | PASS | 1365 ms |
| test:download-progress | PASS | 2909 ms |
| test:update-button | PASS | 2242 ms |
| test:pin-rate-limit | PASS | 899 ms |
| test:pin-visual | PASS | 3557 ms |
| test:ssrf-lan | PASS | 368 ms |
| test:ssrf-visual | PASS | 1360 ms |
| test:recording-integrity | PASS | 367 ms |
| test:recording-visual | PASS | 9504 ms |
| test:audio-delay | PASS | 364 ms |
| test:visual-regression | PASS | 2528 ms |
| test:release-compliance | PASS | 363 ms |
| test:resource-limits | PASS | 550 ms |
| test:privacy-visual | PASS | 1484 ms |
| test:vod-download-visual | PASS | 1934 ms |
| test:manual-recording-visual | PASS | 8180 ms |
| test:full-app-real | PASS | 33931 ms |
| test:source-assessment-fixes | PASS | 377 ms |
| test:download-remove-behavior | PASS | 3766 ms |
| test:ffmpeg-proxy | PASS | 3433 ms |
| test:real-live-recording | PASS | 6556 ms |
| test:real-provider-xtream | PASS | 42842 ms |

**النتيجة الإجمالية:** 43/43 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.10.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.10
- Current stable release is v2.0.10 (Latest); v2.0.9 remains available as the previous, defective release.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.10 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-12-21.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 408 ms |
| test:classification | PASS | 366 ms |
| test:secrets:audit | PASS | 352 ms |
| test:backup | PASS | 359 ms |
| test:update-guard | PASS | 368 ms |
| test:manifest-signature | PASS | 374 ms |
| test:epg-stream | PASS | 367 ms |
| test:classification-parity | PASS | 357 ms |
| test:net-guard | PASS | 410 ms |
| test:hardening | PASS | 939 ms |
| test:pro | PASS | 1619 ms |
| test:pro-ipc | PASS | 4709 ms |
| test:media | PASS | 1632 ms |
| test:player-engine | PASS | 355 ms |
| test:multiview-overlay | PASS | 355 ms |
| test:bugfix | PASS | 367 ms |
| test:secrets | PASS | 519 ms |
| test:ui | PASS | 21518 ms |
| smoke | PASS | 17664 ms |
| test:navigation | PASS | 3810 ms |
| test:scheduled-recording | PASS | 45311 ms |
| test:sidebar | PASS | 1365 ms |
| test:download-progress | PASS | 2909 ms |
| test:update-button | PASS | 2242 ms |
| test:pin-rate-limit | PASS | 899 ms |
| test:pin-visual | PASS | 3557 ms |
| test:ssrf-lan | PASS | 368 ms |
| test:ssrf-visual | PASS | 1360 ms |
| test:recording-integrity | PASS | 367 ms |
| test:recording-visual | PASS | 9504 ms |
| test:audio-delay | PASS | 364 ms |
| test:visual-regression | PASS | 2528 ms |
| test:release-compliance | PASS | 363 ms |
| test:resource-limits | PASS | 550 ms |
| test:privacy-visual | PASS | 1484 ms |
| test:vod-download-visual | PASS | 1934 ms |
| test:manual-recording-visual | PASS | 8180 ms |
| test:full-app-real | PASS | 33931 ms |
| test:source-assessment-fixes | PASS | 377 ms |
| test:download-remove-behavior | PASS | 3766 ms |
| test:ffmpeg-proxy | PASS | 3433 ms |
| test:real-live-recording | PASS | 6556 ms |
| test:real-provider-xtream | PASS | 42842 ms |

**Total:** 43/43 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.10.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
