// Edge cases, wallet, profile, and chat: EDGE-025 … EDGE-037.
//
// The EDGE rows give only a scenario and an expected result. The preconditions below are chosen by the implementer from
// the module context and recorded in each test (Q-AR-07); expected results are the sheet's, unchanged.
// Cases that change data run on DISPOSABLE trainers only (never the primary or data trainer) and carry @modifies-staging.
// EDGE-028 only reads, on the data trainer. Withdrawal cases need a FUNDED disposable trainer (DATA W-01: a balance cannot
// be created by a test without a payment, Q-API-04). Account deletion is IRREVERSIBLE and consumes a disposable account, so
// the deletion cases run only when ALLOW_DISPOSABLE_ACCOUNT_DELETION=true. Network delay needs approval (Q-AR-02).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { validIban } from '../../../test-data/generators/iban.js';
import { readTransactions, readBalance } from '../../../flows/trainer/wallet/walletRead.flow.js';
import {
  ensureBankAccount, openAmountDialog, submitAmount, amountDialogClosed, withdrawalRows, walletState, editBank,
} from '../../../flows/trainer/wallet/wallet.flow.js';
import { openProfile, saveName, freshLoggedIn, deleteOwnAccount } from '../../../flows/trainer/profile/profile.flow.js';
import { submitLogin } from '../../../flows/shared/login.flow.js';
import { ConversationPage, CLOSED_MESSAGE, conversationIds, findConversation } from '../../../pages/trainer/chat/ConversationPage.js';
import { PENDING_WITHDRAWAL_READY, requireDeletionEnabled } from '../../../test-data/trainer/accountScenarios.js';

const API = /twenty\.namiprotoflio\.com\/api\//;
const MODIFIES = { tag: '@modifies-staging' };
const needs = (cond, id, what) => test.skip(!cond, `Needs DATA ${id}: ${what}.`);

/** Disposable trainer A with a balance and a saved bank account; skips when it has no balance. */
async function fundedWithBank(page) {
  const state = await walletState(page, env.baseUrl);
  needs(state.balance > 0, 'W-01', 'a funded disposable trainer A (a balance needs a payment or an admin credit)');
  await ensureBankAccount(page, env.baseUrl, validIban(24));
  return state;
}

test.describe('Edge: wallet (data trainer, read-only)', () => {
  requireRole(test, 'dataTrainer', 'D-01');

  test('EDGE-028 | Refresh or revisit the wallet after a transaction', async ({ dataTrainerPage: page }) => {
    const balance = await readBalance(page, env.baseUrl);
    const before = await readTransactions(page, env.baseUrl);
    for (let i = 0; i < 2; i++) {
      await page.reload();
      await page.waitForTimeout(1500);
    }
    const after = await readTransactions(page, env.baseUrl);
    // The balance and the history stay consistent, and no duplicate transaction appears.
    expect(await readBalance(page, env.baseUrl)).toBe(balance);
    expect(after.map((t) => t.id)).toEqual(before.map((t) => t.id));
    expect(new Set(after.map((t) => t.id)).size).toBe(after.length);
  });
});

