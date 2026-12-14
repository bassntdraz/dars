# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step1-extra.spec.js >> Course creation Step 1 and specialty (disposable trainer A, client-side only) >> TR-CRS-005 | Verify cover image format and size validation
- Location: tests\trainer\02-courses\courses-step1-extra.spec.js:64:3

# Error details

```
Error: cover.pdf must be rejected

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover.pdf')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - cover.pdf must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover.pdf') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover.pdf')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

```
Error: cover.pdf must leave the cover required

expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - cover.pdf must leave the cover required getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true })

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
  - button "إضافة صورة الغلاف" [disabled]
  - button "Remove cover.pdf"
  - text: cover.pdf
  - paragraph: مقدمة الكورس
  - button "رفع الفيديو"
  - paragraph: ارفع فيديو مقدمة الكورس.
  - text: عنوان الكورس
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
Error: cover-over-2mb.jpg must be rejected

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover-over-2mb.jpg')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - cover-over-2mb.jpg must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover-over-2mb.jpg') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('cover-over-2mb.jpg')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

```
Error: cover-over-2mb.jpg must leave the cover required

expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - cover-over-2mb.jpg must leave the cover required getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByText('ارفع صورة غلاف الكورس.', { exact: true })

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
  - button "إضافة صورة الغلاف" [disabled]
  - button "Remove cover-over-2mb.jpg"
  - text: cover-over-2mb.jpg
  - paragraph: مقدمة الكورس
  - button "رفع الفيديو"
  - paragraph: ارفع فيديو مقدمة الكورس.
  - text: عنوان الكورس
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
  1   | // Course creation, Step 1 and the specialty field: TR-CRS-002, 003, 005, 007, 012, 013, 014.
  2   | //
  3   | // Client-side only: every test stops at Step 1 or Step 2 ("التالي" creates no server record, ASM-CRS-03), so none carries
  4   | // a staging tag. Files are attached with setInputFiles (in memory), which bypasses the browser's accept filter: the app's
  5   | // own validation is what is tested. TR-CRS-002 and 003 use the primary trainer (read-only); the others use disposable
  6   | // trainer A so that nothing on a shared account is ever touched.
  7   | // Rejected files are recognized by two signals that were verified for the PNG fixture: an accepted file shows its name in
  8   | // the dialog, and the cover message "ارفع صورة غلاف الكورس." disappears once a cover is accepted.
  9   | // Where a rule is open (A-01, A-06, Q-VR-04, Q-VR-05, Q-PR-07) the test says BA CONFIRMATION NEEDED.
  10  | import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
  11  | import { env } from '../../../config/env.js';
  12  | import { MyCoursesPage } from '../../../pages/trainer/courses/MyCoursesPage.js';
  13  | import { trainerFiles } from '../../../test-data/trainer/profile.js';
  14  | import { fixtureAs, inMemoryFile, openStep1, attachRequiredMedia, toStep2 } from '../../../flows/courseCreate.flow.js';
  15  | import { AddCourseDialog } from '../../../pages/trainer/courses/AddCourseDialog.js';
  16  | import { crs } from '../../../test-data/trainer/courses.records.js';
  17  | 
  18  | const MB = 1024 * 1024;
  19  | const COVER_INPUT = 'input[type=file][accept="image/*"]';
  20  | const VIDEO_INPUT = 'input[type=file][accept="video/*"]';
  21  | const ATTACH_INPUT = 'input[type=file][accept="image/*,.pdf"]';
  22  | 
  23  | /** Waits until a failed "التالي" has finished validating: the empty title is flagged. */
  24  | async function nextAndSettle(step1) {
  25  |   await step1.clickNext();
  26  |   await expect(step1.title).toHaveAttribute('aria-invalid', 'true');
  27  | }
  28  | 
  29  | test.describe('Course type selection (primary trainer, read-only)', () => {
  30  |   requireApprovedTrainer(test);
  31  | 
  32  |   for (const type of [
  33  |     { name: 'TR-CRS-002 | Verify selecting educational course type', value: 'educational', choose: (m) => m.educationalType },
  34  |     { name: 'TR-CRS-003 | Verify selecting professional course type', value: 'professional', choose: (m) => m.professionalType },
  35  |   ]) {
  36  |     test(type.name, async ({ approvedTrainerPage: page }) => {
  37  |       // BA CONFIRMATION NEEDED: the Educational and Professional forms are identical in the DOM and show no type
  38  |       // indicator (Q-PR-07), so "the <type> form is displayed" is asserted as "the Step 1 form opens after choosing".
  39  |       const myCourses = new MyCoursesPage(page);
  40  |       await myCourses.goto(env.baseUrl);
  41  |       await myCourses.addCourseButton.click();
  42  |       await expect(myCourses.typeDialog).toBeVisible();
  43  |       await expect(type.choose(myCourses)).toBeVisible();
  44  |       await type.choose(myCourses).click();
  45  |       const step1 = await openedStep1(page);
  46  |       await expect(step1.title).toBeVisible();
  47  |       await expect(step1.description).toBeVisible();
  48  |       await expect(step1.coverButton).toBeVisible();
  49  |       await expect(step1.videoButton).toBeVisible();
  50  |     });
  51  |   }
  52  | });
  53  | 
  54  | /** The Step 1 dialog after the type has been chosen. */
  55  | async function openedStep1(page) {
  56  |   const step1 = new AddCourseDialog(page);
  57  |   await step1.expectOpened();
  58  |   return step1;
  59  | }
  60  | 
  61  | test.describe('Course creation Step 1 and specialty (disposable trainer A, client-side only)', () => {
  62  |   requireRole(test, 'disposableTrainerA', 'none');
  63  | 
  64  |   test('TR-CRS-005 | Verify cover image format and size validation', async ({ disposableTrainerAPage: page }) => {
  65  |     const cases = [
  66  |       { file: fixtureAs('cover.jpg', 'image/jpeg', trainerFiles.cvJpg), valid: true },
  67  |       { file: fixtureAs('cover.jpeg', 'image/jpeg', trainerFiles.cvJpg), valid: true },
  68  |       { file: fixtureAs('cover.png', 'image/png', trainerFiles.photo), valid: true },
  69  |       { file: fixtureAs('cover.pdf', 'application/pdf', trainerFiles.cv), valid: false },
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
> 85  |           await expect.soft(step1.coverRequiredMessage, `${file.name} must leave the cover required`).toBeVisible();
      |                                                                                                       ^ Error: cover-over-2mb.jpg must leave the cover required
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
  170 |     await expect(step2.dialog.getByRole('textbox', { name: 'عنوان المحاضرة' })).toHaveCount(0, { timeout: 4000 });
  171 |   });
  172 | });
  173 | 
```