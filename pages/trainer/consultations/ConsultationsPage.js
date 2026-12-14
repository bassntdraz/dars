// Trainer Consultations list (/ar/trainer/consulting). Locators verified on staging by read-only inspection
// (2026-11-09). The Add Consultation form is NOT mapped: with no saved schedule, "Add consultation" opens a
// blocking "set your schedule first" dialog instead (see ScheduleRequiredDialog).
import { expect } from '@playwright/test';

export class ConsultationsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'الاستشارات', level: 1 });
    this.addButton = page.getByRole('button', { name: 'أضف استشارة' });
    this.activeFilter = page.getByRole('button', { name: 'نشطة', exact: true });
    this.inactiveFilter = page.getByRole('button', { name: 'غير نشطة', exact: true });
    this.emptyState = page.getByRole('heading', { name: 'لا يوجد استشارات حتى الآن' });
    this.scheduleRequiredDialog = new ScheduleRequiredDialog(page);
  }

  /** Opens the list from the dashboard sidebar button, which is how a trainer reaches it. */
  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/consulting`);
    await expect(this.heading).toBeVisible();
  }
}

/** Dialog shown by "Add consultation" when the trainer has no saved schedule (TR-CON-014). */
export class ScheduleRequiredDialog {
  constructor(page) {
    this.dialog = page.getByRole('dialog');
    this.title = this.dialog.getByRole('heading', { name: 'حدد مواعيد الاستشارة أولاً' });
    this.addScheduleNow = this.dialog.getByRole('button', { name: 'أضف مواعيد الآن' });
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }
}
