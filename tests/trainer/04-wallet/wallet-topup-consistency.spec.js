// Top-up, negative balance, financial consistency, concurrency, and admin cross-role: TR-WAL-056 … 071 and 073 … 076, 078, 079.
// (TR-WAL-072 is in wallet-access.spec.js; TR-WAL-077 is in wallet-earnings.spec.js.)
//
// Accounts: DISPOSABLE trainers A and B change data (@modifies-staging). The DATA trainer is read-only (TR-WAL-065, 078).
// PROVISIONAL, and the comments say so: the payment gateway page (documented "not designed", Q-API-04), the admin screens
// (Q-RP-01), the cancellation dialog, and what a restricted activity looks like (Q-BA-13). A negative balance is created by
// a trainer cancellation fine (needs a booking, DATA B-01) and cannot be created otherwise, so the negative-balance cases
// check the live balance and skip with DATA W-02 when it is not below zero. Verified: the amount dialogs and transaction rows.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env, roleCredentials } from '../../../config/env.js';
import { DashboardPage } from '../../../pages/trainer/dashboard/DashboardPage.js';
import { BookingsPage } from '../../../pages/trainer/bookings/BookingsPage.js';
import { readTransactions, readBalance, readWalletApi, readWalletExact } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { openAmountDialog, submitAmount, amountDialogClosed, withdrawalRows, ensureBankAccount, VALID_HOLDER } from '../../../flows/trainer/wallet/wallet.flow.js';
import { completeGateway, replayGatewayReturn, decideWithdrawal, openAdminWithdrawals, setAdminConfig, openAdminTrainerFinancials } from '../../../flows/trainer/wallet/walletExternal.flow.js';
import { cancelBooking } from '../../../flows/trainer/bookings/bookings.flow.js';
import { currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { validIban } from '../../../test-data/generators/iban.js';
import { needs, walletData, inLastWeekOfMonth } from '../../../test-data/trainer/wallet-data.js';

const sum = (rows) => rows.reduce((total, t) => total + t.amount, 0);
const ids = (rows) => new Set(rows.map((t) => t.id));
const added = (before, after) => after.filter((t) => !ids(before).has(t.id));

/** A top-up through the dialog and the gateway. PROVISIONAL gateway page. Returns the URL the student returned to. */
async function topUp(page, amount, { succeed = true } = {}) {
  const { dialog } = await openAmountDialog(page, env.baseUrl, 'topup');
  await submitAmount(dialog, amount);
  await completeGateway(page, { succeed });
  return page.url();
}

/** Whether a creation activity is open to the trainer: the dashboard "إضافة كورس" shortcut opens a dialog or a page. PROVISIONAL meaning of "restricted". */
async function activityOpen(page) {
  const dashboard = new DashboardPage(page);
  await dashboard.goto(env.baseUrl);
  await dashboard.addCourseShortcut.click();
  return page.getByRole('dialog').first().waitFor({ state: 'visible', timeout: 6000 }).then(() => true, () => false);
}

/** Skips unless the wallet is below zero, and returns the balance. */
async function negative(page) {
  const balance = await readBalance(page, env.baseUrl);
  needs(test, balance < 0, 'W-02', 'a disposable trainer whose wallet balance is negative (a cancellation fine that exceeded the balance)');
  return balance;
}

/** Skips unless the balance is at least the minimum, and returns it. */
async function funded(page, minimum = 1) {
  const balance = await readBalance(page, env.baseUrl);
  needs(test, balance >= minimum, 'W-01', `disposable trainer A with a balance of at least ${minimum} ج.م`);
  return balance;
}

/** One withdrawal request through the dialog; returns how many requests it created. */
async function requestWithdrawal(page, amount) {
  const before = (await withdrawalRows(page, env.baseUrl)).length;
  const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
  await submitAmount(dialog, amount);
  await amountDialogClosed(dialog);
  return (await withdrawalRows(page, env.baseUrl)).length - before;
}

test.describe('Wallet top-up (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'DISPOSABLE-A');

  test('TR-WAL-056 | Verify successful wallet top-up', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Exact balances from the API (the screens round to whole numbers).
    const before = (await readWalletApi(page, env.baseUrl)).balance;
    await topUp(page, 10);
    // The wallet balance increases by the successfully paid amount.
    await expect.poll(async () => (await readWalletApi(page, env.baseUrl)).balance, { timeout: 30_000 }).toBeCloseTo(before + 10, 2);
  });

  test('TR-WAL-057 | Verify preventing wallet update after failed top-up', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const before = await readWalletApi(page, env.baseUrl);
    await topUp(page, 10, { succeed: false });
    // The wallet balance remains unchanged and no transaction is added.
    await page.waitForTimeout(4000);
    const after = await readWalletApi(page, env.baseUrl);
    expect(after.balance).toBeCloseTo(before.balance, 2);
    expect(added(before.transactions, after.transactions)).toEqual([]);
  });

  test('TR-WAL-058 | Verify preventing duplicate top-up credit', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: idempotency of the payment event (Q-API-07). A callback cannot be posted from a browser, so
    // the event is replayed by re-opening the page the gateway returned to.
    const before = (await readWalletApi(page, env.baseUrl)).balance;
    const returnUrl = await topUp(page, 10);
    await replayGatewayReturn(page, returnUrl);
    await replayGatewayReturn(page, returnUrl);
    // The wallet is credited only once.
    await expect.poll(async () => (await readWalletApi(page, env.baseUrl)).balance, { timeout: 30_000 }).toBeCloseTo(before + 10, 2);
  });

  test('TR-WAL-059 | Verify topped-up funds are eligible for withdrawal', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the withdrawal period (Q-BA-05); runs only in the last week of the month.
    test.skip(!inLastWeekOfMonth(), 'Needs DATA W-04: run in the last week of the month (date-dependent case).');
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    await topUp(page, 10);
    // The topped-up funds can be included in the withdrawal amount.
    expect(await requestWithdrawal(page, 10)).toBe(1);
  });

  test('TR-WAL-060 | Verify allowing wallet balance to become negative after a fine', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Needs an upcoming booking on this trainer (DATA B-01). PROVISIONAL cancellation dialog. The fine is applied even when it
    // exceeds the balance (CONFLICTS A-15; the fine amount itself is open, Q-BA-08).
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: an upcoming booking on disposable trainer A.');
    const before = await readTransactions(page, env.baseUrl);
    const balance = sum(before);
    await card.click();
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    await cancelBooking(page, bookings, 'Automation cancellation reason');
    const fines = added(before, await readTransactions(page, env.baseUrl)).filter((t) => t.type === 'غرامة إلغاء استشارة');
    expect(fines).toHaveLength(1);
    // The balance becomes negative without blocking the fine deduction when the fine is larger than the balance.
    expect(await readBalance(page, env.baseUrl)).toBe(balance + fines[0].amount);
    if (balance < Math.abs(fines[0].amount)) expect(await readBalance(page, env.baseUrl)).toBeLessThan(0);
  });
});

