# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step1-extra.spec.js >> Course creation Step 1 and specialty (disposable trainer A, client-side only) >> TR-CRS-007 | Verify introduction video format, size and duration
- Location: tests\trainer\02-courses\courses-step1-extra.spec.js:101:3

# Error details

```
Error: intro.pdf must be rejected

expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - intro.pdf must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true })

```

```yaml
- main:
  - region "كورساتي":
    - status: "عدد الكورسات المعروضة: 18"
- region "Notifications alt+T"
- dialog "اضافة كورس":
  - heading "اضافة كورس" [level=2]
  - list "خطوات إضافة الكورس":
    - listitem: المعلومات الأساسية
    - listitem: المميزات
    - listitem: رفع المحاضرة
  - paragraph: صورة الغلاف
  - button "إضافة صورة الغلاف"
  - paragraph: ارفع صورة غلاف الكورس.
  - paragraph: مقدمة الكورس
  - button "رفع الفيديو" [disabled]
  - button "Remove intro.pdf"
  - text: intro.pdf عنوان الكورس
  - textbox "عنوان الكورس" [invalid]:
    - /placeholder: اكتب عنوان الكورس
  - alert: اكتب عنوان الكورس.
  - text: وصف الكورس
  - textbox "وصف الكورس" [invalid]:
    - /placeholder: اكتب وصفًا مختصرًا للكورس
  - alert: اكتب وصف الكورس.
  - paragraph: مرفقات الكورس
  - button "يمكنك إرفاق صور أو PDF": يمكنك إرفاق صور أو PDFاختياري
  - button "إلغاء"
  - button "التالي"
  - button "إغلاق"
```

```
Error: intro-over-50mb.mp4 must be rejected

expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - intro-over-50mb.mp4 must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع فيديو مقدمة الكورس.', { exact: true })

```

```yaml
- main:
  - region "كورساتي":
    - status: "عدد الكورسات المعروضة: 18"
    - list:
      - listitem:
        - article "Automation Course 687955027":
          - link "قيد المراجعة Automation Course 687955027 Automation course description.":
            - /url: /DRS/ar/trainer/courses/43
            - text: قيد المراجعة
            - heading "Automation Course 687955027" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 618561316":
          - link "قيد المراجعة Automation Course 618561316 Automation course description.":
            - /url: /DRS/ar/trainer/courses/42
            - text: قيد المراجعة
            - heading "Automation Course 618561316" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 598080471":
          - link "قيد المراجعة Automation Course 598080471 Automation course description.":
            - /url: /DRS/ar/trainer/courses/41
            - text: قيد المراجعة
            - heading "Automation Course 598080471" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Declared three 595938677":
          - link "قيد المراجعة Declared three 595938677 Automation course description.":
            - /url: /DRS/ar/trainer/courses/40
            - text: قيد المراجعة
            - heading "Declared three 595938677" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Declared three 593701245":
          - link "قيد المراجعة Declared three 593701245 Automation course description.":
            - /url: /DRS/ar/trainer/courses/39
            - text: قيد المراجعة
            - heading "Declared three 593701245" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Delete pending lecture 587920082":
          - link "قيد المراجعة Delete pending lecture 587920082 Automation course description.":
            - /url: /DRS/ar/trainer/courses/37
            - text: قيد المراجعة
            - heading "Delete pending lecture 587920082" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 571634365":
          - link "قيد المراجعة Automation Course 571634365 Automation course description.":
            - /url: /DRS/ar/trainer/courses/36
            - text: قيد المراجعة
            - heading "Automation Course 571634365" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Declared three 531988372":
          - link "قيد المراجعة Declared three 531988372 Automation course description.":
            - /url: /DRS/ar/trainer/courses/35
            - text: قيد المراجعة
            - heading "Declared three 531988372" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 529314973":
          - link "قيد المراجعة Automation Course 529314973 Automation course description.":
            - /url: /DRS/ar/trainer/courses/34
            - text: قيد المراجعة
            - heading "Automation Course 529314973" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "First Course 527073044":
          - link "قيد المراجعة First Course 527073044 Automation course description.":
            - /url: /DRS/ar/trainer/courses/33
            - text: قيد المراجعة
            - heading "First Course 527073044" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 525112240":
          - link "قيد المراجعة Automation Course 525112240 Automation course description.":
            - /url: /DRS/ar/trainer/courses/32
            - text: قيد المراجعة
            - heading "Automation Course 525112240" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Custom topic course 522632578":
          - link "قيد المراجعة Custom topic course 522632578 Automation course description.":
            - /url: /DRS/ar/trainer/courses/30
            - text: قيد المراجعة
            - heading "Custom topic course 522632578" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Delete me 518722535":
          - link "قيد المراجعة Delete me 518722535 Automation course description.":
            - /url: /DRS/ar/trainer/courses/29
            - text: قيد المراجعة
            - heading "Delete me 518722535" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 515797169":
          - link "قيد المراجعة Automation Course 515797169 Automation course description.":
            - /url: /DRS/ar/trainer/courses/28
            - text: قيد المراجعة
            - heading "Automation Course 515797169" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Without attachment 514102412":
          - link "قيد المراجعة Without attachment 514102412 Automation course description.":
            - /url: /DRS/ar/trainer/courses/27
            - text: قيد المراجعة
            - heading "Without attachment 514102412" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "With attachment 512481038":
          - link "قيد المراجعة With attachment 512481038 Automation course description.":
            - /url: /DRS/ar/trainer/courses/26
            - text: قيد المراجعة
            - heading "With attachment 512481038" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Diag Course 486135460":
          - link "قيد المراجعة Diag Course 486135460 Automation course description.":
            - /url: /DRS/ar/trainer/courses/19
            - text: قيد المراجعة
            - heading "Diag Course 486135460" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "Automation Course 360257199":
          - link "قيد المراجعة Automation Course 360257199 Automation course description.":
            - /url: /DRS/ar/trainer/courses/18
            - text: قيد المراجعة
            - heading "Automation Course 360257199" [level=3]
            - paragraph: Automation course description.
- region "Notifications alt+T"
- dialog "اضافة كورس":
  - heading "اضافة كورس" [level=2]
  - list "خطوات إضافة الكورس":
    - listitem: المعلومات الأساسية
    - listitem: المميزات
    - listitem: رفع المحاضرة
  - paragraph: صورة الغلاف
  - button "إضافة صورة الغلاف"
  - paragraph: ارفع صورة غلاف الكورس.
  - paragraph: مقدمة الكورس
  - button "رفع الفيديو" [disabled]
  - button "Remove intro-over-50mb.mp4"
  - text: intro-over-50mb.mp4 عنوان الكورس
  - textbox "عنوان الكورس" [invalid]:
    - /placeholder: اكتب عنوان الكورس
  - alert: اكتب عنوان الكورس.
  - text: وصف الكورس
  - textbox "وصف الكورس" [invalid]:
    - /placeholder: اكتب وصفًا مختصرًا للكورس
  - alert: اكتب وصف الكورس.
  - paragraph: مرفقات الكورس
  - button "يمكنك إرفاق صور أو PDF": يمكنك إرفاق صور أو PDFاختياري
  - button "إلغاء"
  - button "التالي"
  - button "إغلاق"
```

