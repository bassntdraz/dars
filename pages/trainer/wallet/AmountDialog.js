// Withdraw and top-up amount dialogs. Both open from the wallet page and share one shape:
// a dialog headed "أدخل المبلغ", an amount input (name=amount), a confirm button, and "إغلاق".
// Inspected read-only (2026-11-09). The confirm button is NEVER clicked by this page object: it writes
// a withdrawal request or starts a payment. Withdraw min=0.01, step=0.01, max=balance; top-up min=1, step=1.
export class AmountDialog {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {'withdraw'|'topup'} kind
   */
  constructor(page, kind) {
    this.page = page;
    this.kind = kind;
    this.dialog = page.getByRole('dialog');
    this.heading = this.dialog.getByRole('heading', { name: 'أدخل المبلغ' });
    this.amount = this.dialog.locator('input[name=amount]');
    this.confirm = this.dialog.getByRole('button', { name: kind === 'withdraw' ? 'سحب' : 'شحن الرصيد', exact: true });
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }
}
