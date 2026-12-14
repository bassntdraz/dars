// Chat across roles: TR-CHAT-011, 012, 013, 014 and 020.
//
// A student and disposable trainer A exchange messages (TR-CHAT-011 to 014, @modifies-staging); TR-CHAT-020 compares two
// trainers read-only. PROVISIONAL: the student chat screens (flows/chatStudent.flow.js). BA CONFIRMATION NEEDED: who may
// start a conversation, and how a student reaches one (Q-BA-24). These tests need an existing conversation between
// disposable trainer A and the student (REQUIRED-TEST-DATA.md CH-02) and skip with that ID otherwise.
// TR-CHAT-020 needs another trainer's conversation id. If chat data is static (every account shows c1 to c6, Q-PR-19),
// there is no foreign id and the test skips with that reason.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { ChatPage } from '../../../pages/trainer/chat/ChatPage.js';
import { ConversationPage, conversationIds } from '../../../pages/trainer/chat/ConversationPage.js';
import { studentOpenConversation, studentSend, studentMessageTexts } from '../../../flows/student/chat/chatStudent.flow.js';
import { TRAINER_A_NAME, STUDENT_NAME } from '../../../test-data/trainer/accountScenarios.js';

const unique = (label) => `Automation ${label} ${Date.now()}`;

/** Opens disposable trainer A's conversation with the student; skips when it does not exist. */
async function openWithStudent(page) {
  const chat = new ChatPage(page);
  await chat.goto(page, env.baseUrl);
  const row = page.getByRole('button', { name: `فتح المحادثة مع ${STUDENT_NAME}`, exact: true });
  test.skip((await row.count()) === 0, 'Needs DATA CH-02: an existing conversation between disposable trainer A and the student.');
  await row.click();
  const conversation = new ConversationPage(page);
  await expect(conversation.composer).toBeVisible({ timeout: 20_000 });
  return conversation;
}

test.describe('Chat between a student and disposable trainer A', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'CH-02, ACC-DISP, ST-01');

  test('TR-CHAT-011 | Verify receiving student messages', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const text = unique('from student');
    await studentOpenConversation(student, env.baseUrl, TRAINER_A_NAME);
    await studentSend(student, text);
    const conversation = await openWithStudent(trainer);
    // The student message appears correctly, as an incoming message.
    await expect.poll(async () => (await conversation.incoming.locator('p[dir="auto"]').allInnerTexts()).includes(text), { timeout: 20_000 }).toBe(true);
  });

  test('TR-CHAT-012 | Verify conversation updates after receiving a new message', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const text = unique('list update');
    const chat = new ChatPage(trainer);
    await chat.goto(trainer, env.baseUrl);
    await studentOpenConversation(student, env.baseUrl, TRAINER_A_NAME);
    await studentSend(student, text);
    await trainer.reload();
    const first = trainer.locator('button[aria-label^="فتح المحادثة مع"]').first();
    // The latest message and the conversation ordering are updated: the student's conversation is on top and shows the text.
    await expect(first).toHaveAttribute('aria-label', `فتح المحادثة مع ${STUDENT_NAME}`, { timeout: 20_000 });
    await expect(first).toContainText(text);
  });

  test('TR-CHAT-013 | Verify message synchronization between trainer and student', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const text = unique('from trainer');
    const conversation = await openWithStudent(trainer);
    await studentOpenConversation(student, env.baseUrl, TRAINER_A_NAME);
    await conversation.sendText(text);
    // The message appears in both accounts.
    await expect(conversation.messages.locator('p[dir="auto"]', { hasText: text })).toHaveCount(1);
    await expect.poll(async () => (await studentMessageTexts(student)).includes(text), { timeout: 30_000 }).toBe(true);
  });

  test('TR-CHAT-014 | Verify preserving message order', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const [one, two, three] = [unique('order 1'), unique('order 2'), unique('order 3')];
    const conversation = await openWithStudent(trainer);
    await studentOpenConversation(student, env.baseUrl, TRAINER_A_NAME);
    await studentSend(student, one);
    await conversation.sendText(two);
    await studentSend(student, three);
    await trainer.reload();
    await expect(conversation.composer).toBeVisible({ timeout: 20_000 });
    // The messages appear in the correct chronological order.
    await expect.poll(async () => {
      const texts = await conversation.texts();
      const at = [one, two, three].map((t) => texts.indexOf(t));
      return at.every((i) => i >= 0) && at[0] < at[1] && at[1] < at[2];
    }, { timeout: 30_000 }).toBe(true);
    const times = (await conversation.times()).map((t) => t.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});

test.describe('Chat: another trainer\'s conversation (read-only)', () => {
  requireRole(test, ['disposableTrainerA', 'secondTrainer'], 'CH-01, SEC-01');

  test('TR-CHAT-020 | Verify handling unauthorized conversation access', async ({ disposableTrainerAPage: mine, secondTrainerPage: theirs }) => {
    const ownIds = await conversationIds(mine, env.baseUrl);
    const theirIds = await conversationIds(theirs, env.baseUrl);
    const foreign = theirIds.filter((id) => !ownIds.includes(id));
    test.skip(foreign.length === 0, 'Needs DATA CH-01: another trainer\'s conversation id that is not one of this trainer\'s own (every account shows c1 to c6, Q-PR-19).');
    // BA CONFIRMATION NEEDED: how an unauthorized open is handled is not defined (Q-RP-05). Implemented: the other
    // trainer's conversation is inaccessible, so its composer and messages are not shown.
    await mine.goto(`${env.baseUrl}/ar/trainer/messages/${foreign[0]}`);
    await mine.waitForTimeout(4000);
    await expect(mine.getByPlaceholder('اكتب رسالتك...')).toHaveCount(0);
    await expect(new ConversationPage(mine).messages).toHaveCount(0);
  });
});
