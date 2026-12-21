GomizPlayer PRO IPTV 2.0.11 — Windows x64

Canonical release timestamp: 2026-12-21T23:30:00Z

Second corrective release. It fixes the root cause of the recording problem that remained in v2.0.10: an HLS master playlist with five renditions made ffmpeg open every variant before creating the output file, so under load a recording could stay active for over a minute with no file. Full analysis: `docs/RECORDING_FAILURE_REPORT.md`.

English
-------
Root cause and fix:
- The provider channel points to a master playlist with 5 variants (530 kbps to 4 Mbps). ffmpeg enumerated all variants and their segments before opening the output; under ten concurrent tests this exceeded 60 seconds and produced a 0-byte or missing file.
- Added `src/main/hls-select.js`: fetch the playlist once through the guarded client, choose the lowest-bandwidth variant, resolve it against the final redirected URL, and pass the matching audio rendition as a second input (`-map 0:v:0 -map 1:a:0`).
- Fails open to the original URL on any fetch/parse error; the validating ffmpeg proxy still checks every hop at connect time. A broken audio rendition retries video-only once before the MPEG-TS fallback.

Verification:
- New real no-retry test `test:hls-fast-variant`: file with 262KB appears in **5.1s standalone** and **15.7s under ten concurrent tests**; ffmpeg confirms both `Video:` and `Audio:` streams.
- Ten parallel tests all PASS: scheduled recording, recording visual, manual recording, full-app, real HLS, real provider, multi-window audit (51/51), fast variant, ffmpeg proxy, source assessment.
- `npm run test:all` → 44/44 PASS; `npm run release:check` → PASS.

Unchanged limitations:
- Windows binaries are not Authenticode-signed (no certificate). DRM and paid-provider compatibility are not claimed. The CI update manifest is Ed25519-signed; the local `dist/latest.yml` is unsigned by design.

Assets (built and uploaded by one GitHub Actions run):
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.11.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe.blockmap
- latest.yml

Current stable release is v2.0.11 (Latest); v2.0.10 remains available as the previous release with the slow-recording defect.

---

العربية
-------
إصدار GomizPlayer PRO IPTV 2.0.11 — Windows x64

الوقت الموحّد للإصدار: 2026-12-21T23:30:00Z

إصدار تصحيحي ثانٍ. يعالج السبب الجذري لمشكلة التسجيل التي بقيت في v2.0.10: master playlist بخمس جودات جعلت ffmpeg يفتح كل المتغيرات قبل إنشاء الملف، فتجاوز الأمر 60 ثانية تحت الحمل وظهر تسجيل بلا ملف. التحليل الكامل: `docs/RECORDING_FAILURE_REPORT.md`.

السبب والإصلاح:
- قناة السرفر تشير إلى master playlist فيها 5 متغيرات (530kbps إلى 4Mbps). كان ffmpeg يعددها كلها ومقاطعها قبل فتح المخرجات؛ تحت 10 اختبارات متزامنة تجاوز ذلك 60 ثانية وأنتج ملفاً فارغاً أو غائباً.
- أُضيف `src/main/hls-select.js`: يجلب القائمة مرة واحدة عبر العميل المتحقق، يختار أقل جودة، يحلّها مقابل الرابط النهائي بعد إعادة التوجيه، ويمرر مدخل الصوت المنفصل (`-map 0:v:0 -map 1:a:0`).
- يفشل مفتوحاً إلى الرابط الأصلي عند أي خطأ، والوكيل المتحقق يفحص كل قفزة وقت الاتصال. مدخل الصوت المعطوب يُعاد المحاولة بالفيديو فقط قبل الرجوع إلى TS.

التحقق:
- اختبار حقيقي جديد بلا إعادة محاولة `test:hls-fast-variant`: ملف 262KB يظهر خلال **5.1 ثوانٍ منفرداً** و**15.7 ثانية تحت 10 اختبارات متزامنة**، وffmpeg يؤكد وجود `Video:` و`Audio:`.
- عشرة اختبارات متزامنة كلها PASS: التسجيل المجدول، المرئي، اليدوي، التطبيق الكامل، HLS العام، السرفر الحقيقي، التدقيق متعدد النوافذ (51/51)، المتغير السريع، الوكيل، ومراجعة السورس.
- `npm run test:all` → 44/44 PASS · `npm run release:check` → PASS.

حدود ثابتة: ملفات Windows غير موقّعة Authenticode، لا ادعاء DRM أو المزودين المدفوعين، بيان CI موقّع Ed25519 والبيان المحلي غير موقّع تصميماً.

الأصول:
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe
- GomizPlayer-PRO-IPTV-Portable-2.0.11.exe
- GomizPlayer-PRO-IPTV-Setup-2.0.11.exe.blockmap
- latest.yml

الإصدار المستقر الحالي هو v2.0.11 (Latest)، ويبقى v2.0.10 متاحاً كإصدار سابق فيه عيب تأخر ملف التسجيل.