test.describe('Negative balance (disposable trainer A, balance below zero)', () => {
  requireRole(test, 'disposableTrainerA', 'W-02');

  test('TR-WAL-061 | Verify restricting trainer activities when wallet balance is negative', async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: which activities are restricted (Q-BA-13). Implemented: creating a course is not available,
    // while the wallet top-up still opens.
    await negative(page);
    expect(await activityOpen(page)).toBe(false);
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'topup');
    await expect(dialog.amount).toBeVisible();
  });

  test('TR-WAL-062 | Verify allowing wallet top-up while trainer is suspended', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const balance = await negative(page);
    await topUp(page, 10);
    // Top-up remains available and the balance increases correctly.
    expect(await readBalance(page, env.baseUrl)).toBe(balance + 10);
  });

  test('TR-WAL-063 | Verify restoring activities after wallet balance is no longer negative', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: Q-BA-13 (which activities return and when).
    const balance = await negative(page);
    await topUp(page, Math.abs(balance));
    expect(await readBalance(page, env.baseUrl)).toBeGreaterThanOrEqual(0);
    // Activities are restored according to the account status rules.
    expect(await activityOpen(page)).toBe(true);
  });

  test('TR-WAL-064 | Verify retaining restrictions when top-up does not clear negative balance', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const balance = await negative(page);
    test.skip(Math.abs(balance) < 2, 'Needs DATA W-02: a negative balance of at least 2 ج.م so a partial top-up is possible.');
    await topUp(page, Math.floor(Math.abs(balance) / 2));
    // The trainer remains restricted while the balance is still negative.
    expect(await readBalance(page, env.baseUrl)).toBeLessThan(0);
    expect(await activityOpen(page)).toBe(false);
  });
});

