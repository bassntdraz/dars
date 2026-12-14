// Student-side steps for consultation cases (opening a consultation, reading availability, booking, ending a session, cancelling).
//
// VERIFIED LIVE (2026-11-16) by inspecting the student web app:
//   - A student reaches consultations from the home page: section "المدربين" -> "عرض الكل" (/ar/student/trainers) -> "التفاصيل".
//     The detail page is /ar/student/trainers/<id>, where <id> is the SAME id the trainer sees (/ar/trainer/consulting/<id>).
//     The list cards all show the generic title "استشارة مهنية", so a consultation is opened by its id; the detail page shows the
//     unique title as a heading. The home page is slow (the data request answers after 15 s or more), so waits are long.
//   - The detail page has the button "احجز الآن". It opens the page "اختر التاريخ والوقت": a month calendar (days), then the area
//     "الأوقات المتاحة" with time chips such as "10:00 صباحًا", a notes box, and the button "متابعة للدفع".
//   - Booking: choosing a day and a chip and pressing "متابعة للدفع" sends POST /api/user/consultations/<id>/book, then the student
//     is sent to a payment page (/pay-online/<n>/consultation_booking) with test buttons "Success" and "Faild". The booking is
//     already listed as "قادمة" for the trainer and the student before the payment is completed.
//   - The student's own bookings are under "الإرشاد المهني" (tabs "قادمة", "حالية", "منتهية").
// NOT yet inspected: ending a session and cancelling as a student (the controls below are still guesses).
// Booking, ending, and cancelling change staging data: only @modifies-staging tests on a disposable trainer may call them.
import { expect } from '@playwright/test';
import { consultationIdFor } from '../../trainer/trainerContent.flow.js';

const TIME_CHIP = /^\s*\d{1,2}:\d{2}\s*(صباحًا|مساءً)\s*$/;

/** The AVAILABLE time chips. Verified live: each time is a radio button, and a booked time stays on screen as a DISABLED radio. */
const availableChips = (page) => page.locator('button[role="radio"]:not([disabled])').filter({ hasText: TIME_CHIP });

function idOrThrow(title) {
  const id = consultationIdFor(title);
  if (!id) throw new Error(`No id is recorded for the consultation "${title}". A trainer page must open it first (openConsultation).`);
  return id;
}

/** Opens the student's detail page of a consultation (by the id a trainer page recorded) and waits for its title. */
export async function findConsultationAsStudent(page, baseUrl, title) {
  await page.goto(`${baseUrl}/ar/student/trainers/${idOrThrow(title)}`);
  await expect(page.getByRole('heading', { name: title })).toBeVisible({ timeout: 60_000 });
}

/**
 * True when the student can open the consultation (its title heading appears). When it should be absent, the page answers
 * GET /api/user/consultations/<id> without the title, so wait for that answer before deciding.
 */
export async function studentCanSee(page, baseUrl, title, { expectAbsent = false } = {}) {
  const id = idOrThrow(title);
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && new RegExp(`/api/user/consultations/${id}(\\?|$)`).test(r.url()), { timeout: 60_000 }).catch(() => null);
  await page.goto(`${baseUrl}/ar/student/trainers/${id}`);
  const response = await answered;
  if (expectAbsent) {
    await page.waitForTimeout(3000);
    return (await page.getByRole('heading', { name: title }).count()) > 0;
  }
  void response;
  return page.getByRole('heading', { name: title }).waitFor({ timeout: 60_000 }).then(() => true, () => false);
}

/**
 * Opens the booking page ("احجز الآن") of the consultation that is open, then returns the time chips of the first day that has
 * any, scanning the enabled days of the calendar in order (a day without slots shows an empty "الأوقات المتاحة").
 * The chosen day stays selected, so bookFirstSlot() can press a chip right after.
 */
export async function availabilityText(page, { allDays = false } = {}) {
  if (await page.getByRole('button', { name: 'احجز الآن' }).count()) {
    await page.getByRole('button', { name: 'احجز الآن' }).click();
  }
  await page.getByText('اختر التاريخ والوقت').first().waitFor({ timeout: 30_000 });
  const days = page.locator('main button').filter({ hasText: /^\d{1,2}$/ });
  const total = await days.count();
  const all = [];
  for (let i = 0; i < total; i += 1) {
    const day = days.nth(i);
    if (!(await day.isEnabled())) continue;
    await day.click();
    await page.waitForTimeout(1500);
    const chips = availableChips(page);
    if ((await chips.count()) > 0) {
      // Each string carries its day, so a slot is compared on the same date ("21 · 10:30 صباحًا").
      const dayLabel = (await day.innerText()).trim();
      const texts = (await chips.allInnerTexts()).map((t) => `${dayLabel} · ${t.replace(/\s+/g, ' ').trim()}`);
      if (!allDays) return texts;
      all.push(...texts);
    }
  }
  return all;
}

