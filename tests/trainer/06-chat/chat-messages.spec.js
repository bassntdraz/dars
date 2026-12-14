// Chat messages: TR-CHAT-004, 005, 006, 009, 010.
//
// Verified markup (ConversationPage.js): message blocks, text, timestamp, composer, and the disabled "إرسال". Read-only cases
// use the primary trainer. The sending cases use disposable trainer A (@modifies-staging).
// Observation to confirm (Q-PR-19): every account shows the SAME six demo conversations, all stamped 2026/09/01, so the
// chat data may be static. The sending tests assert what the thread shows after the send; if the chat is mocked, that is a
// finding about the app, not about the tests. The list preview shows a conversation's FIRST message, not the latest.
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { ConversationPage, conversationIds, findConversation } from '../../../pages/trainer/chat/ConversationPage.js';

const FIRST = 'c1'; // observed: the conversations are c1 to c6 on every account

test.describe('Chat: reading conversations (primary trainer, read-only)', () => {
  requireApprovedTrainer(test);

  test('TR-CHAT-004 | Verify displaying conversation empty state', async ({ approvedTrainerPage: page }) => {
    const ids = await conversationIds(page, env.baseUrl);
    const emptyId = await findConversation(page, env.baseUrl, ids, async (c) => (await c.messages.count()) === 0);
    test.skip(emptyId === null, 'Needs DATA CH-01: a conversation without messages (all six conversations on this account have messages).');
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, emptyId);
    // An appropriate empty conversation state is displayed. The wording is not known (Q-PR-14): no message is listed and
    // the composer is ready.
    await expect(conversation.messages).toHaveCount(0);
    await expect(conversation.composer).toBeVisible();
  });

  test('TR-CHAT-005 | Verify displaying the latest message', async ({ approvedTrainerPage: page }) => {
    const ids = await conversationIds(page, env.baseUrl);
    for (const id of ids) {
      const conversation = new ConversationPage(page);
      await conversation.goto(env.baseUrl, id);
      const times = (await conversation.times()).map((t) => t.getTime());
      expect(times.every((t) => !Number.isNaN(t)), `Conversation ${id} shows readable times`).toBe(true);
      // The latest messages are displayed in the correct order: oldest first, never a newer message above an older one.
      expect(times, `Conversation ${id} is in chronological order`).toEqual([...times].sort((a, b) => a - b));
    }
  });
});

test.describe('Chat: sending messages (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'ACC-DISP');

  test('TR-CHAT-006 | Verify sending a valid text message', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, FIRST);
    const text = `Automation message ${Date.now()}`;
    const before = await conversation.messages.count();
    await conversation.sendText(text);
    // The message appears in the conversation, and the composer is cleared.
    await expect(conversation.messages).toHaveCount(before + 1);
    expect((await conversation.texts()).at(-1)).toBe(text);
    await expect(conversation.composer).toHaveValue('');
  });

  test('TR-CHAT-009 | Verify sending messages containing Arabic and English text', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, FIRST);
    const arabic = `رسالة تجريبية ${Date.now()}`;
    const english = `English test message ${Date.now()}`;
    const before = await conversation.messages.count();
    await conversation.sendText(arabic);
    await expect(conversation.messages).toHaveCount(before + 1);
    await conversation.sendText(english);
    await expect(conversation.messages).toHaveCount(before + 2);
    // Both languages are displayed correctly, unchanged.
    const texts = await conversation.texts();
    expect(texts.slice(-2)).toEqual([arabic, english]);
  });

  test('TR-CHAT-010 | Verify preserving message formatting and special characters', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const conversation = new ConversationPage(page);
    await conversation.goto(env.baseUrl, FIRST);
    const text = `Hello, World! ? ؟ @#$%^&*() "quotes" 100% © ${Date.now()}`;
    const before = await conversation.messages.count();
    await conversation.sendText(text);
    await expect(conversation.messages).toHaveCount(before + 1);
    // Supported characters are displayed without corruption.
    expect((await conversation.texts()).at(-1)).toBe(text);
  });
});
