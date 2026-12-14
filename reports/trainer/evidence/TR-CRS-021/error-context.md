# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step2-extra.spec.js >> Course creation Step 2 (disposable trainer A) >> TR-CRS-021 | Verify course price validation
- Location: tests\trainer\02-courses\courses-step2-extra.spec.js:64:3

# Error details

```
Error: Price "0" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Price "-1" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Price "1.5" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: Price "1000000" must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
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
          - generic:
            - generic:
              - generic: Test Trainer
              - generic: مدرب
        - generic:
          - generic [aria-hidden]:
            - generic:
              - generic:
                - heading [level=1]: أهلاً، Test Trainer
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
                - status: "عدد الكورسات المعروضة: 18"
                - list:
                  - listitem:
                    - article "Automation Course 687955027":
                      - link "قيد المراجعة Automation Course 687955027 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/43
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 687955027" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 618561316":
                      - link "قيد المراجعة Automation Course 618561316 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/42
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 618561316" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 598080471":
                      - link "قيد المراجعة Automation Course 598080471 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/41
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 598080471" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Declared three 595938677":
                      - link "قيد المراجعة Declared three 595938677 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/40
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Declared three 595938677" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Declared three 593701245":
                      - link "قيد المراجعة Declared three 593701245 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/39
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Declared three 593701245" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Delete pending lecture 587920082":
                      - link "قيد المراجعة Delete pending lecture 587920082 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/37
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Delete pending lecture 587920082" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 571634365":
                      - link "قيد المراجعة Automation Course 571634365 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/36
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 571634365" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Declared three 531988372":
                      - link "قيد المراجعة Declared three 531988372 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/35
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Declared three 531988372" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 529314973":
                      - link "قيد المراجعة Automation Course 529314973 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/34
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 529314973" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "First Course 527073044":
                      - link "قيد المراجعة First Course 527073044 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/33
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "First Course 527073044" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 525112240":
                      - link "قيد المراجعة Automation Course 525112240 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/32
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 525112240" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Custom topic course 522632578":
                      - link "قيد المراجعة Custom topic course 522632578 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/30
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Custom topic course 522632578" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Delete me 518722535":
                      - link "قيد المراجعة Delete me 518722535 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/29
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Delete me 518722535" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 515797169":
                      - link "قيد المراجعة Automation Course 515797169 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/28
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 515797169" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Without attachment 514102412":
                      - link "قيد المراجعة Without attachment 514102412 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/27
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Without attachment 514102412" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "With attachment 512481038":
                      - link "قيد المراجعة With attachment 512481038 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/26
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "With attachment 512481038" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Diag Course 486135460":
                      - link "قيد المراجعة Diag Course 486135460 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/19
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Diag Course 486135460" [level=3]
                            - paragraph: Automation course description.
                  - listitem:
                    - article "Automation Course 360257199":
                      - link "قيد المراجعة Automation Course 360257199 Automation course description.":
                        - /url: /DRS/ar/trainer/courses/18
                        - generic:
                          - generic: قيد المراجعة
                          - generic:
                            - heading "Automation Course 360257199" [level=3]
                            - paragraph: Automation course description.
    - region "Notifications alt+T"
  - dialog [ref=f5e2]:
    - generic [ref=f5e3]:
      - heading "اضافة كورس" [level=2] [ref=f5e4]
      - list "خطوات إضافة الكورس" [ref=f5e5]:
        - listitem [ref=f5e6]:
          - generic [ref=f5e12]: المعلومات الأساسية
        - listitem [ref=f5e14]:
          - generic [ref=f5e21]: المميزات
        - listitem [ref=f5e23]:
          - generic [ref=f5e26]: "3"
          - generic [ref=f5e27]: رفع المحاضرة
    - generic [ref=f5e29]:
      - generic [ref=f5e31]:
        - generic [ref=f5e32]:
          - generic [ref=f5e33]: عنوان المحاضرة
          - textbox "عنوان المحاضرة" [active] [ref=f5e35]:
            - /placeholder: اكتب عنوان المحاضرة
        - group "مصدر فيديو المحاضرة" [ref=f5e36]:
          - button "رفع من الملفات" [pressed] [ref=f5e37] [cursor=pointer]
          - button "رفع من Bunny" [ref=f5e38] [cursor=pointer]
        - generic [ref=f5e39]:
          - paragraph [ref=f5e40]: المحاضرة
          - button "رفع فيديو المحاضرة" [ref=f5e42] [cursor=pointer]
        - generic [ref=f5e46]:
          - paragraph [ref=f5e47]: مرفقات المحاضرة
          - generic [ref=f5e48]:
            - button "إضافة مرفقات المحاضرة" [ref=f5e49] [cursor=pointer]
            - generic [ref=f5e53]: اختياري، يمكنك إرفاق صور أو PDF
      - generic [ref=f5e54]:
        - button "السابق" [ref=f5e55] [cursor=pointer]
        - button "إضافة الكورس" [ref=f5e56] [cursor=pointer]
    - button "إغلاق" [ref=f5e57] [cursor=pointer]
```

# Test source

