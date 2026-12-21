# تقرير الإصلاح والتحقق — GomizPlayer PRO IPTV 2.0.10

**الإصدار:** 2.0.10 · **تاريخ الإصدار الموحّد:** 2026-12-21T21:56:43Z · **الحالة:** هذا هو التقرير الحالي الوحيد. تُؤرشف تقارير الإصدارات السابقة في `docs/archive/reports/` ولا تُترك في الموقع الحالي.

## ملخص

إصدار تصحيحيWindows x64 يعالج الانحدارات التي ظهرت في v2.0.9: فشل بث HLS/TLS عبر وكيل ffmpeg، ورسالة Wrong PIN بعد التعيين، وملفات التسجيل الفارغة، مع تدقيق متعدد النوافذ واختبار مزوّد IPTV حقيقي.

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
- مراجعة سورس إضافية بعد المرحلة 1: وكيل ffmpeg محلي يتحقق من كل مضيف عند الاتصال، بما فيه HTTPS عبر CONNECT، دون فحص DNS مسبق يسبب AggregateError.
- حماية بيانات الدخول: شطب Authorization وCookie عند تحويل ffmpeg إلى مضيف آخر، ومنع fail-open عند فشل إنشاء الوكيل.
- سياسة LAN: السماح بعنوان خاص للقفزة الأولى فقط في safeGet والوكيل، مع رفض العودة إلى شبكة خاصة لاحقاً.
- إصلاح سباق بدء التسجيل المتزامن والإيقاف أثناء تجهيز الوكيل، و fsync للمجلد قبل حفظ حالة التراجع.
- إصلاح تعليق promptModal عند وجود نافذة مفتوحة، ومنع تكرار المجدول عند wake أثناء startFn مع دمج الحالة.
- تقييد التنزيل والتسجيل والمجدول ببروتوكولات http/https فقط، وإضافة الاختبارات الأمنية الجديدة إلى بوابة CI.
- إصلاح اختبار catch-up الحساس لحد الدقيقة ليصبح حتمياً.
- تصحيح انحدار v2.0.9: إضافة httpproxy إلى قائمة بروتوكولات ffmpeg حتى يعمل البث والتنزيل عبر الوكيل دون Invalid argument.
- الرقابة الأبوية: إبقاء PIN المعيَّن في حقل Current PIN وتحديث الأزرار دون إعادة رسم، لإلغاء رسالة Wrong PIN عند الحفظ مباشرة.
- التسجيل: إيقاف ناعم بأمر q، إغلاق الوكيل بعد خروج ffmpeg فقط، ومخرجات MP4/+faststart مع رجوع إلى MPEG-TS عند تعارض الصيغة.
- اعتماد مزوّد IPTV حقيقي في الاختبارات: 4669 قناة، تشغيل Sky News Arabia، وتسجيل ملف بحجم حقيقي ظهر في Recordings.
- تدقيق عسكري بثلاث نوافذ Electron متوازية غطّى كل الشاشات والإعدادات والـPIN مع 51/51 فحصاً وصور حقيقية.
- تنظيف الكود الميت والمكرر وإضافة اختبارات انحدار تمنع عودة هذه الأخطاء.

## نتائج الاختبار (مصدر واحد: `docs/test-results.json`)