# Test source

```ts
  22  | 
  23  | /** Writes a zero-filled file of the given size to the temp folder and returns its path. */
  24  | function tempFile(name, size) {
  25  |   const file = path.join(os.tmpdir(), name);
  26  |   fs.writeFileSync(file, Buffer.alloc(size));
  27  |   return file;
  28  | }
  29  | const COVER_INPUT = 'input[type=file][accept="image/*"]';
  30  | const VIDEO_INPUT = 'input[type=file][accept="video/*"]';
  31  | const ATTACH_INPUT = 'input[type=file][accept="image/*,.pdf"]';
  32  | 
  33  | /** Waits until a failed "التالي" has finished validating: the empty title is flagged. */
  34  | async function nextAndSettle(step1) {
  35  |   await step1.clickNext();
  36  |   await expect(step1.title).toHaveAttribute('aria-invalid', 'true');
  37  | }
  38  | 
  39  | test.describe('Course type selection (primary trainer, read-only)', () => {
  40  |   requireApprovedTrainer(test);
  41  | 
  42  |   for (const type of [
  43  |     { name: 'TR-CRS-002 | Verify selecting educational course type', value: 'educational', choose: (m) => m.educationalType },
  44  |     { name: 'TR-CRS-003 | Verify selecting professional course type', value: 'professional', choose: (m) => m.professionalType },
  45  |   ]) {
  46  |     test(type.name, async ({ approvedTrainerPage: page }) => {
  47  |       // BA CONFIRMATION NEEDED: the Educational and Professional forms are identical in the DOM and show no type
  48  |       // indicator (Q-PR-07), so "the <type> form is displayed" is asserted as "the Step 1 form opens after choosing".
  49  |       const myCourses = new MyCoursesPage(page);
  50  |       await myCourses.goto(env.baseUrl);
  51  |       await myCourses.addCourseButton.click();
  52  |       await expect(myCourses.typeDialog).toBeVisible();
  53  |       await expect(type.choose(myCourses)).toBeVisible();
  54  |       await type.choose(myCourses).click();
  55  |       const step1 = await openedStep1(page);
  56  |       await expect(step1.title).toBeVisible();
  57  |       await expect(step1.description).toBeVisible();
  58  |       await expect(step1.coverButton).toBeVisible();
  59  |       await expect(step1.videoButton).toBeVisible();
  60  |     });
  61  |   }
  62  | });
  63  | 
  64  | /** The Step 1 dialog after the type has been chosen. */
  65  | async function openedStep1(page) {
  66  |   const step1 = new AddCourseDialog(page);
  67  |   await step1.expectOpened();
  68  |   return step1;
  69  | }
  70  | 
  71  | test.describe('Course creation Step 1 and specialty (disposable trainer A, client-side only)', () => {
  72  |   requireRole(test, 'disposableTrainerA', 'none');
  73  | 
  74  |   test('TR-CRS-005 | Verify cover image format and size validation', async ({ disposableTrainerAPage: page }) => {
  75  |     const cases = [
  76  |       { file: fixtureAs('cover.jpg', 'image/jpeg', trainerFiles.cvJpg), valid: true },
  77  |       { file: fixtureAs('cover.jpeg', 'image/jpeg', trainerFiles.cvJpg), valid: true },
  78  |       { file: fixtureAs('cover.png', 'image/png', trainerFiles.photo), valid: true },
  79  |       { file: fixtureAs('cover.pdf', 'application/pdf', trainerFiles.cv), valid: false },
  80  |       { file: inMemoryFile('cover-over-2mb.jpg', 'image/jpeg', 2 * MB + 1), valid: false },
  81  |     ];
  82  |     for (const { file, valid } of cases) {
  83  |       await test.step(`${file.name} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  84  |         const step1 = await openStep1(page, env.baseUrl);
  85  |         await step1.dialog.locator(COVER_INPUT).setInputFiles(file);
  86  |         await page.waitForTimeout(1500);
  87  |         await nextAndSettle(step1);
  88  |         // JPG, JPEG and PNG within 2 MB are accepted (name shown, no cover message); a PDF and a file 1 byte over
  89  |         // 2 MB are rejected (cover still required).
  90  |         if (valid) {
  91  |           await expect.soft(step1.dialog.getByText(file.name), `${file.name} must be accepted`).toBeVisible();
  92  |           await expect.soft(step1.coverRequiredMessage, `${file.name} must clear the cover message`).toHaveCount(0);
  93  |         } else {
  94  |           await expect.soft(step1.dialog.getByText(file.name), `${file.name} must be rejected`).toHaveCount(0);
  95  |           await expect.soft(step1.coverRequiredMessage, `${file.name} must leave the cover required`).toBeVisible();
  96  |         }
  97  |       });
  98  |     }
  99  |   });
  100 | 
  101 |   test('TR-CRS-007 | Verify introduction video format, size and duration', async ({ disposableTrainerAPage: page }) => {
  102 |     // BA CONFIRMATION NEEDED: the sheet fixes MP4/MOV, 50 MB and 2 minutes, but TR-CRS-033 says the limits are
  103 |     // admin-configured and the Figma limit reads "5MP" (CONFLICTS A-06, Q-VR-04). The sheet's expectation is asserted.
  104 |     const cases = [
  105 |       { file: fixtureAs('intro.mp4', 'video/mp4', trainerFiles.video), valid: true },
  106 |       { file: inMemoryFile('intro.pdf', 'application/pdf', 1024), valid: false },
  107 |       // Playwright refuses an in-memory buffer over 50 MB, so the oversized file is written to a temp path first.
  108 |       { file: tempFile('intro-over-50mb.mp4', 50 * MB + 1), valid: false },
  109 |     ];
  110 |     if (crs.overTwoMinuteVideoPath) cases.push({ file: crs.overTwoMinuteVideoPath, valid: false, label: 'over 2:00' });
  111 |     for (const { file, valid, label } of cases) {
  112 |       const name = typeof file === 'string' ? file.split(/[\\/]/).pop() : file.name;
  113 |       await test.step(`${label ?? name} is ${valid ? 'accepted' : 'rejected'}`, async () => {
  114 |         const step1 = await openStep1(page, env.baseUrl);
  115 |         await step1.dialog.locator(VIDEO_INPUT).setInputFiles(file);
  116 |         await page.waitForTimeout(valid ? 8000 : 3000);
  117 |         await nextAndSettle(step1);
  118 |         if (valid) {
  119 |           await expect.soft(step1.dialog.getByText(name)).toBeVisible();
  120 |           await expect.soft(step1.videoRequiredMessage).toHaveCount(0);
  121 |         } else {
> 122 |           await expect.soft(step1.videoRequiredMessage, `${name} must be rejected`).toBeVisible();
      |                                                                                     ^ Error: intro-over-50mb.mp4 must be rejected
  123 |         }
  124 |       });
  125 |     }
  126 |     // The 2:01 duration needs a real MP4 longer than two minutes (DATA_VIDEO_OVER_2_MINUTES_PATH); without it that row is not run.
  127 |     if (!crs.overTwoMinuteVideoPath) test.info().annotations.push({ type: 'data', description: 'Needs DATA: DATA_VIDEO_OVER_2_MINUTES_PATH for the 2:01 row.' });
  128 |   });
  129 | 
  130 |   test('TR-CRS-012 | Verify adding optional course attachments', async ({ disposableTrainerAPage: page }) => {
  131 |     // Without attachments the course can proceed; with valid attachments (PDF and image) they are accepted.
  132 |     let step1 = await openStep1(page, env.baseUrl);
  133 |     await step1.fill({ title: 'Attachment check', description: 'Attachment check description.' });
  134 |     await attachRequiredMedia(step1);
  135 |     await toStep2(page, step1);
  136 |     step1 = await openStep1(page, env.baseUrl);
  137 |     await step1.fill({ title: 'Attachment check', description: 'Attachment check description.' });
  138 |     await attachRequiredMedia(step1);
  139 |     for (const file of [fixtureAs('attachment.pdf', 'application/pdf', trainerFiles.cv), fixtureAs('attachment.png', 'image/png', trainerFiles.photo)]) {
  140 |       await step1.dialog.locator(ATTACH_INPUT).setInputFiles(file);
  141 |       await expect(step1.dialog.getByText(file.name)).toBeVisible({ timeout: 15_000 });
  142 |     }
  143 |     await toStep2(page, step1);
  144 |   });
  145 | 
  146 |   test('TR-CRS-013 | Verify invalid course attachment rejection', async ({ disposableTrainerAPage: page }) => {
  147 |     // BA CONFIRMATION NEEDED: the supported attachment formats and the size limit are not defined (Q-VR-05). Implemented:
  148 |     // unsupported formats (an executable and an archive) are rejected. The oversized row needs the limit.
  149 |     const step1 = await openStep1(page, env.baseUrl);
  150 |     for (const file of [
  151 |       inMemoryFile('attachment.exe', 'application/x-msdownload', 1024),
  152 |       inMemoryFile('attachment.zip', 'application/zip', 1024),
  153 |     ]) {
  154 |       await step1.dialog.locator(ATTACH_INPUT).setInputFiles(file);
  155 |       await page.waitForTimeout(1500);
  156 |       await expect(step1.dialog.getByText(file.name), `${file.name} must be rejected`).toHaveCount(0);
  157 |     }
  158 |   });
  159 | 
  160 |   test('TR-CRS-014 | Verify specialty selection validation', async ({ disposableTrainerAPage: page }) => {
  161 |     // BA CONFIRMATION NEEDED: the sheet says specialty is required; the Figma analysis says optional and the live field
  162 |     // is pre-selected (CONFLICTS A-01, Q-BA-21). Implemented from the sheet: an invalid specialty value (not one of the
  163 |     // approved options) must not let the wizard advance. The hidden native select of the field is set to a value that
  164 |     // is not an option.
  165 |     const step1 = await openStep1(page, env.baseUrl);
  166 |     await step1.fill({ title: 'Specialty check', description: 'Specialty check description.' });
  167 |     await attachRequiredMedia(step1);
  168 |     const step2 = await toStep2(page, step1);
  169 |     await step2.learningTopics.click();
  170 |     await page.getByRole('option').first().click();
  171 |     await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  172 |     await step2.dialog.locator('select').evaluate((el) => {
  173 |       const option = document.createElement('option');
  174 |       option.value = '9999';
  175 |       option.textContent = 'invalid';
  176 |       el.append(option);
  177 |       el.value = '9999';
  178 |       el.dispatchEvent(new Event('change', { bubbles: true }));
  179 |     });
  180 |     await step2.next.click();
  181 |     await expect(step2.dialog.getByRole('textbox', { name: 'عنوان المحاضرة' })).toHaveCount(0, { timeout: 4000 });
  182 |   });
  183 | });
  184 | 
```