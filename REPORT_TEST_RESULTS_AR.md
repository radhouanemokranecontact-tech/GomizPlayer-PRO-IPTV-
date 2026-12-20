# تقرير نتائج اختبار الإصدار 2.0.9

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-12-20T10:45:27Z · **النسخة:** 2.0.9

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 480 ms |
| test:classification | PASS | 366 ms |
| test:secrets:audit | PASS | 368 ms |
| test:backup | PASS | 371 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 395 ms |
| test:epg-stream | PASS | 382 ms |
| test:classification-parity | PASS | 391 ms |
| test:net-guard | PASS | 422 ms |
| test:hardening | PASS | 983 ms |
| test:pro | PASS | 1622 ms |
| test:pro-ipc | PASS | 4767 ms |
| test:media | PASS | 1693 ms |
| test:player-engine | PASS | 366 ms |
| test:multiview-overlay | PASS | 364 ms |
| test:bugfix | PASS | 374 ms |
| test:secrets | PASS | 538 ms |
| test:ui | PASS | 21523 ms |
| smoke | PASS | 17708 ms |
| test:navigation | PASS | 3963 ms |
| test:scheduled-recording | PASS | 45382 ms |
| test:sidebar | PASS | 1406 ms |
| test:download-progress | PASS | 2912 ms |
| test:update-button | PASS | 2226 ms |
| test:pin-rate-limit | PASS | 903 ms |
| test:pin-visual | PASS | 3479 ms |
| test:ssrf-lan | PASS | 395 ms |
| test:ssrf-visual | PASS | 1385 ms |
| test:recording-integrity | PASS | 370 ms |
| test:recording-visual | PASS | 9614 ms |
| test:audio-delay | PASS | 360 ms |
| test:visual-regression | PASS | 2543 ms |
| test:release-compliance | PASS | 368 ms |
| test:resource-limits | PASS | 557 ms |
| test:privacy-visual | PASS | 1473 ms |
| test:vod-download-visual | PASS | 1982 ms |
| test:manual-recording-visual | PASS | 8049 ms |
| test:full-app-real | PASS | 33814 ms |
| test:source-assessment-fixes | PASS | 387 ms |
| test:download-remove-behavior | PASS | 3665 ms |
| test:ffmpeg-proxy | PASS | 3401 ms |

**النتيجة الإجمالية:** 41/41 PASS، و0 FAIL.

هذه اختبارات محلية/آلية على شيفرة الإصدار؛ **لا تثبت التوافق مع مزوّد IPTV حقيقي أو DRM**. لا يُدّعى دعم DRM، وملفات Windows غير موقّعة Authenticode، و`dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع.

## البناء والأصول

- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.9.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe.blockmap
- latest.yml (موقّع Ed25519 من CI)

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.9
- Current stable release is v2.0.9 (Latest); v2.0.8 remains available as the previous release.

## حدود التغطية

- لم يُختبر بث مزوّد IPTV فعلي؛ لا يُدّعى دعم DRM.
- ملفات Windows غير موقّعة Authenticode.
- بيان `dist/latest.yml` المحلي غير موقّع؛ البيان الموقّع يُنتَج في GitHub Actions.

---

# Version 2.0.9 Test Results (English)

Generated from `docs/test-results.json` and `release.json`. Reviewed 2026-12-20.

| Test | Result | Duration |
|---|---|---|
| test:ssrf | PASS | 480 ms |
| test:classification | PASS | 366 ms |
| test:secrets:audit | PASS | 368 ms |
| test:backup | PASS | 371 ms |
| test:update-guard | PASS | 383 ms |
| test:manifest-signature | PASS | 395 ms |
| test:epg-stream | PASS | 382 ms |
| test:classification-parity | PASS | 391 ms |
| test:net-guard | PASS | 422 ms |
| test:hardening | PASS | 983 ms |
| test:pro | PASS | 1622 ms |
| test:pro-ipc | PASS | 4767 ms |
| test:media | PASS | 1693 ms |
| test:player-engine | PASS | 366 ms |
| test:multiview-overlay | PASS | 364 ms |
| test:bugfix | PASS | 374 ms |
| test:secrets | PASS | 538 ms |
| test:ui | PASS | 21523 ms |
| smoke | PASS | 17708 ms |
| test:navigation | PASS | 3963 ms |
| test:scheduled-recording | PASS | 45382 ms |
| test:sidebar | PASS | 1406 ms |
| test:download-progress | PASS | 2912 ms |
| test:update-button | PASS | 2226 ms |
| test:pin-rate-limit | PASS | 903 ms |
| test:pin-visual | PASS | 3479 ms |
| test:ssrf-lan | PASS | 395 ms |
| test:ssrf-visual | PASS | 1385 ms |
| test:recording-integrity | PASS | 370 ms |
| test:recording-visual | PASS | 9614 ms |
| test:audio-delay | PASS | 360 ms |
| test:visual-regression | PASS | 2543 ms |
| test:release-compliance | PASS | 368 ms |
| test:resource-limits | PASS | 557 ms |
| test:privacy-visual | PASS | 1473 ms |
| test:vod-download-visual | PASS | 1982 ms |
| test:manual-recording-visual | PASS | 8049 ms |
| test:full-app-real | PASS | 33814 ms |
| test:source-assessment-fixes | PASS | 387 ms |
| test:download-remove-behavior | PASS | 3665 ms |
| test:ffmpeg-proxy | PASS | 3401 ms |

**Total:** 41/41 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.9.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
