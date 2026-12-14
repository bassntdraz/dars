// Wallet and bank accounts: TR-WAL-001, 003, 017, 036, 055, 072.
//
// Read-only: no test saves, submits, withdraws, pays, or deletes anything. None carries a staging tag.
// Every locator was seen in read-only inspection (2026-11-09).
//
// Preconditions are checked first; a test skips with a reason when the account is not in the state the case
// needs, and never changes the account to create that state.
//
// TR-WAL-036 is a BUG CANDIDATE, not a confirmed bug: its expected behaviour is taken from the sheet and is not yet confirmed against the source requirements. The sheet says a trainer with no bank account is directed to
// Settings → Bank Accounts when selecting Withdraw. On the live site, with no bank account and a zero balance,
// "سحب رصيد" opens the amount dialog instead. The expectation is the sheet's, unchanged, so it is expected to
// FAIL until the behaviour is confirmed and fixed.
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { TrainerSidebar } from '../../../pages/trainer/components/TrainerSidebar.js';
import { WalletPage } from '../../../pages/trainer/wallet/WalletPage.js';
import { AmountDialog } from '../../../pages/trainer/wallet/AmountDialog.js';
import { BankAccountsPage } from '../../../pages/trainer/bank/BankAccountsPage.js';

test.describe('Trainer wallet: access, balance, and bank account gate', () => {
  requireApprovedTrainer(test);

  test('TR-WAL-001 | Verify accessing trainer wallet', async ({ approvedTrainerPage: page }) => {
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    await expect(wallet.availableLabel).toBeVisible();
    await expect(wallet.withdrawButton).toBeVisible();
    await expect(wallet.topUpButton).toBeVisible();
  });

  test('TR-WAL-003 | Verify displaying zero wallet balance', async ({ approvedTrainerPage: page }) => {
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    const balance = await wallet.balanceText();
    // Precondition: the trainer has no wallet funds. Skips without changing anything when funds exist.
    test.skip(!/(^|\s)0(\s|$)/.test(balance), `Precondition not met: the wallet balance is not zero ("${balance}").`);
    await expect(wallet.availableLabel).toBeVisible();
    expect(balance).toMatch(/(^|\s)0(\s|$)/);
  });

  test('TR-WAL-017 | Verify accessing bank accounts settings', async ({ approvedTrainerPage: page }) => {
    // The sidebar only exists on a loaded trainer page, so open one first (the test otherwise starts on a blank page).
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await new TrainerSidebar(page).settings.click();
    await page.getByRole('link', { name: /^الحسابات البنكية/ }).click();
    const bank = new BankAccountsPage(page);
    await expect(page).toHaveURL(/\/ar\/trainer\/bank-accounts/);
    await expect(bank.heading).toBeVisible();
    await expect(bank.addButton).toBeVisible();
  });

  test('TR-WAL-036 | Verify preventing withdrawal without a bank account', async ({ approvedTrainerPage: page }) => {
    const bank = new BankAccountsPage(page);
    await bank.goto(env.baseUrl);
    // Precondition: the trainer has no saved bank account. Skips without changing anything when one exists.
    const hasNone = await bank.emptyHeading.isVisible();
    test.skip(!hasNone, 'Precondition not met: the trainer already has a saved bank account.');
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    await wallet.withdrawButton.click();
    // The trainer is directed to Settings → Bank Accounts.
    await expect(page).toHaveURL(/\/ar\/trainer\/bank-accounts/);
  });

  test('TR-WAL-055 | Verify accessing wallet top-up', async ({ approvedTrainerPage: page }) => {
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    await wallet.topUpButton.click();
    // The top-up amount form is displayed. Its confirm button is never clicked here (it starts a payment).
    const dialog = new AmountDialog(page, 'topup');
    await expect(dialog.heading).toBeVisible();
    await expect(dialog.amount).toBeVisible();
    await expect(dialog.confirm).toBeVisible();
    await dialog.close.click();
  });

  test('TR-WAL-072 | Verify financial history remains consistent after repeated refreshes', async ({ approvedTrainerPage: page }) => {
    const wallet = new WalletPage(page);
    await wallet.goto(env.baseUrl);
    const balanceBefore = await wallet.balanceText();
    for (let i = 0; i < 3; i++) {
      await page.reload();
      await expect(wallet.availableLabel).toBeVisible();
    }
    // The balance is the same after repeated refreshes.
    expect(await wallet.balanceText()).toBe(balanceBefore);

    await wallet.gotoTransactions(env.baseUrl);
    await expect(wallet.transactionsEnd).toBeVisible();
    const listBefore = await page.locator('main').innerText();
    for (let i = 0; i < 3; i++) {
      await page.reload();
      await expect(wallet.transactionsEnd).toBeVisible();
    }
    // The transaction list is the same after repeated refreshes: nothing is duplicated or changed.
    expect(await page.locator('main').innerText()).toBe(listBefore);
  });
});
