GomizPlayer PRO IPTV 2.0.12 — Windows x64

Canonical release timestamp: 2026-12-22T17:27:31Z

Corrective release restoring high recording quality. v2.0.11 selected the lowest HLS variant to make the file appear quickly, which capped recordings at 416x234. This release selects the **highest** available variant directly — avoiding ffmpeg's slow enumeration of all variants while preserving full quality (up to 4K when offered; 1920x1080 verified with audio on Sky News Arabia). Full report: `docs/QUALITY_VERIFICATION_REPORT.md`.

English
-------
- `selectBestVariant()` chooses the highest `BANDWIDTH` rendition in the master playlist and passes its matching audio track (`-map 0:v:0 -map 1:a:0`), with 3 guarded fetch attempts and fail-open to the original URL.
- Dead low-quality branch and misleading function name removed; `target.variant` / `target.resolution` exposed for diagnostics.
- Visual proof: 60s Sky News Arabia recording, `1920x1080` + `Audio:` verified by ffmpeg, replay inside the app (`ready=4`, no error) and a visible 1080p badge on the player screenshot.
- 8 parallel tests all PASS, `npm run test:all` 44/44, `test:multi-window-audit` 51/51 across 3 consecutive runs.

Unchanged limitations: Windows binaries are not Authenticode-signed (no certificate); DRM and paid-provider compatibility are not claimed. CI `latest.yml` is Ed25519-signed; local `dist/latest.yml` is unsigned by design.

Assets (one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.12.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe.blockmap
- latest.yml

Current stable release is v2.0.12 (Latest); v2.0.11 remains available as the previous release with capped recording quality.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.12 — Windows x64

الوقت الموحّد: 2026-12-22T17:27:31Z

إصدار تصحيحي يستعيد الجودة العالية للتسجيل. كان v2.0.11 يختار أقل متغير HLS لسرعة ظهور الملف، فقيّد التسجيل بدقة 416x234. الآن يُختار **أعلى متغير** مباشرة، فلا تعداد بطيء لكل الجودات ولا سقف جودة (حتى 4K إذا وفرها المزوّد؛ وُثّقت 1920x1080 بالصوت على Sky News Arabia). التقرير: `docs/QUALITY_VERIFICATION_REPORT.md`.

- `selectBestVariant()` يختار أعلى `BANDWIDTH` ويمرر مدخل الصوت المنفصل، مع 3 محاولات عبر العميل المتحقق وفشل مفتوح إلى الرابط الأصلي.
- حذف فرع الجودة المنخفضة والاسم المضلل، وإضافة `target.variant` / `target.resolution` للتشخيص.
- إثبات بصري: تسجيل دقيقة من Sky News Arabia بدقة `1920x1080` + `Audio:`، وإعادة تشغيل داخل التطبيق (`ready=4`، بلا خطأ) مع شارة 1080p ظاهرة في الصورة.
- 8 اختبارات متزامنة كلها PASS · `test:all` 44/44 · `test:multi-window-audit` 51/51 في 3 جولات متتالية.

حدود ثابتة: ملفات Windows غير موقّعة Authenticode، لا ادعاء DRM أو المزودين المدفوعين، بيان CI موقّع Ed25519 والبيان المحلي غير موقّع تصميماً.

الأصول:
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.12.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.12.exe.blockmap
- latest.yml

الإصدار المستقر الحالي هو v2.0.12 (Latest)، ويبقى v2.0.11 متاحاً كإصدار سابق بجودة تسجيل منخفضة.
