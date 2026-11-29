# تقرير: عدّاد التنزيل متوقف على 0% أثناء تنزيل بث HLS

**التاريخ:** 2026-11-28 · **الحالة:** شُخّص وأُصلح محلياً، دون بناء أو رفع.

## 1. العَرَض
في صفحة Downloads يظهر التنزيل「Big Buck Bunny (HLS)」بحجم 153 MB وحالته Downloading، لكن النسبة `0%` وشريط التقدم فارغ ولا يتحرك.

## 2. السبب الجذري (من الكود)
- تنزيلات البث (HLS/DASH) تمرّ عبر `Downloads.runStream()`، وكانت تضبط `rec.total = 0` دائماً لأن حجم البث غير معروف مسبقاً.
- العارض كان يحسب: `pct = rec.total > 0 ? received/total : 0`، أي أن أي تنزيل بث يُعرض 0% طوال الوقت.
- إضافةً إلى ذلك، ffmpeg يستخدم `-movflags +faststart`، فيبقى الملف الناتج بحجم 0 حتى نهاية العملية؛ وبما أن `rec.received` كان يُقرأ من حجم الملف فقط، كان يبقى 0 أيضاً.
- لم يكن هناك أي تحليل لمخرجات تقدّم ffmpeg، فلا توجد بيانات حقيقية يمكن عرضها.

## 3. الإصلاح
### العملية الرئيسية `src/main/downloads.js`
- أُضيف `-progress pipe:1` إلى ffmpeg، واستُقبل stdout.
- يُتحلل من مخرجات ffmpeg:
  - `total_size` (الحجم المتوقع عندما يوفره ffmpeg)،
  - `out_time_ms` (زمن المخرجات)،
  - `bitrate` (معدل البت)،
  - `Duration:` من stderr.
- عند غياب `total_size` أثناء التنزيل يُقدَّر الحجم الكلي: `bitrate × 125 × durationSeconds` بالبايت.
- يُقدَّر الحجم المستلم من نسبة `out_time_ms / Duration`، مع الاحتفاظ بالقيمة الأكبر بينه وبين حجم الملف الفعلي.
- `onUpdate` يُرسل كل ثانية بالحجم الكلي والمستلم الفعليين.
- عند الاكتمال يُضبط `total = received` لضمان 100% نهائياً.

### الواجهة `src/renderer/app.js` و`styles.css`
- إذا كان الحجم الكلي معروفاً تُعرض نسبة حقيقية.
- إذا كان غير معروف والحالة Downloading، يُعرض شريط **indeterminate متحرك** ونص `Downloading` بدلاً من `0%`، حتى لا يبدو العدّاد متجمداً.
- عند الاكتمال يُعرض 100%.

## 4. التحقق
اختبار حقيقي جديد `npm run test:download-progress` بعملية ffmpeg وهمية تُصدر أسطر `-progress` حقيقية زمنياً:

```
PASS stream download accepted
PASS ffmpeg progress estimates a non-zero total while downloading
PASS received estimate increases while downloading
PASS percentage is greater than zero before completion
PASS renderer updates carry progress
PASS download completes
PASS final total equals received
ALL DOWNLOAD PROGRESS TESTS PASSED
```

واختبارات إضافية:
- `npm run test:ui` → `"stream download shows movement, not frozen 0%": true`، بلا أخطاء JavaScript.
- `npm run test:media` → `PASS HLS download via ffmpeg completes`، وكل اختبارات الوسائط نجحت.

## 5. حدود
- البث المباشر الذي لا يعلن مدة (Duration) سيبقى بشريط متحرك غير محدد بدلاً من نسبة مئوية؛ هذا سلوك صادق لأن الحجم الكلي غير قابل للمعرفة.
- لم يُبناء installer ولم يُرفع أي شيء إلى GitHub في هذه المهمة.
- التعديلات جديدة بعد إصدار 2.0.6؛ عند الإصدار التالي سيحدّث `npm run release:sync` بصمة `src/` ونتائج الاختبارات تلقائياً.

---

# English summary

HLS/stream downloads were shown as 0% because `rec.total` was always 0 and the UI treated unknown totals as 0. Additionally, ffmpeg with `+faststart` keeps the output file empty until finalization, so file-size polling also stayed at 0. Fix: enable ffmpeg `-progress`, parse `total_size`, `out_time_ms`, `bitrate` and `Duration`, estimate total/bytes during the download, emit real progress to the renderer, and show an animated indeterminate bar with "Downloading" when no total exists. All seven progress tests, the UI smoke check and the real media/HLS download test pass. No build or upload was performed.
