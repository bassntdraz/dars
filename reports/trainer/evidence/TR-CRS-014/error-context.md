# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step1-extra.spec.js >> Course creation Step 1 and specialty (disposable trainer A, client-side only) >> TR-CRS-014 | Verify specialty selection validation
- Location: tests\trainer\02-courses\courses-step1-extra.spec.js:149:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'عنوان المحاضرة' })
Expected: 0
Received: 1
Timeout:  4000ms

Call log:
  - Expect "toHaveCount" getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'عنوان المحاضرة' }) with timeout 4000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'عنوان المحاضرة' })
    12 × locator resolved to 1 element
       - unexpected value "1"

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
  - dialog [ref=e2]:
    - generic [ref=e3]:
      - heading "اضافة كورس" [level=2] [ref=e4]
      - list "خطوات إضافة الكورس" [ref=e5]:
        - listitem [ref=e6]:
          - generic [ref=e12]: المعلومات الأساسية
        - listitem [ref=e14]:
          - generic [ref=e21]: المميزات
        - listitem [ref=e23]:
          - generic [ref=e26]: "3"
          - generic [ref=e27]: رفع المحاضرة
    - generic [ref=e29]:
      - generic [ref=e31]:
        - generic [ref=e32]:
          - generic [ref=e33]: عنوان المحاضرة
          - textbox "عنوان المحاضرة" [active] [ref=e35]:
            - /placeholder: اكتب عنوان المحاضرة
        - group "مصدر فيديو المحاضرة" [ref=e36]:
          - button "رفع من الملفات" [pressed] [ref=e37] [cursor=pointer]
          - button "رفع من Bunny" [ref=e38] [cursor=pointer]
        - generic [ref=e39]:
          - paragraph [ref=e40]: المحاضرة
          - button "رفع فيديو المحاضرة" [ref=e42] [cursor=pointer]
        - generic [ref=e46]:
          - paragraph [ref=e47]: مرفقات المحاضرة
          - generic [ref=e48]:
            - button "إضافة مرفقات المحاضرة" [ref=e49] [cursor=pointer]
            - generic [ref=e53]: اختياري، يمكنك إرفاق صور أو PDF
      - generic [ref=e54]:
        - button "السابق" [ref=e55] [cursor=pointer]
        - button "إضافة الكورس" [ref=e56] [cursor=pointer]
    - button "إغلاق" [ref=e57] [cursor=pointer]
