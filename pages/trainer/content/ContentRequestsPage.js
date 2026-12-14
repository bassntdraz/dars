// Trainer content-management requests (/ar/trainer/content-management-requests), opened from the sidebar
// "طلبات إدارة المحتوى". Verified on staging by read-only inspection (2026-11-09): H1 "طلبات إدارة المحتوى" and the
// empty state "لا توجد طلبات حتى الآن".
//
// PROVISIONAL: the request row structure, the status labels, and the request detail view were NOT observed
// (this account has no requests). Verify them the first time a request exists on the account.
import { expect } from '@playwright/test';
import { TrainerSidebar } from '../components/TrainerSidebar.js';

export class ContentRequestsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'طلبات إدارة المحتوى', level: 1 });
    this.emptyState = page.getByText('لا توجد طلبات حتى الآن', { exact: false });
    // PROVISIONAL row locator (not observed).
    this.rows = page.locator('main li');
  }

  /** Opens the requests page from the sidebar, the way the trainer reaches it. */
  async open(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer`);
    await new TrainerSidebar(this.page).contentRequests.click();
    await expect(this.page).toHaveURL(/\/ar\/trainer\/content-management-requests/);
    await expect(this.heading).toBeVisible();
  }

  /** Opens the request whose row contains the given text. PROVISIONAL. */
  async openRequest(text) {
    await this.rows.filter({ hasText: text }).first().click();
  }
}
