GomizPlayer PRO IPTV 2.0.7 — Windows x64

Canonical release timestamp: 2026-11-29T19:02:45Z

This release unifies the date/time and ships every fix implemented after the 2.0.6 audit. All 35 automated and visual tests passed.

English
-------
Security and integrity:
- Parental PIN: attempt counter, progressive delay and temporary lockout.
- SSRF: strict redirect policy, metadata/link-local blocking, explicit LAN mode, preflight validation before ffmpeg, sanitized headers.
- Recording scheduler: no `done` without a verified file, no swallowed stop failures, queued overlaps instead of silent conflicts, dynamic tick with wake-up, shared validation and error logging.
- IP geolocation is opt-in and off by default.

Functionality and UX:
- About page redesign with prominent app name, richer program description, developer photo and bilingual UI.
- 3D G application icon exported as 6-size ICO and 256 PNG.
- Channel navigation focus, stream download progress, immediate scheduled-recording visibility and a responsive update button.
- Removed the non-functional audio-delay control; added direct visual regression tests.

Release hygiene:
- One Git commit, one branch and one tag with a single unified timestamp.
- The local manifest is unsigned by design; the CI manifest is Ed25519-signed and verified before download.
- Windows binaries are not Authenticode-signed (no certificate available). DRM and real-provider compatibility are not claimed.

Authoritative update assets (built and uploaded by one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.7.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe.blockmap
- latest.yml

Only one release exists: v2.0.7 (Latest). Source archives are generated automatically by GitHub and may show a later time.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.7 — Windows x64

الوقت الموحّد للإصدار في كل الوثائق والأصول: 2026-11-29T19:02:45Z

الأمان والسلامة:
- PIN الرقابة الأبوية: عدّاد محاولات وتأخير تصاعدي وقفل مؤقت.
- منع SSRF: سياسة تحويل صارمة، حظر عناوين البيانات الوصفية، نمط LAN صريح، فحص قبل ffmpeg، وتنظيف الرؤوس.
- مجدول التسجيل: لا حالة «تم» دون ملف صالح، لا ابتلاع لفشل الإيقاف، حالة «بانتظار» بدل صدام صامت، جدولة ديناميكية، تحقق موحّد وتسجيل أخطاء.
- تحديد الموقع عبر IP بموافقة صريحة ومتوقف افتراضياً.

الوظائف والواجهة:
- تصميم About الجديد باسم تطبيق بارز وتعريف أوسع وصورة المطوّر وواجهة ثنائية اللغة.
- أيقونة G ثلاثية الأبعاد بصيغ ICO وPNG.
- تركيز التنقل، عدّاد تنزيل حقيقي، ظهور التسجيل المجدول فوراً، وزر تحديثات يستجيب.
- حذف خيار تأخير الصوت غير الفعّال، وإضافة اختبارات بصرية مباشرة.

نظافة الإصدار:
- التزام واحد وفرع واحد ووسم واحد بتاريخ موحّد.
- البيان المحلي غير موقّع تصميماً؛ بيان CI موقّع Ed25519 ويُتحقق منه قبل التنزيل.
- ملفات Windows غير موقّعة Authenticode لغياب الشهادة؛ لا يُدّعى دعم DRM أو توافق مزوّد حقيقي.

أصول التحديث المعتمدة (بناء ورفع من سير GitHub Actions واحد):
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.7.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.7.exe.blockmap
- latest.yml

يوجد إصدار واحد فقط هو v2.0.7 (Latest). أرشيفا الشيفرة ينشئهما GitHub تلقائياً وقد يظهران بوقت لاحق.
