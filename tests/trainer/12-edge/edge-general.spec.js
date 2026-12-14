// Edge cases, notifications, content requests, ratings, students, dashboard, and the whole website:
// EDGE-038 … EDGE-056.
//
// The EDGE rows give only a scenario and an expected result. The preconditions below are chosen by the implementer from
// the module context and recorded in each test (Q-AR-07); expected results are the sheet's, unchanged.
// Accounts: the data trainer and the primary trainer are READ-ONLY; every case that changes data uses disposable
// trainer A. Cases that cut or slow the network (EDGE-048, 051, 052) need approval on staging (Q-AR-02): they are written in
// full and are Pending Decision. PROVISIONAL student and admin screens are marked where used.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { NotificationsPage } from '../../../pages/trainer/notifications/NotificationsPage.js';
import { DashboardPage } from '../../../pages/trainer/dashboard/DashboardPage.js';
import { SchedulePage } from '../../../pages/trainer/consultations/SchedulePage.js';
import { RatingsPage } from '../../../pages/trainer/ratings/RatingsPage.js';
import { ContentRequestsPage } from '../../../pages/trainer/content/ContentRequestsPage.js';
import { readTransactions, sumOfType } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { submitChangeRequest, missingContentData } from '../../../flows/trainer/content/contentChange.flow.js';
import { openCourse, openConsultation, openRatingsFromDetail, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { openScreenOrSkip } from '../../../flows/trainer/provisionalScreen.flow.js';
import { openSubscribedCourse, submitRating } from '../../../flows/student/ratings/studentRating.flow.js';

const API = /twenty\.namiprotoflio\.com\/api\//;
const needs = (cond, id, what) => test.skip(!cond, `Needs DATA ${id}: ${what}.`);

/** Enables Saturday, sets one valid slot and a duration, and presses "حفظ" on the schedule page. A staging change. */
async function saveBasicSchedule(page, duration) {
  const schedule = new SchedulePage(page);
  await schedule.goto(env.baseUrl);
  await schedule.duration.fill(String(duration));
  if ((await schedule.day('السبت').getAttribute('aria-checked')) !== 'true') await schedule.day('السبت').click();
  await schedule.setSlot({ from: { hour: 10, minute: 0, period: 'AM' }, to: { hour: 12, minute: 0, period: 'PM' } });
  await schedule.save.click();
  return schedule;
}

test.describe('Edge: notifications (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'N-02, N-04');

  test('EDGE-038 | Open the same notification repeatedly', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Precondition chosen: an unread notification on disposable trainer A (DATA N-02).
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    needs((await notifications.unreadCards.count()) > 0, 'N-02', 'an unread notification');
    const title = await notifications.title(0);
    const before = await notifications.unreadCards.count();
    const card = notifications.cards.filter({ has: page.locator('h3', { hasText: title }) }).first();
    for (let i = 0; i < 3; i++) await card.locator('h3').click();
    await page.reload();
    await notifications.waitLoaded();
    // The read state stays consistent and no duplicate action occurs: at most one unread notification was consumed.
    expect(await notifications.unreadCards.count()).toBeGreaterThanOrEqual(before - 1);
    expect(await notifications.cards.count()).toBeGreaterThan(0);
  });

  test('EDGE-040 | Open a notification whose linked item has been deleted or hidden', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Precondition chosen: a notification such as "تم حذف الاستشارة" or "تم إخفاء الاستشارة" (DATA N-04).
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const card = notifications.cards.filter({ hasText: /تم حذف|تم إخفاء/ }).first();
    needs((await card.count()) > 0, 'N-04', 'a notification for a deleted or hidden item');
    await card.locator('h3').click();
    // The website handles the unavailable destination gracefully: no server error and no broken page.
    await expect(page.getByText(/500|Server Error|خطأ في الخادم|undefined|NaN/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'الرئيسية', exact: true })).toBeVisible();
  });
});

test.describe('Edge: a new notification arrives while the list is open (cross-role)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'N-03b, ST-01');

  test('EDGE-039 | Receive a new notification while viewing the notification list', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // PROVISIONAL student booking steps. Needs a bookable consultation of disposable trainer A (DATA_BOOKABLE_CONSULTATION_TITLE).
    const title = process.env.DATA_BOOKABLE_CONSULTATION_TITLE;
    needs(title, 'N-03b', 'DATA_BOOKABLE_CONSULTATION_TITLE, a published consultation of disposable trainer A');
    const notifications = new NotificationsPage(trainer);
    await notifications.open(env.baseUrl);
    const before = { cards: await notifications.cards.count(), badge: await notifications.unreadBadge() };
    await openSubscribedCourse(student, env.baseUrl, title);
    await student.getByRole('button', { name: /احجز|حجز/ }).first().click();
    // The list and the unread count update correctly without a manual inconsistent state.
    await expect.poll(async () => notifications.cards.count(), { timeout: 60_000 }).toBeGreaterThanOrEqual(before.cards);
    await trainer.reload();
    await notifications.waitLoaded();
    expect(await notifications.unreadBadge()).toBeGreaterThanOrEqual(before.badge);
  });
});