/**
 * Books the first available time chip of the day chosen by availabilityText() and returns { id, code } of the booking.
 * A STAGING CHANGE. The student is then sent to the payment page, which is not completed here.
 */
export async function bookFirstSlot(page) {
  await availableChips(page).first().click();
  const booked = page.waitForResponse((r) => r.request().method() === 'POST' && /\/api\/user\/consultations\/\d+\/book$/.test(new URL(r.url()).pathname), { timeout: 60_000 });
  await page.getByRole('button', { name: 'متابعة للدفع' }).click();
  // Verified live (2026-11-16): "متابعة للدفع" opens the dialog "إتمام الدفع" with two methods ("الدفع الإلكتروني", preselected, and
  // "محفظة التطبيق") and the button "تأكيد الدفع"; confirming sends the booking request.
  const payDialog = page.getByRole('dialog');
  if (await payDialog.getByRole('button', { name: 'تأكيد الدفع' }).waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
    await payDialog.getByRole('button', { name: 'تأكيد الدفع' }).click();
  }
  const response = await booked;
  const body = await response.json().catch(() => ({}));
  expect(body.code, `Booking answered ${response.status()}: ${JSON.stringify(body).slice(0, 160)}`).toBe(200);
  // Verified live (2026-11-16): the booking is created as "awaiting_payment" and is not listed for the trainer or the student until
  // it is paid. The student is sent to /pay-online/<n>/consultation_booking, a test gateway with the buttons "Success" and "Faild";
  // "Success" leads to /payment-success/<n>/... ("تمت عملية الدفع بنجاح") and the booking becomes a confirmed upcoming one.
  await page.waitForURL(/pay-online/, { timeout: 30_000 });
  await page.getByRole('button', { name: 'Success' }).or(page.getByText('Success', { exact: true })).first().click();
  await page.waitForURL(/payment-success/, { timeout: 60_000 });
  return { id: body.data?.booking?.id, code: body.data?.booking?.code };
}

/** The student ends the active session. NOT yet verified live; a STAGING CHANGE. */
export async function endSessionAsStudent(page) {
  await page.getByRole('button', { name: /إنهاء الجلسة|إنهاء/ }).first().click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: /تأكيد|إنهاء|نعم/ });
  if (await confirm.count()) await confirm.last().click();
}

/**
 * The student cancels the booking with the given code and returns the fine the dialog announced (EGP).
 * Verified live (2026-11-16): the booking opens from its card in "الإرشاد المهني" (/ar/student/professional-guidance/<id>), whose button
 * "إلغاء الحجز" opens a dialog with the fine ("سيتم خصم 5 ج.م كغرامة إلغاء…"), a reason box, and "تأكيد الإلغاء" (disabled until a
 * reason is typed). A STAGING CHANGE.
 */
export async function cancelBookingAsStudent(page, baseUrl, code, reason = 'Automation student cancellation') {
  await page.goto(`${baseUrl}/ar/student/professional-guidance`);
  const card = page.getByText(new RegExp(`#${code}\\b`)).first();
  await card.waitFor({ timeout: 60_000 });
  // The whole card is covered by its own link (an overlay), so click that link, not the code text under it.
  await card.locator('xpath=ancestor::*[.//a[contains(@href,"professional-guidance/")]][1]').locator('a[href*="professional-guidance/"]').first().click();
  await page.getByRole('button', { name: 'إلغاء الحجز' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText(/سيتم خصم/).waitFor({ timeout: 30_000 });
  const fine = Number((await dialog.innerText()).match(/خصم\s+([\d.,]+)\s*ج\.م/)?.[1]?.replace(/,/g, ''));
  await dialog.getByRole('textbox').fill(reason);
  const done = page.waitForResponse((r) => r.request().method() !== 'GET' && /\/api\//.test(r.url()), { timeout: 30_000 });
  await dialog.getByRole('button', { name: 'تأكيد الإلغاء' }).click();
  const response = await done;
  const body = await response.json().catch(() => ({}));
  expect(body.code, `Student cancellation answered ${response.status()}: ${JSON.stringify(body).slice(0, 160)}`).toBe(200);
  return fine;
}
