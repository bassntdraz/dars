// Consultation flows for Module 3 tests. Everything here that SAVES, CREATES, HIDES, or DELETES must be called only from
// tests tagged @modifies-staging on a DISPOSABLE trainer (never the primary, data, or second trainer).
//
// Verified (read-only inspection, 2026-11-09): the schedule page (duration, seven day switches, "إضافة موعد", the clock-dial
// time picker, "حفظ"), the add and edit dialogs (AddConsultationDialog.js), the list and detail pages
// (trainerContent.flow.js). PROVISIONAL (never pressed during inspection, so the result is a guess): the outcome of "حفظ",
// "إضافة", "حفظ التعديلات", the hide confirmation, and any republish or delete control; and every admin screen.
import { expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { revealConsultation } from '../trainerContent.flow.js';
import { SchedulePage, DAYS } from '../../../pages/trainer/consultations/SchedulePage.js';
import { ConsultationsPage } from '../../../pages/trainer/consultations/ConsultationsPage.js';
import { ConsultationDialog, validConsultation } from '../../../pages/trainer/consultations/AddConsultationDialog.js';

/** A small valid schedule: 30 minutes, Saturday 10:00 AM to 12:00 PM. */
export const DEFAULT_SCHEDULE = { duration: 30, days: [{ day: 'السبت', slots: [{ from: '10:00 AM', to: '12:00 PM' }] }] };

export const CARD = 'main ul li a[href*="/consulting/"]';

/** "10:30 AM" to the object the time picker takes. */
export function parseTime(text) {
  const m = text.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) throw new Error(`Bad time "${text}", use "10:30 AM"`);
  return { hour: Number(m[1]), minute: Number(m[2]), period: m[3].toUpperCase() };
}

export const uniqueTitle = (prefix = 'Automation') => `${prefix} ${Date.now()}${Math.floor(Math.random() * 1000)}`;

/**
 * Builds a schedule on the schedule page and presses "حفظ" (a STAGING CHANGE on a disposable trainer). All days are first
 * switched off, so the result is exactly the given schedule.
 * @param {{ duration?: number|string, days: { day: string, slots: { from: string, to: string }[] }[] }} schedule
 */
export async function fillSchedule(page, baseUrl, schedule) {
  const s = new SchedulePage(page);
  await s.goto(baseUrl);
  for (const d of DAYS) {
    if ((await s.day(d).getAttribute('aria-checked')) === 'true') await s.day(d).click();
  }
  if (schedule.duration !== undefined) await s.duration.fill(String(schedule.duration));
  for (const d of DAYS) {
    const cfg = schedule.days.find((x) => x.day === d);
    if (!cfg) continue;
    await s.day(d).click();
    // Verified live (2026-11-16): enabling a day opens an editor row with "اختر الوقت من/الى" and a "+" (إضافة موعد).
    // After From and To are chosen, the LAST "+" confirms the slot into a chip with "تعديل الموعد"; the FIRST "+" then opens
    // an editor for the next slot. Slots must be confirmed, as a user does, or they are not read back as slots.
    const row = s.day(d).locator('xpath=ancestor::div[2]');
    const plus = row.getByRole('button', { name: 'إضافة موعد' });
    await expect(plus.first()).toBeVisible();
    for (let i = 0; i < cfg.slots.length; i++) {
      if (i > 0) await plus.first().click();
      await row.locator('button').filter({ hasText: /من\s*$/ }).first().click();
      await s.timePicker.pick(parseTime(cfg.slots[i].from));
      await row.locator('button').filter({ hasText: /الى\s*$/ }).first().click();
      await s.timePicker.pick(parseTime(cfg.slots[i].to));
      await plus.last().click();
    }
  }
  return s;
}

/** fillSchedule, then "حفظ", then a short wait for the save to settle. PROVISIONAL result of the save. */
export async function saveSchedule(page, baseUrl, schedule) {
  const s = await fillSchedule(page, baseUrl, schedule);
  // Verified live (2026-11-16): a valid save sends POST /api/course/consultations/weekly-schedule (well under a second).
  // A rejected schedule sends no request, so the wait ends after 5 s and the caller reads the unchanged schedule back.
  const saved = page
    .waitForResponse((r) => r.request().method() === 'POST' && /\/weekly-schedule$/.test(new URL(r.url()).pathname), { timeout: 5_000 })
    .catch(() => null);
  await s.save.click();
  await saved;
  await page.waitForTimeout(1000);
  return s;
}