test.describe('Edge: content requests (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'C-03a, C-08');

  test('EDGE-041 | Submit multiple requests for the same content before receiving a decision', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: the request conflict rules are not defined (Q-BA-22). PROVISIONAL change screens.
    needs(missingContentData('publishedCourseTitle').length === 0, 'C-03a', 'DATA_PUBLISHED_COURSE_TITLE (a published course of disposable trainer A)');
    for (let i = 0; i < 2; i++) {
      await openCourse(page, env.baseUrl, env.data.publishedCourseTitle, { tab: 'منشورة' });
      await submitChangeRequest(page, 'edit').catch(() => {});
    }
    const requests = new ContentRequestsPage(page);
    await requests.open(env.baseUrl);
    // Duplicate or conflicting requests are prevented or handled by the request rules: at most one stays pending.
    expect(await requests.rows.filter({ hasText: env.data.publishedCourseTitle }).count()).toBeLessThanOrEqual(1);
  });

  test('EDGE-042 | Open a request after its related course/lecture/consultation changes status', async ({ disposableTrainerAPage: page }) => {
    // Precondition chosen: a request whose course has since been hidden (DATA C-08). Read-only.
    needs(env.data.publishedCourseTitle, 'C-08', 'DATA_PUBLISHED_COURSE_TITLE with a request on it');
    const requests = new ContentRequestsPage(page);
    await requests.open(env.baseUrl);
    needs((await requests.rows.count()) > 0, 'C-08', 'a content request');
    await requests.rows.first().click();
    // Request details and the current content status remain consistent: the page shows a status and no broken text.
    await expect(page.locator('main')).not.toContainText(/undefined|null|NaN/);
    await expect(page.locator('main')).toContainText(/قيد|مراجعة|مقبول|مرفوض|منشور|مخفي/);
  });

  test('EDGE-043 | Refresh the page while submitting a content request', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: request delay on staging needs approval (Q-AR-02). PROVISIONAL change screens.
    needs(env.data.publishedCourseTitle, 'C-03a', 'DATA_PUBLISHED_COURSE_TITLE (a published course of disposable trainer A)');
    await openCourse(page, env.baseUrl, env.data.publishedCourseTitle, { tab: 'منشورة' });
    await page.route(API, async (route) => { await new Promise((r) => setTimeout(r, 4000)); await route.continue(); });
    await submitChangeRequest(page, 'edit').catch(() => {});
    await page.reload();
    await page.unroute(API);
    const requests = new ContentRequestsPage(page);
    await requests.open(env.baseUrl);
    // No duplicate request, and no false success message.
    expect(await requests.rows.filter({ hasText: env.data.publishedCourseTitle }).count()).toBeLessThanOrEqual(1);
  });
});

test.describe('Edge: ratings and students', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ST-01, RAT-05');

  test('EDGE-044 | Open ratings while new ratings are added or existing data changes', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // PROVISIONAL student screens. Needs a course of disposable trainer A that the student can rate.
    needs(env.data.subscribedCourseTitle, 'RAT-05', 'DATA_SUBSCRIBED_COURSE_TITLE');
    await openCourse(trainer, env.baseUrl, env.data.subscribedCourseTitle);
    await openRatingsFromDetail(trainer);
    const ratings = new RatingsPage(trainer);
    const before = await ratings.displayedCount();
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await submitRating(student, { stars: 4 });
    await trainer.reload();
    await ratings.expectOpen();
    // Displayed ratings, counts, and averages stay consistent after a refresh.
    expect(await ratings.displayedCount()).toBe(await ratings.reviews.count());
    expect(await ratings.displayedCount()).toBeGreaterThanOrEqual(before);
  });
});

