// Chat: TR-CHAT-001, 002, 003, 007, 008.
//
// Read-only. None of these tests sends a message, blocks or mutes a person, or uses an attachment. The composer is
// only typed into (client-side draft) and cleared again. No staging tag is needed.
// Every locator was seen in read-only inspection (2026-11-09).
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { ChatPage } from '../../../pages/trainer/chat/ChatPage.js';

test.describe('Trainer chat: read-only access and composer checks', () => {
  requireApprovedTrainer(test);

  test('TR-CHAT-001 | Verify accessing trainer chat', async ({ approvedTrainerPage: page }) => {
    const chat = new ChatPage(page);
    await chat.goto(page, env.baseUrl);
    await expect(page.getByRole('button', { name: 'المعلمين' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'المساعدين' })).toBeVisible();
    await expect(chat.search).toBeVisible();
  });

  test('TR-CHAT-002 | Verify displaying conversation list', async ({ approvedTrainerPage: page }) => {
    const chat = new ChatPage(page);
    await chat.goto(page, env.baseUrl);
    const names = await chat.participantNames();
    // Several conversations are listed, each with a participant name and a latest message.
    expect(names.length).toBeGreaterThan(1);
    for (const name of names.slice(0, 3)) {
      await expect(page.getByRole('button', { name: `فتح المحادثة مع ${name}`, exact: true })).toBeVisible();
    }
  });

  test('TR-CHAT-003 | Verify opening an existing conversation', async ({ approvedTrainerPage: page }) => {
    const chat = new ChatPage(page);
    await chat.goto(page, env.baseUrl);
    const [first] = await chat.participantNames();
    await chat.open(page, first);
    // The conversation shows its participant and message history, and the composer is available.
    await expect(page.getByText(first, { exact: true }).first()).toBeVisible();
    await expect(chat.composer).toBeVisible();
  });

  test('TR-CHAT-007 | Verify preventing empty messages', async ({ approvedTrainerPage: page }) => {
    const chat = new ChatPage(page);
    await chat.goto(page, env.baseUrl);
    const [first] = await chat.participantNames();
    await chat.open(page, first);
    // The composer is empty: send is disabled, so an empty message cannot be sent. Send is never clicked.
    await expect(chat.composer).toHaveValue('');
    await expect(chat.send).toBeDisabled();
  });

  test('TR-CHAT-008 | Verify handling messages containing spaces only', async ({ approvedTrainerPage: page }) => {
    const chat = new ChatPage(page);
    await chat.goto(page, env.baseUrl);
    const [first] = await chat.participantNames();
    await chat.open(page, first);
    // Spaces only: send stays disabled. The draft is cleared again; send is never clicked.
    await chat.composer.fill('     ');
    await expect(chat.send).toBeDisabled();
    await chat.composer.fill('');
  });
});
