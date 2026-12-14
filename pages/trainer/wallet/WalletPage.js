// Trainer wallet (/ar/trainer/wallet) and transactions (/ar/trainer/wallet/transactions).
// Locators seen in read-only inspection (2026-11-09): H1 "المحفظة", "الرصيد المتاح" with the amount beside it,
// "سحب رصيد" and "شحن رصيد" buttons, "آخر المعاملات", link "عرض الكل". The transactions page shows
// "سجل العمليات" and, when the list is loaded, "لقد وصلت إلى نهاية المعاملات.". Row structure was NOT observed
// (the account has no transactions), so this page object does not parse rows.
import { expect } from '@playwright/test';

export class WalletPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'المحفظة', level: 1 });
    this.availableLabel = page.getByText('الرصيد المتاح', { exact: true });
    this.withdrawButton = page.getByRole('button', { name: 'سحب رصيد', exact: true });
    this.topUpButton = page.getByRole('button', { name: 'شحن رصيد', exact: true });
    this.viewAllLink = page.getByRole('link', { name: 'عرض الكل' });
    this.transactionsHeading = page.getByRole('heading', { name: 'سجل العمليات' });
    this.transactionsEnd = page.getByText('لقد وصلت إلى نهاية المعاملات.');
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/wallet`);
    await expect(this.heading).toBeVisible();
  }

  async gotoTransactions(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/wallet/transactions`);
    await expect(this.transactionsHeading).toBeVisible();
  }

  /** Amount text shown beside the available-balance label, e.g. "0". Parsed from the label's container. */
  async balanceText() {
    return (await this.availableLabel.locator('xpath=..').innerText()).replace(/\s+/g, ' ').trim();
  }
}