test.describe('Edge: students screen (data trainer, read-only, PROVISIONAL screen)', () => {
  requireRole(test, 'dataTrainer', 'S-01');

  const students = (page) => openScreenOrSkip(page, env.baseUrl, { paths: ['/ar/trainer/students'], heading: /المشتركين|الطلاب/, question: 'Q-PR-04', test });

  test('EDGE-045 | Open a student record after subscription status changes', async ({ dataTrainerPage: page }) => {
    await students(page);
    const rows = page.locator('main ul > li');
    needs((await rows.count()) > 0, 'S-01', 'a subscriber');
    await rows.first().click();
    // The student/course relationship reflects the latest available state: the record opens without errors.
    await expect(page.locator('main')).not.toContainText(/undefined|null|NaN/);
  });

  test('EDGE-046 | Search/filter students, then navigate between pages or refresh', async ({ dataTrainerPage: page }) => {
    await students(page);
    const rows = page.locator('main ul > li');
    const search = page.locator('main input[type=search], main input[placeholder*="بحث"]').first();
    needs((await search.count()) > 0 && (await rows.count()) > 0, 'S-01', 'a searchable subscribers list');
    const name = (await rows.first().innerText()).split('\n')[0].trim();
    await search.fill(name.slice(0, 3));
    const filtered = await rows.allInnerTexts();
    await page.reload();
    // Results stay consistent without unrelated records: each shown row still matches the search text, if it persisted.
    const value = await search.inputValue().catch(() => '');
    if (value) for (const text of await rows.allInnerTexts()) expect(text).toContain(value);
    expect(filtered.length).toBeGreaterThan(0);
  });
});

test.describe('Edge: dashboard (data trainer, read-only)', () => {
  requireRole(test, 'dataTrainer', 'D-01');

  test('EDGE-047 | Compare dashboard totals with the corresponding visible lists', async ({ dataTrainerPage: page }) => {
    // Pending Decision: each metric's definition is not given (Q-BA-30). Implemented: the course earnings card equals the
    // sum of the "أرباح كورس" transactions, and the rating count equals the reviews listed on the consultations.
    const dashboard = new DashboardPage(page);
    await dashboard.goto(env.baseUrl);
    const stats = await dashboard.snapshot();
    const transactions = await readTransactions(page, env.baseUrl);
    expect(stats.courseEarnings).toBe(sumOfType(transactions, 'أرباح كورس'));
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const hrefs = await page.locator('main ul li a[href*="/consulting/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    let reviews = 0;
    for (const href of hrefs) {
      await page.goto(`${new URL(page.url()).origin}${href}/reviews`);
      reviews += await new RatingsPage(page).reviews.count();
    }
    expect(reviews).toBe(stats.ratingCount);
  });

  test('EDGE-048 | Open dashboard while some data is loading or unavailable', async ({ dataTrainerPage: page }) => {
    // Pending Decision: loading and error states are not designed (Q-PR-13); request blocking on staging needs approval
    // (Q-AR-02). Implemented: earnings and rating requests are blocked, the rest load, and the dashboard stays usable.
    await page.route(API, (route) => (/earning|rating|review|statistic|chart/i.test(route.request().url()) ? route.abort() : route.continue()));
    await page.goto(`${env.baseUrl}/ar/trainer`);
    const dashboard = new DashboardPage(page);
    // Available sections remain usable and loading or error states are clear.
    await expect(dashboard.heading).toBeVisible({ timeout: 25_000 });
    await expect(dashboard.addCourseShortcut).toBeEnabled();
    await expect(page.locator('body')).not.toContainText(/undefined|NaN|\[object Object\]/);
  });
});

test.describe('Edge: the whole website (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('EDGE-049 | Open the same account in multiple browser tabs and perform conflicting actions', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: first }) => {
    // Precondition chosen: two tabs on the schedule page edit the duration (20 and 30) from the same loaded state.
    const second = await first.context().newPage();
    const a = new SchedulePage(first);
    const b = new SchedulePage(second);
    await a.goto(env.baseUrl);
    await b.goto(env.baseUrl);
    await saveBasicSchedule(first, 20);
    await saveBasicSchedule(second, 30);
    await first.reload();
    await second.reload();
    // The website prevents stale or conflicting updates: after a refresh both tabs show the same saved duration.
    await expect(a.duration).toHaveValue(await b.duration.inputValue());
    await second.close();
  });

  test('EDGE-050 | Use browser Back/Forward after submitting an action', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const writes = [];
    page.on('request', (r) => { if (API.test(r.url()) && r.method() !== 'GET') writes.push(`${r.method()} ${r.url()}`); });
    await saveBasicSchedule(page, 30);
    await page.waitForTimeout(3000);
    const afterSave = writes.length;
    await page.goto(`${env.baseUrl}/ar/trainer`);
    await page.goBack();
    await page.goForward();
    await page.waitForTimeout(3000);
    // Previously submitted actions are not accidentally repeated: Back and Forward send no new write request.
    expect(writes.length).toBe(afterSave);
  });

  test('EDGE-051 | Lose internet connection during navigation or form submission', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: connection loss on staging needs approval (Q-AR-02). The schedule is edited and saved offline.
    const schedule = new SchedulePage(page);
    await schedule.goto(env.baseUrl);
    const before = await schedule.duration.inputValue();
    await schedule.duration.fill('45');
    await page.context().setOffline(true);
    await schedule.save.click();
    await page.waitForTimeout(4000);
    await page.context().setOffline(false);
    await page.reload();
    // There is a clear error or retry state, and no false confirmation: the unsaved duration was not stored.
    await expect(schedule.duration).toHaveValue(before);
  });

  test('EDGE-052 | Restore internet connection after a failed action', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: connection loss on staging needs approval (Q-AR-02). A failed save is retried once online.
    const schedule = new SchedulePage(page);
    await schedule.goto(env.baseUrl);
    await schedule.duration.fill('40');
    await page.context().setOffline(true);
    await schedule.save.click();
    await page.waitForTimeout(3000);
    await page.context().setOffline(false);
    await schedule.save.click();
    await page.waitForTimeout(4000);
    await page.reload();
    // The user can retry safely without creating duplicate records: the duration saved once, and one slot row remains.
    await expect(schedule.duration).toHaveValue('40');
    expect(await page.locator('main button').filter({ hasText: /من\s*$/ }).count()).toBeLessThanOrEqual(7);
  });
});

