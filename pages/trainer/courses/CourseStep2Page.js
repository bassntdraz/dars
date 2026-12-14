// Add Course, Step 2 (المميزات). Locators verified on staging by read-only inspection (2026-11-09).
// Reached only from Step 1, and the wizard stays inside a modal dialog named "اضافة كورس".
import { expect } from '@playwright/test';

export class CourseStep2Page {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} dialog the "اضافة كورس" dialog
   */
  constructor(page, dialog) {
    this.page = page;
    this.dialog = dialog;
    this.specialty = dialog.getByRole('combobox', { name: 'التخصص' });
    this.requirements = dialog.getByRole('textbox', { name: 'متطلبات الكورس اختياري' });
    this.outcomes = dialog.getByRole('textbox', { name: 'مخرجات الكورس اختياري' });
    this.learningTopics = dialog.getByRole('combobox', { name: 'ماذا سنتعلم' });
    this.lectureCount = dialog.getByRole('spinbutton', { name: 'عدد المحاضرات' });
    this.totalDuration = dialog.getByRole('spinbutton', { name: 'المدة الإجمالية' });
    this.price = dialog.getByRole('spinbutton', { name: 'سعر الكورس' });
    this.previous = dialog.getByRole('button', { name: 'السابق' });
    this.next = dialog.getByRole('button', { name: 'التالي' });
    // Step 3 marker, used to tell whether Next advanced.
    this.step3Marker = dialog.getByRole('textbox', { name: 'عنوان المحاضرة' });
  }

  /** Step 2 is showing: its requirements field and specialty are visible. */
  async expectOpened() {
    await expect(this.requirements).toBeVisible();
    await expect(this.specialty).toBeVisible();
  }

  /**
   * Picks the specialty and one learning topic. Both are needed before Next can pass.
   * Client-side only: nothing is saved.
   */
  async chooseRequiredDefaults(page) {
    await this.specialty.click();
    await page.getByRole('option', { name: 'تخصص هندسي', exact: true }).click();
    await this.learningTopics.click();
    await page.getByRole('option').first().click();
  }

  /**
   * Fills the numeric fields. Undefined leaves a field alone.
   * @param {{ lectures?: string, duration?: string, price?: string }} values
   */
  async fillNumbers({ lectures, duration, price }) {
    if (lectures !== undefined) await this.lectureCount.fill(lectures);
    if (duration !== undefined) await this.totalDuration.fill(duration);
    if (price !== undefined) await this.price.fill(price);
  }

  /** Clicks Next. Returns true when the wizard advanced to Step 3. */
  async clickNextAndCheckAdvanced() {
    await this.next.click();
    // Step 3 has its own field; wait briefly so the result is not read too early.
    await this.page.waitForTimeout(600);
    return this.step3Marker.count().then((n) => n > 0);
  }

  /** Number of inputs flagged aria-invalid inside the dialog. */
  async invalidCount() {
    return this.dialog.locator('[aria-invalid="true"]').count();
  }
}
