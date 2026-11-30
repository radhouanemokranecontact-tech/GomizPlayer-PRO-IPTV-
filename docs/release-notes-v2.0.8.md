GomizPlayer PRO IPTV 2.0.8 — Windows x64

Canonical release timestamp: 2026-11-30T02:05:08Z

This release unifies the date/time across source, docs, tests, builds and release assets. It fixes the real Windows cause of phantom download files found in the fourth radical verification round and adds a behavioral test that fails on the old code and passes on the fix. All 40 automated and visual tests passed.

English
-------
Security, integrity and stability:
- Fixed the real Windows `EBUSY` failure: removing an active download used to unlink the file while ffmpeg still held it, swallow the error and leave phantom bytes on disk forever.
- Deferred deletion of active downloads to the writer's `finally`, with bounded retries after the OS releases the handle; inactive downloads are still removed immediately.
- New behavioral regression test reproduces the Windows handle race and proves the fix (and preserves normal removal).
- Continued hardening: strict trusted-sender check, prototype-safe EPG map, guarded network fetch with LAN support, auth-header stripping on cross-origin redirects, atomic update-guard writes and scheduler generation tokens.
- Manual recording and VOD downloads remain stable without the ffmpeg preflight that caused `AggregateError`.

Verification:
- Four radical verification rounds on the real Electron app with public channels; the third recorded 26/26 steps and 59 safe UI buttons, with screenshots in `docs/test-screenshots/run-3/`.
- `npm run test:all` → 40/40 PASS on Windows; `npm run release:check` → PASS.

Release hygiene:
- One Git commit, one branch and one tag with a single unified timestamp.
- The local `dist/latest.yml` is unsigned by design; the CI manifest is Ed25519-signed and verified before publication. `blockMapUrl` is injected before signing so differential updates keep working.
- Windows binaries are not Authenticode-signed (no certificate available). DRM and real-provider compatibility are not claimed.

Authoritative update assets (built and uploaded by one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.8.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe.blockmap
- latest.yml

Current stable release is v2.0.8 (Latest); v2.0.7 remains available as the previous release. Source archives are generated automatically by GitHub and may show a later time.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.8 — Windows x64

الوقت الموحّد للإصدار في كل الوثائق والأصول: 2026-11-30T02:05:08Z

يوحّد هذا الإصدار التاريخ والوقت بين الشيفرة والوثائق والاختبارات والبناء وأصول الإصدار. ويصلح السبب الحقيقي لملفات التنزيل الشبح على Windows والمكتشف في الجولة الرابعة من التحقق الجذري، مع اختبار سلوكي يفشل على الكود القديم وينجح بعد الإصلاح. اجتازت جميع الاختبارات الـ40.

الأمان والسلامة والاستقرار:
- إصلاح خطأ `EBUSY` الحقيقي على Windows: كان حذف تنزيل نشط يحذف الملف أثناء قفل ffmpeg، فيُبتلع الخطأ ويبقى الملف على القرص.
- تأجيل حذف ملفات التنزيل النشط إلى نهاية عملية الكتابة مع إعادة محاولة محدودة بعد تحرير المقبض؛ التنزيلات غير النشطة تُحذف فوراً كما كانت.
- اختبار سلوكي جديد يعيد إنتاج حالة قفل Windows ويثبت فشل الكود القديم ونجاح الإصلاح دون تراجع الحذف العادي.
- استمرار التقوية: تشديد التحقق من مرسل IPC، خريطة EPG آمنة، فحص شبكي مع دعم LAN، شطب رؤوس المصادقة عند تغيير Origin، كتابة ذرية لحالة التحديث، ورموز أجيال للمجدول.
- بقي التسجيل اليدوي وتنزيل VOD مستقرين بدون الفحص الوقائي الذي سبّب `AggregateError`.

التحقق:
- أربع جولات تحقق جذري بالتطبيق الحقيقي والقنوات العامة؛ سجّلت الجولة الثالثة 26/26 خطوة و59 زراً آمناً مع صور في `docs/test-screenshots/run-3/`.
- `npm run test:all` → 40/40 ناجح على Windows · `npm run release:check` → ناجح.

نظافة الإصدار:
- التزام واحد وفرع واحد ووسم واحد بتاريخ موحّد.
- البيان المحلي `dist/latest.yml` غير موقّع تصميماً؛ بيان CI موقّع Ed25519 ويُتحقق منه قبل النشر. يُحقن `blockMapUrl` قبل التوقيع ليبقى التحديث التفاضلي فعّالاً.
- ملفات Windows غير موقّعة Authenticode لغياب الشهادة؛ لا يُدّعى دعم DRM أو توافق مزوّد حقيقي.

أصول التحديث المعتمدة (بناء ورفع من سير GitHub Actions واحد):
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.8.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.8.exe.blockmap
- latest.yml

الإصدار المستقر الحالي هو v2.0.8 (Latest)، ويبقى v2.0.7 متاحاً كإصدار سابق. أرشيفا الشيفرة ينشئهما GitHub تلقائياً وقد يظهران بوقت لاحق.
