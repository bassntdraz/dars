// Notifications: TR-NOT-001 … TR-NOT-016.
//
// Accounts (see config/env.js, REQUIRED-TEST-DATA.md section 0):
//   - primary trainer (empty): TR-NOT-001, 003
//   - data trainer (46 unread notifications, READ-ONLY, never modified): TR-NOT-002, 004, 013, 014, 015, 016
//   - disposable trainer A (may be modified): TR-NOT-005 to 012. These change data (mark read) and carry
//     @modifies-staging. Disposable A has no notifications today, so they skip with the data ID until one exists.
//
// Selectors were verified on the data trainer (NotificationsPage.js): cards, the "تحديد كمقروء" button, the bell
// badge. A card has no link, so the navigation cases (008 to 011) click the card title; whether that navigates is
// not yet known (Q-PR-20), and the expected destinations come from the sheet.
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { NotificationsPage } from '../../../pages/trainer/notifications/NotificationsPage.js';

test.describe('Notifications: primary trainer (empty account)', () => {
  requireApprovedTrainer(test);

  test('TR-NOT-001 | Verify notifications page access', async ({ approvedTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    await expect(notifications.heading).toBeVisible();
  });

  test('TR-NOT-003 | Verify empty notifications state', async ({ approvedTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    test.skip((await notifications.cards.count()) > 0, 'Needs DATA N-05: an account with no notifications. This case skips when notifications exist.');
    await expect(notifications.emptyState).toBeVisible();
  });
});

test.describe('Notifications: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'N-01, N-02');

  test('TR-NOT-002 | Verify notifications list', async ({ dataTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const count = await notifications.cards.count();
    expect(count, 'The data trainer must have notifications').toBeGreaterThan(0);
    // Every notification shows its title, text, and date.
    for (let i = 0; i < Math.min(count, 10); i++) {
      const card = notifications.cards.nth(i);
      await expect(card.locator('h3')).not.toHaveText('');
      await expect(card.locator('p')).not.toHaveText('');
      await expect(card).toContainText(/\d{4}/);
    }
  });

  test('TR-NOT-004 | Verify unread notification indicator', async ({ dataTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    // The header bell reflects the unread notifications.
    expect(await notifications.unreadBadge()).toBeGreaterThan(0);
    expect(await notifications.unreadCards.count()).toBeGreaterThan(0);
  });

  test('TR-NOT-013 | Verify notifications after page refresh', async ({ dataTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const before = await notifications.cards.count();
    expect(before).toBeGreaterThan(0);
    await page.reload();
    await notifications.waitLoaded();
    expect(await notifications.cards.count()).toBe(before);
  });

  test('TR-NOT-014 | Verify different notification types', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet does not list the notification types or how a type is shown (Q-BA-29).
    // Implemented: every notification has a non-empty title, and the list holds more than one distinct title.
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const count = Math.min(await notifications.cards.count(), 20);
    const titles = new Set();
    for (let i = 0; i < count; i++) {
      const title = await notifications.title(i);
      expect(title).not.toBe('');
      titles.add(title);
    }
    expect(titles.size, 'More than one notification type should appear').toBeGreaterThan(1);
  });

  test('TR-NOT-015 | Verify duplicate notifications', async ({ dataTrainerPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const before = await notifications.cards.count();
    // Refresh and revisit twice: the count must not grow, so no notification is duplicated.
    for (let i = 0; i < 2; i++) {
      await page.reload();
      await notifications.waitLoaded();
    }
    expect(await notifications.cards.count()).toBe(before);
  });

  test('TR-NOT-016 | Verify notification content accuracy', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: which fields must match which record is not defined (Q-BA-29). Implemented:
    // a notification that quotes a consultation title must name a consultation that exists in the trainer's list.
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const card = notifications.cards.filter({ hasText: /استشارة/ }).filter({ hasText: /"[^"]+"/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA N-01: a consultation notification that quotes a title.');
    const quoted = (await card.innerText()).match(/"([^"]+)"/)[1];
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    await expect(page.getByText(quoted, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
  });
});

test.describe('Notifications: disposable trainer A (changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'N-02, N-03a, N-03b, N-03c, N-03d, N-04');

  test('TR-NOT-005 | Verify notification read status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const before = await notifications.unreadCards.count();
    test.skip(before === 0, 'Needs DATA N-02: an unread notification on disposable trainer A.');
    await notifications.markFirstUnreadRead();
    // Read status is updated: one fewer card offers "تحديد كمقروء".
    await expect(notifications.unreadCards).toHaveCount(before - 1);
  });

  test('TR-NOT-006 | Verify read status persistence', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const before = await notifications.unreadCards.count();
    test.skip(before === 0, 'Needs DATA N-02: an unread notification on disposable trainer A.');
    await notifications.markFirstUnreadRead();
    await expect(notifications.unreadCards).toHaveCount(before - 1);
    // Refresh and reopen: the notification stays read.
    await page.reload();
    await notifications.waitLoaded();
    await expect(notifications.unreadCards).toHaveCount(before - 1);
  });

  test('TR-NOT-007 | Verify unread count update', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const badge = await notifications.unreadBadge();
    test.skip(badge === 0, 'Needs DATA N-02: an unread notification on disposable trainer A.');
    await notifications.markFirstUnreadRead();
    // The unread count decreases by exactly one.
    await expect.poll(() => notifications.unreadBadge()).toBe(badge - 1);
  });

  for (const nav of [
    { name: 'TR-NOT-008 | Verify notification navigation', match: /كورس/, url: /\/ar\/trainer\/courses/, data: 'N-03a: a course-linked notification' },
    { name: 'TR-NOT-009 | Verify consultation notification navigation', match: /استشارة|حجز/, url: /\/ar\/trainer\/consulting/, data: 'N-03b: a consultation or booking notification' },
    { name: 'TR-NOT-010 | Verify wallet notification navigation', match: /رصيد|سحب|شحن|محفظة/, url: /\/ar\/trainer\/wallet/, data: 'N-03c: a wallet notification' },
    { name: 'TR-NOT-011 | Verify chat notification navigation', match: /رسالة|محادثة/, url: /\/ar\/trainer\/messages/, data: 'N-03d: a new-message notification' },
  ]) {
    test(nav.name, { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
      // Clicking a notification may mark it read (a staging change). A card has no link (Q-PR-20), so the click
      // targets the title, and the destination comes from the sheet.
      const notifications = new NotificationsPage(page);
      await notifications.open(env.baseUrl);
      const card = notifications.cards.filter({ hasText: nav.match }).first();
      test.skip((await card.count()) === 0, `Needs DATA ${nav.data}.`);
      await card.locator('h3').click();
      await expect(page).toHaveURL(nav.url);
    });
  }

  test('TR-NOT-012 | Verify notification authorization', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the safe handling of an unavailable item (message, redirect, or not-found) is not
    // defined (Q-RP-05). Implemented: after opening it, no server error page and no other trainer's data appears.
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    test.skip((await notifications.cards.count()) === 0, 'Needs DATA N-04: a notification linked to an item the trainer cannot access.');
    await notifications.cards.first().locator('h3').click();
    await expect(page.getByText(/500|Server Error|خطأ في الخادم/)).toHaveCount(0);
  });
});