test.describe('Edge: withdrawals (funded disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'W-01');

  test('EDGE-025 | Submit withdrawal while wallet balance changes in another browser session', MODIFIES, async ({ disposableTrainerAPage: first }) => {
    // Precondition chosen: tab 2 withdraws the whole balance after tab 1 opened the dialog with the same amount.
    const { balance } = await fundedWithBank(first);
    const { dialog: stale } = await openAmountDialog(first, env.baseUrl, 'withdraw');
    await stale.amount.fill(String(balance));
    const second = await first.context().newPage();
    const { dialog: fresh } = await openAmountDialog(second, env.baseUrl, 'withdraw');
    await submitAmount(fresh, balance);
    await amountDialogClosed(fresh);
    await submitAmount(stale);
    // The request uses the latest available balance and rejects an invalid amount: the stale dialog does not close.
    expect(await amountDialogClosed(stale)).toBe(false);
    await second.close();
  });

  test('EDGE-026 | Submit withdrawal with decimal values or very small amounts', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: decimals and the minimum are not defined (Q-BA-06, Q-BA-07). Implemented: a sub-cent amount is
    // never accepted, whatever the decimal policy.
    await fundedWithBank(page);
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await submitAmount(dialog, '0.005');
    // Amount precision and minimum rules are handled correctly without unexpected rounding.
    expect(await amountDialogClosed(dialog)).toBe(false);
    expect((await withdrawalRows(page, env.baseUrl)).length).toBe(before);
  });

  test('EDGE-027 | Double-click withdrawal or top-up submission', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: a top-up starts a payment, which has no test mode (Q-API-04), so only the withdrawal is pressed twice.
    const { balance } = await fundedWithBank(page);
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await dialog.amount.fill(String(Math.min(balance, 1)));
    await dialog.confirm.click();
    await dialog.confirm.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(5000);
    // Only one financial transaction or request is created.
    expect((await withdrawalRows(page, env.baseUrl)).length - before).toBeLessThanOrEqual(1);
  });

  test('EDGE-029 | Update or delete a bank account used by a pending withdrawal', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // PROVISIONAL edit controls on a saved account. Needs a pending withdrawal on disposable trainer A (DATA W-01).
    needs(PENDING_WITHDRAWAL_READY, 'W-01', 'DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE=true: a pending withdrawal tied to a saved account');
    const before = await withdrawalRows(page, env.baseUrl);
    await page.goto(`${env.baseUrl}/ar/trainer/bank-accounts`);
    await editBank(page, { holder: 'Edge Holder Changed' });
    await page.waitForTimeout(3000);
    const after = await withdrawalRows(page, env.baseUrl);
    // Pending request details remain consistent and are not silently altered.
    expect(after.map((t) => `${t.id}:${t.amount}`)).toEqual(before.map((t) => `${t.id}:${t.amount}`));
  });

  test('EDGE-030 | Open withdrawal page before and after the allowed withdrawal period', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: the "last week" definition and the timezone (Q-BA-05); a test cannot move the server date
    // (Q-API-03). Implemented: today's availability must match "the last 7 days of the month".
    await fundedWithBank(page);
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const inWindow = now.getDate() > lastDay - 7;
    const before = (await withdrawalRows(page, env.baseUrl)).length;
    const { dialog } = await openAmountDialog(page, env.baseUrl, 'withdraw');
    await submitAmount(dialog, 1);
    const accepted = await amountDialogClosed(dialog);
    // Availability and submission behavior reflect the current period.
    expect(accepted).toBe(inWindow);
    if (!inWindow) expect((await withdrawalRows(page, env.baseUrl)).length).toBe(before);
  });
});

test.describe('Edge: profile (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('EDGE-031 | Change profile information while another profile page is open', MODIFIES, async ({ disposableTrainerAPage: first }) => {
    const profileOne = await openProfile(first);
    const original = await profileOne.fullName.inputValue();
    const second = await first.context().newPage();
    const profileTwo = await openProfile(second);
    const changed = `Edge Name ${String(Date.now()).slice(-5)}`;
    await saveName(first, changed);
    await first.waitForTimeout(3000);
    await second.reload();
    await expect(profileTwo.fullName).toBeVisible({ timeout: 20_000 });
    // All pages display the latest data after a refresh.
    await expect(profileTwo.fullName).toHaveValue(changed);
    await saveName(first, original);
    await second.close();
  });
});

test.describe('Edge: account deletion (disposable trainer B, IRREVERSIBLE)', () => {
  test('EDGE-032 | Attempt account deletion more than once or refresh during deletion', MODIFIES, async ({ browser }) => {
    // Pending Decision: deletion is scheduled for 30 days on the live site (A-19, Q-BA-01). Consumes disposable trainer B.
    requireDeletionEnabled(test);
    const { context, page, credentials } = await freshLoggedIn(browser, test, 'disposableTrainerB');
    await deleteOwnAccount(page);
    // No duplicate deletion action: the profile is no longer reachable, and a second login does not reach the home page.
    await page.goto(`${env.baseUrl}/ar/trainer/profile`);
    await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    await submitLogin(page, env.baseUrl, credentials);
    await page.waitForTimeout(8000);
    await expect(page).not.toHaveURL(/\/ar\/trainer\/profile$/);
    await context.close();
  });

  test('EDGE-033 | Access a previously opened protected page after account deletion', MODIFIES, async ({ browser }) => {
    // Pending Decision: A-19 (Q-BA-01). Consumes disposable trainer A; a second tab keeps the wallet open.
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, 'disposableTrainerA');
    const other = await context.newPage();
    await other.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await deleteOwnAccount(page);
    await other.reload();
    // Protected content is no longer accessible.
    await expect(other).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    await context.close();
  });
});

