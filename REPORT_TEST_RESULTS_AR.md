# تقرير نتائج اختبار الإصدار 2.0.7

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-11-29T19:02:45Z · **النسخة:** 2.0.7

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 495 ms |
| test:classification | PASS | 422 ms |
| test:secrets:audit | PASS | 416 ms |
| test:backup | PASS | 426 ms |
| test:update-guard | PASS | 418 ms |
| test:manifest-signature | PASS | 441 ms |
| test:epg-stream | PASS | 425 ms |
| test:classification-parity | PASS | 412 ms |
| test:net-guard | PASS | 458 ms |
| test:hardening | PASS | 1027 ms |
| test:pro | PASS | 1669 ms |
| test:pro-ipc | PASS | 4792 ms |
| test:media | PASS | 1735 ms |
| test:player-engine | PASS | 415 ms |
| test:multiview-overlay | PASS | 410 ms |
| test:bugfix | PASS | 412 ms |
| test:secrets | PASS | 592 ms |
| test:ui | PASS | 21752 ms |
| smoke | PASS | 17778 ms |
| test:navigation | PASS | 3961 ms |
| test:scheduled-recording | PASS | 45333 ms |
| test:sidebar | PASS | 1490 ms |
| test:download-progress | PASS | 16452 ms |
| test:update-button | PASS | 2326 ms |
| test:pin-rate-limit | PASS | 952 ms |
| test:pin-visual | PASS | 3622 ms |
| test:ssrf-lan | PASS | 422 ms |
| test:ssrf-visual | PASS | 1868 ms |
| test:recording-integrity | PASS | 417 ms |
| test:recording-visual | PASS | 9609 ms |
| test:audio-delay | PASS | 426 ms |
| test:visual-regression | PASS | 2572 ms |
| test:release-compliance | PASS | 413 ms |
| test:resource-limits | PASS | 625 ms |
| test:privacy-visual | PASS | 1691 ms |

**النتيجة الإجمالية:** 35/35 PASS، و0 FAIL.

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
| test:ssrf | PASS | 495 ms |
| test:classification | PASS | 422 ms |
| test:secrets:audit | PASS | 416 ms |
| test:backup | PASS | 426 ms |
| test:update-guard | PASS | 418 ms |
| test:manifest-signature | PASS | 441 ms |
| test:epg-stream | PASS | 425 ms |
| test:classification-parity | PASS | 412 ms |
| test:net-guard | PASS | 458 ms |
| test:hardening | PASS | 1027 ms |
| test:pro | PASS | 1669 ms |
| test:pro-ipc | PASS | 4792 ms |
| test:media | PASS | 1735 ms |
| test:player-engine | PASS | 415 ms |
| test:multiview-overlay | PASS | 410 ms |
| test:bugfix | PASS | 412 ms |
| test:secrets | PASS | 592 ms |
| test:ui | PASS | 21752 ms |
| smoke | PASS | 17778 ms |
| test:navigation | PASS | 3961 ms |
| test:scheduled-recording | PASS | 45333 ms |
| test:sidebar | PASS | 1490 ms |
| test:download-progress | PASS | 16452 ms |
| test:update-button | PASS | 2326 ms |
| test:pin-rate-limit | PASS | 952 ms |
| test:pin-visual | PASS | 3622 ms |
| test:ssrf-lan | PASS | 422 ms |
| test:ssrf-visual | PASS | 1868 ms |
| test:recording-integrity | PASS | 417 ms |
| test:recording-visual | PASS | 9609 ms |
| test:audio-delay | PASS | 426 ms |
| test:visual-regression | PASS | 2572 ms |
| test:release-compliance | PASS | 413 ms |
| test:resource-limits | PASS | 625 ms |
| test:privacy-visual | PASS | 1691 ms |

**Total:** 35/35 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.7.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
