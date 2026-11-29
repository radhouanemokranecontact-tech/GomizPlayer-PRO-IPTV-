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

## نتائج الاختبار (مصدر واحد: `docs/test-results.json`)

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

**المجموع:** 35/35 ناجح. وقت التوليد: 2026-11-29T18:46:13.846Z.

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/runs/46298186309
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.7
- إصدار واحد فقط متاح على GitHub هو v2.0.7 (Latest). لا توجد إصدارات أخرى.

## الارتباط بالمصدر

- نسخة الحزمة: `package.json` = 2.0.7
- ملف الإصدار: `release.json`
- بصمة مجلد `src/`: `a32230258690d1d2b2055e1cecd2f1fb9b94258bfa92f38bf0a8ef7b007d10e6`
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

All 35 declared tests passed. Previous reports are archived, never left as current.
