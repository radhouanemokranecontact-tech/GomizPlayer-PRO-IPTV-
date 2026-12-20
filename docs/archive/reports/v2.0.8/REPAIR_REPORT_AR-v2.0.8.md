# تقرير الإصلاح والتحقق — GomizPlayer PRO IPTV 2.0.8

**الإصدار:** 2.0.8 · **تاريخ الإصدار الموحّد:** 2026-11-30T02:05:08Z · **الحالة:** هذا هو التقرير الحالي الوحيد. تُؤرشف تقارير الإصدارات السابقة في `docs/archive/reports/` ولا تُترك في الموقع الحالي.

## ملخص

إصدار Windows x64 يوحّد التاريخ والوقت، ويصلح سبب ملفات التنزيل الشبح على Windows، ويضيف اختباراً سلوكياً يمنع تراجعه، بعد أربع جولات تحقق جذري بالتطبيق الحقيقي والقنوات العامة.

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
- الجولة الرابعة: تحديد السبب الحقيقي لملفات التنزيل الشبح — الحذف الفوري أثناء قفل ffmpeg على Windows يفشل بخطأ EBUSY ويُبتلع دون إعادة محاولة.
- أقل تعديل: تأجيل حذف ملفات التنزيل النشط إلى نهاية العملية مع إعادة محاولة محدودة بعد تحرير المقبض، وإبقاء الحذف الفوري للتنزيل غير النشط بدون تراجع.
- اختبار سلوكي جديد يثبت فشل الكود القديم ونجاح الإصلاح على Windows، مع إبقاء الحذف العادي للتنزيلات غير النشطة.

## نتائج الاختبار (مصدر واحد: `docs/test-results.json`)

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

**المجموع:** 41/41 ناجح. وقت التوليد: 2026-11-30T02:10:16.505Z.

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.8
- الإصدار المستقر الحالي هو v2.0.8 (Latest)؛ يبقى v2.0.7 متاحاً كإصدار سابق.

## الارتباط بالمصدر

- نسخة الحزمة: `package.json` = 2.0.8
- ملف الإصدار: `release.json`
- بصمة مجلد `src/`: `fbbbec2794b4e12c9bbcf3a182017a4223f1f349531089ad92a07c715a7aa170`
- حالة الإصدار وبيانات الاختبار: `docs/RELEASE_STATE.json` و`docs/test-results.json`

## English

Windows x64 release with a unified date/time, fixing the phantom-download-file cause on Windows with a behavioral regression test, after four radical verification rounds on the real app with public channels.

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
- Fourth round root cause: phantom download files — immediate unlink while ffmpeg holds the file fails with Windows EBUSY and was swallowed without retry.
- Minimal fix: defer deletion of active downloads until the writer finishes, with bounded retries after handle release; inactive removal stays immediate with no regression.
- New behavioral test proves the old code fails and the fix passes on Windows, while preserving normal removal of inactive downloads.

All 41 declared tests passed. Previous reports are archived, never left as current.
