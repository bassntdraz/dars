// Trainer messages (/ar/trainer/messages). Locators verified on staging by read-only inspection (2026-11-09).
// The list shows tabs "المعلمين", "المساعدين", "المجموعات" with counts, the search field "البحث في الرسائل", and one
// row per conversation: a button named "فتح المحادثة مع <name>". A conversation opens at /ar/trainer/messages/<id>.
// The composer (placeholder "اكتب رسالتك...") has a disabled "إرسال" button while it is empty or spaces only.
//
// This page object NEVER clicks "إرسال" (sends a message), "حظر" (block), "كتم الإشعارات" (mute), or the
// attachment buttons ("إرفاق صورة", "إرفاق ملف"). Typing into the composer is client-side only.
import { expect } from '@playwright/test';

export class ChatPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.conversationRows = page.locator('button[aria-label^="فتح المحادثة مع"]');
    this.search = page.getByRole('searchbox', { name: 'البحث في الرسائل' });
    this.composer = page.getByPlaceholder('اكتب رسالتك...');
    this.send = page.getByRole('button', { name: 'إرسال', exact: true });
  }

  /** Opens the messages page from the header "الرسائل" button, the way the trainer reaches it. */
  async goto(page, baseUrl) {
    await page.goto(`${baseUrl}/ar/trainer`);
    await page.getByRole('button', { name: 'الرسائل', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/trainer\/messages/);
    await expect(this.conversationRows.first()).toBeVisible({ timeout: 15_000 });
  }

  /** Opens the conversation with the given participant name. */
  async open(page, participantName) {
    await page.getByRole('button', { name: `فتح المحادثة مع ${participantName}`, exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/trainer\/messages\/[^/]+$/);
    await expect(this.composer).toBeVisible();
  }

  /** Names shown in the conversation list (from each row's aria-label). */
  async participantNames() {
    const labels = await this.conversationRows.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')));
    return labels.map((l) => l.replace('فتح المحادثة مع ', ''));
  }
}