/** Reads the saved schedule from the schedule page: duration, enabled days, and the slot texts. Read-only. */
export async function readSchedule(page, baseUrl) {
  const s = new SchedulePage(page);
  await s.goto(baseUrl);
  await page.waitForTimeout(1500);
  const days = [];
  for (const d of DAYS) if ((await s.day(d).getAttribute('aria-checked')) === 'true') days.push(d);
  // Saved slots are shown as chips whose text is the two times ("10:00 AM", "11:00 AM"); only an editor in progress has من/الى buttons.
  // The times are not separate elements, so read them from the text of each enabled day's row.
  const slots = [];
  for (const d of days) {
    const rowText = await s.day(d).locator('xpath=ancestor::div[2]').innerText();
    slots.push(...(rowText.match(/\d{1,2}:\d{2}\s*(?:AM|PM)/g) ?? []).map((t) => t.replace(/\s+/g, ' ').trim()));
  }
  return { duration: await s.duration.inputValue(), days, slots };
}

/** Opens the Add Consultation dialog. If the schedule gate appears, saves DEFAULT_SCHEDULE first (a staging change). */
export async function openAddDialog(page, baseUrl, { saveIfGated = true } = {}) {
  const list = new ConsultationsPage(page);
  await list.goto(baseUrl);
  await list.addButton.first().click();
  const gated = await list.scheduleRequiredDialog.title.waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false);
  if (gated) {
    if (!saveIfGated) throw new Error("The schedule gate appeared on a read-only account: refusing to save a schedule.");
    await list.scheduleRequiredDialog.close.click();
    await saveSchedule(page, baseUrl, DEFAULT_SCHEDULE);
    await list.goto(baseUrl);
    await list.addButton.first().click();
  }
  const dialog = new ConsultationDialog(page, 'add');
  await dialog.expectOpen();
  return dialog;
}

/** Consultation cards in one list ("نشطة" or "غير نشطة"). */
export async function cardsIn(page, baseUrl, filter = 'نشطة') {
  await page.goto(`${baseUrl}/ar/trainer/consulting`);
  await page.getByRole('button', { name: filter, exact: true }).click();
  await page.waitForTimeout(2500);
  return page.locator(CARD);
}

/** Total consultations (active and inactive). Read-only. */
export async function totalConsultations(page, baseUrl) {
  return (await (await cardsIn(page, baseUrl, 'نشطة')).count()) + (await (await cardsIn(page, baseUrl, 'غير نشطة')).count());
}

/** Which list holds a consultation with this title: 'نشطة', 'غير نشطة', or null. Read-only. */
export async function whereIs(page, baseUrl, title) {
  for (const filter of ['نشطة', 'غير نشطة']) {
    await cardsIn(page, baseUrl, filter);
    // The list shows 12 cards per page, so look through every page (an older consultation is not on the first one).
    if ((await revealConsultation(page, title)) !== null) return filter;
  }
  return null;
}

/**
 * Fills and submits the add dialog (a STAGING CHANGE when the input is valid) and returns how many consultations were
 * created (0 when the input was rejected). Rejection is detected by behavior, because no message text is known.
 */
export async function attemptCreate(page, baseUrl, data) {
  const dialog = await openAddDialog(page, baseUrl);
  await dialog.fill(data);
  // Verified live (2026-11-16): a valid submit sends POST /api/course/consultations (about 2 s) and the new consultation is
  // listed under "غير نشطة". A fixed 3 s wait was borderline and counted before the save finished, so wait for the
  // response. An input the app rejects sends no request, so the wait ends after 8 s and the count then shows 0.
  const saved = page
    .waitForResponse((r) => r.request().method() === 'POST' && /\/api\/course\/consultations$/.test(new URL(r.url()).pathname), { timeout: 8_000 })
    .catch(() => null);
  await dialog.submit();
  const response = await saved;
  await page.waitForTimeout(1000);
  // Judged by the save itself (2026-11-16): counting the cards before and after is unreliable, because the list shows a limited
  // number of consultations and a disposable account that already holds many does not change. Verified live: an accepted save
  // answers { "code": 200, data: { id } }; a rejected one sends no request or answers another code.
  if (!response) return 0;
  const body = await response.json().catch(() => ({}));
  return body.code === 200 ? 1 : 0;
}

