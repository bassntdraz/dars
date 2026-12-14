// Bookings of ONE consultation: /ar/trainer/consulting/<id>/bookings (there is no global Bookings page).
// Verified on staging by read-only inspection of the data trainer (2026-11-09):
//   - H1 "الحجوزات"; a back button (aria-label "العودة"); a date-filter button (aria-label "تاريخ الحجز", text "يوم/شهر/سنة")
//     that opens a dialog;
//   - four status filters as buttons with aria-pressed: "قادمة" (default), "حالية", "مكتمل", "ملغي";
//   - a list (ul > li), one row per booking: initials, beneficiary name, a status badge, the time ("04:30 مساءً"),
//     the date ("2026/11/30"), and the booking id; an upcoming row has the buttons "بدء الجلسة" and "إلغاء الحجز".
// This page object NEVER clicks "بدء الجلسة" or "إلغاء الحجز" (a staging change). Only flows/bookings.flow.js does, and
// only for tests tagged @modifies-staging on a disposable trainer.
import { expect } from '@playwright/test';

export const BOOKING_TABS = ['قادمة', 'حالية', 'مكتمل', 'ملغي'];

export class BookingsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'الحجوزات', level: 1 });
    this.dateFilter = page.getByRole('button', { name: 'تاريخ الحجز' });
    this.rows = page.locator('main ul > li');
  }

  /** Opens the bookings list of a consultation by its numeric id. */
  async goto(baseUrl, consultationId) {
    await this.page.goto(`${baseUrl}/ar/trainer/consulting/${consultationId}/bookings`);
    await expect(this.heading).toBeVisible({ timeout: 20_000 });
  }

  tab(label) {
    return this.page.getByRole('button', { name: label, exact: true });
  }

  /** Selects a status filter and waits until it is pressed. */
  async selectTab(label) {
    await this.tab(label).click();
    await expect(this.tab(label)).toHaveAttribute('aria-pressed', 'true');
  }

  /** Row count once the list has finished loading: the list fills in after the page shows, so wait until two reads agree. */
  async settledCount() {
    let last = -1;
    for (let i = 0; i < 20; i += 1) {
      await this.page.waitForTimeout(1200);
      const now = await this.rows.count();
      if (now === last && now >= 0 && i >= 1) return now;
      last = now;
    }
    return last;
  }

  /** The parts of one booking row: name, status badge, time, date, and id. */
  async parse(index = 0) {
    const row = this.rows.nth(index);
    const badge = (await row.locator('[data-slot="badge"]').first().innerText()).trim();
    const spans = (await row.locator('span').allInnerTexts()).map((s) => s.trim()).filter(Boolean);
    const date = spans.find((s) => /^\d{4}\/\d{2}\/\d{2}$/.test(s)) ?? '';
    const time = spans.find((s) => /\d{1,2}:\d{2}/.test(s)) ?? '';
    const id = spans.find((s) => /^\d{5,}$/.test(s)) ?? '';
    const name = spans.find((s) => s && s !== badge && !/^\d/.test(s) && s.length > 2 && s !== time) ?? '';
    return { name, badge, time, date, id };
  }

  startButton(index = 0) {
    return this.rows.nth(index).getByRole('button', { name: 'بدء الجلسة' });
  }

  cancelButton(index = 0) {
    return this.rows.nth(index).getByRole('button', { name: 'إلغاء الحجز' });
  }
}

/** "04:30 مساءً" or "04:30 PM" to minutes since midnight, for comparing with a 24-hour time. */
export function toMinutes(timeText) {
  const m = timeText.match(/(\d{1,2}):(\d{2})/);
  let hours = Number(m[1]);
  const minutes = Number(m[2]);
  const pm = /مساء|PM/i.test(timeText);
  const am = /صباح|AM/i.test(timeText);
  if (pm && hours < 12) hours += 12;
  if (am && hours === 12) hours = 0;
  return hours * 60 + minutes;
}
