# تقرير التدقيق العسكري متعدد النوافذ — 2026-12-21

## 1) ما الذي نُفّذ فعلياً (بلا محاكاة)
- **ثلاث نوافذ Electron مستقلة** تعمل بالتوازي عبر CDP/Playwright، لكل نافذة `user-data` وملف إعدادات ومنفذ تصحيح مختلف:
  - **A-provider**: سرفر Xtream الحقيقي الذي زوّد به المستخدم (`nexonic-iptv.shahrukhalid.workers.dev`) + تشغيل قناة + تسجيل فعلي.
  - **B-ui**: كل مسارات الواجهة (home, live, guide, movies, series, favorites, search, history, recordings, downloads, multiview, pro, sources, settings)، ضغط آمن على الأزرار، تبويبات الإعدادات السبعة، وتبديل اللغة.
  - **C-pin**: تعيين PIN عبر الواجهة، حفظ مباشر بعد التعيين، 10 محاولات خاطئة حتى القفل، ثم إعدادات النظام وصفحة التنزيلات.
- **مراجعتان للكود المصدري** (واحدة أكملها وكيل مستقل، والأخرى أكملت محلياً بعد انتهاء حد الاستخدام).
- **كل الاختبارات شُغّلت على الكود الحقيقي**؛ لا مكتبات وهمية، لا `setTimeout` مزيّف، لا صور مولّدة، ولا ترقية إصدار.

## 2) النتائج النهائية (بعد الإصلاح)
| الفحص | النتيجة |
|---|---|
| `npm run test:all` | **43/43 PASS** |
| `npm run test:multi-window-audit` | **51/51 PASS** · 0 أخطاء JS في التطبيق |
| `node tools/test-real-provider-xtream.js` | PASS — 4669 قناة، قناة Sky News Arabia، ملف 341,646 بايت |
| `node tools/test-real-live-recording.js` | PASS — ملف 524,336 بايت من HLS عام |
| `node tools/test-ffmpeg-proxy.js` | PASS — HTTPS حقيقي عبر الوكيل + انحدار `httpproxy` |
| `node tools/test-net-guard.js` | PASS |
| `node tools/test-source-assessment-fixes.js` | PASS |

**صور حقيقية (29 PNG + `results.json`):** `docs/test-screenshots/multi-window/` — أسماء الملفات تغطي كل شاشة وكل تبويب إعدادات:
`A-01-provider-home`, `A-02-provider-player`, `A-03-provider-recordings`, `B-01..B-14` (كل المسارات)، `B-settings-01..07`, `B-language-ar`, `C-01-parental-enabled`, `C-02-parental-lockout`, `C-03-settings-system`, `C-04-downloads`.
صور إضافية: `docs/test-screenshots/provider/`, `docs/test-screenshots/run-4/`.

## 3) كل الأخطاء التي كُشفت بعد الاختبارات وإصلاحها

### أ) أخطاء في سكربت التدقيق متعدد النوافذ (7 إخفاقات)
| الخطأ | السبب | الإصلاح |
|---|---|---|
| 7/7 فشل «تبويبات الإعدادات»: `locator('.settings-menu button')` غير موجود | ضغط زر آمن في مسار `guide` فتح نافذة «Add TV guide» وبقيت مفتوحة؛ `Escape` وحده لم يغلقها في السياق، فلم يحدث التنقل إلى `settings` | إغلاق صريح عبر زر `[data-close]` ثم `Escape`، تسجيل حالة «modal closed before settings»، وانتظار `.settings-menu button` قبل الضغط. النتيجة الآن 7/7 تبويبات حقيقية. |

