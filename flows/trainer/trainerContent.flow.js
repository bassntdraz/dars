// Trainer navigation helpers for consultations, courses, bookings, and ratings. Verified on staging by read-only
// inspection of the data trainer (2026-11-09):
//   - consultation list: ul > li > a[href=".../consulting/<id>"], status filters in the group "حالة الاستشارة";
//   - consultation detail: sections "مجالات الخبرة", "الحجوزات" and "التقييمات", each with a button "عرض الكل" (the
//     bookings one opens /consulting/<id>/bookings, the ratings one opens /consulting/<id>/reviews); buttons
//     "تعديل" and "إخفاء";
//   - course list: article > a[href=".../courses/<id>"], status tabs in the group "حالة الكورس";
//   - course detail: tabs "عن الكورس" and "المحتوى"; buttons "تعديل الكورس" and "حذف الكورس".
// Nothing here clicks a destructive or saving control.
import fs from 'node:fs';
import path from 'node:path';
import { expect } from '@playwright/test';
import { runFile } from '../../config/paths.js';

/** Opens the consultation whose card contains the title. Use inactive for the hidden (غير نشطة) list. */
export async function openConsultation(page, baseUrl, title, { inactive = false } = {}) {
  await page.goto(`${baseUrl}/ar/trainer/consulting`);
  if (inactive) {
    await page.getByRole('button', { name: 'غير نشطة', exact: true }).click();
    await page.waitForTimeout(2500); // the previous tab's cards stay on screen until the new list arrives
  }
  const card = await revealConsultation(page, title);
  expect(card, `The consultation "${title}" must be listed (checked on every page)`).not.toBeNull();
  await card.click();
  await expect(page).toHaveURL(/\/consulting\/\d+$/);
  // The student's page for a consultation is /ar/student/trainers/<id> with the same id, and the student's lists show only a
  // generic title, so remember the id of every consultation a trainer opens (see flows/studentConsultation.flow.js).
  rememberConsultationId(title, currentItemId(page));
}

const IDS_FILE = runFile('consultation-ids.json');

/** Records which id belongs to a consultation title. */
export function rememberConsultationId(title, id) {
  let map = {};
  try { map = JSON.parse(fs.readFileSync(IDS_FILE, 'utf8')); } catch { /* first use */ }
  map[title] = id;
  fs.mkdirSync(path.dirname(IDS_FILE), { recursive: true });
  fs.writeFileSync(IDS_FILE, JSON.stringify(map, null, 2));
}

/** The id recorded for a consultation title, or undefined. */
export function consultationIdFor(title) {
  try { return JSON.parse(fs.readFileSync(IDS_FILE, 'utf8'))[title]; } catch { return undefined; }
}

/**
 * Pages through the consultations list of the current tab until a card with the title appears. Verified live (2026-11-16):
 * the list shows 12 cards per page (GET /api/course/consultations?limit_per_page=12&page=N) with a pager "‹ 1 ›" whose buttons
 * are icons; the pager buttons are icons labelled "السابق" and "التالي". Returns the card locator, or null when not listed.
 */
export async function revealConsultation(page, title) {
  const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: title });
  for (let n = 1; n <= 30; n += 1) {
    // Wait for the page's cards to render (the list loads after a moment); an empty tab has none and the wait just ends.
    await page.locator('main ul li a[href*="/consulting/"]').first().waitFor({ timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(800);
    if ((await card.count()) > 0) return card.first();
    const next = page.getByRole('button', { name: 'التالي', exact: true });
    if (!(await next.count()) || (await next.isDisabled())) return null;
    await next.click();
  }
  return null;
}

/** Opens the course whose card contains the title, optionally on a status tab (for example "مخفي"). */
export async function openCourse(page, baseUrl, title, { tab } = {}) {
  await page.goto(`${baseUrl}/ar/trainer/courses`);
  if (tab) await page.getByRole('button', { name: tab, exact: true }).click();
  const card = page.locator('main article a[href*="/courses/"]').filter({ hasText: title }).first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.click();
  await expect(page).toHaveURL(/\/courses\/\d+$/);
}

/** Section "عرض الكل" button next to a detail-page section heading (for example "الحجوزات" or "التقييمات"). */
export function viewAllFor(page, sectionHeading) {
  return page.getByRole('heading', { name: sectionHeading, level: 2 }).locator('xpath=..').getByRole('button', { name: 'عرض الكل' });
}

/** From a consultation or course detail page, opens its full ratings list. */
export async function openRatingsFromDetail(page) {
  await viewAllFor(page, 'التقييمات').click();
  await expect(page).toHaveURL(/\/reviews$/);
}

/** From a consultation detail page, opens its full bookings list. */
export async function openBookingsFromDetail(page) {
  await viewAllFor(page, 'الحجوزات').click();
  await expect(page).toHaveURL(/\/bookings$/);
}

/** The numeric id of the open consultation or course (the last path segment of the detail URL). */
export function currentItemId(page) {
  return new URL(page.url()).pathname.split('/').filter(Boolean).pop();
}