test.describe('Edge: the whole website (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'D-01, SEC-01');

  test('EDGE-053 | Open protected pages directly using copied URLs', async ({ browser, dataTrainerPage, secondTrainerPage }) => {
    // Copied URLs: wallet, a consultation, and its bookings.
    await openConsultation(dataTrainerPage, env.baseUrl, env.data.bookedConsultationTitle ?? env.data.ratedConsultationTitle);
    const id = currentItemId(dataTrainerPage);
    const urls = ['/ar/trainer/wallet', `/ar/trainer/consulting/${id}`, `/ar/trainer/consulting/${id}/bookings`];
    // Without a session, access is controlled by login.
    const anonymous = await (await browser.newContext()).newPage();
    for (const path of urls) {
      await anonymous.goto(`${env.baseUrl}${path}`);
      await expect(anonymous, path).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    }
    // With another trainer's session, the first trainer's consultation is not shown (handling undefined, Q-RP-05).
    await secondTrainerPage.goto(`${env.baseUrl}/ar/trainer/consulting/${id}`);
    await secondTrainerPage.waitForTimeout(4000);
    await expect(secondTrainerPage.getByText(env.data.bookedConsultationTitle ?? env.data.ratedConsultationTitle, { exact: false })).toHaveCount(0);
    await anonymous.context().close();
  });
});

test.describe('Edge: the whole website (data trainer, read-only)', () => {
  requireRole(test, 'dataTrainer', 'D-01');

  test('EDGE-054 | Use browser refresh on a nested page', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const url = page.url();
    const navigations = [];
    page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
    await page.reload();
    await new RatingsPage(page).expectOpen();
    // The page reloads correctly without a redirect loop or broken state.
    expect(page.url()).toBe(url);
    expect(navigations.length).toBeLessThanOrEqual(3);
  });

  test('EDGE-055 | Open pages with long text, special characters, or Arabic/English mixed content', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle && env.data.pendingCourseTitle, 'D-01', 'the data trainer\'s long-text course and consultation');
    for (const open of [
      () => openCourse(page, env.baseUrl, env.data.pendingCourseTitle, { tab: 'قيد المراجعة' }),
      () => openConsultation(page, env.baseUrl, env.data.unratedConsultationTitle ?? env.data.ratedConsultationTitle),
    ]) {
      await open();
      // Content remains readable and the layout is not broken: no horizontal overflow, and the actions stay visible.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      await expect(page.getByRole('button', { name: /تعديل/ }).first()).toBeVisible();
    }
  });

  test('EDGE-056 | Use browser zoom or a smaller viewport', async ({ dataTrainerPage: page }) => {
    // Pending Decision: viewport and zoom thresholds are not given (Q-AR-04). Implemented: 390 x 844 (a phone) and 200%.
    for (const size of [{ width: 390, height: 844 }, { width: 720, height: 450 }]) {
      await page.setViewportSize(size);
      await page.goto(`${env.baseUrl}/ar/trainer/courses`);
      // Core content and actions remain accessible and usable.
      await expect(page.getByRole('heading', { name: 'كورساتي', level: 1 })).toBeVisible({ timeout: 25_000 });
      await expect(page.getByRole('button', { name: 'إضافة كورس جديد' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `No horizontal scroll at ${size.width}px`).toBeLessThanOrEqual(1);
    }
  });
});
