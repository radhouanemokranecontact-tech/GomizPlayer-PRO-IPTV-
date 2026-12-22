# تقرير نتائج اختبار الإصدار 2.0.12

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-12-22T17:27:31Z · **النسخة:** 2.0.12

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 417 ms |
| test:classification | PASS | 380 ms |
| test:secrets:audit | PASS | 377 ms |
| test:backup | PASS | 381 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 388 ms |
| test:epg-stream | PASS | 386 ms |
| test:classification-parity | PASS | 369 ms |
| test:net-guard | PASS | 428 ms |
| test:hardening | PASS | 969 ms |
| test:pro | PASS | 1616 ms |
| test:pro-ipc | PASS | 4757 ms |
| test:media | PASS | 1655 ms |
| test:player-engine | PASS | 375 ms |
| test:multiview-overlay | PASS | 359 ms |
| test:bugfix | PASS | 373 ms |
| test:secrets | PASS | 544 ms |
| test:ui | PASS | 21715 ms |
| smoke | PASS | 17831 ms |
| test:navigation | PASS | 3891 ms |
| test:scheduled-recording | PASS | 45241 ms |
| test:sidebar | PASS | 1549 ms |
| test:download-progress | PASS | 2914 ms |
| test:update-button | PASS | 2260 ms |
| test:pin-rate-limit | PASS | 834 ms |
| test:pin-visual | PASS | 3556 ms |
| test:ssrf-lan | PASS | 394 ms |
| test:ssrf-visual | PASS | 1421 ms |
| test:recording-integrity | PASS | 382 ms |
| test:recording-visual | PASS | 9554 ms |
| test:audio-delay | PASS | 394 ms |
| test:visual-regression | PASS | 2496 ms |
| test:release-compliance | PASS | 381 ms |
| test:resource-limits | PASS | 566 ms |
| test:privacy-visual | PASS | 1614 ms |
| test:vod-download-visual | PASS | 1907 ms |
| test:manual-recording-visual | PASS | 8151 ms |
| test:full-app-real | PASS | 34174 ms |
| test:source-assessment-fixes | PASS | 391 ms |
| test:download-remove-behavior | PASS | 3649 ms |
| test:ffmpeg-proxy | PASS | 3400 ms |
| test:real-live-recording | PASS | 6925 ms |
| test:real-provider-xtream | PASS | 27424 ms |
| test:hls-fast-variant | PASS | 16791 ms |

**النتيجة الإجمالية:** 44/44 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.12.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.12
- Current stable release is v2.0.12 (Latest); v2.0.11 remains available as the previous release with capped recording quality.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.12 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-12-22.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 417 ms |
| test:classification | PASS | 380 ms |
| test:secrets:audit | PASS | 377 ms |
| test:backup | PASS | 381 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 388 ms |
| test:epg-stream | PASS | 386 ms |
| test:classification-parity | PASS | 369 ms |
| test:net-guard | PASS | 428 ms |
| test:hardening | PASS | 969 ms |
| test:pro | PASS | 1616 ms |
| test:pro-ipc | PASS | 4757 ms |
| test:media | PASS | 1655 ms |
| test:player-engine | PASS | 375 ms |
| test:multiview-overlay | PASS | 359 ms |
| test:bugfix | PASS | 373 ms |
| test:secrets | PASS | 544 ms |
| test:ui | PASS | 21715 ms |
| smoke | PASS | 17831 ms |
| test:navigation | PASS | 3891 ms |
| test:scheduled-recording | PASS | 45241 ms |
| test:sidebar | PASS | 1549 ms |
| test:download-progress | PASS | 2914 ms |
| test:update-button | PASS | 2260 ms |
| test:pin-rate-limit | PASS | 834 ms |
| test:pin-visual | PASS | 3556 ms |
| test:ssrf-lan | PASS | 394 ms |
| test:ssrf-visual | PASS | 1421 ms |
| test:recording-integrity | PASS | 382 ms |
| test:recording-visual | PASS | 9554 ms |
| test:audio-delay | PASS | 394 ms |
| test:visual-regression | PASS | 2496 ms |
| test:release-compliance | PASS | 381 ms |
| test:resource-limits | PASS | 566 ms |
| test:privacy-visual | PASS | 1614 ms |
| test:vod-download-visual | PASS | 1907 ms |
| test:manual-recording-visual | PASS | 8151 ms |
| test:full-app-real | PASS | 34174 ms |
| test:source-assessment-fixes | PASS | 391 ms |
| test:download-remove-behavior | PASS | 3649 ms |
| test:ffmpeg-proxy | PASS | 3400 ms |
| test:real-live-recording | PASS | 6925 ms |
| test:real-provider-xtream | PASS | 27424 ms |
| test:hls-fast-variant | PASS | 16791 ms |

**Total:** 44/44 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.12.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
