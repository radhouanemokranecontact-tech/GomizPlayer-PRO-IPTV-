# المرحلة 3 — سلامة المجدول والتسجيل (العناصر 3، 5، 6، 7، 14، 16)

**الحالة:** منجزة ومختبرة قبل وبعد الإصلاح. **لا بناء ولا رفع.**

## 1. اختبار قبل الإصلاح
`node tools/test-recording-integrity.js`:
```
FAIL missing recording file is not marked done
FAIL stop failure is not silently marked done
FAIL overlapping schedule is queued, not failed
FAIL scheduler exposes a dynamic next-tick delay
RECORDING_INTEGRITY_FAIL Error: boom   (أخطاء tick كانت تُبتلع بلا سجل)
```
كما فشل اختبار `test:pro` القديم بعد التغيير، فحُدّثت توقعاته إلى السلوك الجديد مع إنشاء ملف تسجيل وهمي.

## 2. الإصلاح في `src/main/pro/scheduler.js`
- **F-04 (3):** `recoverAfterRestart` لا يُعلّم `done` إلا إذا كان الملف موجوداً وغير فارغ؛ وإلا `failed` مع `missing-or-empty-file-after-restart`.
- **F-05 (5):** فشل `stopFn` لم يعد يُبتلع؛ الحالة `failed` مع `stop-failed`، ولا تُعلَن `done` أبداً عند تعذّر الإيقاف.
- **F-06 (6):** التعارض ينتج حالة `queued` بلا خطأ، وتُبدأ تلقائياً عند خلو الخانة (`activeId`).
- **F-07 (7):** `nextTickDelay()` ديناميكي (250ms عند قرب/تجاوز حدث، وإلا tickMs)، و`start()` يعيد الجدولة بعد كل tick. أُضيف `wake()` ويُستدعى عند إضافة جدولة.
- **F-14 (14):** `tick()` يلفّ كل شيء بـ try/catch ويمرّر الخطأ إلى `onError` بدل ابتلاعه.
- **F-16 (16):** `validateScheduleInput()` موحّد ومُصدَّر، ويُستخدم في `Scheduler.add()` و`pro:sched:add`.
- أُضيفت `actualStartAt` / `actualEndAt` في السجلات.

### واجهة PRO Tools
- أُضيفت حالة `st_queued` («بانتظار» / «Waiting») إلى جدول التسجيلات المجدولة.

## 3. اختبار بعد الإصلاح
```
PASS missing recording file is not marked done
PASS stop failure is not silently marked done
PASS overlapping schedule is queued, not failed
PASS scheduler exposes a dynamic next-tick delay
PASS tick errors are logged
PASS shared schedule validator is exported
RECORDING_INTEGRITY_TESTS PASSED
```
و`npm run test:pro` ينجح بعد تحديث توقعاته.

## 4. اختبار مباشر بالتطبيق (بصري)
`npm run test:recording-visual`: شغّل Electron حقيقياً، أضاف جدولتين متداخلتين من بث TS محلي:
```
SCHEDULE_STATES [["Rec-A","recording",""],["Rec-B","queued",""]]
REC_VISUAL_PASS
```
الصورة أظهرت `Rec-A` بحالة Recording و`Rec-B` بحالة Waiting في صفحة PRO Tools.

## 5. الاختبارات الكاملة
`npm run test:all` → **30/30 PASS**، و`npm run release:check` → PASS.

---

# English summary
Phase 3 completed: restart recovery now verifies recording files; stop failures never become `done`; overlaps become `queued` instead of silent failures; dynamic tick/wake improves timing; scheduler errors are logged; schedule validation is shared. Pre-fix unit test failed on all six items; post-fix unit, updated `test:pro`, real-app visual test, and all 30 unified tests pass. No build or upload.
