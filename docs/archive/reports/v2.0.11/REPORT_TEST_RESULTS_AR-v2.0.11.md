# تقرير نتائج اختبار الإصدار 2.0.11

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-12-21T23:30:00Z · **النسخة:** 2.0.11

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 462 ms |
| test:classification | PASS | 375 ms |
| test:secrets:audit | PASS | 367 ms |
| test:backup | PASS | 365 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 377 ms |
| test:epg-stream | PASS | 392 ms |
| test:classification-parity | PASS | 361 ms |
| test:net-guard | PASS | 417 ms |
| test:hardening | PASS | 952 ms |
| test:pro | PASS | 1617 ms |
| test:pro-ipc | PASS | 4733 ms |
| test:media | PASS | 1670 ms |
| test:player-engine | PASS | 358 ms |
| test:multiview-overlay | PASS | 358 ms |
| test:bugfix | PASS | 364 ms |
| test:secrets | PASS | 512 ms |
| test:ui | PASS | 21429 ms |
| smoke | PASS | 17704 ms |
| test:navigation | PASS | 3867 ms |
| test:scheduled-recording | PASS | 45429 ms |
| test:sidebar | PASS | 1471 ms |
| test:download-progress | PASS | 2915 ms |
| test:update-button | PASS | 2213 ms |
| test:pin-rate-limit | PASS | 916 ms |
| test:pin-visual | PASS | 3542 ms |
| test:ssrf-lan | PASS | 374 ms |
| test:ssrf-visual | PASS | 1379 ms |
| test:recording-integrity | PASS | 367 ms |
| test:recording-visual | PASS | 9615 ms |
| test:audio-delay | PASS | 405 ms |
| test:visual-regression | PASS | 2538 ms |
| test:release-compliance | PASS | 378 ms |
| test:resource-limits | PASS | 573 ms |
| test:privacy-visual | PASS | 1606 ms |
| test:vod-download-visual | PASS | 1878 ms |
| test:manual-recording-visual | PASS | 8159 ms |
| test:full-app-real | PASS | 32099 ms |
| test:source-assessment-fixes | PASS | 386 ms |
| test:download-remove-behavior | PASS | 3600 ms |
| test:ffmpeg-proxy | PASS | 3937 ms |
| test:real-live-recording | PASS | 11960 ms |
| test:real-provider-xtream | PASS | 29429 ms |
| test:hls-fast-variant | PASS | 13695 ms |

**النتيجة الإجمالية:** 44/44 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.11.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.11
- Current stable release is v2.0.11 (Latest); v2.0.10 remains available as the previous release with the slow-recording defect.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.11 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-12-21.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 462 ms |
| test:classification | PASS | 375 ms |
| test:secrets:audit | PASS | 367 ms |
| test:backup | PASS | 365 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 377 ms |
| test:epg-stream | PASS | 392 ms |
| test:classification-parity | PASS | 361 ms |
| test:net-guard | PASS | 417 ms |
| test:hardening | PASS | 952 ms |
| test:pro | PASS | 1617 ms |
| test:pro-ipc | PASS | 4733 ms |
| test:media | PASS | 1670 ms |
| test:player-engine | PASS | 358 ms |
| test:multiview-overlay | PASS | 358 ms |
| test:bugfix | PASS | 364 ms |
| test:secrets | PASS | 512 ms |
| test:ui | PASS | 21429 ms |
| smoke | PASS | 17704 ms |
| test:navigation | PASS | 3867 ms |
| test:scheduled-recording | PASS | 45429 ms |
| test:sidebar | PASS | 1471 ms |
| test:download-progress | PASS | 2915 ms |
| test:update-button | PASS | 2213 ms |
| test:pin-rate-limit | PASS | 916 ms |
| test:pin-visual | PASS | 3542 ms |
| test:ssrf-lan | PASS | 374 ms |
| test:ssrf-visual | PASS | 1379 ms |
| test:recording-integrity | PASS | 367 ms |
| test:recording-visual | PASS | 9615 ms |
| test:audio-delay | PASS | 405 ms |
| test:visual-regression | PASS | 2538 ms |
| test:release-compliance | PASS | 378 ms |
| test:resource-limits | PASS | 573 ms |
| test:privacy-visual | PASS | 1606 ms |
| test:vod-download-visual | PASS | 1878 ms |
| test:manual-recording-visual | PASS | 8159 ms |
| test:full-app-real | PASS | 32099 ms |
| test:source-assessment-fixes | PASS | 386 ms |
| test:download-remove-behavior | PASS | 3600 ms |
| test:ffmpeg-proxy | PASS | 3937 ms |
| test:real-live-recording | PASS | 11960 ms |
| test:real-provider-xtream | PASS | 29429 ms |
| test:hls-fast-variant | PASS | 13695 ms |

**Total:** 44/44 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.11.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
