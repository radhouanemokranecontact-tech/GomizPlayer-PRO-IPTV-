# GomizPlayer PRO IPTV — خارطة الطريق | Roadmap

**نطاق هذا المستودع / Repository scope:** تطبيق Windows فقط · **نسخة المصدر / Source version:** 2.0.10 · **آخر مراجعة / Reviewed:** 2026-12-21

## العربية

### الحالة الحالية
الشيفرة الحالية في `main` هي 2.0.10. اكتمل نقل المصدر والتوثيق، واجتازت اختبارات CI والبناء والتوقيع، ونُشر [إصدار v2.0.10 للعامة](https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.10) بأصوله الأربعة.

### المنجز في التطبيق
- إدارة مصادر M3U/M3U8 وXtream وروابط البث.
- Live TV وVOD ودليل البرامج والمفضلة والبحث والسجل.
- تشغيل HLS وMPEG-TS/M2TS وMPEG-DASH المتوافق والوسائط الأصلية للمتصفح.
- أدوات PRO: فحص صحة القنوات، failover عند توفر بديل، كشف التكرار، catch-up المعتمد على المزود، تسجيل مجدول، رقابة أبوية وتصدير M3U.
- Multiview حتى ست خانات بأربعة تخطيطات، مع اختيار الصوت وحفظ التشكيلة.
- تنزيلات وإعدادات ونسخ احتياطية وتشخيص محلي وواجهة EN/AR.

### العمل المتبقي
1. اختبار MPEG-DASH مع مصادر حقيقية؛ لا يُعلن دعم DRM.
2. إجراء تحقق ممتد على أجهزة Windows ومصادر IPTV متعددة، خاصة توافق الترميز وCORS واستهلاك الذاكرة في Multiview.
3. أي دعم Stalker أو Chromecast/DLNA أو قنوات beta يحتاج تحديد نطاق واختبارات أجهزة وبنية نشر قبل اعتماده ضمن خارطة إصدار.

تطبيق Android TV خارج نطاق هذا المستودع؛ لا تسرد هذه الخارطة أرقام إصدارات Android أو حالته.

## English

### Current status
The source on `main` is version 2.0.10. Source and documentation have been moved; release CI regressions, Windows packaging, and manifest signing passed. [Release v2.0.10 is publicly available](https://github.com/radhouanemokranecontact-tech/GomizPlayer-PRO-IPTV-/releases/tag/v2.0.10) with all four assets.

### Implemented in the app
- M3U/M3U8, Xtream, and direct stream source management.
- Live TV, VOD, TV guide, favorites, search, and viewing history.
- HLS, MPEG-TS/M2TS, compatible MPEG-DASH, and browser-native media playback.
- PRO tools: channel health checks, failover when an alternative exists, duplicate detection, provider-dependent catch-up, scheduled recording, parental filtering, and M3U export.
- Up to six Multiview tiles across four layouts, with audio selection and saved lineup.
- Downloads, settings, backups, local diagnostics, and EN/AR UI.

### Remaining work
1. Test MPEG-DASH with real providers; DRM is not claimed.
2. Perform extended checks on Windows devices and multiple IPTV sources, especially codec/CORS compatibility and Multiview memory use.
3. Stalker, Chromecast/DLNA, or beta channels require scoped requirements, device tests, and release infrastructure before being committed to a version plan.

The Android TV application is outside this repository; this roadmap does not state its version or status.
