GomizPlayer PRO IPTV 2.0.10 — Windows x64

Canonical release timestamp: 2026-12-21T21:56:43Z

This is a corrective release for the regressions found in v2.0.9 after publication. It restores working HLS/TLS playback through the validating ffmpeg proxy, fixes the parental-PIN save flow, and makes recordings reliably produce visible byte-producing files. It was verified with a three-window Electron audit, a real Xtream provider, and 43/43 automated tests.

English
-------
Corrective fixes:
- Added `httpproxy` to the ffmpeg protocol whitelist for both downloads and recordings. Without it, every proxied HTTPS/HLS stream failed with `Invalid argument`; a real ffmpeg regression test proves the old whitelist fails and the new one succeeds.
- Parental PIN: the newly saved PIN remains in `Current PIN` and buttons update in place, so pressing Save immediately after setting a PIN no longer reports `Wrong PIN`.
- Recording stop sends `q`, lets ffmpeg flush, then escalates to SIGINT/SIGKILL; the validating proxy is closed only after the process exits and is owned per attempt, so an old process cannot kill a newer recording's proxy.
- Recording output is MP4 with `+faststart` for fMP4 HLS sources, with automatic MPEG-TS fallback for codecs that cannot be copied into MP4.
- Download detection now sniffs HLS/DASH playlists behind extensionless or signed URLs and routes them through ffmpeg instead of saving playlist text as a corrupt MP4.
- Origin-aware credential stripping in the ffmpeg proxy (scheme+host+port), expanded sensitive-header denylist, and sensitive headers removed for HTTPS streams whose headers travel inside the CONNECT tunnel.
- Scheduler removal awaits the async stop and re-wakes; DNS `AggregateError` retry prefers a public address.
- Removed dead/duplicated code (unused timer, repeated flag assignment, unused log state) and added regression tests for every finding.

Verification:
- `npm run test:all` → 43/43 PASS on Windows.
- `npm run test:multi-window-audit` → 51/51 PASS with 0 application JS errors and 29 real screenshots.
- Real Xtream provider (Nexonic free): 4669 channels loaded, Sky News Arabia played, recording produced 332,206 bytes and appeared in Recordings.
- Real public HLS recording produced 524,336 bytes.
- Seven independent tests ran in parallel with distinct ports, all PASS.

Release hygiene:
- One commit, one branch and one tag with a single unified timestamp.
- The local `dist/latest.yml` is unsigned by design; the CI manifest is Ed25519-signed and verified before publication. `blockMapUrl` is injected before signing so differential updates keep working.
- Windows binaries are not Authenticode-signed (no certificate available). DRM and paid-provider compatibility are not claimed.

Authoritative update assets (built and uploaded by one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.10.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe.blockmap
- latest.yml

Current stable release is v2.0.10 (Latest); v2.0.9 remains available as the previous, defective release. Source archives are generated automatically by GitHub and may show a later time.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.10 — Windows x64

الوقت الموحّد للإصدار في كل الوثائق والأصول: 2026-12-21T21:56:43Z

هذا إصدار تصحيحي للانحدارات التي ظهرت في v2.0.9 بعد نشره. يعيد تشغيل بث HLS/TLS عبر الوكيل المتحقق، ويصلح حفظ الرقم الأبوي، ويجعل التسجيلات تنتج ملفات مرئية بحجم حقيقي. تحقق منه بتدقيق ثلاث نوافذ ومزوّد Xtream حقيقي و43/43 اختباراً.

الإصلاحات التصحيحية:
- أُضيف `httpproxy` إلى قائمة بروتوكولات ffmpeg في التنزيل والتسجيل؛ بدونه يفشل كل بث HTTPS/HLS عبر الوكيل بخطأ `Invalid argument`. اختبار ffmpeg حقيقي يثبت فشل القائمة القديمة ونجاح الجديدة.
- الرقابة الأبوية: يبقى PIN المحفوظ حديثاً في حقل `Current PIN` وتُحدَّث الأزرار دون إعادة رسم، فلا تظهر رسالة `Wrong PIN` عند الحفظ مباشرة.
- إيقاف التسجيل يرسل `q` وينتظر تفريغ ffmpeg ثم SIGINT/SIGKILL؛ الوكيل يُغلق بعد خروج العملية فقط، وهو خاص بكل محاولة حتى لا تُغلق عملية قديمة وكيل تسجيل جديد.
- مخرجات التسجيل MP4 مع `+faststart` لمصادر fMP4، مع رجوع تلقائي إلى MPEG-TS عندما لا يحمل MP4 الصيغة.
- كشف التنزيلات يفحص محتوى HLS/DASH خلف الروابط بلا امتداد или الروابط الموقّعة ويمررها عبر ffmpeg بدل حفظ نص playlist كملف MP4 تالف.
- شطب بيانات الاعتماد حسب الأصل الكامل (بروتوكول+مضيف+منفذ)، وتوسيع قائمة الرؤوس الحساسة، وإزالة الرؤوس الحساسة للبث HTTPS الذي تسافر رؤوسه داخل نفق CONNECT.
- حذف الجدول ينتظر الإيقاف غير المتزامن ويعيد جدولة wake، وإعادة محاولة DNS عند AggregateError تختار عنواناً عاماً.
- حذف الكود الميت/المكرر وإضافة اختبارات انحدار لكل نتيجة.

التحقق:
- `npm run test:all` → 43/43 ناجح على Windows.
- `npm run test:multi-window-audit` → 51/51 ناجحاً بصفر أخطاء JS و29 صورة حقيقية.
- مزوّد Xtream حقيقي (Nexonic مجاني): 4669 قناة، تشغيل Sky News Arabia، تسجيل 332,206 بايت وظهر في Recordings.
- تسجيل HLS عام حقيقي أنتج 524,336 بايت.
- سبعة اختبارات مستقلة شُغّلت بالتوازي بمنافذ مختلفة، كلها ناجحة.

نظافة الإصدار:
- التزام واحد وفرع واحد ووسم واحد بتاريخ موحّد.
- البيان المحلي `dist/latest.yml` غير موقّع تصميماً؛ بيان CI موقّع Ed25519 ويُتحقق منه قبل النشر. يُحقن `blockMapUrl` قبل التوقيع ليبقى التحديث التفاضلي فعّالاً.
- ملفات Windows غير موقّعة Authenticode لغياب الشهادة؛ لا يُدّعى دعم DRM أو المزوّدين المدفوعين.

أصول التحديث المعتمدة (بناء ورفع من سير GitHub Actions واحد):
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.10.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.10.exe.blockmap
- latest.yml

الإصدار المستقر الحالي هو v2.0.10 (Latest)، ويبقى v2.0.9 متاحاً كإصدار سابق معيب. أرشيفا الشيفرة ينشئهما GitHub تلقائياً وقد يظهران بوقت لاحق.
