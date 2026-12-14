// Trainer notifications (/ar/trainer/notifications), opened from the header bell.
// Verified on staging by read-only inspection of the data trainer (2026-11-09):
//   - the bell is a button whose only text is the unread count (for example "46"), with no label text;
//   - the page loads slowly: a status card "جارٍ التحميل" is shown until the cards arrive (about 10 s);
//   - each notification is a card ([data-slot="card"]) with an h3 title, a p text, and a date;
//   - an UNREAD card has a button "تحديد كمقروء"; every card has a delete button (aria-label "حذف");
//   - a card has no link: clicking the card is not known to navigate anywhere;
//   - the page header has "تحديد كمقروء" for all ("تحديد الكل كمقروء") and "حذف الكل".
// The empty state (an account with no notifications) is the h3 "لا توجد إشعارات حتى الآن.".
//
// This page object never clicks a delete button or "حذف الكل". Marking as read is a write: only tests tagged
// @modifies-staging call markRead(), and only on a disposable trainer.
import { expect } from '@playwright/test';

export class NotificationsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    // Verified: exactly one header button matches the name "الإشعارات" (with or without a count after it).
    this.bell = page.getByRole('button', { name: /الإشعارات/ });
    this.heading = page.getByRole('heading', { name: 'الإشعارات', level: 1 });
    this.loading = page.getByText('جارٍ التحميل');
    this.emptyState = page.getByRole('heading', { name: 'لا توجد إشعارات حتى الآن.' });
    this.markAllRead = page.getByRole('button', { name: 'تحديد الكل كمقروء', exact: true });
    this.deleteAll = page.getByRole('button', { name: 'حذف الكل', exact: true }); // never clicked
    // A notification card: has a title (h3) and is not the loading or empty status card.
    this.cards = page.locator('main [data-slot="card"]:not([role="status"])');
    this.unreadCards = this.cards.filter({ has: page.getByRole('button', { name: 'تحديد كمقروء' }) });
  }

  /** Opens notifications from the header bell, the way the trainer reaches it, and waits for the list to load. */
  async open(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer`);
    await this.bell.first().click();
    await expect(this.page).toHaveURL(/\/ar\/trainer\/notifications/);
    await expect(this.heading).toBeVisible();
    await this.waitLoaded();
  }

  /** Waits for the "loading" status card to disappear (the list can take about 10 seconds). */
  async waitLoaded() {
    await expect(this.loading).toBeHidden({ timeout: 45_000 });
  }

  /** Unread count shown by the header bell, or 0 when there is no badge. */
  async unreadBadge() {
    const text = await this.bell.first().innerText();
    const match = text.match(/\d+/);
    return match ? Number(match[0]) : 0;
  }

  /** Title (h3) of a card by index. */
  async title(index = 0) {
    return (await this.cards.nth(index).locator('h3').innerText()).trim();
  }

  /** Marks the first unread card as read. A staging change: only for disposable trainers. */
  async markFirstUnreadRead() {
    await this.unreadCards.first().getByRole('button', { name: 'تحديد كمقروء' }).click();
  }
}
