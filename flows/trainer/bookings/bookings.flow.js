// Booking actions that CHANGE staging data. Only tests tagged @modifies-staging on a DISPOSABLE trainer may call these.
//
// Verified: the buttons "بدء الجلسة" and "إلغاء الحجز" on an upcoming booking row (BookingsPage.js).
// PROVISIONAL: everything after the click. The cancellation dialog, the reason field, the confirm button, and the
// session screen were never opened (clicking would change data). Labels below are guesses from common patterns.
import { expect } from '@playwright/test';

/** Clicks "إلغاء الحجز" on a row, fills the reason, and confirms. PROVISIONAL dialog. */
export async function cancelBooking(page, bookings, reason, index = 0) {
  await bookings.cancelButton(index).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  await dialog.getByRole('textbox').fill(reason);
  const confirm = dialog.getByRole('button', { name: /تأكيد|إلغاء الحجز|إرسال/ }).last();
  // Verified live (2026-11-16): the dialog first shows "جارٍ حساب غرامة الإلغاء…" and keeps the confirm button disabled until the
  // fine is calculated. Wait for that, then an invalid reason may still leave the button disabled (client-side validation).
  await dialog.getByText('جارٍ حساب غرامة الإلغاء').waitFor({ state: 'hidden', timeout: 45_000 }).catch(() => {});
  // An invalid reason may leave the confirm button disabled (client-side validation): then nothing is sent.
  if (await confirm.isEnabled()) await confirm.click();
}

/** Clicks "بدء الجلسة" on a row. PROVISIONAL session screen. */
export async function startSession(page, bookings, index = 0) {
  await bookings.startButton(index).click();
}

/** Opens the violation report control during a session and submits a reason. PROVISIONAL. */
export async function submitViolationReport(page, reason) {
  await page.getByRole('button', { name: /إبلاغ|مخالفة/ }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill(reason);
  await dialog.getByRole('button', { name: /إرسال|تأكيد|إبلاغ/ }).last().click();
}