```

# Test source

```ts
  70  |       { file: inMemoryFile('cover-over-2mb.jpg', 'image/jpeg', 2 * MB + 1), valid: false },
  71  |     ];
  72  |     for (const { file, valid } of cases) {
  73  |       await test.step(`${file.name} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  74  |         const step1 = await openStep1(page, env.baseUrl);
  75  |         await step1.dialog.locator(COVER_INPUT).setInputFiles(file);
  76  |         await page.waitForTimeout(1500);
  77  |         await nextAndSettle(step1);
  78  |         // JPG, JPEG and PNG within 2 MB are accepted (name shown, no cover message); a PDF and a file 1 byte over
  79  |         // 2 MB are rejected (cover still required).
  80  |         if (valid) {
  81  |           await expect.soft(step1.dialog.getByText(file.name), `${file.name} must be accepted`).toBeVisible();
  82  |           await expect.soft(step1.coverRequiredMessage, `${file.name} must clear the cover message`).toHaveCount(0);
  83  |         } else {
  84  |           await expect.soft(step1.dialog.getByText(file.name), `${file.name} must be rejected`).toHaveCount(0);
  85  |           await expect.soft(step1.coverRequiredMessage, `${file.name} must leave the cover required`).toBeVisible();
  86  |         }
  87  |       });
  88  |     }
  89  |   });
  90  | 
  91  |   test('TR-CRS-007 | Verify introduction video format, size and duration', async ({ disposableTrainerAPage: page }) => {
  92  |     // BA CONFIRMATION NEEDED: the sheet fixes MP4/MOV, 50 MB and 2 minutes, but TR-CRS-033 says the limits are
  93  |     // admin-configured and the Figma limit reads "5MP" (CONFLICTS A-06, Q-VR-04). The sheet's expectation is asserted.
  94  |     const cases = [
  95  |       { file: fixtureAs('intro.mp4', 'video/mp4', trainerFiles.video), valid: true },
  96  |       { file: inMemoryFile('intro.pdf', 'application/pdf', 1024), valid: false },
  97  |       { file: inMemoryFile('intro-over-50mb.mp4', 'video/mp4', 50 * MB + 1), valid: false },
  98  |     ];
  99  |     if (crs.overTwoMinuteVideoPath) cases.push({ file: crs.overTwoMinuteVideoPath, valid: false, label: 'over 2:00' });
  100 |     for (const { file, valid, label } of cases) {
  101 |       const name = typeof file === 'string' ? file.split(/[\\/]/).pop() : file.name;
  102 |       await test.step(`${label ?? name} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  103 |         const step1 = await openStep1(page, env.baseUrl);
  104 |         await step1.dialog.locator(VIDEO_INPUT).setInputFiles(file);
  105 |         await page.waitForTimeout(valid ? 8000 : 3000);
  106 |         await nextAndSettle(step1);
  107 |         if (valid) {
  108 |           await expect.soft(step1.dialog.getByText(name)).toBeVisible();
  109 |           await expect.soft(step1.videoRequiredMessage).toHaveCount(0);
  110 |         } else {
  111 |           await expect.soft(step1.videoRequiredMessage, `${name} must be rejected`).toBeVisible();
  112 |         }
  113 |       });
  114 |     }
  115 |     // The 2:01 duration needs a real MP4 longer than two minutes (DATA_VIDEO_OVER_2_MINUTES_PATH); without it that row is not run.
  116 |     if (!crs.overTwoMinuteVideoPath) test.info().annotations.push({ type: 'data', description: 'Needs DATA: DATA_VIDEO_OVER_2_MINUTES_PATH for the 2:01 row.' });
  117 |   });
  118 | 
  119 |   test('TR-CRS-012 | Verify adding optional course attachments', async ({ disposableTrainerAPage: page }) => {
  120 |     // Without attachments the course can proceed; with valid attachments (PDF and image) they are accepted.
  121 |     let step1 = await openStep1(page, env.baseUrl);
  122 |     await step1.fill({ title: 'Attachment check', description: 'Attachment check description.' });
  123 |     await attachRequiredMedia(step1);
  124 |     await toStep2(page, step1);
  125 |     step1 = await openStep1(page, env.baseUrl);
  126 |     await step1.fill({ title: 'Attachment check', description: 'Attachment check description.' });
  127 |     await attachRequiredMedia(step1);
  128 |     for (const file of [fixtureAs('attachment.pdf', 'application/pdf', trainerFiles.cv), fixtureAs('attachment.png', 'image/png', trainerFiles.photo)]) {
  129 |       await step1.dialog.locator(ATTACH_INPUT).setInputFiles(file);
  130 |       await expect(step1.dialog.getByText(file.name)).toBeVisible({ timeout: 15_000 });
  131 |     }
  132 |     await toStep2(page, step1);
  133 |   });
  134 | 
  135 |   test('TR-CRS-013 | Verify invalid course attachment rejection', async ({ disposableTrainerAPage: page }) => {
  136 |     // BA CONFIRMATION NEEDED: the supported attachment formats and the size limit are not defined (Q-VR-05). Implemented:
  137 |     // unsupported formats (an executable and an archive) are rejected. The oversized row needs the limit.
  138 |     const step1 = await openStep1(page, env.baseUrl);
  139 |     for (const file of [
  140 |       inMemoryFile('attachment.exe', 'application/x-msdownload', 1024),
  141 |       inMemoryFile('attachment.zip', 'application/zip', 1024),
  142 |     ]) {
  143 |       await step1.dialog.locator(ATTACH_INPUT).setInputFiles(file);
  144 |       await page.waitForTimeout(1500);
  145 |       await expect(step1.dialog.getByText(file.name), `${file.name} must be rejected`).toHaveCount(0);
  146 |     }
  147 |   });
  148 | 
  149 |   test('TR-CRS-014 | Verify specialty selection validation', async ({ disposableTrainerAPage: page }) => {
  150 |     // BA CONFIRMATION NEEDED: the sheet says specialty is required; the Figma analysis says optional and the live field
  151 |     // is pre-selected (CONFLICTS A-01, Q-BA-21). Implemented from the sheet: an invalid specialty value (not one of the
  152 |     // approved options) must not let the wizard advance. The hidden native select of the field is set to a value that
  153 |     // is not an option.
  154 |     const step1 = await openStep1(page, env.baseUrl);
  155 |     await step1.fill({ title: 'Specialty check', description: 'Specialty check description.' });
  156 |     await attachRequiredMedia(step1);
  157 |     const step2 = await toStep2(page, step1);
  158 |     await step2.learningTopics.click();
  159 |     await page.getByRole('option').first().click();
  160 |     await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  161 |     await step2.dialog.locator('select').evaluate((el) => {
  162 |       const option = document.createElement('option');
  163 |       option.value = '9999';
  164 |       option.textContent = 'invalid';
  165 |       el.append(option);
  166 |       el.value = '9999';
  167 |       el.dispatchEvent(new Event('change', { bubbles: true }));
  168 |     });
  169 |     await step2.next.click();
> 170 |     await expect(step2.dialog.getByRole('textbox', { name: 'عنوان المحاضرة' })).toHaveCount(0, { timeout: 4000 });
      |                                                                                 ^ Error: expect(locator).toHaveCount(expected) failed
  171 |   });
  172 | });
  173 | 
```