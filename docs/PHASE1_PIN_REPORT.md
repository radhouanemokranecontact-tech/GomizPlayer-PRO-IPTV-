# المرحلة 1 — حماية PIN الرقابة الأبوية (العنصر 1 / خطيرة)

**الحالة:** منجزة ومختبرة قبل وبعد الإصلاح. **لا بناء ولا رفع.**

## 1. اختبار قبل الإصلاح
`node tools/test-pin-rate-limit.js` (أُضيف كـ `npm run test:pin-rate-limit`):
```
FAIL wrong PIN attempts are rate-limited / locked :: [null,...]
FAIL correct PIN is blocked while locked :: {"ok":true}
PIN_RATE_LIMIT_TESTS FAILED (2)
```
أي أن 12 محاولة خاطئة مرّت دون أي قفل، وPIN الصحيح نجح أثناء ما كان يفترض أن يكون قفلاً.

## 2. الإصلاح
- `src/main/pro/ipc.js`: فصل `verifyPinRaw` عن `verifyPin` الآمن:
  - عدّاد محاولات فاشلة، تأخير تصاعدي (1s → 30s)، قفل 5 دقائق بعد 10 محاولات.
  - طابور serial لمنع تجاوز القفل بطلبات متوازية.
  - مقارنة ثابتة الزمن مع scrypt بقيت كما هي.
  - كل إجابة تحمل `locked` و`retryAfterMs`.
  - نافذة `GOMIZ_PIN_TEST` للتسريع في الاختبارات فقط.
- معالجة IPC جديدة: `pro:parental:pin:status` + `preload.pinStatus()`.
- `src/renderer/pro.js`: رسالة `pin_locked` عربية/إنجليزية بدل «Wrong PIN» عند القفل.

## 3. اختبار بعد الإصلاح
```
PASS wrong PIN attempts are rate-limited / locked
PASS correct PIN is blocked while locked
PIN_RATE_LIMIT_TESTS PASSED
```

## 4. اختبار مباشر بالتطبيق (بصري)
`npm run test:pin-visual`: شغّل Electron حقيقياً، فتح PRO Tools، عيّن PIN، فعّل الرقابة، ثم أرسل 10 محاولات خاطئة:
```
PIN_SET true
PARENTAL_ENABLED true
PIN_STATUS {"pinSet":true,"locked":true,"retryAfterMs":4929,"fails":10}
VISIBLE_TOAST [..., "Too many wrong attempts. Try again in a few minutes."]
PIN_VISUAL_PASS
```
صورة التحقق أظهرت الإشعار أحمر واضحاً أسفل حقل الرمز.

## 5. الخلاصة
العنصر 1 من الجدول المتفق عليه أُنجز بالكامل: اختبار قبل، إصلاح، اختبار بعد، وتحقق بصري مباشر. لم تُنفّذ العناصر 2–19 بعد.

---

# English summary
Phase 1 completed: pre-fix test proved unlimited PIN attempts; added serialized rate limiting, progressive delay, 10-attempt lockout, status IPC and localized lock toast. Post-fix unit test and a real-app visual test both pass. No build or upload.
