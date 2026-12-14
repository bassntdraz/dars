# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-step1-validation.spec.js >> Trainer courses: Add Course Step 1 validation >> TR-CRS-010 | Verify course description boundary validation
- Location: tests\trainer\02-courses\courses-step1-validation.spec.js:66:3

# Error details

```
Error: A description of 4 characters must be rejected

expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' })
Expected: "true"
Received: ""
Timeout:  5000ms

Call log:
  - A description of 4 characters must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' })
    13 × locator resolved to <textarea rows="4" id="_r_g_" name="description" placeholder="اكتب وصفًا مختصرًا للكورس" class="w-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed min-h-24 resize-y"></textarea>
       - unexpected value "null"

```

```yaml
- textbox "وصف الكورس":
  - /placeholder: اكتب وصفًا مختصرًا للكورس
  - text: aaaa
```

```
Error: A description of 501 characters must be rejected

expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' })
Expected: "true"
Received: ""
Timeout:  5000ms

Call log:
  - A description of 501 characters must be rejected getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'اضافة كورس' }).getByRole('textbox', { name: 'وصف الكورس' })
    14 × locator resolved to <textarea rows="4" id="_r_g_" name="description" placeholder="اكتب وصفًا مختصرًا للكورس" class="w-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed min-h-24 resize-y"></textarea>
       - unexpected value "null"

```

```yaml
- textbox "وصف الكورس":
  - /placeholder: اكتب وصفًا مختصرًا للكورس
  - text: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

# Test source

```ts
  1  | // "Add course" wizard, Step 1 (المعلومات الأساسية). It is a modal dialog over the My Courses list;
  2  | // the URL does not change. Steps 2 (المميزات) and 3 (رفع المحاضرة) are NOT mapped: they open only after
  3  | // Step 1 passes, which needs a cover image and an intro video upload (not allowed during inspection).
  4  | //
  5  | // All locators below were verified against staging with read-only inspection:
  6  | //  - Text fields are <input name="title"> / <textarea name="description"> with unstable generated ids
  7  | //    (for example "_r_f_"), so they are located by accessible name, never by id.
  8  | //  - A text field that fails validation gets aria-invalid="true" and aria-describedby -> <p role="alert">.
  9  | //  - The cover and video errors have no role or aria hook, so they are matched by their exact text.
  10 | //  - The active wizard step carries aria-current="step".
  11 | import { expect } from '@playwright/test';
  12 | 
  13 | /** Exact validation texts shown for the two upload fields (observed on staging). Change here only. */
  14 | export const COVER_REQUIRED_TEXT = 'ارفع صورة غلاف الكورس.';
  15 | export const VIDEO_REQUIRED_TEXT = 'ارفع فيديو مقدمة الكورس.';
  16 | 
  17 | export class AddCourseDialog {
  18 |   /** @param {import('@playwright/test').Page} page */
  19 |   constructor(page) {
  20 |     this.page = page;
  21 |     this.dialog = page.getByRole('dialog', { name: 'اضافة كورس' });
  22 |     this.steps = this.dialog.getByRole('list', { name: 'خطوات إضافة الكورس' });
  23 |     this.activeStep = this.dialog.locator('[aria-current="step"]');
  24 | 
  25 |     this.coverButton = this.dialog.getByRole('button', { name: 'إضافة صورة الغلاف' });
  26 |     this.videoButton = this.dialog.getByRole('button', { name: 'رفع الفيديو' });
  27 |     this.title = this.dialog.getByRole('textbox', { name: 'عنوان الكورس' });
  28 |     this.description = this.dialog.getByRole('textbox', { name: 'وصف الكورس' });
  29 |     this.attachmentsButton = this.dialog.getByRole('button', { name: 'يمكنك إرفاق صور أو PDF' });
  30 | 
  31 |     this.cancelButton = this.dialog.getByRole('button', { name: 'إلغاء' });
  32 |     this.nextButton = this.dialog.getByRole('button', { name: 'التالي' });
  33 |     this.closeButton = this.dialog.getByRole('button', { name: 'إغلاق' });
  34 | 
  35 |     this.coverRequiredMessage = this.dialog.getByText(COVER_REQUIRED_TEXT, { exact: true });
  36 |     this.videoRequiredMessage = this.dialog.getByText(VIDEO_REQUIRED_TEXT, { exact: true });
  37 |   }
  38 | 
  39 |   async expectOpened() {
  40 |     await expect(this.dialog).toBeVisible();
  41 |     await this.expectOnStep1();
  42 |   }
  43 | 
  44 |   /** Step 1 is the active step: the trainer has not moved past the basic information. */
  45 |   async expectOnStep1() {
  46 |     await expect(this.activeStep).toContainText('المعلومات الأساسية');
  47 |     await expect(this.coverButton).toBeVisible();
  48 |   }
  49 | 
  50 |   /** @param {{ title?: string, description?: string }} values */
  51 |   async fill({ title, description }) {
  52 |     if (title !== undefined) await this.title.fill(title);
  53 |     if (description !== undefined) await this.description.fill(description);
  54 |   }
  55 | 
  56 |   /** Clicks "next". With missing required fields the wizard stays on Step 1. */
  57 |   async clickNext() {
  58 |     await this.nextButton.click();
  59 |   }
  60 | 
  61 |   /**
  62 |    * Clicks "next" and waits until validation has finished, so "not invalid" can be trusted.
  63 |    * The cover image is empty in these tests, so its required message always appears once validation
  64 |    * has run. Use it on a FRESH dialog: a message left from an earlier click would end the wait too soon.
  65 |    */
  66 |   async clickNextAndWaitForValidation() {
  67 |     await this.nextButton.click();
  68 |     await expect(this.coverRequiredMessage).toBeVisible();
  69 |   }
  70 | 
  71 |   /**
  72 |    * The field failed validation: aria-invalid="true" (verified on staging).
  73 |    * @param {import('@playwright/test').Locator} field
  74 |    * @param {string} [message] shown on failure
  75 |    * @param {{ soft?: boolean }} [options] soft = record the failure and continue (for data-driven loops)
  76 |    */
  77 |   async expectFieldInvalid(field, message, { soft = false } = {}) {
> 78 |     await (soft ? expect.soft : expect)(field, message).toHaveAttribute('aria-invalid', 'true');
     |                                                         ^ Error: A description of 501 characters must be rejected
  79 |   }
  80 | 
  81 |   /**
  82 |    * The field passed validation: it is not marked aria-invalid.
  83 |    * @param {import('@playwright/test').Locator} field
  84 |    * @param {string} [message]
  85 |    * @param {{ soft?: boolean }} [options]
  86 |    */
  87 |   async expectFieldValid(field, message, { soft = false } = {}) {
  88 |     await (soft ? expect.soft : expect)(field, message).not.toHaveAttribute('aria-invalid', 'true');
  89 |   }
  90 | }
  91 | 
```