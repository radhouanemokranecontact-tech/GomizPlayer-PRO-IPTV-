# تقرير: استقرار التسجيل/التنزيل وعودة التحديث التفاضلي

**الحالة:** الخطوات 2–7 من الجدول المتفق عليه أُنجزت واختُبرت. **لم يُبن installer ولم يُرفع بعد** (الخطوة 9 بانتظار إذنك).

## 1. التشخيص
- خطأ `Unsafe recording URL: AggregateError` كان صادراً عن الفحص الوقائي `safeGet` الذي أُضيف قبل ffmpeg في `startRecordingCore`.
- `guardedLookup` كان يرفض كل العناوين إذا ظهر عنوان خاص واحد أو إذا ألقى DNS `AggregateError` — وهذا يضرب قنوات CDN صالحة.
- كذلك اكتُشف خطأ ثانٍ: الإيقاف العادي للتسجيل كان يُفسَّر كـ «خروج مبكر» فيُحذف الملف (`fs.unlinkSync(outPath)`).
- غياب `blockMapUrl` من `latest.yml` بسبب `--publish never` منع التحديث التفاضلي.

## 2. الإصلاحات
| الخطوة | الإجراء |
|---|---|
| 2 | إلغاء الفحص الشبكي قبل ffmpeg في `startRecordingCore`؛ فحص اسم المضيف الحرفي فقط (metadata/0.*) |
| 3 | نفس الإلغاء في `downloads.runStream`؛ إرجاع الرابط الأصلي إلى ffmpeg |
| 4 | `guardedLookup` يتجاهل `AggregateError` ويختار عنواناً عاماً بدل رفض الكل |
| 5 | الإبقاء على سياسة التحويل ونمط LAN وإصلاح `pump()` وإشعار التسجيل الفوري |
| 6 | `npm run test:all` → 37/37 PASS، و`release:check` → PASS |
| 7 | حقن `blockMapUrl` في `latest.yml` قبل التوقيع في سير الإصدار (مشغول بالتوقيع Ed25519) |

## 3. اختبارات مباشرة على التطبيق
- `test:vod-download-visual`: تنزيل فيلم MP4 من خادم حقيقي → **Complete**، 186 KB/186 KB، 100%، وظاهر في صفحة Downloads.
- `test:manual-recording-visual`: تسجيل يدوي من قناة TS حقيقية عبر زر/IPC → لا `AggregateError`، الملف محفوظ (262 KB) ويظهر في Recordings.
- `test:ssrf-visual`: طلبات التطبيق نفسها ما زالت ترفض تحويلاً إلى metadata.
- `test:scheduled-recording`: التسجيل المجدول ما زال يعمل (كما ذكرتَ).

## 4. الخلاصة
الاستقرار عاد لمسار التسجيل والتنزيل، وعادت إمكانية التحديث التفاضلي على مستوى البيان. لم يحدث بناء أو رفع بعد.

---

# English summary
Steps 2–7 completed: removed the preflight that caused `AggregateError`, stopped deleting files on normal recording stop, made DNS guard tolerant, restored differential-update metadata in the signed manifest. Real-app visual tests for movie downloads and manual recording pass; all 37 unified tests pass. No installer built or uploaded yet.
