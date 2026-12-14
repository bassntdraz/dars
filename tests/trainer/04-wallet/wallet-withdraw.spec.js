// Withdrawal requests: TR-WAL-035 and TR-WAL-037 … TR-WAL-054 (TR-WAL-036 is in wallet-access.spec.js).
//
// Submitting a withdrawal creates a request, so these cases run on DISPOSABLE trainer A and carry @modifies-staging when
// they press "سحب". Disposable A is approved and EMPTY (zero balance, no bank account). A case that needs money checks the
// live balance at runtime and skips with DATA W-01 (a funded disposable trainer; a balance needs a top-up payment or an
// admin credit, neither of which a test can create). Cases that need an admin decision are gated on the admin role (the
// admin is documented as a separate app and is not available, Q-RP-01).
// Verified: the withdraw dialog (input name=amount, min 0.01, step 0.01, max = balance; button "سحب"). PROVISIONAL: how a
// request appears in the transaction list (a row whose type mentions "سحب"), the request statuses, and every admin screen.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { readBalance } from '../../../flows/trainer/wallet/walletRead.flow.js';
import {
  openAmountDialog, submitAmount, amountDialogClosed, withdrawalRows, ensureBankAccount,
} from '../../../flows/trainer/wallet/wallet.flow.js';
import { decideWithdrawal, setAdminConfig } from '../../../flows/trainer/wallet/walletExternal.flow.js';
import { validIban } from '../../../test-data/generators/iban.js';
import { needs, walletData, inLastWeekOfMonth } from '../../../test-data/trainer/wallet-data.js';

/** Opens the wallet and returns the live balance, skipping unless it is at least `minimum`. */
async function funded(page, minimum = 1) {
  const balance = await readBalance(page, env.baseUrl);
  needs(test, balance >= minimum, 'W-01', `disposable trainer A with a wallet balance of at least ${minimum} ج.م (a top-up payment or an admin credit)`);
  return balance;
}

/** Opens the withdraw dialog, types an amount, presses "سحب", and reports whether it was accepted and how many requests exist. */
async function requestWithdrawal(page, amount) {
  const before = (await withdrawalRows(page, env.baseUrl)).length;
  const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
  await submitAmount(dialog, amount);
  const accepted = await amountDialogClosed(dialog);
  const after = (await withdrawalRows(page, env.baseUrl)).length;
  return { accepted, created: after - before, before, after };
}

test.describe('Withdrawal form and rules (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'DISPOSABLE-A, W-01');

  test('TR-WAL-035 | Verify accessing withdrawal functionality', async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: what makes a trainer "eligible" is not defined; on the live site the form opens even with
    // a zero balance and no bank account (Q-BA-05, Q-BA-06). Implemented per the sheet: a trainer with a positive balance
    // and a saved bank account opens the withdrawal form.
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await expect(dialog.amount).toBeVisible();
    await expect(dialog.confirm).toBeVisible();
  });

  test('TR-WAL-037 | Verify withdrawal eligibility during the last week of the month', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the definition of "last week" and its timezone (Q-BA-05). Runs only in the last seven days.
    test.skip(!inLastWeekOfMonth(), 'Needs DATA W-04: run in the last week of the month (date-dependent case).');
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, 1);
    // The withdrawal request can proceed when every other condition is met.
    expect(result.accepted).toBe(true);
    expect(result.created).toBe(1);
  });

  test('TR-WAL-038 | Verify preventing withdrawal outside the allowed period', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: Q-BA-05. Runs only OUTSIDE the last seven days of the month.
    test.skip(inLastWeekOfMonth(), 'Needs DATA W-04: run on a day outside the last week of the month (date-dependent case).');
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, 1);
    // A new withdrawal request is not allowed.
    expect(result.created).toBe(0);
  });

  test('TR-WAL-039 | Verify required withdrawal amount validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await submitAmount(dialog);
    // A request cannot be submitted without an amount: the dialog stays open and no request appears.
    expect(await amountDialogClosed(dialog, 4000)).toBe(false);
    expect((await withdrawalRows(page, env.baseUrl)).length).toBe(before);
  });

  test('TR-WAL-040 | Verify rejecting zero and negative withdrawal amounts', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    for (const amount of ['0', '-1']) {
      const result = await requestWithdrawal(page, amount);
      // Only positive withdrawal amounts are accepted.
      expect(result.accepted, `amount ${amount}`).toBe(false);
      expect(result.created, `amount ${amount}`).toBe(0);
    }
  });

  test('TR-WAL-042 | Verify preventing withdrawal exceeding wallet balance', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const balance = await readBalance(page, env.baseUrl);
    const result = await requestWithdrawal(page, balance + 1);
    // The request is rejected (works on an empty account: balance 0, amount 1).
    expect(result.accepted).toBe(false);
    expect(result.created).toBe(0);
  });

  test('TR-WAL-043 | Verify accepting withdrawal equal to wallet balance', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    const balance = await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, balance);
    // The request can be submitted when all other conditions are met (amount = balance).
    expect(result.accepted).toBe(true);
    expect(result.created).toBe(1);
  });

  test('TR-WAL-044 | Verify accepting withdrawal below wallet balance', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, Math.floor(balance / 2));
    expect(result.accepted).toBe(true);
    expect(result.created).toBe(1);
  });

  test('TR-WAL-045 | Verify normalizing leading zeros', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    await funded(page, 100);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, '0100');
    expect(result.accepted).toBe(true);
    // The amount is processed as its numeric value without leading zeros: 100. PROVISIONAL request representation.
    const latest = (await withdrawalRows(page, env.baseUrl))[0];
    expect(Math.abs(latest.amount)).toBe(100);
  });

  test('TR-WAL-046 | Verify rejecting decimal amounts when the supported format is integer-only', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-BA-07): the sheet rejects decimals only "if the amount is configured as an
    // integer". The expected result is NOT changed and decimals are NOT assumed valid. Implemented: when the input is
    // configured for whole numbers (step="1"), 100.5 is rejected; when it allows two decimals the case skips.
    await funded(page, 101);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    const step = await dialog.amount.getAttribute('step');
    test.skip(step !== '1', `The amount input allows decimals (step=${step}); integer-only is not configured (Q-BA-07).`);
    await submitAmount(dialog, '100.5');
    expect(await amountDialogClosed(dialog, 4000)).toBe(false);
  });

  test('TR-WAL-047 | Verify submitting a valid withdrawal request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, 1);
    // A request is created (status Pending: PROVISIONAL, no status is shown in the list).
    expect(result.accepted).toBe(true);
    expect(result.created).toBe(1);
  });

  test('TR-WAL-048 | Verify wallet balance is not deducted when request is submitted', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    const balanceBefore = await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const result = await requestWithdrawal(page, 1);
    expect(result.accepted).toBe(true);
    // The wallet balance remains unchanged while the request is Pending.
    expect(await readBalance(page, env.baseUrl)).toBe(balanceBefore);
  });

  test('TR-WAL-049 | Verify preventing another request while a previous request is Pending', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const first = await requestWithdrawal(page, 1);
    expect(first.accepted).toBe(true);
    // A new request is blocked and the withdrawal action is disabled (the disabled state is asserted when the button is
    // disabled; otherwise the second submit must create nothing).
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    const button = page.getByRole('button', { name: 'سحب رصيد', exact: true });
    if (await button.isDisabled()) return;
    const second = await requestWithdrawal(page, 1);
    expect(second.created).toBe(0);
  });

  test('TR-WAL-054 | Verify preventing duplicate withdrawal submission', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Verified (TR-WAL-038): a new withdrawal is not allowed outside the last week of the month, so a successful submission can only
    // be tested then. Outside it this case is blocked by the date, not failed.
    test.skip(!inLastWeekOfMonth(), 'Blocked by date (DATA W-04): a withdrawal can be submitted only in the last week of the month.');
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await dialog.amount.fill('1');
    // Clicks Submit repeatedly.
    await dialog.confirm.dblclick().catch(() => {});
    await page.waitForTimeout(3000);
    // Only one withdrawal request is created.
    expect((await withdrawalRows(page, env.baseUrl)).length - before).toBeLessThanOrEqual(1);
  });
});