/** Creates a valid consultation and returns its title. Fails if it does not appear in a list. */
export async function createConsultation(page, baseUrl, overrides = {}) {
  const data = validConsultation(overrides);
  const created = await attemptCreate(page, baseUrl, data);
  expect(created, `Creating "${data.title}" must add one consultation`).toBe(1);
  return data.title;
}

/** Opens the edit dialog from a consultation detail page and returns it. */
export async function openEditDialog(page) {
  await page.getByRole('button', { name: 'تعديل', exact: true }).click();
  const dialog = new ConsultationDialog(page, 'edit');
  await dialog.expectOpen();
  return dialog;
}

/** Edits the open consultation and presses "حفظ التعديلات" (a STAGING CHANGE). PROVISIONAL result. */
export async function editConsultation(page, values) {
  const dialog = await openEditDialog(page);
  await dialog.fill(values);
  await dialog.submit();
  await page.waitForTimeout(2500);
}

/** Presses "إخفاء" on a detail page and confirms if a dialog asks. PROVISIONAL confirmation. */
export async function hideConsultation(page) {
  await page.getByRole('button', { name: 'إخفاء', exact: true }).click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: /تأكيد|إخفاء|نعم/ });
  if (await confirm.count()) await confirm.last().click();
  await page.waitForTimeout(2500);
}

/** Presses a republish control on a hidden consultation. PROVISIONAL: the label was never seen. */
export async function republishConsultation(page) {
  // Verified live (2026-11-16): a hidden consultation shows "تعديل" and "إعادة نشر"; the button opens a dialog with the buttons
  // "تراجع" and "إعادة نشر", and confirming sends the request. Wait for the dialog and for the response before the test navigates.
  await page.getByRole('button', { name: 'إعادة نشر', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  const sent = page.waitForResponse(
    (r) => !['GET', 'OPTIONS'].includes(r.request().method()) && r.url().includes('/api/'),
    { timeout: 30_000 },
  );
  await dialog.getByRole('button', { name: 'إعادة نشر', exact: true }).click();
  const response = await sent;
  expect(response.ok(), `Republish request returned ${response.status()}`).toBe(true);
}

/** Presses a delete control and confirms. PROVISIONAL: the detail page showed only "تعديل" and "إخفاء". */
export async function deleteConsultation(page) {
  await page.getByRole('button', { name: /حذف/ }).first().click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: /تأكيد|حذف|نعم/ });
  if (await confirm.count()) await confirm.last().click();
  await page.waitForTimeout(2500);
}

/**
 * Admin decision on a consultation review. PROVISIONAL: the admin app (env.adminBaseUrl) was never inspected, and the page
 * and labels below are guesses (Q-ADM-01, Q-RP-01).
 * @param {import('@playwright/test').Page} adminPage
 * @param {{ title: string, decision: 'approve'|'reject'|'approve-republish', reason?: string }} input
 */
export async function adminDecideConsultation(adminPage, { title, decision, reason }) {
  await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await adminPage.getByRole('link', { name: /الاستشارات|Consult/i }).first().click();
  await adminPage.getByText(title, { exact: false }).first().click();
  if (decision === 'reject' && reason) await adminPage.getByRole('textbox').first().fill(reason);
  await adminPage.getByRole('button', { name: decision === 'reject' ? /رفض|Reject/i : /قبول|موافقة|Approve/i }).first().click();
  await expect(adminPage.getByText(/تم|Success/i).first()).toBeVisible({ timeout: 15_000 });
}

/** Admin decision on a no-show or violation report. PROVISIONAL screens (Q-ADM-05). */
export async function adminDecideReport(adminPage, { bookingId, outcome }) {
  await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await adminPage.getByRole('link', { name: /البلاغات|الشكاوى|Reports/i }).first().click();
  await adminPage.getByText(bookingId, { exact: false }).first().click();
  await adminPage.getByRole('button', { name: outcome }).first().click();
  await expect(adminPage.getByText(/تم|Success/i).first()).toBeVisible({ timeout: 15_000 });
}

/**
 * Makes a freshly created consultation "published" for the tests that need it. If it already shows in the active list it
 * is treated as published. Otherwise an admin must approve it (needs adminPage); without one the test skips.
 */
export async function ensurePublished(test, trainerPage, adminPage, title) {
  if ((await whereIs(trainerPage, env.baseUrl, title)) === 'نشطة') return;
  test.skip(!adminPage, 'Needs ADM-01: an admin must approve the new consultation before it is published (Q-ADM-01).');
  await adminDecideConsultation(adminPage, { title, decision: 'approve' });
}
