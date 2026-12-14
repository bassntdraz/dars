// Trainer dashboard (/ar/trainer). Verified on staging by read-only inspection of the data trainer (2026-11-09):
//   - H1 "الرئيسية";
//   - section "نظرة عامة" with four stat cards, each a card with a label span and a value paragraph:
//     "عدد المشتركين" (3), "إجمالي أرباح الكورسات" ("600 ج.م"), "إجمالي أرباح الاستشارات" ("114.07 ج.م"),
//     "التقييم" ("4" and "(2 تقييم)"). The stat cards are NOT links: clicking one does not navigate;
//   - section "إجراءات سريعة" with two shortcut buttons, "إضافة كورس" and "إضافة استشارة";
//   - section "الأرباح" with a year selector (role combobox, aria-label "اختيار السنة") and an earnings chart.
import { expect } from '@playwright/test';

export const STAT_LABELS = {
  subscribers: 'عدد المشتركين',
  courseEarnings: 'إجمالي أرباح الكورسات',
  consultationEarnings: 'إجمالي أرباح الاستشارات',
  rating: 'التقييم',
};

export class DashboardPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'الرئيسية', level: 1 });
    this.overview = page.getByRole('heading', { name: 'نظرة عامة', level: 2 });
    this.quickActions = page.getByRole('heading', { name: 'إجراءات سريعة', level: 2 });
    this.earnings = page.getByRole('heading', { name: 'الأرباح', level: 2 });
    this.yearSelector = page.getByRole('combobox', { name: 'اختيار السنة' });
    this.addCourseShortcut = page.getByRole('button', { name: 'إضافة كورس', exact: true });
    this.addConsultationShortcut = page.getByRole('button', { name: 'إضافة استشارة', exact: true });
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer`);
    await expect(this.heading).toBeVisible({ timeout: 20_000 });
    await expect(this.card(STAT_LABELS.rating)).toBeVisible({ timeout: 20_000 });
  }

  /** A stat card by its label. */
  card(label) {
    return this.page.locator('main [data-slot="card"]').filter({ has: this.page.getByText(label, { exact: true }) }).first();
  }

  /** The numeric value of a card (the first number in its value paragraph). */
  async value(label) {
    const text = await this.card(label).locator('p').first().innerText();
    const m = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  }

  /** The number of ratings in brackets on the rating card, for example 2 from "(2 تقييم)". */
  async ratingCount() {
    const text = await this.card(STAT_LABELS.rating).innerText();
    const m = text.match(/\((\d+)/);
    return m ? Number(m[1]) : 0;
  }

  /** All four stat values at once. */
  async snapshot() {
    return {
      subscribers: await this.value(STAT_LABELS.subscribers),
      courseEarnings: await this.value(STAT_LABELS.courseEarnings),
      consultationEarnings: await this.value(STAT_LABELS.consultationEarnings),
      rating: await this.value(STAT_LABELS.rating),
      ratingCount: await this.ratingCount(),
    };
  }
}
