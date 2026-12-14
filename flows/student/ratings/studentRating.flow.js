// Student-side helpers for rating flows and for reading what a student sees of a trainer.
//
// PROVISIONAL: no student screen for courses, consultations, ratings, or a trainer profile has been inspected. The two
// graduate students hold no subscription or booking, so those screens were not reachable. What IS verified is the
// student sidebar: الرئيسية, المعلمين, المتجر, معلمو الشهر, التحديات, لوحة الأوائل, الإرشاد المهني, الكورسات, اشتراكاتي,
// حقيبتي, الإعدادات, تسجيل الخروج. Everything else below is written from common patterns and must be verified the
// first time a student holds a subscription or a completed booking (REQUIRED-TEST-DATA.md, ST-01).
//
// Submitting a rating changes staging data, so every test that calls submitRating() is tagged @modifies-staging.
import { expect } from '@playwright/test';

/** Opens the student sidebar entry by its verified label. */
export async function studentNav(page, label) {
  await page.getByRole('button', { name: label, exact: true }).click();
}

/** Opens a subscribed course by title from "اشتراكاتي". PROVISIONAL card lookup. */
export async function openSubscribedCourse(page, baseUrl, title) {
  await page.goto(`${baseUrl}/ar/student`);
  await studentNav(page, 'اشتراكاتي');
  // Verified live (2026-11-15): the page opens on the tab "المواد" (empty for a course-only student); the courses are under "كورساتي".
  await page.getByRole('button', { name: 'كورساتي', exact: true }).click();
  const card = page.getByText(title, { exact: false }).first();
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.click();
}

/** Opens the trainer's public profile from "المعلمين" by name. PROVISIONAL. */
export async function openTrainerProfile(page, baseUrl, trainerName) {
  await page.goto(`${baseUrl}/ar/student`);
  await studentNav(page, 'المعلمين');
  const card = page.getByText(trainerName, { exact: false }).first();
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.click();
}

/**
 * Submits a rating on the open item. PROVISIONAL control names: a rate button, a star control, an optional text
 * field, and a submit button. A staging change.
 * @param {import('@playwright/test').Page} page
 * @param {{ stars: number, text?: string }} rating
 */
export async function submitRating(page, { stars, text }) {
  await page.getByRole('button', { name: /قيّم|تقييم|أضف تقييم/ }).first().click();
  await page.getByRole('radio', { name: new RegExp(`${stars}`) }).first().click();
  if (text) await page.getByRole('textbox').first().fill(text);
  await page.getByRole('button', { name: /إرسال|حفظ|تأكيد/ }).first().click();
}