| الاختبار | النتيجة | المدة |
|---|---|---|
| test:ssrf | PASS | 408 ms |
| test:classification | PASS | 366 ms |
| test:secrets:audit | PASS | 352 ms |
| test:backup | PASS | 359 ms |
| test:update-guard | PASS | 368 ms |
| test:manifest-signature | PASS | 374 ms |
| test:epg-stream | PASS | 367 ms |
| test:classification-parity | PASS | 357 ms |
| test:net-guard | PASS | 410 ms |
| test:hardening | PASS | 939 ms |
| test:pro | PASS | 1619 ms |
| test:pro-ipc | PASS | 4709 ms |
| test:media | PASS | 1632 ms |
| test:player-engine | PASS | 355 ms |
| test:multiview-overlay | PASS | 355 ms |
| test:bugfix | PASS | 367 ms |
| test:secrets | PASS | 519 ms |
| test:ui | PASS | 21518 ms |
| smoke | PASS | 17664 ms |
| test:navigation | PASS | 3810 ms |
| test:scheduled-recording | PASS | 45311 ms |
| test:sidebar | PASS | 1365 ms |
| test:download-progress | PASS | 2909 ms |
| test:update-button | PASS | 2242 ms |
| test:pin-rate-limit | PASS | 899 ms |
| test:pin-visual | PASS | 3557 ms |
| test:ssrf-lan | PASS | 368 ms |
| test:ssrf-visual | PASS | 1360 ms |
| test:recording-integrity | PASS | 367 ms |
| test:recording-visual | PASS | 9504 ms |
| test:audio-delay | PASS | 364 ms |
| test:visual-regression | PASS | 2528 ms |
| test:release-compliance | PASS | 363 ms |
| test:resource-limits | PASS | 550 ms |
| test:privacy-visual | PASS | 1484 ms |
| test:vod-download-visual | PASS | 1934 ms |
| test:manual-recording-visual | PASS | 8180 ms |
| test:full-app-real | PASS | 33931 ms |
| test:source-assessment-fixes | PASS | 377 ms |
| test:download-remove-behavior | PASS | 3766 ms |
| test:ffmpeg-proxy | PASS | 3433 ms |
| test:real-live-recording | PASS | 6556 ms |
| test:real-provider-xtream | PASS | 42842 ms |

**المجموع:** 43/43 ناجح. وقت التوليد: 2026-12-21T22:02:15.392Z.

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.10
- الإصدار المستقر الحالي هو v2.0.10 (Latest)؛ يبقى v2.0.9 متاحاً كإصدار سابق معيب.

## الارتباط بالمصدر

- نسخة الحزمة: `package.json` = 2.0.10
- ملف الإصدار: `release.json`
- بصمة مجلد `src/`: `e6b02446bea251304c9235fd79aaf135e80173748b7cb25751b2b89f854f84bc`
- حالة الإصدار وبيانات الاختبار: `docs/RELEASE_STATE.json` و`docs/test-results.json`

## English

Corrective Windows x64 release for the v2.0.9 regressions: failed HLS/TLS streams through the ffmpeg proxy, Wrong PIN right after setting it, empty recording files, plus a multi-window audit and a real IPTV provider test.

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
- Additional source review after Phase 1: a local validating ffmpeg proxy checks every host at connect time, including HTTPS CONNECT, without the DNS preflight that caused AggregateError.
- Credential safety: Authorization/Cookie stripped when ffmpeg redirects to another host, and proxy setup failure now fails closed.
- LAN policy: private address allowed for the first hop only in safeGet and the proxy; later return into a private network is blocked.
- Fixed concurrent recording start/stop races and added directory fsync before persisting rollback state.
- Fixed promptModal self-cancellation and scheduler duplicate-start on wake during startFn with state merge.
- Restricted downloads, recordings and scheduler to http/https only and added the new security tests to the CI release gate.
- Made the minute-boundary-sensitive catch-up test deterministic.
- Fixed the v2.0.9 regression: added httpproxy to the ffmpeg protocol whitelist so proxied streams no longer fail with Invalid argument.
- Parental PIN: the newly set PIN stays in Current PIN and buttons update in place, eliminating Wrong PIN on immediate save.
- Recording: graceful stop with q, proxy closed only after ffmpeg exits, MP4/+faststart output with automatic MPEG-TS fallback for incompatible codecs.
- Real IPTV provider adopted in tests: 4669 channels, Sky News Arabia playback and a real byte-producing recording visible in Recordings.
- Military-style three-window Electron audit covering every screen, settings tab and PIN flow: 51/51 checks with real screenshots.
- Removed dead/duplicated code and added regression tests preventing these failures from returning.

All 43 declared tests passed. Previous reports are archived, never left as current.