test.describe('Withdrawal rules that need an admin (disposable trainer A and admin)', () => {
  requireRole(test, ['disposableTrainerA', 'admin'], 'ADM-01, W-01');

  test('TR-WAL-041 | Verify enforcing admin-defined minimum withdrawal amount', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: the default minimum and who edits it (Q-BA-06). The minimum comes from DATA_MIN_WITHDRAWAL.
    needs(test, walletData.minWithdrawal, 'W-06', 'DATA_MIN_WITHDRAWAL, the minimum the admin configured');
    const minimum = walletData.minWithdrawal;
    await funded(page, minimum + 1);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    await setAdminConfig(adminPage, { label: /الحد الأدنى للسحب/, value: minimum });
    // Below the minimum is rejected; equal and above are accepted.
    expect((await requestWithdrawal(page, minimum - 1)).created).toBe(0);
    expect((await requestWithdrawal(page, minimum)).created).toBe(1);
  });

  test('TR-WAL-050 | Verify allowing a new request after previous request is rejected', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const balance = await readBalance(page, env.baseUrl);
    expect((await requestWithdrawal(page, 1)).created).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'reject' });
    // A new request can be submitted, with no refund or balance adjustment for the rejected one.
    expect(await readBalance(page, env.baseUrl)).toBe(balance);
    expect((await requestWithdrawal(page, 1)).created).toBe(1);
  });

  test('TR-WAL-051 | Verify handling approved withdrawal request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    // BA CONFIRMATION NEEDED: what "processed" means and when the wallet is debited (Q-BA-35).
    const balance = await funded(page, 2);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect((await requestWithdrawal(page, 1)).created).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    // The balance is updated according to the approved amount.
    expect(await readBalance(page, env.baseUrl)).toBe(balance - 1);
  });

  test('TR-WAL-052 | Verify handling rejected withdrawal request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    const balance = await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect((await requestWithdrawal(page, 1)).created).toBe(1);
    await decideWithdrawal(adminPage, { amount: 1, decision: 'reject' });
    // The request becomes Rejected and the wallet balance remains unchanged. PROVISIONAL status wording.
    await page.goto(`${env.baseUrl}/ar/trainer/wallet/transactions`);
    await expect(page.locator('main')).toContainText(/مرفوض|رفض/, { timeout: 30_000 });
    expect(await readBalance(page, env.baseUrl)).toBe(balance);
  });

  test('TR-WAL-053 | Verify refreshing withdrawal status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, adminPage }) => {
    await funded(page);
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    expect((await requestWithdrawal(page, 1)).created).toBe(1);
    await page.goto(`${env.baseUrl}/ar/trainer/wallet/transactions`);
    const pendingText = await page.locator('main').innerText();
    await decideWithdrawal(adminPage, { amount: 1, decision: 'approve' });
    await page.reload();
    // The latest request status is displayed correctly: the list changed after the admin decision. PROVISIONAL wording.
    await expect(page.locator('main')).not.toHaveText(pendingText, { timeout: 30_000 });
  });
});
