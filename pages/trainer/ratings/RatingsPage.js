// Ratings list of one item (a consultation, and presumably a course): /ar/trainer/consulting/<id>/reviews.
// Verified on staging by read-only inspection of the data trainer (2026-11-09):
//   - H1 "التقييمات";
//   - a summary card (data-variant="elevated") with the average ("4.0"), a label ("ممتاز جدًا"), a star icon whose
//     aria-label reads "4 / 5", and the count in brackets ("(1)");
//   - a list of review cards (ul > li[data-slot="card"]), each with the reviewer name and a star icon
//     (role="img", aria-label "<n> / 5"). No review text was present on the observed review.
// Course ratings were NOT observed (the data trainer's only course is Pending). The same markup is assumed
// for courses and is marked PROVISIONAL wherever a course is used.
import { expect } from '@playwright/test';

export class RatingsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'التقييمات', level: 1 });
    this.summary = page.locator('main [data-slot="card"][data-variant="elevated"]').first();
    this.reviews = page.locator('main ul > li[data-slot="card"]');
  }

  async expectOpen() {
    await expect(this.heading).toBeVisible({ timeout: 20_000 });
  }

  /** Average shown in the summary card, or null when there is no summary (no ratings). */
  async average() {
    if ((await this.summary.count()) === 0) return null;
    const m = (await this.summary.innerText()).match(/\d+(\.\d+)?/);
    return m ? Number(m[0]) : null;
  }

  /** The count shown in brackets in the summary card, or 0. */
  async displayedCount() {
    if ((await this.summary.count()) === 0) return 0;
    const m = (await this.summary.innerText()).match(/\((\d+)\)/);
    return m ? Number(m[1]) : 0;
  }

  /** Star value of each review card (from the aria-label "<n> / 5"). */
  async starValues() {
    const labels = await this.reviews
      .locator('[role="img"][aria-label$="/ 5"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    return labels.map((l) => Number(l.split('/')[0]));
  }

  /** Reviewer name of each review card (the first span in the card). */
  async reviewerNames() {
    return this.reviews.evaluateAll((lis) => lis.map((li) => (li.querySelector('span')?.textContent || '').trim()));
  }
}
