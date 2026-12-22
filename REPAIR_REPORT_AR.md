# تقرير الإصلاح والتحقق — GomizPlayer PRO IPTV 2.0.12

**الإصدار:** 2.0.12 · **تاريخ الإصدار الموحّد:** 2026-12-22T17:27:31Z · **الحالة:** هذا هو التقرير الحالي الوحيد. تُؤرشف تقارير الإصدارات السابقة في `docs/archive/reports/` ولا تُترك في الموقع الحالي.

## ملخص

إصدار تصحيحي يستعيد الجودة العالية للتسجيل حتى 4K حسب ما يوفره المزوّد (1920x1080 مؤكد في اختبار Sky News Arabia)، دون إعادة تأخير إنشاء الملف، مع 44/44 اختباراً و51/51 تدقيقاً متعدد النوافذ.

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
- السبب الجذري لاستمرار مشكلة التسجيل: قناة السرفر master playlist تعرض خمس جودات، وffmpeg كان يفتحها كلها قبل إنشاء الملف، فتجاوز الأمر 60 ثانية تحت ضغط عشرة اختبارات متزامنة وظهر تسجيل بلا ملف.
- أُضيف hls-select.js لجلب playlist مرة واحدة واختيار أقل جودة (530185 بدل 4039200) وحلّها مقابل الرابط النهائي، مع تمرير مدخل الصوت المنفصل وفشل مفتوح عند أي خطأ.
- اختبار حقيقي جديد بلا إعادة محاولة: ملف 262KB خلال 5 ثوانٍ منفرداً و15s تحت 10 اختبارات متزامنة، مع تحقق من وجود Video وAudio داخل الملف.
- استُعيدت الجودة العالية: كان v2.0.11 يختار أقل جودة (416x234) لتسريع البدء؛ الآن يُختار أعلى متغير BANDWIDTH مباشرة مع مدخل الصوت المنفصل، فلا تأخير تعداد المتغيرات ولا سقف جودة.
- إثبات بصري: تسجيل Sky News Arabia دقيقة كاملة بدقة 1920x1080 مع Audio وظهور شارة 1080p داخل المشغّل عند إعادة التشغيل.

## نتائج الاختبار (مصدر واحد: `docs/test-results.json`)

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

**المجموع:** 44/44 ناجح. وقت التوليد: 2026-12-22T17:33:43.207Z.

## النشر

- سير CI: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/actions/workflows/release-draft.yml
- الإصدار: https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.12
- الإصدار المستقر الحالي هو v2.0.12 (Latest)؛ يبقى v2.0.11 متاحاً كإصدار سابق بجودة تسجيل منخفضة.

## الارتباط بالمصدر

- نسخة الحزمة: `package.json` = 2.0.12
- ملف الإصدار: `release.json`
- بصمة مجلد `src/`: `f45a621746e717fab7e14fdbfbaed9659387f8e651f07cfc67ec22793e707deb`
- حالة الإصدار وبيانات الاختبار: `docs/RELEASE_STATE.json` و`docs/test-results.json`

## English

Corrective release restoring high-quality recording up to 4K when offered by the provider (1920x1080 verified on Sky News Arabia) without reintroducing the slow file creation; 44/44 tests and 51/51 multi-window checks.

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
- Root cause of the still-broken recording: the provider master playlist exposes five renditions and ffmpeg opened all of them before creating the file; under ten parallel tests this exceeded 60s and showed a recording with no file.
- Added hls-select.js to fetch the playlist once, pick the lowest bandwidth variant (530185 instead of 4039200), resolve it against the final URL, pass the separate audio rendition, and fail open on any error.
- New real no-retry test: a 262KB file appears in 5s standalone and 15s under ten concurrent tests, with Video and Audio verified inside the file.
- Restored high-quality recording: v2.0.11 picked the lowest variant (416x234) for fast startup; now the highest BANDWIDTH variant is selected directly with its audio rendition — no variant enumeration delay and no quality cap.
- Visual proof: a full-minute Sky News Arabia recording at 1920x1080 with Audio and a visible 1080p badge on replay.

All 44 declared tests passed. Previous reports are archived, never left as current.
