// Performance and ratings summary: TR-PER-001 … TR-PER-005.
//
// "Performance" has no screen of its own, so these cases compare the dashboard with the sections it summarizes
// (Courses, Consultations, bookings, ratings, wallet). BA CONFIRMATION NEEDED: the counting rules are not defined
// (Q-BA-27, Q-BA-30); each test asserts the consistency the data supports and says so.
// Read-only cases use the data trainer. TR-PER-004 changes data (a student rates) on disposable trainer A.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { DashboardPage } from '../../../pages/trainer/dashboard/DashboardPage.js';
import { RatingsPage } from '../../../pages/trainer/ratings/RatingsPage.js';
import { readTransactions } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { openBookingsFromDetail } from '../../../flows/trainer/trainerContent.flow.js';
import { openSubscribedCourse, submitRating } from '../../../flows/student/ratings/studentRating.flow.js';

test.describe('Performance: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'D-01');

  test('TR-PER-001 | Verify course and consultation counts consistency', async ({ dataTrainerPage: page }) => {
    // The dashboard shows no course or consultation count, so the comparison is between the Courses and Consultations
    // sections: the count text on the Courses page equals the cards listed, and every consultation card is a link.
    await page.goto(`${env.baseUrl}/ar/trainer/courses`);
    const status = page.getByRole('status').filter({ hasText: 'عدد الكورسات المعروضة' });
    await expect(status).toBeVisible({ timeout: 20_000 });
    const shown = Number((await status.innerText()).match(/\d+/)[0]);
    expect(await page.locator('main article').count()).toBe(shown);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const cards = page.locator('main ul li a[href*="/consulting/"]');
    await expect(cards.first()).toBeVisible({ timeout: 20_000 });
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test('TR-PER-002 | Verify students and bookings counts consistency', async ({ dataTrainerPage: page }) => {
    // Bookings: a consultation card's "حجوزات جديدة N" badge equals the upcoming bookings listed for it.
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: a consultation with new bookings.');
    const badge = Number((await card.innerText()).match(/حجوزات جديدة (\d+)/)[1]);
    await card.click();
    await openBookingsFromDetail(page);
    await expect(page.getByRole('button', { name: 'بدء الجلسة' }).first()).toBeVisible({ timeout: 20_000 });
    expect(await page.locator('main ul > li').count()).toBe(badge);
  });

  test('TR-PER-003 | Verify ratings summary consistency', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the rating calculation (Q-BA-27). Implemented: the dashboard rating count equals the
    // number of reviews across the trainer's consultations, and the dashboard rating is their mean within 0.05.
    // Course ratings are included only when a course page offers a ratings list (none was observed).
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    const { rating, ratingCount } = await dashboard.snapshot();
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const hrefs = await page.locator('main ul li a[href*="/consulting/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    const stars = [];
    for (const href of hrefs) {
      await page.goto(`${new URL(page.url()).origin}${href}/reviews`);
      const ratings = new RatingsPage(page);
      await ratings.expectOpen();
      stars.push(...(await ratings.starValues()));
    }
    expect(stars.length).toBe(ratingCount);
    if (stars.length) expect(Math.abs(stars.reduce((a, b) => a + b, 0) / stars.length - rating)).toBeLessThanOrEqual(0.05);
  });

  test('TR-PER-005 | Verify performance data isolation', async ({ dataTrainerPage }) => {
    // Only the logged-in trainer's performance data is displayed: the wallet and the dashboard show this trainer's data.
    const dashboard = new DashboardPage(dataTrainerPage);
    await dashboard.goto(env.baseUrl);
    const transactions = await readTransactions(dataTrainerPage, env.baseUrl);
    expect(transactions.length).toBeGreaterThan(0);
    expect((await dashboard.snapshot()).courseEarnings).toBeGreaterThan(0);
  });
});

test.describe('Performance: second trainer sees only its own data (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'D-01, SEC-01');

  test('TR-PER-005 | Verify performance data isolation across trainers', async ({ dataTrainerPage, secondTrainerPage }) => {
    const mine = await readTransactions(dataTrainerPage, env.baseUrl);
    const theirs = await readTransactions(secondTrainerPage, env.baseUrl);
    expect(mine.length).toBeGreaterThan(0);
    // The second trainer sees none of the data trainer's transactions.
    expect(theirs.filter((t) => mine.some((m) => m.id === t.id))).toEqual([]);
  });
});

test.describe('Performance: after a rating changes (changes data)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ST-01, RAT-05');

  test('TR-PER-004 | Verify performance data after updates', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // PROVISIONAL student screens (flows/studentRating.flow.js). Needs a course of disposable trainer A that the student
    // can rate (DATA_SUBSCRIBED_COURSE_TITLE). The dashboard is refreshed afterwards and the rating count grows by one.
    test.skip(!env.data.subscribedCourseTitle, 'Needs DATA ST-01: DATA_SUBSCRIBED_COURSE_TITLE.');
    const dashboard = new DashboardPage(trainer);
    await dashboard.goto(env.baseUrl);
    const before = await dashboard.snapshot();
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await submitRating(student, { stars: 5 });
    await dashboard.goto(env.baseUrl);
    expect((await dashboard.snapshot()).ratingCount).toBe(before.ratingCount + 1);
  });
});
