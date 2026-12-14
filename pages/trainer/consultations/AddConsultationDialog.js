// Add / Edit consultation dialogs. Verified on staging by read-only inspection of the data trainer (2026-11-09):
//   - "أضف استشارة" opens a dialog named "أضف استشارة" (it only opens when a schedule is saved);
//   - fields: input[name=title] (no maxlength), the expertise multi-select BUTTON "مجالات خبرتك" (opens a popover dialog
//     with a search box and seven option buttons), input[name=yearsExperience] (min 0), input[name=price] (min 1),
//     textarea[name=about] (maxlength 1000), buttons "إضافة" and "إغلاق";
//   - the edit dialog is named "تعديل الاستشارة" with "حفظ التعديلات" and the same four fields.
// No inline validation message appears on blur, so rejected input is detected by behavior (nothing is created).
// PROVISIONAL: the result of "إضافة" and "حفظ التعديلات" (never pressed during inspection).
import { expect } from '@playwright/test';

export const EXPERTISE = ['تخصص كورس', 'مهنية', 'تعليميه', 'تخصص هندسي', 'تخصص طبي', 'تخصصات اضافي', 'تخصص سابع'];

export class ConsultationDialog {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {'add'|'edit'} mode
   */
  constructor(page, mode = 'add') {
    this.page = page;
    this.mode = mode;
    const name = mode === 'add' ? 'أضف استشارة' : 'تعديل الاستشارة';
    this.dialog = page.getByRole('dialog', { name });
    this.heading = this.dialog.getByRole('heading', { name });
    this.title = this.dialog.locator('input[name="title"]');
    this.expertiseButton = this.dialog.getByRole('button', { name: /مجالات خبرتك/ });
    this.popover = page.locator('[role="dialog"][data-side]');
    this.years = this.dialog.locator('input[name="yearsExperience"]');
    this.price = this.dialog.locator('input[name="price"]');
    this.about = this.dialog.locator('textarea[name="about"]');
    this.submitButton = this.dialog.getByRole('button', { name: mode === 'add' ? 'إضافة' : 'حفظ التعديلات', exact: true });
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }

  async expectOpen() {
    await expect(this.heading).toBeVisible({ timeout: 15_000 });
  }

  /** Opens the expertise popover. */
  async openExpertise() {
    await this.expertiseButton.click();
    await expect(this.popover).toBeVisible();
  }

  /** Clicks one expertise option in the open popover (a second click on the same option is the "duplicate" attempt). */
  async clickExpertise(name) {
    await this.popover.getByRole('button', { name, exact: true }).click();
  }

  /** Selects expertise areas by name and closes the popover. */
  async selectExpertise(names) {
    await this.openExpertise();
    for (const name of names) await this.clickExpertise(name);
    await this.page.keyboard.press('Escape');
  }

  /** The text of the expertise button: it lists the selected areas, comma separated. */
  async expertiseSummary() {
    return (await this.expertiseButton.innerText()).replace(/\s+/g, ' ').trim();
  }

  /**
   * Fills the fields. Undefined values are left alone; use '' to clear a field.
   * @param {{ title?: string, expertise?: string[], years?: string|number, price?: string|number, about?: string }} values
   */
  async fill({ title, expertise, years, price, about }) {
    if (title !== undefined) await this.title.fill(title);
    if (expertise !== undefined && expertise.length) await this.selectExpertise(expertise);
    if (years !== undefined) await this.years.fill(String(years));
    if (price !== undefined) await this.price.fill(String(price));
    if (about !== undefined) await this.about.fill(about);
  }

  /** Presses the submit button ("إضافة" or "حفظ التعديلات"): a staging change when the input is valid. */
  async submit() {
    await this.submitButton.click();
  }
}

/** A complete valid consultation. Pass overrides to change one field. */
export function validConsultation(overrides = {}) {
  return {
    title: `Automation consultation ${Date.now()}`,
    expertise: ['تخصص هندسي'],
    years: 3,
    price: 100,
    about: 'A valid consultation description for the automation suite.',
    ...overrides,
  };
}
