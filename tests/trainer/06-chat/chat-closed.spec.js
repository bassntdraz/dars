// Closed conversations: TR-CHAT-015 … TR-CHAT-019.
//
// No closed conversation exists on any account (all six demo conversations are open, Q-PR-19), and the closing and reopening
// rules are not in the source (CONFLICTS A-17, Q-BA-23): what closes a conversation, who may reopen it, and whether
// reopening is allowed at any time. Every test is written in full, finds a closed conversation by its closed message,
// and skips with DATA CH-01 when none exists. BA CONFIRMATION NEEDED for every assertion about reopening.
// PROVISIONAL: the closed message (from 04 section 3, not seen live) and the reopen control label ("إعادة فتح", from the
// sheet's word "Reopen"). Reopening changes data, so 016 to 019 run on disposable trainer A with @modifies-staging.
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { ConversationPage, CLOSED_MESSAGE, conversationIds, findConversation } from '../../../pages/trainer/chat/ConversationPage.js';

const REOPEN = /إعادة فتح|إعادة الفتح|فتح المحادثة|Reopen/;

const isClosed = async (conversation, page) =>
  (await page.getByText(CLOSED_MESSAGE).count()) > 0 || (await conversation.composer.isDisabled().catch(() => false));

/** A closed conversation id on this page's account, or a skip with the data ID. */
async function closedOrSkip(page, predicate = isClosed) {
  const ids = await conversationIds(page, env.baseUrl);
  const id = await findConversation(page, env.baseUrl, ids, predicate);
  test.skip(id === null, 'Needs DATA CH-01: a closed conversation on this account (none of the six conversations is closed).');
  return id;
}

test.describe('Closed conversations: display (primary trainer, read-only)', () => {
  requireApprovedTrainer(test);

  test('TR-CHAT-015 | Verify displaying a closed conversation', async ({ approvedTrainerPage: page }) => {
    const id = await closedOrSkip(page);
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, id);
    // The closed conversation is displayed with its correct status, and sending is not possible.
    await expect(page.getByText(CLOSED_MESSAGE)).toBeVisible();
    await expect(conversation.send).toBeDisabled();
  });
});

test.describe('Closed conversations: reopening (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'CH-01, ACC-DISP');

  test('TR-CHAT-016 | Verify reopening a closed conversation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const id = await closedOrSkip(page);
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, id);
    await page.getByRole('button', { name: REOPEN }).first().click();
    // The conversation becomes available again.
    await expect(page.getByText(CLOSED_MESSAGE)).toHaveCount(0);
    await expect(conversation.composer).toBeEnabled();
  });

  test('TR-CHAT-017 | Verify sending messages after reopening', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const id = await closedOrSkip(page);
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, id);
    await page.getByRole('button', { name: REOPEN }).first().click();
    const text = `Automation after reopen ${Date.now()}`;
    const before = await conversation.messages.count();
    await conversation.sendText(text);
    // The message is sent successfully.
    await expect(conversation.messages).toHaveCount(before + 1);
    expect((await conversation.texts()).at(-1)).toBe(text);
  });

  test('TR-CHAT-018 | Verify reopening a conversation more than once', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Needs a conversation that was ALREADY reopened (a closed one is reopened first here). Implemented: a second reopen,
    // if the control is still offered, creates no duplicate message and no invalid state.
    const id = await closedOrSkip(page);
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, id);
    await page.getByRole('button', { name: REOPEN }).first().click();
    await expect(conversation.composer).toBeEnabled();
    const before = await conversation.messages.count();
    const again = page.getByRole('button', { name: REOPEN });
    if (await again.count()) await again.first().click();
    await page.reload();
    await expect(conversation.composer).toBeEnabled({ timeout: 20_000 });
    await expect(page.getByText(CLOSED_MESSAGE)).toHaveCount(0);
    expect(await conversation.messages.count()).toBe(before);
  });

  test('TR-CHAT-019 | Verify reopening an old closed conversation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: "an extended period" is not defined (Q-BA-23). Implemented with 30 days since the last message.
    const old = async (conversation, p) => {
      if (!(await isClosed(conversation, p))) return false;
      const times = await conversation.times();
      const last = times.at(-1) ?? new Date();
      return Date.now() - last.getTime() > 30 * 24 * 60 * 60 * 1000;
    };
    const id = await closedOrSkip(page, old);
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, id);
    await page.getByRole('button', { name: REOPEN }).first().click();
    // The conversation can be reopened regardless of how long it has been closed.
    await expect(page.getByText(CLOSED_MESSAGE)).toHaveCount(0);
    await expect(conversation.composer).toBeEnabled();
  });
});
