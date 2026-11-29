GomizPlayer PRO IPTV 2.0.6 — Windows x64

Canonical release timestamp: 2026-11-29T03:08:24Z

This release ships the approved About redesign, the 3D G application icon, a real stream-download progress counter, and a responsive update button. All 24 unified tests passed.

English
-------
Highlights:
- About page: the application name is prominent, with a richer description of the program, three pillars (local privacy, full control, PRO toolkit), the developer photo, stats, features, technical details, update safety, contacts, shortcuts and legal notice. The duplicate "Add a source" button was removed.
- App icon: the approved 3D `G` monogram inspired by the developer logo, exported as `build/icon.ico` (16/32/48/64/128/256) and `build/icon.png` (256), wired into electron-builder.
- Downloads: stream downloads now estimate total size and percentage from ffmpeg `-progress` output instead of showing a frozen 0%; unknown-size streams show an animated indeterminate bar.
- Channel navigation: stable focus, no Enter re-activation, PageUp/PageDown and Ctrl+arrow shortcuts, drawer focus management.
- Scheduled recordings appear in Recordings immediately when finished, without restarting.
- Parental controls use a dedicated PIN in PRO Tools, independent of the Settings app lock.
- Update check now reports "up to date" explicitly instead of staying silent.

Authoritative update assets (built and uploaded by one GitHub Actions run, Ed25519-signed manifest):
- GomizPlayer-PRO-IPTV-Setup-2.0.6.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.6.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.6.exe.blockmap
- latest.yml

Only one release exists: v2.0.6 (Latest). All older releases and their tags were deleted. Local diagnostic builds are verified locally but not attached to the public release, so all installer assets share one upload timestamp. Source archives are generated automatically by GitHub and may show a later time.

Windows executables are not Authenticode-signed. No real IPTV provider or DRM support was tested.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.6 — Windows x64

الوقت الموحّد للإصدار في كل الوثائق والأصول: 2026-11-29T03:08:24Z

أبرز ما في هذا الإصدار:
- صفحة About: اسم التطبيق بارز، وتعريف أوسع بالبرنامج، وثلاث ركائز (خصوصية محلية، تحكّم كامل، أدوات PRO)، وصورة المطوّر، وإحصائيات وميزات وتفاصيل تقنية وأمان تحديث وتواصل واختصارات وإشعار قانوني. حُذف زر «ابدأ بالمصادر» المكرر.
- أيقونة التطبيق: حرف G ثلاثي الأبعاد مستوحى من شعار المطوّر، مصدّر ICO بستة أحجام وPNG 256، ومرتبط بـ electron-builder.
- التنزيلات: تقدير حقيقي لحجم ونسبة تنزيل البث من مخرجات ffmpeg -progress بدل تجميد العدّاد على 0%، وشريط متحرك عند غياب الحجم.
- تنقل القنوات: تركيز ثابت، منع إعادة تفعيل الأزرار بـ Enter، واختصارات PageUp/PageDown وCtrl+الأسهم.
- التسجيل المجدول: يظهر الملف في «التسجيلات» فور انتهائه دون إعادة تشغيل.
- الرقابة الأبوية: PIN مستقل داخل PRO Tools، منفصل عن قفل التطبيق.
- زر التحديثات يعرض حالة «لا يوجد تحديث» بوضوح بدل البقاء صامتاً.

أصول التحديث المعتمدة (بناء ورفع من سير GitHub Actions واحد، مع بيان موقّع Ed25519):
- GomizPlayer-PRO-IPTV-Setup-2.0.6.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.6.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.6.exe.blockmap
- latest.yml

يوجد إصدار مستقر واحد فقط هو v2.0.6 (Latest). الإصدارات الأقدم محفوظة كسجل prerelease. البناء المحلي متحقق منه محلياً لكنه غير مرفق بالإصدار العام حتى تشترك أصول التثبيت كلها في وقت رفع واحد. أرشيفا الشيفرة ينشئهما GitHub تلقائياً وقد يظهران بوقت لاحق.

ملفات Windows غير موقّعة Authenticode. لم يُختبر بث مزوّد فعلي ولا دعم DRM.
