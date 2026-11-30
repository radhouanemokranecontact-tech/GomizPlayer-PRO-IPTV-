# تقرير الإصلاح والتحقق — GomizPlayer PRO IPTV 2.0.7

**الإصدار:** 2.0.7 · **تاريخ الإصدار الموحّد:** 2026-11-29T19:02:45Z · **الحالة:** هذا هو التقرير الحالي الوحيد. تُؤرشف تقارير الإصدارات السابقة في `docs/archive/reports/` ولا تُترك في الموقع الحالي.

## ملخص

إصدار Windows x64 يوحّد التاريخ والوقت مع كل الإصلاحات الأمنية والوظيفية التي نُفّذت بعد تدقيق 2.0.6.

### الميزات

- مصادر M3U/M3U8 وXtream والرابط المباشر؛ بث مباشر وأفلام ومسلسلات ودليل ومفضلة وبحث وسجل.
- تشغيل HLS وMPEG-TS/M2TS وMPEG-DASH المتوافق والوسائط الأصلية.
- أدوات PRO: فحص القنوات، كشف التكرار، Catch-up، تسجيل مجدول، رقابة أبوية برمز PIN مستقل عن قفل التطبيق، وتصدير M3U.
- Multiview حتى ست قنوات بأربعة تخطيطات وصوت للخانة النشطة والتحويل إلى مصدر بديل.
- تنزيلات ونسخ احتياطية وتشخيص وواجهة عربية/إنجليزية.
- صفحة About جديدة: اسم التطبيق بارز، تعريف أوسع، صورة المطوّر، ثلاث ركائز، تفاصيل تقنية، تواصل واختصارات.
- أيقونة تطبيق G 3D مستوحاة من شعار المطوّر، مصدّرة ICO بستة أحجام وPNG 256.
- نظام إصدار موحّد: release.json هو مصدر الحقيقة للتاريخ والإصدار والاختبارات والتقارير.

### الإصلاحات

- صفحة About أُعيد تصميمها بالكامل، وحُذف زر «ابدأ بالمصادر» المكرر، وأصلحت بطاقات الميزات التي ظهرت بأيقونات ضخمة دون نص.
- أُضيفت صورة المطوّر داخل التطبيق مع ترجمات عربية/إنجليزية جديدة وأيقونات help وshield وm3u.
- أيقونة التطبيق G 3D صُممت وصُدّرت وربطت بـ electron-builder.
- عدّاد تنزيل البث: تقدير حجم ونسبة حقيقية من مخرجات ffmpeg -progress بدل تجميد العدّاد على 0%، مع شريط متحرك عند غياب الحجم.
- تنقل القنوات: تركيز ثابت، منع إعادة تفعيل الأزرار بـ Enter، اختصارات PageUp/PageDown وCtrl+الأسهم.
- التسجيل المجدول: ظهور الملف في «التسجيلات» فور انتهائه دون إعادة تشغيل.
- توسيط العناصر الثلاثة عشر في الشريط الجانبي مع تثبيت الشعار ومحدد اللغة.
- فصل الرقابة الأبوية عن قفل التطبيق عبر PIN مستقل، وإصلاح تجاوز القفل وتلوث النموذج الأولي واستيراد النسخ الاحتياطي.
- إصلاح ترميز العربية في الوثائق ومنع تكراره بفحص تلقائي في CI.
- زر التحديثات يستجيب الآن ويعرض حالة «لا يوجد تحديث» بوضوح بدل البقاء صامتاً في الوضع غير المعبّأ.
- عاد التنزيل التفاضلي عبر إعادة blockMapUrl إلى latest.yml قبل التوقيع.
- التسجيل اليدوي: إلغاء الفحص الوقائي الذي سبّب AggregateError، ومنع حذف الملف عند الإيقاف العادي.
- مراجعة شاملة للكود: إخفاء تجزئة PIN عن الواجهة، تشديد assertTrustedSender، كشف EPG آمن، وإصلاحات استقرار التنزيل/المجدول والواجهة.
- جولة تحقق ثالثة بالتطبيق الحقيقي والقنوات العامة: 26/26 خطوة و59 زراً آمناً، مع صور في docs/test-screenshots/run-3.
- مراجعة سورس ثانية: إصلاح nativeToken، شريط الصوت، طابور scan، حفظ صوت Multiview، تركيز النوافذ، تاريخ/وقت القفل، مصادر LAN، وتمويه بيانات الدخول.

## نتائج الاختبار (مصدر واحد: `docs/test-results.json`)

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

**المجموع:** 40/40 ناجح. وقت التوليد: 2026-11-29T18:46:13.846Z.

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/runs/46298186309
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.7
- إصدار واحد فقط متاح على GitHub هو v2.0.7 (Latest). لا توجد إصدارات أخرى.

## الارتباط بالمصدر

- نسخة الحزمة: `package.json` = 2.0.7
- ملف الإصدار: `release.json`
- بصمة مجلد `src/`: `0e17736c9f95a210e01a463851c210e5e2b54db17b3fe0677138e7fe20f2a3e9`
- حالة الإصدار وبيانات الاختبار: `docs/RELEASE_STATE.json` و`docs/test-results.json`

## English

Windows x64 release that unifies date and time with all security and functional fixes implemented after the 2.0.6 audit.

### Features

- M3U/M3U8, Xtream and direct sources; live TV, movies, series, guide, favorites, search and history.
- HLS, MPEG-TS/M2TS, compatible MPEG-DASH and native playback.
- PRO tools: health scan, dedupe, catch-up, scheduled recording, parental controls with a PIN independent of the app lock, and M3U export.
- Six-tile Multiview with four layouts, active-tile audio and source failover.
- Downloads, backups, diagnostics and Arabic/English UI.
- New About page: prominent app name, richer introduction, developer photo, three pillars, technical details, contact and shortcuts.
- 3D G app icon inspired by the developer logo, exported as 6-size ICO and 256 PNG.
- Unified release system: release.json is the single source of truth for version, date, tests and reports.

### Fixes

- About page fully redesigned; duplicate 'Add a source' button removed; oversized icon cards without text fixed.
- Developer photo embedded with new Arabic/English strings and help/shield/m3u icons.
- 3D G app icon designed, exported and wired into electron-builder.
- Stream download progress: real total/percent estimated from ffmpeg -progress instead of a frozen 0%, with an indeterminate bar when size is unknown.
- Channel navigation: stable focus, no Enter re-activation, PageUp/PageDown and Ctrl+arrow shortcuts.
- Scheduled recordings appear in Recordings immediately without restart.
- 13 sidebar items centered while brand and language selector stay fixed.
- Parental controls separated from the app lock; app-lock bypass and prototype pollution fixed.
- Arabic encoding repaired with an automatic CI gate.
- Update check button now reports 'up to date' explicitly instead of staying silent in unpackaged builds.
- Restored differential updates by injecting blockMapUrl into latest.yml before signing.
- Manual recording: removed the preflight that caused AggregateError and stopped deleting the file on normal stop.
- Full source assessment: hidden PIN hashes from renderer, strict trusted-sender path check, prototype-safe EPG map, and download/scheduler/UI stability fixes.
- Third real-app verification run with public channels: 26/26 steps and 59 safe buttons, screenshots in docs/test-screenshots/run-3.
- Second source review: fixed nativeToken placement, volume slider debounce, scan busy toast, Multiview volume/focus, modal focus, PIN lockout, LAN sources and URL masking.

All 40 declared tests passed. Previous reports are archived, never left as current.
