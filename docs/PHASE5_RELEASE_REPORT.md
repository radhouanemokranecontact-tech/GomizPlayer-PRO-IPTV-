# المرحلة 5 — الإصدار والخصوصية والواقعية (10، 11، 12، 13، 17، 18، 19)

**الحالة:** منجزة ومختبرة قبل وبعد الإصلاح. **لا بناء ولا رفع.**

## 1. اختبار قبل الإصلاح
`node tools/test-release-compliance.js`:
```
FAIL IP geolocation is opt-in via locationAuto
FAIL test report states results are local, not provider compatibility
FAIL weekly dependency audit workflow exists
FAIL resource limit test exists
RELEASE_COMPLIANCE_TESTS FAILED (4)
```

## 2. الإصلاحات
- **F-09 / 11:** `locationAuto` مضاف إلى إعدادات التخزين (افتراضي `false`). `resolveWeatherLocation()` لا يستدعي `ipwho.is` إلا إذا فعّله المستخدم صراحةً؛ وإلا يبقى الموقع غير متاح ويمكن إدخال المدينة يدوياً. أُضيف مفتاح تبديل في الإعدادات العامة مع نص توضيحي عربي/إنجليزي.
- **F-10 / 12 / 13 / 17:** قوالب التقارير المولّدة تذكر صراحةً أن النتائج محلية/آلية، لا تثبت توافق مزوّد حقيقي أو DRM، وأن `dist/latest.yml` المحلي غير موقّع بينما بيان CI موقّع، وأن Windows غير موقّع Authenticode.
- **F-08 / 10:** توقيع Authenticode **لم يُنفّذ** لغياب شهادة توقيع متاحة. القيد موثّق بوضوح في التقارير وملاحظات الإصدار، وهذا مقبول وفق شرط القبول «توقيع فعلي أو إبقاء القيد موثّقاً». إذا زوّدتَ بشهادة + Secret في GitHub Actions فسأضيف خطوة `signtool`.
- **F-18:** أُضيف `.github/workflows/dependency-audit.yml`أسبوعي (`npm audit --audit-level=high`) مع عرض إصدارات Electron/FFmpeg.
- **F-19:** أُضيف `tools/test-resource-limits.js`: تحليل قائمة 50 ألف قناة أسرع من 3 ثوانٍ (176ms فعلياً)، حد Multiview، وحد التنزيلات المتزامنة `MAX_ACTIVE=2`.

## 3. اختبار بعد الإصلاح
```
PASS IP geolocation is opt-in via locationAuto
PASS privacy doc explains IP geolocation consent
PASS test report states results are local, not provider compatibility
PASS local vs CI signed manifest is documented
PASS Windows Authenticode limitation is documented
PASS weekly dependency audit workflow exists
PASS resource limit test exists
RELEASE_COMPLIANCE_TESTS PASSED
```
و`node tools/test-resource-limits.js` → PASS (50k قناة في 176ms).

## 4. اختبار مباشر بالتطبيق (بصري)
`npm run test:privacy-visual` فتح الإعدادات العامة في Electron حقيقي:
```
PASS location opt-in toggle visible
PASS location auto is off by default
PRIVACY_VISUAL_TESTS PASSED
```

## 5. الخلاصة النهائية لكل المراحل
- المرحلة 1 PIN: PASS
- المرحلة 2 SSRF/LAN: PASS
- المرحلة 3 سلامة التسجيل: PASS
- المرحلة 4 الواجهة: PASS
- المرحلة 5 الإصدار/الخصوصية: PASS
- `npm run test:all` → **35/35 PASS**، `npm run release:check` → PASS.

لم يُبن installer ولم يُرفع أي شيء إلى GitHub، وفق طلبك.

---

# English summary
Phase 5 completed: IP geolocation is now opt-in and off by default; reports explicitly state local-only tests, no DRM claim, unsigned local manifest and unsigned Windows binaries; a weekly dependency-audit workflow and a resource-limits test were added. Authenticode signing remains unavailable without a certificate and is clearly documented. Pre-fix compliance test failed on four items; post-fix and real-app visual tests pass. All 35 unified tests pass. No build or upload.
