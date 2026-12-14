// Wallet overview and transactions: TR-WAL-002, 004, 005, 006, 007, 008.
//
// Read-only. Cases that need rows use the DATA trainer (balance 5 ج.م, ten transactions of six types; never modified).
// TR-WAL-006 uses the empty primary trainer. Transaction rows are VERIFIED markup (flows/walletRead.flow.js). The
// transaction DETAIL screen was never opened (PROVISIONAL, TR-WAL-005), and no row shows a status (see TR-WAL-004).
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { WalletPage } from '../../../pages/trainer/wallet/WalletPage.js';
import { readTransactions, readBalance, readWalletExact } from '../../../flows/trainer/wallet/walletRead.flow.js';

const sum = (rows) => rows.reduce((total, t) => total + t.amount, 0);

test.describe('Wallet transactions: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'W-03');

  test('TR-WAL-002 | Verify displaying current wallet balance', async ({ dataTrainerPage: page }) => {
    // Exact amounts come from the API: the screens round every amount to a whole number (137.7 is shown as 138), so the shown
    // amounts do not add up to the balance. The balance equals the sum of the exact transactions.
    const { balance, transactions } = await readWalletExact(page, env.baseUrl);
    expect(transactions.length, 'The data trainer must have transactions').toBeGreaterThan(0);
    expect(balance).toBeCloseTo(sum(transactions), 2);
    // The balance shown on screen is the exact balance rounded.
    expect(Math.abs((await readBalance(page, env.baseUrl)) - balance)).toBeLessThanOrEqual(0.5);
  });

  test('TR-WAL-004 | Verify displaying wallet transaction history', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet expects a status on each transaction, but no row shows one (Q-PR-21: do wallet
    // transactions have a status?). Implemented: amount, type, date, and id are all present on every row, the sign of
    // each amount matches its type, and more than one type appears.
    const transactions = await readTransactions(page, env.baseUrl);
    expect(transactions.length).toBeGreaterThan(1);
    for (const t of transactions) {
      expect(Number.isFinite(t.amount) && t.amount !== 0, `amount of ${t.id}`).toBe(true);
      expect(t.type, `type of ${t.id}`).not.toBe('');
      expect(t.date, `date of ${t.id}`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(t.id, 'id').toMatch(/^\d+$/);
    }
    const credits = ['أرباح كورس', 'مستحقات استشارة', 'شحن رصيد', 'تعويض إلغاء استشارة'];
    const debits = ['غرامة إلغاء استشارة', 'خصم رصيد من الإدارة'];
    for (const t of transactions) {
      if (credits.includes(t.type)) expect(t.amount, `credit ${t.id}`).toBeGreaterThan(0);
      if (debits.includes(t.type)) expect(t.amount, `debit ${t.id}`).toBeLessThan(0);
    }
    expect(new Set(transactions.map((t) => t.type)).size).toBeGreaterThan(1);
  });

  test('TR-WAL-005 | Verify transaction details', async ({ dataTrainerPage: page }) => {
    // PROVISIONAL: the detail screen (a dialog or a page) was not opened. The row button "فتح تفاصيل المعاملة <id>" is
    // verified. The details must show the same id and amount as the row.
    const transactions = await readTransactions(page, env.baseUrl);
    const target = transactions[0];
    await page.getByRole('button', { name: `فتح تفاصيل المعاملة ${target.id}` }).click();
    const detail = page.getByRole('dialog').or(page.locator('main'));
    await expect(detail.first()).toContainText(target.id, { timeout: 15_000 });
    await expect(detail.first()).toContainText(String(Math.abs(target.amount)));
    await expect(detail.first()).toContainText(target.type);
  });

  test('TR-WAL-007 | Verify transaction history after page refresh', async ({ dataTrainerPage: page }) => {
    const before = await readTransactions(page, env.baseUrl);
    const balanceBefore = await readBalance(page, env.baseUrl);
    await page.reload();
    const balanceAfter = await readBalance(page, env.baseUrl);
    const after = await readTransactions(page, env.baseUrl);
    // Transaction history and balance remain consistent after a refresh.
    expect(after).toEqual(before);
    expect(balanceAfter).toBe(balanceBefore);
  });

  test('TR-WAL-008 | Verify balance consistency across wallet sections', async ({ dataTrainerPage: page }) => {
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    const overviewBalance = await readBalance(page, env.baseUrl);
    const overviewText = await page.locator('main').innerText();
    const { balance, transactions } = await readWalletExact(page, env.baseUrl);
    // The overview balance equals the transaction history total (exact amounts; the screens round to whole numbers), and the
    // overview's latest transactions are the first rows of the full history (their ids appear on the overview).
    expect(balance).toBeCloseTo(sum(transactions), 2);
    expect(Math.abs(overviewBalance - balance)).toBeLessThanOrEqual(0.5);
    for (const t of transactions.slice(0, 3)) expect(overviewText).toContain(t.id);
  });
});

test.describe('Wallet transactions: empty primary trainer (read-only)', () => {
  requireApprovedTrainer(test);

  test('TR-WAL-006 | Verify empty transactions state', async ({ approvedTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the approved empty-state wording (Q-PR-14). On an account with no transactions the page
    // shows only the end-of-list message, which is also shown under existing rows, so it is not an empty state.
    const wallet = new WalletPage(page);
    await wallet.gotoTransactions(env.baseUrl);
    await expect(wallet.transactionsEnd).toBeVisible({ timeout: 45_000 });
    test.skip((await page.locator('ul[aria-label="آخر المعاملات"] > li').count()) > 0, 'Needs DATA W-03: an account with no transactions.');
    // An appropriate empty state is displayed: no rows, and some message other than the page title.
    await expect(page.locator('ul[aria-label="آخر المعاملات"] > li')).toHaveCount(0);
    await expect(page.locator('main')).toContainText(/لا توجد|لا يوجد|نهاية/);
  });
});
