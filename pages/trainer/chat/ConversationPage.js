// One conversation: /ar/trainer/messages/<id>. Verified on staging by read-only inspection (2026-11-09):
//   - a header with a back button, the participant name, and the buttons "كتم الإشعارات" and "حظر" (never clicked here);
//   - messages are blocks div[dir="ltr"], each with a text paragraph (p[dir="auto"]) and a timestamp (span[dir="ltr"],
//     for example "2026/09/01 3:45 م"). An INCOMING message also carries the sender's name in a span without dir;
//     an OUTGOING message has no name span;
//   - the composer: input placeholder "اكتب رسالتك...", buttons "إرفاق صورة" and "إرفاق ملف" (never used here), and
//     "إرسال", disabled while the input is empty.
// The list page (ChatPage.js) shows, for each conversation, the name, a preview, and the time of the FIRST message, not the
// latest one (observed: the preview of c1 is the incoming message while the thread ends with an outgoing reply).
// This page object sends only when a test calls sendText(), and only tests tagged @modifies-staging do.
import { expect } from '@playwright/test';

export class ConversationPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.composer = page.getByPlaceholder('اكتب رسالتك...');
    this.send = page.getByRole('button', { name: 'إرسال', exact: true });
    this.back = page.getByRole('button', { name: 'العودة' });
    this.messages = page.locator('main div[dir="ltr"]:has(p[dir="auto"])');
    this.incoming = this.messages.filter({ has: page.locator('span:not([dir])') });
    this.outgoing = this.messages.filter({ hasNot: page.locator('span:not([dir])') });
    this.attachImage = page.getByRole('button', { name: 'إرفاق صورة' }); // never clicked
    this.attachFile = page.getByRole('button', { name: 'إرفاق ملف' }); // never clicked
  }

  /** Opens a conversation by its id (c1 to c6 on every account seen). */
  async goto(baseUrl, id) {
    await this.page.goto(`${baseUrl}/ar/trainer/messages/${id}`);
    await expect(this.composer).toBeVisible({ timeout: 20_000 });
  }

  /** Message texts, oldest first (document order). */
  texts() {
    return this.messages.locator('p[dir="auto"]').allInnerTexts();
  }

  /** Message timestamps as Date objects, in document order. */
  async times() {
    const raw = await this.messages.locator('span[dir="ltr"]').allInnerTexts();
    return raw.map(parseChatTime);
  }

  /** Types a message and presses "إرسال". A staging change. */
  async sendText(text) {
    await this.composer.fill(text);
    await expect(this.send).toBeEnabled();
    await this.send.click();
  }
}

/** "2026/09/01 3:45 م" (م = PM, ص = AM) to a Date. */
export function parseChatTime(text) {
  const m = text.match(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{1,2}):(\d{2})\s*(ص|م)?/);
  if (!m) return new Date(NaN);
  let hours = Number(m[4]);
  if (m[6] === 'م' && hours < 12) hours += 12;
  if (m[6] === 'ص' && hours === 12) hours = 0;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), hours, Number(m[5]));
}

/** Text shown by a closed conversation (04 section 3, not seen live): the composer is replaced by this message. */
export const CLOSED_MESSAGE = 'لا يمكنك ارسال اي رسالة حاليا لان المحادثة مغلقة';

/** Ids of the conversations in the list (the list buttons carry no href, so each is opened to read its URL). */
export async function conversationIds(page, baseUrl) {
  await page.goto(`${baseUrl}/ar/trainer/messages`);
  const rows = page.locator('button[aria-label^="فتح المحادثة مع"]');
  await expect(rows.first()).toBeVisible({ timeout: 20_000 });
  const count = await rows.count();
  const ids = [];
  for (let i = 0; i < count; i++) {
    await page.goto(`${baseUrl}/ar/trainer/messages`);
    await expect(rows.first()).toBeVisible({ timeout: 20_000 });
    await rows.nth(i).click();
    await expect(page).toHaveURL(/\/messages\/[^/]+$/);
    ids.push(new URL(page.url()).pathname.split('/').pop());
  }
  return ids;
}

/** The first conversation (by id) whose page matches the predicate, or null. Reads only. */
export async function findConversation(page, baseUrl, ids, predicate) {
  for (const id of ids) {
    const conversation = new ConversationPage(page);
    await conversation.goto(baseUrl, id);
    await page.waitForTimeout(1500);
    if (await predicate(conversation, page)) return id;
  }
  return null;
}
