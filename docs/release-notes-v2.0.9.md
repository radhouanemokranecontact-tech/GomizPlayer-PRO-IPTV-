GomizPlayer PRO IPTV 2.0.9 — Windows x64

Canonical release timestamp: 2026-12-20T10:45:27Z

This release unifies the date/time across source, docs, tests, builds and release assets. It closes the remaining security gaps identified in the post-release source review: ffmpeg redirects are validated at connect time, credentials are stripped on cross-origin redirects, LAN relaxation is limited to the first hop, and all ffmpeg stream paths are restricted to HTTP(S). All 41 automated and visual tests passed.

English
-------
Security and integrity:
- Added a local validating proxy for ffmpeg HTTP(S) traffic: every host is checked at connect time, including HTTPS CONNECT tunnels, without the DNS preflight that caused `AggregateError`.
- Credential safety: `Authorization`/`Cookie` and similar headers are stripped when a redirect changes origin; proxy setup failure fails closed instead of running ffmpeg unguarded.
- LAN mode now relaxes only the user-chosen initial host; any later hop back into a private network is rejected in both `safeGet` and the ffmpeg proxy.
- ffmpeg downloads, manual recordings and scheduled recordings now accept only `http`/`https`; `rtmp`, `rtsp` and `udp` are rejected by shared validation.
- Fixed concurrent recording-start races, stop-during-startup races, and added directory fsync for rollback state durability.
- Fixed `promptModal` self-cancellation and scheduler duplicate-start on `wake()` during an awaited start, with a state merge that preserves concurrent additions.

Verification:
- Two independent source reviews after Phase 1; every real finding was fixed before this build.
- `npm run test:all` → 41/41 PASS on Windows; `npm run release:check` → PASS.
- The CI release gate now runs the new proxy, SSRF, removal-behavior and source-assessment tests.

Release hygiene:
- One Git commit, one branch and one tag with a single unified timestamp.
- The local `dist/latest.yml` is unsigned by design; the CI manifest is Ed25519-signed and verified before publication. `blockMapUrl` is injected before signing so differential updates keep working.
- Windows binaries are not Authenticode-signed (no certificate available). DRM and real-provider compatibility are not claimed.

Authoritative update assets (built and uploaded by one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.9.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe.blockmap
- latest.yml

Current stable release is v2.0.9 (Latest); v2.0.8 remains available as the previous release. Source archives are generated automatically by GitHub and may show a later time.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.9 — Windows x64

الوقت الموحّد للإصدار في كل الوثائق والأصول: 2026-12-20T10:45:27Z

يوحّد هذا الإصدار التاريخ والوقت بين الشيفرة والوثائق والاختبارات والبناء والأصول. ويُغلق المخاطر الأمنية المتبقية التي كشفتها مراجعة السورس بعد الإصدار السابق: تحقق من تحويلات ffmpeg وقت الاتصال، حماية بيانات الدخول عبر التحويلات، حصر مرونة LAN في القفزة الأولى، وتقييد مسارات ffmpeg بـ http/https. اجتازت جميع الاختبارات الـ41.

الأمان والسلامة:
- وكيل محلي متحقق لحركة ffmpeg عبر HTTP(S): يُفحص كل مضيف وقت الاتصال، بما فيه أنفاق HTTPS CONNECT، دون الفحص الوقائي الذي سبّب `AggregateError`.
- حماية البيانات الحساسة: شطب `Authorization` و`Cookie` ونظائرها عند تغيير Origin في التحويل، والفشل مغلقاً عند تعذّر تشغيل الوكيل بدل تشغيل ffmpeg بلا حماية.
- وضع LAN يسمح بالمضيف الخاص المختار في القفزة الأولى فقط؛ أي عودة لاحقة إلى شبكة خاصة تُرفض في `safeGet` والوكيل معاً.
- التنزيل والتسجيل اليدوي والمجدول يقبلان `http`/`https` فقط؛ ويُرفض `rtmp` و`rtsp` و`udp` في التحقق الموحّد.
- إصلاح سباق بدء تسجيلين معاً، والإيقاف أثناء تجهيز الوكيل، وإضافة fsync للمجلد لدوام حالة التراجع.
- إصلاح إلغاء `promptModal` لوعده هو، ومنع المجدول من بدء تسجيل مكرر عند `wake()` أثناء انتظار `startFn` مع دمج الحالة.

التحقق:
- مراجعتا سورس مستقلتان بعد المرحلة 1، أُصلحت كل نتيجة حقيقية قبل البناء.
- `npm run test:all` → 41/41 ناجح على Windows · `npm run release:check` → ناجح.
- بوابة إصدار CI تشمل الآن اختبارات الوكيل وSSRF وحذف التنزيل ومراجعة السورس.

نظافة الإصدار:
- التزام واحد وفرع واحد ووسم واحد بتاريخ موحّد.
- البيان المحلي `dist/latest.yml` غير موقّع تصميماً؛ بيان CI موقّع Ed25519 ويُتحقق منه قبل النشر. يُحقن `blockMapUrl` قبل التوقيع ليبقى التحديث التفاضلي فعّالاً.
- ملفات Windows غير موقّعة Authenticode لغياب الشهادة؛ لا يُدّعى دعم DRM أو توافق مزوّد حقيقي.

أصول التحديث المعتمدة (بناء ورفع من سير GitHub Actions واحد):
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.9.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.9.exe.blockmap
- latest.yml

الإصدار المستقر الحالي هو v2.0.9 (Latest)، ويبقى v2.0.8 متاحاً كإصدار سابق. أرشيفا الشيفرة ينشئهما GitHub تلقائياً وقد يظهران بوقت لاحق.
