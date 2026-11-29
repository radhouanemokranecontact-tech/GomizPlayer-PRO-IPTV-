# المرحلة 2 — منع SSRF ونمط LAN (العناصر 2، 4، 9 من الجدول)

**الحالة:** منجزة ومختبرة قبل وبعد الإصلاح. **لا بناء ولا رفع.**

## 1. اختبار قبل الإصلاح
`node tools/test-ssrf-lan.js`:
```
FAIL redirect policy helper exists :: "undefined"
FAIL LAN -> public redirect allowed
FAIL public -> public redirect allowed
SSRF_LAN_TESTS FAILED (3)
```
أي لا توجد سياسة تحويل مُختبَرة، و`guard=none` كان يسمح بكل شيء.

## 2. الإصلاح
### `src/main/net-guard.js`
- أُضيف `isMetadataHostname` لمنع `metadata.*` و`169.254.*` و`0.*` وعناوين link-local IPv6.
- أُضيف `isRedirectAllowed(from,to,guard)`:
  - عام → خاص: **ممنوع دائماً**.
  - أي مصدر → metadata/link-local: **ممنوع دائماً**.
  - LAN → LAN أو LAN → عام: مسموح (بما يتوافق مع مصادر NAS/LAN).
  - عام → عام: مسموح.
- أُضيف `lanLookup`: يسمح بعناوين LAN/loopback لكنه يمنع metadata/link-local عند الاتصال.
- `safeGet` يطبّق السياسة على كل قفزة تحويل، ويعتبر `none` اسماً قديماً لـ `lan` (لا إلغاء كامل للفحص).

### `src/main/downloads.js`
- `guard = isPrivateOrLocalHostname(host) ? 'lan' : 'all'` بدلاً من `'none'`.
- **فحص وقائي قبل ffmpeg**: `safeGet` مع `Range: bytes=0-0` لمتابعة التحويلات وتمرير `finalUrl` النهائي إلى ffmpeg بدل URL الأصلي.
- رؤوس الطلب تُنظَّف من CRLF/الحقن قبل إرسالها.
- أُثبّت حالة `Downloading` وسجل `active` قبل أول `await`؛ هذا أصلح حلقة `pump()` اللانهائية التي ظهرت أثناء الاختبار.

### `src/main/main.js`
- نفس الفحص الوقائي مطبَّق في `startRecordingCore` قبل تمرير الرابط إلى ffmpeg.
- استيراد `isPrivateOrLocalHostname`.

## 3. اختبار بعد الإصلاح
```
PASS redirect policy helper exists
PASS public -> localhost redirect blocked
PASS public -> metadata redirect blocked
PASS LAN -> metadata redirect blocked
PASS LAN -> LAN redirect allowed
PASS LAN -> public redirect allowed
PASS public -> public redirect allowed
PASS downloads no longer uses unrestricted guard=none
SSRF_LAN_TESTS PASSED
```

## 4. اختبار مباشر بالتطبيق (بصري)
`npm run test:ssrf-visual`: شغّل Electron حقيقياً، خادم محلي يعيد توجيهًا إلى `169.254.169.254`، ثم أضاف تنزيلاً:
```
ADDED {"record":{"state":"Downloading",...}}
DOWNLOAD_STATE Failed Unsafe stream URL: Unsafe redirect
VISIBLE_ERROR true
SSRF_VISUAL_PASS
```
الصورة أظهرت في صفحة Downloads: «SSRF test — failed — Unsafe stream URL: Unsafe redirect».

## 5. اختبارات انحدار
`test:ssrf`، `test:net-guard`، `test:hardening`، `test:media`، وكل الـ28 اختباراً في `npm run test:all` نجحت. `npm run release:check` → PASS (28/28).

## 6. ملاحظة مهمة
أثناء الاختبار اكتُشف خلل إضافي لم يكن في الجدول: `pump()` كان يعيد اختيار التنزيل نفسه أثناء الانتظار → تجاوز سعة المكدس. أُصلح ضمن هذه المرحلة واختُبر بـ `test:media` و`test:ssrf-visual`.

---

# English summary
Phase 2 completed: added explicit redirect policy helper, metadata/link-local blocking, LAN lookup with metadata denial, preflight redirect resolution before ffmpeg in downloads and recording, header sanitization, and fixed a pump recursion bug exposed by the new async preflight. Pre-fix tests failed, post-fix unit and real-app visual tests pass; all 28 unified tests pass.