test.describe('Financial consistency (data trainer, read-only)', () => {
  requireRole(test, 'dataTrainer', 'W-03');

  test('TR-WAL-065 | Verify wallet balance after multiple transaction types', async ({ dataTrainerPage: page }) => {
    const { balance, transactions } = await readWalletExact(page, env.baseUrl);
    const types = new Set(transactions.map((t) => t.type));
    // Earnings, a top-up, fines, and an admin deduction are all present; withdrawals are not (none exist, W-01).
    for (const type of ['أرباح كورس', 'شحن رصيد', 'غرامة إلغاء استشارة', 'خصم رصيد من الإدارة']) expect(types.has(type), type).toBe(true);
    // The balance reflects all completed financial transactions accurately.
    expect(balance).toBeCloseTo(sum(transactions), 2);
  });
});

test.describe('Withdrawal decisions and consistency (disposable trainer A and admin)', () => {
  requireRole(test, ['disposableTrainerA', 'admin'], 'ADM-01, W-01');

  test('TR-WAL-066 | Verify wallet balance after rejected withdrawal', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    const balance = await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'reject' });
    // The balance remains unchanged and the rejected request is recorded (still listed). PROVISIONAL representation.
    expect(await readBalance(page, env.baseUrl)).toBe(balance);
    expect((await withdrawalRows(page, env.baseUrl)).length).toBeGreaterThan(0);
  });

  test('TR-WAL-067 | Verify wallet balance after approved withdrawal', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: when the wallet is debited (Q-BA-35).
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    // The balance reflects the approved withdrawal exactly once.
    expect(await readBalance(page, env.baseUrl)).toBe(balance - 1);
    await page.reload();
    expect(await readBalance(page, env.baseUrl)).toBe(balance - 1);
  });

  test('TR-WAL-068 | Verify recalculating available balance after a new fine', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: how a decision follows the current state after a fine (Q-BA-02, Q-BA-08). Needs a Pending
    // withdrawal, then a fine from cancelling a booking (DATA B-01).
    await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: an upcoming booking on disposable trainer A.');
    const before = await readTransactions(page, env.baseUrl);
    await card.click();
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    await cancelBooking(page, bookings, 'Automation cancellation reason');
    const fine = added(before, await readTransactions(page, env.baseUrl)).find((t) => t.type === 'غرامة إلغاء استشارة');
    // The latest available balance reflects the fine.
    const afterFine = await readBalance(page, env.baseUrl);
    expect(afterFine).toBe(sum(before) + fine.amount);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    // The decision follows the current financial state: the final balance is the post-fine balance minus the amount.
    expect(await readBalance(page, env.baseUrl)).toBe(afterFine - 1);
  });
});

test.describe('Stale and concurrent withdrawal submissions (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'W-01');

  test('TR-WAL-069 | Verify revalidating wallet balance at submission time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A withdrawal can be submitted only in the last week of the month (verified, TR-WAL-038); outside it this case is blocked by the date.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    // Form A opens with a sufficient balance.
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    // Another transaction (a second page of the same trainer) reduces the balance before form A is submitted.
    const other = await page.context().newPage();
    expect(await requestWithdrawal(other, balance - 1)).toBe(1);
    await other.close();
    await submitAmount(dialog, balance);
    // The request is rejected because the amount exceeds the latest available balance.
    expect(await amountDialogClosed(dialog, 5000)).toBe(false);
  });

  test('TR-WAL-070 | Verify revalidating Pending withdrawal status at submission time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A withdrawal can be submitted only in the last week of the month (verified, TR-WAL-038); outside it this case is blocked by the date.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    const other = await page.context().newPage();
    expect(await requestWithdrawal(other, 1)).toBe(1);
    await other.close();
    await submitAmount(dialog, 1);
    await page.waitForTimeout(3000);
    // The duplicate withdrawal request is rejected: only one request exists.
    expect((await withdrawalRows(page, env.baseUrl)).length - before).toBe(1);
  });

  test('TR-WAL-071 | Verify preventing concurrent duplicate withdrawal requests', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A withdrawal can be submitted only in the last week of the month (verified, TR-WAL-038); outside it this case is blocked by the date.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    // BA CONFIRMATION NEEDED: none on the rule; concurrency on staging needs approval (Q-AR-02). Two pages submit at once.
    await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const second = await page.context().newPage();
    const a = await openAmountDialog(page, env.baseUrl, 'withdraw');
    const b = await openAmountDialog(second, env.baseUrl, 'withdraw');
    await a.dialog.amount.fill('1');
    await b.dialog.amount.fill('1');
    await Promise.all([a.dialog.confirm.click(), b.dialog.confirm.click()]);
    await page.waitForTimeout(4000);
    await second.close();
    // Only one Pending withdrawal request is created.
    expect((await withdrawalRows(page, env.baseUrl)).length - before).toBe(1);
  });
});

