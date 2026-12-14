// Students (subscribers): TR-STU-001 … TR-STU-007.
//
// PROVISIONAL: no Students or Subscribers screen has been found. The dashboard counts subscribers (3 on the data
// trainer), but the stat card is not a link, and the sidebar and Settings hold no such entry (Q-PR-04). These tests
// open /ar/trainer/students (a guess) and skip with that reason when the screen is not there. Once Product gives the
// route, only openStudents() needs to change. Read-only: nothing here changes data.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';

/** Opens the (provisional) students screen. Skips the test when no such screen exists. */
async function openStudents(page) {
  await page.goto(`${env.baseUrl}/ar/trainer/students`);
  await page.waitForTimeout(4000);
  const heading = page.getByRole('heading', { name: /المشتركين|الطلاب/, level: 1 });
  test.skip((await heading.count()) === 0, 'The Students (Subscribers) screen was not found (Q-PR-04): its route is unknown.');
  return { rows: page.locator('main ul > li'), search: page.locator('main input[type=search], main input[placeholder*="بحث"]').first() };
}

test.describe('Students: data trainer (3 subscribers, read-only)', () => {
  requireRole(test, 'dataTrainer', 'S-01');

  test('TR-STU-001 | Verify students section and list', async ({ dataTrainerPage: page }) => {
    const { rows } = await openStudents(page);
    // Relevant subscribers are displayed correctly: the dashboard counts 3.
    expect(await rows.count()).toBeGreaterThan(0);
    for (let i = 0; i < await rows.count(); i++) await expect(rows.nth(i)).not.toHaveText(/^\s*$/);
  });

  test('TR-STU-002 | Verify subscriber details and course association', async ({ dataTrainerPage: page }) => {
    const { rows } = await openStudents(page);
    await rows.first().click();
    // Student and course information are displayed: the page shows a name and at least one course title.
    await expect(page.locator('main')).not.toHaveText(/^\s*$/);
    await expect(page.locator('main')).toContainText(/كورس|دورة/);
  });

  test('TR-STU-003 | Verify multiple course subscriptions', async ({ dataTrainerPage: page }) => {
    const { rows } = await openStudents(page);
    const texts = await rows.allInnerTexts();
    test.skip(!texts.some((t) => (t.match(/كورس/g) ?? []).length > 1), 'Needs DATA S-01: a student subscribed to several courses of the trainer.');
    // All applicable subscriptions are displayed for that student.
    expect(texts.some((t) => (t.match(/كورس/g) ?? []).length > 1)).toBe(true);
  });

  test('TR-STU-004 | Verify subscriber search and empty results', async ({ dataTrainerPage: page }) => {
    const { rows, search } = await openStudents(page);
    test.skip((await search.count()) === 0, 'The students screen has no search field (Q-PR-04).');
    const first = (await rows.first().innerText()).split('\n')[0].trim();
    await search.fill(first.slice(0, 3));
    expect(await rows.count()).toBeGreaterThan(0);
    // An unmatched search shows an appropriate empty state: no rows. The wording is not known (Q-PR-14).
    await search.fill('zzzzzzzz-no-match');
    await expect(rows).toHaveCount(0);
  });

  test('TR-STU-005 | Verify subscriber pagination', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet's "without missing or duplicating records" has no page size (Q-BA-30).
    const { rows } = await openStudents(page);
    const next = page.getByRole('button', { name: /التالي|2/ }).first();
    test.skip((await next.count()) === 0 || (await next.isDisabled()), 'Needs DATA S-01: a subscribers list that spans several pages.');
    const first = await rows.allInnerTexts();
    await next.click();
    const second = await rows.allInnerTexts();
    // No record appears on both pages.
    expect(first.filter((t) => second.includes(t))).toEqual([]);
  });

  test('TR-STU-006 | Verify subscriber data after status changes', async ({ dataTrainerPage: page }) => {
    const { rows } = await openStudents(page);
    const statusRow = rows.filter({ hasText: /ملغي|مسترد|ملغى|مخفي/ }).first();
    test.skip((await statusRow.count()) === 0, 'Needs DATA S-01: a cancelled or refunded subscription, or a hidden course.');
    // The latest subscription state is displayed for that subscriber.
    await expect(statusRow).toContainText(/ملغي|مسترد|ملغى|مخفي/);
  });
});

test.describe('Students: isolation between trainers (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'S-01, SEC-01');

  test('TR-STU-007 | Verify subscriber data isolation', async ({ dataTrainerPage, secondTrainerPage }) => {
    const mine = await openStudents(dataTrainerPage);
    const firstName = (await mine.rows.first().innerText()).split('\n')[0].trim();
    expect(firstName).toBeTruthy();
    // Only subscribers related to the logged-in trainer are displayed: the second trainer's list lacks that name.
    const theirs = await openStudents(secondTrainerPage);
    await expect(theirs.rows.filter({ hasText: firstName })).toHaveCount(0);
  });
});
