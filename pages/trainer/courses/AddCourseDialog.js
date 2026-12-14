// "Add course" wizard, Step 1 (المعلومات الأساسية). It is a modal dialog over the My Courses list;
// the URL does not change. Steps 2 (المميزات) and 3 (رفع المحاضرة) are NOT mapped: they open only after
// Step 1 passes, which needs a cover image and an intro video upload (not allowed during inspection).
//
// All locators below were verified against staging with read-only inspection:
//  - Text fields are <input name="title"> / <textarea name="description"> with unstable generated ids
//    (for example "_r_f_"), so they are located by accessible name, never by id.
//  - A text field that fails validation gets aria-invalid="true" and aria-describedby -> <p role="alert">.
//  - The cover and video errors have no role or aria hook, so they are matched by their exact text.
//  - The active wizard step carries aria-current="step".
import { expect } from '@playwright/test';

/** Exact validation texts shown for the two upload fields (observed on staging). Change here only. */
export const COVER_REQUIRED_TEXT = 'ارفع صورة غلاف الكورس.';
export const VIDEO_REQUIRED_TEXT = 'ارفع فيديو مقدمة الكورس.';

export class AddCourseDialog {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.dialog = page.getByRole('dialog', { name: 'اضافة كورس' });
    this.steps = this.dialog.getByRole('list', { name: 'خطوات إضافة الكورس' });
    this.activeStep = this.dialog.locator('[aria-current="step"]');

    this.coverButton = this.dialog.getByRole('button', { name: 'إضافة صورة الغلاف' });
    this.videoButton = this.dialog.getByRole('button', { name: 'رفع الفيديو' });
    this.title = this.dialog.getByRole('textbox', { name: 'عنوان الكورس' });
    this.description = this.dialog.getByRole('textbox', { name: 'وصف الكورس' });
    this.attachmentsButton = this.dialog.getByRole('button', { name: 'يمكنك إرفاق صور أو PDF' });

    this.cancelButton = this.dialog.getByRole('button', { name: 'إلغاء' });
    this.nextButton = this.dialog.getByRole('button', { name: 'التالي' });
    this.closeButton = this.dialog.getByRole('button', { name: 'إغلاق' });

    this.coverRequiredMessage = this.dialog.getByText(COVER_REQUIRED_TEXT, { exact: true });
    this.videoRequiredMessage = this.dialog.getByText(VIDEO_REQUIRED_TEXT, { exact: true });
  }

  async expectOpened() {
    await expect(this.dialog).toBeVisible();
    await this.expectOnStep1();
  }

  /** Step 1 is the active step: the trainer has not moved past the basic information. */
  async expectOnStep1() {
    await expect(this.activeStep).toContainText('المعلومات الأساسية');
    await expect(this.coverButton).toBeVisible();
  }

  /** @param {{ title?: string, description?: string }} values */
  async fill({ title, description }) {
    if (title !== undefined) await this.title.fill(title);
    if (description !== undefined) await this.description.fill(description);
  }

  /** Clicks "next". With missing required fields the wizard stays on Step 1. */
  async clickNext() {
    await this.nextButton.click();
  }

  /**
   * Clicks "next" and waits until validation has finished, so "not invalid" can be trusted.
   * The cover image is empty in these tests, so its required message always appears once validation
   * has run. Use it on a FRESH dialog: a message left from an earlier click would end the wait too soon.
   */
  async clickNextAndWaitForValidation() {
    await this.nextButton.click();
    await expect(this.coverRequiredMessage).toBeVisible();
  }

  /**
   * The field failed validation: aria-invalid="true" (verified on staging).
   * @param {import('@playwright/test').Locator} field
   * @param {string} [message] shown on failure
   * @param {{ soft?: boolean }} [options] soft = record the failure and continue (for data-driven loops)
   */
  async expectFieldInvalid(field, message, { soft = false } = {}) {
    await (soft ? expect.soft : expect)(field, message).toHaveAttribute('aria-invalid', 'true');
  }

  /**
   * The field passed validation: it is not marked aria-invalid.
   * @param {import('@playwright/test').Locator} field
   * @param {string} [message]
   * @param {{ soft?: boolean }} [options]
   */
  async expectFieldValid(field, message, { soft = false } = {}) {
    await (soft ? expect.soft : expect)(field, message).not.toHaveAttribute('aria-invalid', 'true');
  }
}
