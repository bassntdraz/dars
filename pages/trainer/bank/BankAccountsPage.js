// Trainer bank accounts (/ar/trainer/bank-accounts), reached from Settings → "الحسابات البنكية".
// Inspected read-only (2026-11-09): H1 "الحسابات البنكية", "إضافة حساب بنكي", "الحسابات المسجلة",
// and the empty state "لا توجد حسابات بنكية بعد". The account list has NO rows on this account.
import { expect } from '@playwright/test';

export class BankAccountsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'الحسابات البنكية', level: 1 });
    this.addButton = page.getByRole('button', { name: 'إضافة حساب بنكي' });
    this.registeredHeading = page.getByRole('heading', { name: 'الحسابات المسجلة' });
    this.emptyHeading = page.getByRole('heading', { name: 'لا توجد حسابات بنكية بعد' });
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/bank-accounts`);
    // The page can take longer than the 5 s default to render.
    await expect(this.heading).toBeVisible({ timeout: 45_000 });
  }
}

/**
 * The add-bank dialog. Field-level validation was observed only on blur, where no message appears;
 * messages are expected after the submit button, which this page object never clicks.
 */
export class AddBankDialog {
  constructor(page) {
    this.dialog = page.getByRole('dialog');
    this.heading = this.dialog.getByRole('heading', { name: 'إضافة حساب بنكي' });
    this.accountHolder = this.dialog.locator('input[name=accountHolder]');
    this.bank = this.dialog.locator('select');
    this.iban = this.dialog.locator('input[name=accountNumber]');
    this.submit = this.dialog.getByRole('button', { name: 'إضافة الحساب', exact: true }); // never clicked
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }
}