test.describe('Edge: chat (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'CH-01');

  test('EDGE-034 | Send a message repeatedly due to delayed response', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: request delay on staging needs approval (Q-AR-02). Chat shows demo data on every account (Q-PR-19).
    const conversation = new ConversationPage(page);
    const text = `Edge repeat ${Date.now()}`;
    await conversation.goto(env.baseUrl, 'c1');
    await page.route(API, async (route) => { await new Promise((r) => setTimeout(r, 3000)); await route.continue(); });
    await conversation.composer.fill(text);
    await conversation.send.click();
    await conversation.send.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(8000);
    await page.unroute(API);
    await page.reload();
    // No unintended duplicate message is sent.
    expect((await conversation.texts()).filter((t) => t.trim() === text).length).toBeLessThanOrEqual(1);
  });

  test('EDGE-035 | Send a message while conversation status changes', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: what closes a conversation is not defined (Q-BA-23). Needs a closed conversation (DATA CH-01);
    // implemented: a message typed into a closed conversation is not delivered.
    const ids = await conversationIds(page, env.baseUrl);
    const closed = await findConversation(page, env.baseUrl, ids, async (c) => (await c.page.getByText(CLOSED_MESSAGE).count()) > 0);
    needs(closed, 'CH-01', 'a closed conversation');
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, closed);
    const before = (await conversation.texts()).length;
    await conversation.composer.fill('Edge closed message').catch(() => {});
    await conversation.send.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(3000);
    // Message delivery and conversation state remain consistent: nothing was added to the closed conversation.
    expect((await conversation.texts()).length).toBe(before);
  });

  test('EDGE-036 | Open the same conversation in multiple tabs and send messages from both', MODIFIES, async ({ disposableTrainerAPage: first }) => {
    const second = await first.context().newPage();
    const one = new ConversationPage(first);
    const two = new ConversationPage(second);
    const stamp = Date.now();
    await one.goto(env.baseUrl, 'c1');
    await two.goto(env.baseUrl, 'c1');
    await one.sendText(`Edge tab one ${stamp}`);
    await first.waitForTimeout(2000);
    await two.sendText(`Edge tab two ${stamp}`);
    await first.waitForTimeout(2000);
    await first.reload();
    await second.reload();
    // Messages appear in the correct order without losing or duplicating content, in both tabs.
    for (const conversation of [one, two]) {
      const texts = (await conversation.texts()).filter((t) => t.includes(String(stamp)));
      expect(texts).toEqual([`Edge tab one ${stamp}`, `Edge tab two ${stamp}`]);
    }
    await second.close();
  });

  test('EDGE-037 | Open a conversation after its related booking/course becomes unavailable', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: the conversation access rules after an item disappears are not defined (Q-BA-23, Q-BA-24). The six
    // conversations are not tied to a booking or a course (Q-PR-19). Implemented: every conversation still opens cleanly.
    const ids = await conversationIds(page, env.baseUrl);
    for (const id of ids) {
      const conversation = new ConversationPage(page);
      await conversation.goto(env.baseUrl, id);
      // Existing conversation behavior follows the platform's access rules: no error page and the composer or the closed notice.
      await expect(page.locator('body')).not.toContainText(/undefined|NaN|500|خطأ في الخادم/);
      const usable = (await conversation.composer.isVisible()) || (await page.getByText(CLOSED_MESSAGE).count()) > 0;
      expect(usable, `Conversation ${id} must be usable or show the closed notice`).toBe(true);
    }
  });
});
