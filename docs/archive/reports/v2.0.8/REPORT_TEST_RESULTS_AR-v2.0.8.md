# تقرير نتائج اختبار الإصدار 2.0.8

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-11-30T02:05:08Z · **النسخة:** 2.0.8

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 1886 ms |
| test:classification | PASS | 392 ms |
| test:secrets:audit | PASS | 379 ms |
| test:backup | PASS | 372 ms |
| test:update-guard | PASS | 377 ms |
| test:manifest-signature | PASS | 398 ms |
| test:epg-stream | PASS | 395 ms |
| test:classification-parity | PASS | 371 ms |
| test:net-guard | PASS | 419 ms |
| test:hardening | PASS | 958 ms |
| test:pro | PASS | 1632 ms |
| test:pro-ipc | PASS | 4742 ms |
| test:media | PASS | 1671 ms |
| test:player-engine | PASS | 380 ms |
| test:multiview-overlay | PASS | 367 ms |
| test:bugfix | PASS | 382 ms |
| test:secrets | PASS | 554 ms |
| test:ui | PASS | 21507 ms |
| smoke | PASS | 17745 ms |
| test:navigation | PASS | 4002 ms |
| test:scheduled-recording | PASS | 45360 ms |
| test:sidebar | PASS | 1402 ms |
| test:download-progress | PASS | 2909 ms |
| test:update-button | PASS | 2229 ms |
| test:pin-rate-limit | PASS | 901 ms |
| test:pin-visual | PASS | 3580 ms |
| test:ssrf-lan | PASS | 379 ms |
| test:ssrf-visual | PASS | 1409 ms |
| test:recording-integrity | PASS | 381 ms |
| test:recording-visual | PASS | 9503 ms |
| test:audio-delay | PASS | 372 ms |
| test:visual-regression | PASS | 2564 ms |
| test:release-compliance | PASS | 382 ms |
| test:resource-limits | PASS | 582 ms |
| test:privacy-visual | PASS | 1516 ms |
| test:vod-download-visual | PASS | 1843 ms |
| test:manual-recording-visual | PASS | 8076 ms |
| test:full-app-real | PASS | 33940 ms |
| test:source-assessment-fixes | PASS | 381 ms |
| test:download-remove-behavior | PASS | 3632 ms |
| test:ffmpeg-proxy | PASS | 3415 ms |

**النتيجة الإجمالية:** 41/41 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.8.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.8
- Current stable release is v2.0.8 (Latest); v2.0.7 remains available as the previous release.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.8 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-11-30.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 1886 ms |
| test:classification | PASS | 392 ms |
| test:secrets:audit | PASS | 379 ms |
| test:backup | PASS | 372 ms |
| test:update-guard | PASS | 377 ms |
| test:manifest-signature | PASS | 398 ms |
| test:epg-stream | PASS | 395 ms |
| test:classification-parity | PASS | 371 ms |
| test:net-guard | PASS | 419 ms |
| test:hardening | PASS | 958 ms |
| test:pro | PASS | 1632 ms |
| test:pro-ipc | PASS | 4742 ms |
| test:media | PASS | 1671 ms |
| test:player-engine | PASS | 380 ms |
| test:multiview-overlay | PASS | 367 ms |
| test:bugfix | PASS | 382 ms |
| test:secrets | PASS | 554 ms |
| test:ui | PASS | 21507 ms |
| smoke | PASS | 17745 ms |
| test:navigation | PASS | 4002 ms |
| test:scheduled-recording | PASS | 45360 ms |
| test:sidebar | PASS | 1402 ms |
| test:download-progress | PASS | 2909 ms |
| test:update-button | PASS | 2229 ms |
| test:pin-rate-limit | PASS | 901 ms |
| test:pin-visual | PASS | 3580 ms |
| test:ssrf-lan | PASS | 379 ms |
| test:ssrf-visual | PASS | 1409 ms |
| test:recording-integrity | PASS | 381 ms |
| test:recording-visual | PASS | 9503 ms |
| test:audio-delay | PASS | 372 ms |
| test:visual-regression | PASS | 2564 ms |
| test:release-compliance | PASS | 382 ms |
| test:resource-limits | PASS | 582 ms |
| test:privacy-visual | PASS | 1516 ms |
| test:vod-download-visual | PASS | 1843 ms |
| test:manual-recording-visual | PASS | 8076 ms |
| test:full-app-real | PASS | 33940 ms |
| test:source-assessment-fixes | PASS | 381 ms |
| test:download-remove-behavior | PASS | 3632 ms |
| test:ffmpeg-proxy | PASS | 3415 ms |

**Total:** 41/41 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.8.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