test.describe('Admin dashboard verification (disposable trainer A and admin)', () => {
  requireRole(test, ['disposableTrainerA', 'admin'], 'ADM-01, W-01');

  test('TR-WAL-073 | Verify displaying trainer withdrawal request in Admin Dashboard', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await openAdminWithdrawals(adminPage);
    // The request appears with the correct trainer, amount, bank details, and status. PROVISIONAL admin list.
    const row = adminPage.locator('tr, li').filter({ hasText: roleCredentials('disposableTrainerA').phone }).first();
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(row).toContainText('1');
    await expect(row).toContainText(VALID_HOLDER);
    await expect(row).toContainText(/قيد|معلق|Pending/i);
  });

  test('TR-WAL-074 | Verify approving a trainer withdrawal request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: when the wallet is debited (Q-BA-35).
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    // The trainer sees Approved status and the corresponding balance update. PROVISIONAL status wording.
    await page.goto(`${env.baseUrl}/ar/trainer/wallet/transactions`);
    await expect(page.locator('main')).toContainText(/مقبول|موافق|تمت|Approved/, { timeout: 30_000 });
    expect(await readBalance(page, env.baseUrl)).toBe(balance - 1);
  });

  test('TR-WAL-075 | Verify rejecting a trainer withdrawal request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    const balance = await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'reject' });
    await page.goto(`${env.baseUrl}/ar/trainer/wallet/transactions`);
    // The trainer sees Rejected status and the wallet balance remains unchanged. PROVISIONAL status wording.
    await expect(page.locator('main')).toContainText(/مرفوض|رفض|Rejected/, { timeout: 30_000 });
    expect(await readBalance(page, env.baseUrl)).toBe(balance);
  });

  test('TR-WAL-076 | Verify applying updated minimum withdrawal amount', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: the default minimum and who edits it (Q-BA-06). The old minimum is DATA_MIN_WITHDRAWAL.
    needs(test, walletData.minWithdrawal, 'W-06', 'DATA_MIN_WITHDRAWAL, the minimum currently configured');
    const oldMinimum = walletData.minWithdrawal;
    const newMinimum = oldMinimum + 5;
    await funded(page, newMinimum);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    await setAdminConfig(adminPage, { label: /الحد الأدنى للسحب/, value: newMinimum });
    // The updated minimum is enforced: the old minimum is now below it and is rejected; the new minimum is accepted.
    expect(await requestWithdrawal(page, oldMinimum)).toBe(0);
    expect(await requestWithdrawal(page, newMinimum)).toBe(1);
    await setAdminConfig(adminPage, { label: /الحد الأدنى للسحب/, value: oldMinimum });
  });

  test('TR-WAL-079 | Verify trainer wallet update after admin financial action', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect(await requestWithdrawal(page, 1)).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    // The trainer opens the wallet and sees the latest approved financial result.
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await page.reload();
    expect(await readBalance(page, env.baseUrl)).toBe(balance - 1);
  });
});

test.describe('Admin views a trainer\'s finances (data trainer, read-only, and admin)', () => {
  requireRole(test, ['dataTrainer', 'admin'], 'ADM-01, W-03');

  test('TR-WAL-078 | Verify admin can view trainer financial transactions', async ({ dataTrainerPage: page, adminPage }) => {
    const transactions = await readTransactions(page, env.baseUrl);
    const balance = await readBalance(page, env.baseUrl);
    await openAdminTrainerFinancials(adminPage, roleCredentials('dataTrainer').phone);
    // The admin sees accurate transaction details and balances. PROVISIONAL admin screen.
    for (const t of transactions.slice(0, 5)) await expect(adminPage.locator('body')).toContainText(t.id, { timeout: 20_000 });
    await expect(adminPage.locator('body')).toContainText(String(balance));
  });
});
