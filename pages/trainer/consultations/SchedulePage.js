// Trainer consultation schedule (/ar/trainer/consulting-appointments). Locators verified on staging by
// read-only inspection (2026-11-09). Validation messages are NOT mapped: the form is novalidate and shows
// nothing until "Save", which writes the schedule to staging (not allowed during inspection).
import { expect } from '@playwright/test';
import { TimePickerDialog } from '../components/TimePickerDialog.js';

export const DAYS = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

export class SchedulePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'مواعيد الاستشارات', level: 1 });
    this.form = page.locator('form').filter({ has: page.locator('input[name="duration"]') });
    this.duration = this.form.locator('input[name="duration"]');
    this.save = this.form.getByRole('button', { name: 'حفظ', exact: true });
    this.addSlot = this.form.getByRole('button', { name: 'إضافة موعد' });
    this.timePicker = new TimePickerDialog(page);
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/consulting-appointments`);
    // The page can take longer than the 5 s default to render (seen as a failure in TR-CON-028).
    await expect(this.heading).toBeVisible({ timeout: 45_000 });
  }

  /** The on/off switch for one weekday, named by the Arabic day name. */
  day(name) {
    return this.page.getByRole('switch', { name, exact: true });
  }

  /** Slot time buttons. Before a time is chosen they read "اختر الوقت من" / "اختر الوقت الى"; afterwards "10:00 AM من". */
  fromButton(index = 0) {
    return this.form.locator('button').filter({ hasText: /من\s*$/ }).nth(index);
  }

  toButton(index = 0) {
    return this.form.locator('button').filter({ hasText: /الى\s*$/ }).nth(index);
  }

  /** Sets one slot's From and To on an enabled day. Client-side only; does not save. */
  async setSlot({ from, to }, index = 0) {
    await this.fromButton(index).click();
    await this.timePicker.pick(from);
    await this.toButton(index).click();
    await this.timePicker.pick(to);
  }
}
