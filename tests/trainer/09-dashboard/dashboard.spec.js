// Dashboard: TR-DASH-001 … TR-DASH-008.
//
// Verified on the data trainer (DashboardPage.js): the stat cards, the shortcuts, and the year selector. Read-only
// cases use the data trainer (never modified), the empty primary trainer, and the empty second trainer. TR-DASH-007
// changes data and uses disposable trainer A; it skips until that account has an upcoming booking (DATA B-01).
// BA CONFIRMATION NEEDED: the dashboard "counting rules" are not defined (Q-BA-30). Where a rule is needed, the
// test asserts a consistency the data supports (course earnings equal the sum of the "أرباح كورس" transactions) and
// says so in its own comment.
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { DashboardPage, STAT_LABELS } from '../../../pages/trainer/dashboard/DashboardPage.js';
import { readTransactions, sumOfType } from '../../../flows/trainer/wallet/walletRead.flow.js';

test.describe('Dashboard: primary trainer (empty account)', () => {
  requireApprovedTrainer(test);

  test('TR-DASH-003 | Verify dashboard empty state', async ({ approvedTrainerPage: page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    // Appropriate empty states: every statistic shows zero, and the rating shows zero ratings.
    // BA CONFIRMATION NEEDED: the approved empty wording (Q-PR-14).
    expect(await dashboard.snapshot()).toEqual({ subscribers: 0, courseEarnings: 0, consultationEarnings: 0, rating: 0, ratingCount: 0 });
  });
});

test.describe('Dashboard: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'D-01');

  test('TR-DASH-001 | Verify dashboard access and layout', async ({ dataTrainerPage: page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    // The dashboard loads and every available section is displayed.
    for (const heading of [dashboard.overview, dashboard.quickActions, dashboard.earnings]) await expect(heading).toBeVisible();
    for (const label of Object.values(STAT_LABELS)) await expect(dashboard.card(label)).toBeVisible();
    await expect(dashboard.yearSelector).toBeVisible();
  });

  test('TR-DASH-002 | Verify dashboard statistics', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: counting rules (Q-BA-30). Implemented: statistics are valid numbers, and the course
    // earnings card equals the sum of the "أرباح كورس" wallet transactions (600 = 3 x 200 on the data trainer).
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    const stats = await dashboard.snapshot();
    for (const value of Object.values(stats)) expect(Number.isNaN(value)).toBe(false);
    expect(Number.isInteger(stats.subscribers)).toBe(true);
    const transactions = await readTransactions(page, env.baseUrl);
    expect(stats.courseEarnings).toBe(sumOfType(transactions, 'أرباح كورس'));
  });

  test('TR-DASH-004 | Verify dashboard navigation', async ({ dataTrainerPage: page }) => {
    const dashboard = new DashboardPage(page);
    for (const [shortcut, destination] of [
      [() => dashboard.addCourseShortcut, /courses/],
      [() => dashboard.addConsultationShortcut, /consulting/],
    ]) {
      await dashboard.goto(env.baseUrl);
      await shortcut().click();
      // Each shortcut opens the correct section: a creation dialog, or the section page itself.
      await expect(async () => {
        const dialogs = await page.getByRole('dialog').count();
        expect(dialogs > 0 || destination.test(page.url())).toBe(true);
      }).toPass({ timeout: 15_000 });
      // The stat cards are not links, so there are no other shortcuts to click.
    }
  });

  test('TR-DASH-005 | Verify dashboard data persistence', async ({ dataTrainerPage: page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    const before = await dashboard.snapshot();
    await page.reload();
    await expect(dashboard.card(STAT_LABELS.rating)).toBeVisible({ timeout: 20_000 });
    // Data remains accurate after a refresh.
    expect(await dashboard.snapshot()).toEqual(before);
  });

  test('TR-DASH-008 | Verify dashboard loading and error states', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: loading and error states are not designed (Q-PR-13); network interception on staging
    // needs approval (Q-AR-02). Implemented: with the API slowed and then blocked, the page frame stays usable and
    // does not crash or show a broken layout.
    const dashboard = new DashboardPage(page);
    const api = /twenty\.namiprotoflio\.com\/api\//;
    await page.route(api, async (route) => { await new Promise((r) => setTimeout(r, 6000)); await route.continue(); });
    await page.goto(`${env.baseUrl}/ar/trainer`);
    await expect(page.getByRole('button', { name: 'الرئيسية', exact: true })).toBeVisible({ timeout: 4000 });
    await expect(dashboard.card(STAT_LABELS.rating)).toBeVisible({ timeout: 30_000 });
    await page.unroute(api);
    await page.route(api, (route) => route.abort());
    await page.reload();
    await expect(page.getByRole('button', { name: 'الرئيسية', exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('body')).not.toContainText(/undefined|NaN|\[object Object\]/);
  });
});

test.describe('Dashboard: isolation between trainers (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'D-01, SEC-01');

  test('TR-DASH-006 | Verify dashboard data isolation', async ({ dataTrainerPage, secondTrainerPage }) => {
    const mine = new DashboardPage(dataTrainerPage);
    const other = new DashboardPage(secondTrainerPage);
    await mine.goto(env.baseUrl);
    await other.goto(env.baseUrl);
    const a = await mine.snapshot();
    const b = await other.snapshot();
    // Only the logged-in trainer's data is displayed: the second trainer sees none of the data trainer's numbers.
    expect(a.courseEarnings).toBeGreaterThan(0);
    expect(b).toEqual({ subscribers: 0, courseEarnings: 0, consultationEarnings: 0, rating: 0, ratingCount: 0 });
  });
});

test.describe('Dashboard: after a status change (changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'B-01');

  test('TR-DASH-007 | Verify dashboard after status changes', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: counting rules (Q-BA-30). Needs an upcoming booking on disposable trainer A. The trainer
    // cancels it (a staging change), then the dashboard is compared with the wallet.
    const dashboard = new DashboardPage(page);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const bookingCard = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await bookingCard.count()) === 0, 'Needs DATA B-01: an upcoming booking on disposable trainer A.');
    await bookingCard.click();
    await page.getByRole('heading', { name: 'الحجوزات', level: 2 }).locator('xpath=..').getByRole('button', { name: 'عرض الكل' }).click();
    await page.getByRole('button', { name: 'إلغاء الحجز' }).first().click();
    await page.getByRole('dialog').getByRole('textbox').fill('Automation cancellation reason');
    await page.getByRole('dialog').getByRole('button', { name: /تأكيد|إلغاء الحجز/ }).last().click();
    await dashboard.goto(env.baseUrl);
    const transactions = await readTransactions(page, env.baseUrl);
    await dashboard.goto(env.baseUrl);
    expect(await dashboard.value(STAT_LABELS.courseEarnings)).toBe(sumOfType(transactions, 'أرباح كورس'));
  });
});
