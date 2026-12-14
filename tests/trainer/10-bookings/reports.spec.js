// Reports and complaints: TR-REP-001 … TR-REP-008.
//
// PROVISIONAL: no Reports screen was found (Q-PR-03), and no report exists on any account (REQUIRED-TEST-DATA.md R-01).
// No-show and violation reports are raised during a session (TR-CON-057 to 061). Each test tries the likely routes and
// skips with that reason when none shows a matching heading. Read-only: nothing here changes data.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openScreenOrSkip } from '../../../flows/trainer/provisionalScreen.flow.js';

const REPORT_PATHS = ['/ar/trainer/reports', '/ar/trainer/complaints', '/ar/trainer/reports-complaints'];
const HEADING = /البلاغات|التقارير|الشكاوى/;

/** Opens the (provisional) reports screen; returns the list rows and the search field. */
async function openReports(page) {
  await openScreenOrSkip(page, env.baseUrl, { paths: REPORT_PATHS, heading: HEADING, question: 'Q-PR-03', test });
  return { rows: page.locator('main ul > li'), search: page.locator('main input[type=search], main input[placeholder*="بحث"]').first() };
}

const needsRows = async (rows, what) => test.skip((await rows.count()) === 0, `Needs DATA R-01: ${what}.`);

test.describe('Reports: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'R-01');

  test('TR-REP-001 | Verify reports section access', async ({ dataTrainerPage: page }) => {
    const { rows } = await openReports(page);
    await needsRows(rows, 'at least one report');
    // The available reports are displayed.
    for (let i = 0; i < await rows.count(); i++) await expect(rows.nth(i)).not.toHaveText(/^\s*$/);
  });

  test('TR-REP-002 | Verify report details', async ({ dataTrainerPage: page }) => {
    const { rows } = await openReports(page);
    await needsRows(rows, 'an existing report');
    await rows.first().click();
    // Correct report details and the current status are displayed.
    await expect(page.locator('main')).toContainText(/قيد|مراجعة|مقبول|مرفوض|تم|معلق/);
  });

  test('TR-REP-003 | Verify report status', async ({ dataTrainerPage: page }) => {
    const { rows } = await openReports(page);
    await needsRows(rows, 'reports in different statuses');
    const badges = page.locator('main ul > li [data-slot="badge"]');
    // Each report displays its status.
    expect(await badges.count()).toBe(await rows.count());
  });

  test('TR-REP-004 | Verify report association', async ({ dataTrainerPage: page }) => {
    const { rows } = await openReports(page);
    await needsRows(rows, 'reports related to different bookings');
    // Each report is associated with a booking: its row or details quote a booking number.
    for (let i = 0; i < Math.min(await rows.count(), 5); i++) {
      await rows.nth(i).click();
      await expect(page.locator('main')).toContainText(/\d{5,}/);
      await page.goBack();
    }
  });

  test('TR-REP-005 | Verify no-show report display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the no-show flow and its decision details are not defined (Q-BA-10).
    const { rows } = await openReports(page);
    const row = rows.filter({ hasText: /غياب|عدم حضور|no-show/i }).first();
    test.skip((await row.count()) === 0, 'Needs DATA R-01: a booking with a no-show report.');
    await row.click();
    await expect(page.locator('main')).toContainText(/غياب|عدم حضور|no-show/i);
  });

  test('TR-REP-006 | Verify violation report display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the violation outcome and status set are not defined (Q-BA-11).
    const { rows } = await openReports(page);
    const row = rows.filter({ hasText: /مخالفة|إبلاغ/ }).first();
    test.skip((await row.count()) === 0, 'Needs DATA R-01: a consultation with a violation report.');
    await row.click();
    await expect(page.locator('main')).toContainText(/مخالفة|إبلاغ/);
  });

  test('TR-REP-007 | Verify report search and empty state', async ({ dataTrainerPage: page }) => {
    // The empty-state wording is not known (Q-PR-14). Implemented: an unmatched search lists no report.
    const { rows, search } = await openReports(page);
    test.skip((await search.count()) === 0, 'The reports screen has no search field (Q-PR-03).');
    await search.fill('zzzzzzzz-no-match');
    await expect(rows).toHaveCount(0);
  });

  test('TR-REP-008 | Verify report data persistence', async ({ dataTrainerPage: page }) => {
    const { rows } = await openReports(page);
    await needsRows(rows, 'existing reports');
    const before = await rows.first().innerText();
    await page.reload();
    await expect(rows.first()).toBeVisible({ timeout: 20_000 });
    // The report information and status remain accurate after a refresh.
    expect(await rows.first().innerText()).toBe(before);
  });
});