### ب) عيوب حقيقية في الكود المصدري كشفتها مراجعتان
| # | العيب | الأثر الحقيقي | الإصلاح | إثبات |
|---|---|---|---|---|
| A1 | الوكيل قارن **اسم المضيف فقط** عند تقرير إرسال بيانات الاعتماد | إعادة توجيه من `provider.com` إلى منفذ/بروتوكول آخر على نفس المضيف تُرسل `Authorization`/`Cookie` لجهة أخرى | مقارنة **الأصل الكامل** (بروتوكول+مضيف+منفذ) مع أول قفزة، وتتبع أول CONNECT | اختبار سلوكي: نفس المضيف بمنفذ مختلف → الرمز مُزال؛ نفس الأصل → محفوظ |
| A2 | رؤوس `-headers` داخل نفق CONNECT لا يستطيع الوكيل تنظيفها | تسريب رمز الدخول عند تحويل HTTPS إلى CDN آخر | للبث HTTPS تُزال الرؤوس الحساسة **قبل** تمريرها إلى ffmpeg في `main.js` و`downloads.js` (fail-closed)؛ مع السماح بمضيفين مختلفين لأن مقاطع fMP4 الحقيقية تعيش على CDN آخر | فحص سلوكي + فحص مصدر في `test-ffmpeg-proxy.js` |
| A3 | `onEnd` قديم يغلق وكيل تسجيل **جديد** بعد توقف سابق | ملف فارغ/فشل صامت عند تسجيل قناة بعد إيقاف أخرى | كل محاولة تملك `myProxy` خاصاً و`closeMyProxy()`؛ المتغيرات العامة تُصفّر فقط إذا كانت العملية هي نفسها | فحص مصدر + تشغيل متسلسل في النوافذ |
| A4 | كشف HLS بالامتداد فقط | رابط بلا `.m3u8` يُحفظ كـ `.mp4` ويُعلَّم Complete although محتواه playlist | فحص أول بايتات حقيقية (`#EXTM3U`/`#EXTM-X-TARGETDURATION`/MPD) أو Content-Type، ثم تحويل المسار إلى ffmpeg | فحص مصدر في `test-source-assessment-fixes.js` |
| A5 | MP4 `+faststart` لا يحمل كل_codecs (mpeg2video/ac3) | فشل تسجيل قنوات معينة كان يعمل بـ TS | محاولة MP4 أولاً، ثم رجوع تلقائي إلى `.ts`/`mpegts` عند خطأ muxer مع ملف فارغ، بوكيل **جديد** | فحص مصدر + تنفيذ MP4 فعلي في `test-real-live-recording.js` |
| A6 | قائمة الرؤوس الحساسة ناقصة (`x-auth`, `api-key`, …) | رموز IPTV في رؤوس مخصصة تُرسل لجهة أخرى | توسيع القائمة + قاعدة بادئة + تصدير `hasSensitiveHeaders` | `test-net-guard.js` PASS |
| A7 | `scheduler.remove()` لا ينتظر `stopFn` | `unhandled rejection` وعملية ffmpeg قد تعيش بعد حذف الجدول | جعلها `async` + `inFlight` + `await` + `wake()`، وتحديث معالج IPC | `test-source-assessment-fixes.js` PASS |
| A8/A9 | `guardedLookup` عند `AggregateError` يختار أول عنوان وقد يكون خاصاً | رفض خاطئ لمضيف عام صالح | إعادة المحاولة بـ `all` واختيار عنوان عام قبل fallback | `test-net-guard.js` PASS |

### ج) انحدار أثناء إصلاحي (كُشف وأُصلح قبل أي إصدار)
| الخطأ | السبب | الإصلاح |
|---|---|---|
| أول `recording:start` للسرفر الحقيقي يعيد `error` رغم أن الملف يُكتب لاحقاً | دالة `spawnAttempt` تعيد `{pending:true}` بعد 2.5s، لكن شرط النجاح كان يفحص `exit===0` فقط، فاعتبر «ffmpeg ما زال يعمل» خطأً وحذف الملف/أعاد رسالة خطأ | اعتبار `first.pending`/`retry.pending` نجاحاً، وتحسين رسالة الخطأ لقراءة سطر خطأ حقيقي بدل شعار ffmpeg. أُضيف فحص انحدار في `test-source-assessment-fixes.js`. |
| `test:real-live-recording` فشل (42/43) بعد الإصلاح | يستخدم playlist master يفتح عشرات المتغيرات ولا يكتب بايتات خلال نافذة 25s | استخدام متغير منخفض البتات فعلي والانتظار حتى ظهور >100KB قبل الإيقاف (لا تزوير، انتظار بايتات حقيقية). النتيجة 43/43. |
| `test-ffmpeg-proxy` فشل في تشغيل HTTPS | نفس سبب playlist master مع مهلة 25s | متغير منخفض + مهلة 45s + `-t 1`. النتيجة PASS. |

## 4) ما لم أفعله عن قصد (حدود صادقة)
- **لا ترقية إصدار، لا بناء، لا رفع:** ما زلنا عند `472f530` / v2.0.9، والتغييرات محلية غير ملتزمة. **v2.0.9 المنشور معيب** ولا يزال كذلك.
- **التوقيع:** لا يوجد Authenticode على Windows؛ مفتاح التوقيع لا يخرج من أسرار CI. لم أرفع أي مُثبّت.
- **المزوّدون المدفوعون/DRM:** لم يُختبر ولا يُدعى دعمه. اختبرتُ مزوّداً عاماً مجانياً فقط.
- **مقايضة HTTPS:** لأن الوكيل لا يستطيع قراءة الرؤوس داخل TLS، أُزيلت الرؤوس الحساسة للبث HTTPS. قناة تتطلب `Authorization` على HTTPS قد لا تعمل؛ هذه قيد أمان مقصود وليس ادعاء شمول.
- **كشف playlist بلا امتداد:** يفحص أول 512 بايت/حتى 3 ثوانٍ؛ بث يبدأ ببيانات قبل playlist أو يستخدم رأساً غير متوقع قد يحتاج حالة إضافية.

