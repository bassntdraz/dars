// Clock-dial time picker used by the consultation schedule ("اختر الوقت" dialog). Client-side only.
// Verified on staging (read-only): the dialog opens from a slot's From/To button; clicking an hour label sets
// the hour; clicking a minute label sets the minutes (labels "05".."55", verified "20"); the last header
// button toggles AM/PM; "تأكيد الموعد" confirms. Minute "00" label is assumed to be two digits (not verified).

export class TimePickerDialog {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.dialog = page.getByRole('dialog');
    this.header = this.dialog.locator('[data-slot=dialog-header]');
    this.period = this.header.getByRole('button').last();
    this.confirm = this.dialog.getByRole('button', { name: 'تأكيد الموعد' });
    this.deleteSlot = this.dialog.getByRole('button', { name: 'حذف موعد' });
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }

  dialLabel(text) {
    return this.dialog.locator('svg text').filter({ hasText: new RegExp(`^${text}$`) }).first();
  }

  /**
   * Sets a time in the already-open dialog and confirms it.
   * @param {{ hour: number, minute: number, period: 'AM'|'PM' }} time
   */
  async pick({ hour, minute, period }) {
    await this.dialLabel(String(hour)).click({ force: true });
    await this.dialLabel(String(minute).padStart(2, '0')).click({ force: true });
    if ((await this.period.innerText()).trim() !== period) await this.period.click();
    await this.confirm.click();
  }
}
