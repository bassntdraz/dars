// Published-content change flows: edit, hide, delete, and republish requests for courses, lectures, and consultations.
//
// PROVISIONAL, and this file says so: these screens cannot be reached on the approved account today, because it has
// no published or hidden content (see docs/test-cases/trainer/REQUIRED-TEST-DATA.md). Nothing here has been
// inspected. Selectors are written from the common patterns used elsewhere in the app (the courses tabs and the
// consultation list were verified). Every flow must be verified against the real screens once content exists.
//
// Content is found by the title given in an environment variable (config/env.js, env.data). Titles are never
// invented, so a missing title skips the test with a reason.
import { expect } from '@playwright/test';
import { env } from '../../../config/env.js';

/** Opens the trainer's courses list on the given tab and returns the row for the title. PROVISIONAL row lookup. */
export async function openCourseRow(page, baseUrl, { tab = 'منشورة', title }) {
  await page.goto(`${baseUrl}/ar/trainer/courses`);
  await page.getByRole('button', { name: tab, exact: true }).click();
  const row = page.locator('main').getByText(title, { exact: false }).first();
  await expect(row).toBeVisible({ timeout: 15_000 });
  return row;
}

/**
 * Submits a content change request from a published item's own page. PROVISIONAL.
 * @param {import('@playwright/test').Page} page
 * @param {'edit'|'hide'|'delete'|'republish'} action
 */
export async function submitChangeRequest(page, action) {
  const labels = { edit: /تعديل/, hide: /إخفاء/, delete: /حذف/, republish: /إعادة نشر/ };
  await page.getByRole('button', { name: labels[action] }).first().click();
  // A confirmation may follow. PROVISIONAL: the confirm label is not observed.
  const confirm = page.getByRole('dialog').getByRole('button', { name: /تأكيد|إرسال/ }).first();
  if (await confirm.count()) await confirm.click();
}

/** The titles the content tests need, from env.data. Returns the missing ones. */
export function missingContentData(...keys) {
  return keys.filter((k) => !env.data[k]).map((k) => k);
}