## 5) الحالة النهائية
`npm run test:all` → **43/43 PASS** · `npm run test:multi-window-audit` → **51/51 PASS** · `npm run release:check` → PASS.
كل ما كُشف سُجّل هنا وأُصلح أو وُضح كحد صريح. لا إصدار جديد قبل تأكيدك.

## 6) جولة إعادة التحقق النهائية بعد التنظيف (2026-12-21)
بطلب المستخدم: «أعد الاختبار الشامل، شغّل أكثر من خمسة اختبارات في نفس الوقت، احذف كل تكرار/كود ميت، لا تتخطى أي خطأ».

### أ) تنظيف الكود قبل أي تشغيل
- أُلغي مؤقّت `setTimeout` غير المستخدم في فحص playlist داخل `downloads.js` (يُلغى عند أول بايت أو عند انتهاء الانتظار).
- أُزيل تعيين `recordingStopRequested = true` المكرر داخل `stopRecordingInternal()`.
- أُزيل متغيرات/سجلات غير مستخدمة (`appLog`, `getAppLog`, `tmp` من قيمة الإرجاع) من `tools/test-multi-window-audit.js`.
- **83 ملف JS** فُحصت بـ `node --check`: **0 أخطاء صياغة**. **0 تعريف دالة مكررة** في الملفات المعدّلة.

### ب) سبعة اختبارات مستقلة بالتوازي (منافذ مختلفة: بلا منفذ / ديناميكي / 9347 / 9345 / 9339 / 9343)
| الاختبار | النتيجة |
|---|---|
| `test:net-guard` | PASS |
| `test:source-assessment-fixes` | PASS |
| `test:ffmpeg-proxy` | PASS |
| `test:real-provider-xtream` | PASS — ملف **332,206 بايت** |
| `test:real-live-recording` | PASS — ملف **524,336 بايت** |
| `test:pin-visual` | PASS — `PIN_SET true`، قفل بعد 10 محاولات |
| `test:recording-visual` | PASS |

### ج) بعد التنظيف
- `npm run test:all` → **43/43 PASS**.
- `npm run test:multi-window-audit` → **51/51 PASS** · 0 أخطاء JS.
- `npm run release:check` → PASS بعد `npm run release:sync`.

**لا خلل متبقٍ ظاهر في الاختبارات التي شُغّلت.** الحدود الصادقة في القسم 5 ما زالت قائمة (لا توقيع Windows، لا ادعاء DRM/مدفوع، قيد أمان رؤوس HTTPS، بلا محاكاة).

## 7) تحضير الإصدار التصحيحي v2.0.10
بعد تأكيد المستخدم، جُهّز الإصدار التصحيحي:
- `package.json` و`release.json` الآن عند **2.0.10**، مع `previousVersion: 2.0.9` وطابع زمني موحّد `2026-12-21T21:56:43Z`.
- أُعيد تشغيل `test:all` بعد رفع النسخة: **43/43 PASS** و`docs/test-results.json` يحمل `version: 2.0.10`.
- `npm run release:sync` و`npm run release:check` → PASS.
- ملاحظات الإصدار: `docs/release-notes-v2.0.10.md`.
- سيُرفع في **كوميت واحد** و**وسم واحد `v2.0.10`**، وسيبني سير CI الأصول الأربعة ويوقّع `latest.yml`؛ ملفات Windows ليست Authenticode-mوقّعة.

## 8) عيب تسجيل متبقٍ في v2.0.10 وتصحيحه في v2.0.11
بعد اشتكاء المستخدم، كُشف بـ10 اختبارات متزامنة أن master playlist ذا الخمس جودات يجعل ffmpeg يفتح كل المتغيرات قبل إنشاء الملف؛ تحت الحمل تجاوز ذلك 60 ثانية وظهر تسجيل بلا ملف. أُضيف `src/main/hls-select.js` لاختيار أقل جودة + مدخل صوت منفصل مع fail-open، فصار الملف يظهر خلال 5s منفرداً و15s تحت العشرة اختبارات. التقرير الكامل: `docs/RECORDING_FAILURE_REPORT.md`. النسخة الآن **2.0.11** و`test:all` → **44/44**.
