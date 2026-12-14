# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step2-validation.spec.js >> Trainer courses: Add Course Step 2 numeric validation >> TR-CRS-019 | Verify lecture count required and positive integer validation
- Location: tests\trainer\02-courses\courses-step2-validation.spec.js:20:3

# Error details

```
Error: Lecture count "0" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Lecture count "0" must be flagged

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

```
Error: Lecture count "-1" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Lecture count "-1" must be flagged

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

```
Error: Lecture count "1.5" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Lecture count "1.5" must be flagged

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Page snapshot

```yaml
- generic:
  - generic:
    - generic:
      - generic:
        - complementary [aria-hidden]:
          - navigation:
            - button: الرئيسية
            - button: كورساتي
            - button: الاستشارات
            - button: مواعيد الاستشارات
            - button: طلبات إدارة المحتوى
          - generic:
            - button: الإعدادات
            - button: تسجيل الخروج
          - generic: مدرب
        - generic:
          - generic [aria-hidden]:
            - generic:
              - generic:
                - heading [level=1]: أهلاً، محمد أحمد
                - paragraph: مرحباً بك في لوحة تحكم
            - generic:
              - generic:
                - searchbox
              - button
              - button
              - button
              - button
          - main:
            - region "كورساتي":
              - generic [aria-hidden]:
                - generic:
                  - generic:
                    - heading [level=1]: كورساتي
                - generic:
                  - button: إضافة كورس جديد
              - generic [aria-hidden]:
                - group:
                  - generic:
                    - button [pressed]: تعليمي
                    - button: مهني
                - group:
                  - button [pressed]: الكل
                  - button: قيد المراجعة
                  - button: منشورة
                  - button: مرفوض
                  - button: مخفي
              - generic:
                - status: "عدد الكورسات المعروضة: 0"
                - status [aria-hidden]:
                  - generic:
                    - heading [level=3]: لا توجد كورسات
                    - paragraph: لا توجد كورسات مطابقة للفلاتر المحددة. جرّب اختيار نوع أو حالة أخرى.
    - region "Notifications alt+T"
  - dialog [ref=f4e2]:
    - generic [ref=f4e3]:
      - heading "اضافة كورس" [level=2] [ref=f4e4]
      - list "خطوات إضافة الكورس" [ref=f4e5]:
        - listitem [ref=f4e6]:
          - generic [ref=f4e12]: المعلومات الأساسية
        - listitem [ref=f4e14]:
          - generic [ref=f4e21]: المميزات
        - listitem [ref=f4e23]:
          - generic [ref=f4e26]: "3"
          - generic [ref=f4e27]: رفع المحاضرة
    - generic [ref=f4e29]:
      - generic [ref=f4e31]:
        - generic [ref=f4e32]:
          - generic [ref=f4e33]: عنوان المحاضرة
          - textbox "عنوان المحاضرة" [active] [ref=f4e35]:
            - /placeholder: اكتب عنوان المحاضرة
        - group "مصدر فيديو المحاضرة" [ref=f4e36]:
          - button "رفع من الملفات" [pressed] [ref=f4e37] [cursor=pointer]
          - button "رفع من Bunny" [ref=f4e38] [cursor=pointer]
        - generic [ref=f4e39]:
          - paragraph [ref=f4e40]: المحاضرة
          - button "رفع فيديو المحاضرة" [ref=f4e42] [cursor=pointer]
        - generic [ref=f4e46]:
          - paragraph [ref=f4e47]: مرفقات المحاضرة
          - generic [ref=f4e48]:
            - button "إضافة مرفقات المحاضرة" [ref=f4e49] [cursor=pointer]
            - generic [ref=f4e53]: اختياري، يمكنك إرفاق صور أو PDF
      - generic [ref=f4e54]:
        - button "السابق" [ref=f4e55] [cursor=pointer]
        - button "إضافة الكورس" [ref=f4e56] [cursor=pointer]
    - button "إغلاق" [ref=f4e57] [cursor=pointer]
```

# Test source

```ts
  1  | // Course creation, Step 2 validation: TR-CRS-019 (lecture count) and TR-CRS-020 (total duration).
  2  | //
  3  | // Each case is data-driven. Each row opens a FRESH wizard, sets the value, clicks "التالي" once, and
  4  | // checks whether Step 2 advanced. Nothing is saved, submitted, or published.
  5  | //
  6  | // Expected results come from the sheet, unchanged:
  7  | //   TR-CRS-019: only positive integers are accepted for lecture count.
  8  | //   TR-CRS-020: only integers from 5 are accepted for total duration.
  9  | // On the live site (inspected 2026-11-09), some values are NOT rejected as the sheet requires:
  10 | //   lecture count 0, -1, 1.5 advance; duration 4 and 5.5 advance. These are application bugs. The
  11 | //   expectations stay as the sheet states, so these rows are expected to FAIL until fixed.
  12 | import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
  13 | import { env } from '../../../config/env.js';
  14 | import { openEducationalStep2 } from '../../../flows/courses.flow.js';
  15 | import { lectureCountCases, totalDurationCases } from '../../../test-data/trainer/courses.js';
  16 | 
  17 | test.describe('Trainer courses: Add Course Step 2 numeric validation', () => {
  18 |   requireApprovedTrainer(test);
  19 | 
  20 |   test('TR-CRS-019 | Verify lecture count required and positive integer validation', async ({ approvedTrainerPage: page }) => {
  21 |     for (const { value, valid } of lectureCountCases) {
  22 |       const label = value === '' ? '(empty)' : value;
  23 |       await test.step(`Lecture count ${label} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  24 |         const { step2 } = await openEducationalStep2(page, env.baseUrl);
  25 |         await step2.chooseRequiredDefaults(page);
  26 |         await step2.fillNumbers({ lectures: value, duration: '5', price: '100' });
  27 |         const advanced = await step2.clickNextAndCheckAdvanced();
  28 |         if (valid) {
  29 |           expect.soft(advanced, `Lecture count "${label}" must be accepted`).toBe(true);
  30 |         } else {
  31 |           expect.soft(advanced, `Lecture count "${label}" must be rejected`).toBe(false);
> 32 |           expect.soft(await step2.invalidCount(), `Lecture count "${label}" must be flagged`).toBeGreaterThan(0);
     |                                                                                               ^ Error: Lecture count "1.5" must be flagged
  33 |         }
  34 |       });
  35 |     }
  36 |   });
  37 | 
  38 |   test('TR-CRS-020 | Verify total duration boundary validation', async ({ approvedTrainerPage: page }) => {
  39 |     for (const { value, valid } of totalDurationCases) {
  40 |       await test.step(`Duration ${value} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  41 |         const { step2 } = await openEducationalStep2(page, env.baseUrl);
  42 |         await step2.chooseRequiredDefaults(page);
  43 |         await step2.fillNumbers({ lectures: '1', duration: value, price: '100' });
  44 |         const advanced = await step2.clickNextAndCheckAdvanced();
  45 |         if (valid) {
  46 |           expect.soft(advanced, `Duration ${value} must be accepted`).toBe(true);
  47 |         } else {
  48 |           expect.soft(advanced, `Duration ${value} must be rejected`).toBe(false);
  49 |           expect.soft(await step2.invalidCount(), `Duration ${value} must be flagged`).toBeGreaterThan(0);
  50 |         }
  51 |       });
  52 |     }
  53 |   });
  54 | });
  55 | 
```