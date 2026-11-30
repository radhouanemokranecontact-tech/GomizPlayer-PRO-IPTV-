# تقرير نتائج اختبار الإصدار 2.0.8

**النطاق:** Windows x64 · **تاريخ الإصدار الموحّد:** 2026-11-30T02:05:08Z · **النسخة:** 2.0.8

هذا التقرير مُولَّد آلياً من `docs/test-results.json` و`release.json`؛ أي إصدار جديد يُعيد توليده ويُؤرشف هذا الملف تلقائياً.

## النتائج

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 459 ms |
| test:classification | PASS | 435 ms |
| test:secrets:audit | PASS | 429 ms |
| test:backup | PASS | 441 ms |
| test:update-guard | PASS | 436 ms |
| test:manifest-signature | PASS | 451 ms |
| test:epg-stream | PASS | 448 ms |
| test:classification-parity | PASS | 423 ms |
| test:net-guard | PASS | 472 ms |
| test:hardening | PASS | 1032 ms |
| test:pro | PASS | 1693 ms |
| test:pro-ipc | PASS | 4823 ms |
| test:media | PASS | 1762 ms |
| test:player-engine | PASS | 422 ms |
| test:multiview-overlay | PASS | 420 ms |
| test:bugfix | PASS | 425 ms |
| test:secrets | PASS | 608 ms |
| test:ui | PASS | 21884 ms |
| smoke | PASS | 17869 ms |
| test:navigation | PASS | 4064 ms |
| test:scheduled-recording | PASS | 45361 ms |
| test:sidebar | PASS | 1557 ms |
| test:download-progress | PASS | 2960 ms |
| test:update-button | PASS | 2335 ms |
| test:pin-rate-limit | PASS | 981 ms |
| test:pin-visual | PASS | 3715 ms |
| test:ssrf-lan | PASS | 435 ms |
| test:ssrf-visual | PASS | 1531 ms |
| test:recording-integrity | PASS | 437 ms |
| test:recording-visual | PASS | 9651 ms |
| test:audio-delay | PASS | 425 ms |
| test:visual-regression | PASS | 2641 ms |
| test:release-compliance | PASS | 422 ms |
| test:resource-limits | PASS | 636 ms |
| test:privacy-visual | PASS | 1631 ms |
| test:vod-download-visual | PASS | 2011 ms |
| test:manual-recording-visual | PASS | 8229 ms |
| test:full-app-real | PASS | 34710 ms |
| test:source-assessment-fixes | PASS | 3662 ms |
| test:download-remove-behavior | PASS | 4026 ms |

**النتيجة الإجمالية:** 40/40 PASS، و0 FAIL.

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
| test:ssrf | PASS | 459 ms |
| test:classification | PASS | 435 ms |
| test:secrets:audit | PASS | 429 ms |
| test:backup | PASS | 441 ms |
| test:update-guard | PASS | 436 ms |
| test:manifest-signature | PASS | 451 ms |
| test:epg-stream | PASS | 448 ms |
| test:classification-parity | PASS | 423 ms |
| test:net-guard | PASS | 472 ms |
| test:hardening | PASS | 1032 ms |
| test:pro | PASS | 1693 ms |
| test:pro-ipc | PASS | 4823 ms |
| test:media | PASS | 1762 ms |
| test:player-engine | PASS | 422 ms |
| test:multiview-overlay | PASS | 420 ms |
| test:bugfix | PASS | 425 ms |
| test:secrets | PASS | 608 ms |
| test:ui | PASS | 21884 ms |
| smoke | PASS | 17869 ms |
| test:navigation | PASS | 4064 ms |
| test:scheduled-recording | PASS | 45361 ms |
| test:sidebar | PASS | 1557 ms |
| test:download-progress | PASS | 2960 ms |
| test:update-button | PASS | 2335 ms |
| test:pin-rate-limit | PASS | 981 ms |
| test:pin-visual | PASS | 3715 ms |
| test:ssrf-lan | PASS | 435 ms |
| test:ssrf-visual | PASS | 1531 ms |
| test:recording-integrity | PASS | 437 ms |
| test:recording-visual | PASS | 9651 ms |
| test:audio-delay | PASS | 425 ms |
| test:visual-regression | PASS | 2641 ms |
| test:release-compliance | PASS | 422 ms |
| test:resource-limits | PASS | 636 ms |
| test:privacy-visual | PASS | 1631 ms |
| test:vod-download-visual | PASS | 2011 ms |
| test:manual-recording-visual | PASS | 8229 ms |
| test:full-app-real | PASS | 34710 ms |
| test:source-assessment-fixes | PASS | 3662 ms |
| test:download-remove-behavior | PASS | 4026 ms |

**Total:** 40/40 PASS, 0 FAIL.

These are local/automated tests; they do **not** prove compatibility with a real IPTV provider or DRM support. Windows binaries are not Authenticode-signed; the local `dist/latest.yml` is unsigned while the CI manifest is signed.

### Assets

- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.8.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe.blockmap
- latest.yml (CI Ed25519-signed)

No real IPTV provider or DRM support tested. Windows binaries are not Authenticode-signed.