```ts
  1  | // Course creation, Step 2 (المميزات): TR-CRS-015, 016, 017, 018, 021.
  2  | //
  3  | // Each data row opens a FRESH wizard (Step 1 with the fixtures, then Next), sets one value, presses "التالي" once, and
  4  | // checks whether the wizard advanced to Step 3. All of it is client-side except TR-CRS-018, which creates a course (a
  5  | // staging change, @modifies-staging) so that the custom topic can be checked after saving. Everything runs on disposable
  6  | // trainer A. Expected results come from the sheet, unchanged.
  7  | //
  8  | // Observed on staging (INSPECTION-courses.md): requirements and outcomes have no maxlength; a 501-character text kept in
  9  | // full and in one run advanced to Step 3 (bug candidate, not confirmed). The topics control is a free-text combobox
  10 | // ("ماذا سنتعلم"); confirming a custom topic with Enter is PROVISIONAL.
  11 | import { test, expect, requireRole } from '../../../fixtures/index.js';
  12 | import { env } from '../../../config/env.js';
  13 | import { openEducationalStep2 } from '../../../flows/courses.flow.js';
  14 | import { addTopic, createCourse, uniqueTitle } from '../../../flows/courseCreate.flow.js';
  15 | import { CourseStep3Page } from '../../../pages/trainer/courses/CourseStep3Page.js';
  16 | import { openCourse } from '../../../flows/trainerContent.flow.js';
  17 | import { longTextCases, learningTopicCountCases } from '../../../test-data/trainer/courses.js';
  18 | 
  19 | /** Presses Next on Step 2 and reports whether Step 3 opened. */
  20 | async function advances(page, step2) {
  21 |   await step2.next.click();
  22 |   return new CourseStep3Page(page, step2.dialog).isOpen(5000);
  23 | }
  24 | 
  25 | test.describe('Course creation Step 2 (disposable trainer A)', () => {
  26 |   requireRole(test, 'disposableTrainerA', 'none');
  27 | 
  28 |   for (const field of [
  29 |     { name: 'TR-CRS-015 | Verify maximum requirements length', locator: (s) => s.requirements, label: 'Requirements' },
  30 |     { name: 'TR-CRS-016 | Verify maximum learning outcomes length', locator: (s) => s.outcomes, label: 'Learning outcomes' },
  31 |   ]) {
  32 |     test(field.name, async ({ disposableTrainerAPage: page }) => {
  33 |       // Text up to 500 characters is accepted; longer text is rejected. Expected to expose the bug candidate at 501.
  34 |       for (const { length, text, valid } of longTextCases) {
  35 |         await test.step(`${field.label} of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
  36 |           const { step2 } = await openEducationalStep2(page, env.baseUrl);
  37 |           await step2.chooseRequiredDefaults(page);
  38 |           await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  39 |           await field.locator(step2).fill(text);
  40 |           expect.soft(await advances(page, step2), `${field.label} of ${length} characters must be ${valid ? 'accepted' : 'rejected'}`).toBe(valid);
  41 |         });
  42 |       }
  43 |     });
  44 |   }
  45 | 
  46 |   test('TR-CRS-017 | Verify learning topics selection boundaries', async ({ disposableTrainerAPage: page }) => {
  47 |     // At least 1 and at most 20 valid topics are accepted. Topics are typed as custom topics (PROVISIONAL control).
  48 |     // The 21st is rejected either by not being added or by blocking "التالي".
  49 |     for (const { value: count, valid } of learningTopicCountCases) {
  50 |       await test.step(`${count} topics ${valid ? 'accepted' : 'rejected'}`, async () => {
  51 |         const { step2 } = await openEducationalStep2(page, env.baseUrl);
  52 |         await step2.specialty.click();
  53 |         await page.getByRole('option', { name: 'تخصص هندسي', exact: true }).click();
  54 |         for (let i = 1; i <= count; i++) await addTopic(step2, `Automation topic ${i}`);
  55 |         await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  56 |         const chips = await step2.dialog.getByRole('button', { name: /✕$/ }).count();
  57 |         const advanced = await advances(page, step2);
  58 |         if (valid) expect.soft(advanced, `${count} topics must be accepted`).toBe(true);
  59 |         else expect.soft(!advanced || chips <= 20, `${count} topics must be rejected`).toBe(true);
  60 |       });
  61 |     }
  62 |   });
  63 | 
  64 |   test('TR-CRS-021 | Verify course price validation', async ({ disposableTrainerAPage: page }) => {
  65 |     // BA CONFIRMATION NEEDED: the sheet rejects a price of 0, but a client note says 0 is shown as free (CONFLICTS A-02,
  66 |     // Q-BA-20). The sheet's expectation is asserted: positive integers up to 6 digits are accepted.
  67 |     const cases = [['', false], ['0', false], ['-1', false], ['1.5', false], ['999999', true], ['1000000', false]];
  68 |     for (const [value, valid] of cases) {
  69 |       await test.step(`Price "${value || '(empty)'}" is ${valid ? 'accepted' : 'rejected'}`, async () => {
  70 |         const { step2 } = await openEducationalStep2(page, env.baseUrl);
  71 |         await step2.chooseRequiredDefaults(page);
  72 |         await step2.fillNumbers({ lectures: '1', duration: '5', price: value });
> 73 |         expect.soft(await advances(page, step2), `Price "${value}" must be ${valid ? 'accepted' : 'rejected'}`).toBe(valid);
     |                                                                                                                 ^ Error: Price "1000000" must be rejected
  74 |       });
  75 |     }
  76 |   });
  77 | 
  78 |   test('TR-CRS-018 | Verify adding custom learning topics', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  79 |     // Creates a course with a custom topic, then checks the topic on the saved course ("ماذا ستتعلم؟" section, verified).
  80 |     const topic = `Custom topic ${Date.now() % 100000}`;
  81 |     const { title } = await createCourse(page, env.baseUrl, {
  82 |       title: uniqueTitle('Custom topic course'),
  83 |       topics: [topic],
  84 |       lectures: [{ title: 'Lecture one' }],
  85 |     });
  86 |     await openCourse(page, env.baseUrl, title);
  87 |     await expect(page.getByText(topic)).toBeVisible({ timeout: 20_000 });
  88 |   });
  89 | });
  90 | 
```