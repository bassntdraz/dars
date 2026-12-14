// Books, student and guardian side: opening a book, the format dialog, the printed-delivery fields, the checkout and the result.
//
// VERIFIED LIVE (2026-11-17/18), see docs/books/web-inspection.md:
//   - /ar/student/store/<id> has the button "شراء", which opens the dialog "اختر نوع كتابك" with two radios, "نسخة PDF" (selected by
//     default) and "نسخة مطبوعة", each with the price, and "الاستمرار للدفع" / "إغلاق".
//   - Choosing the printed copy shows, in the same dialog, a note that the price excludes delivery and two required fields
//     (#book-order-address "العنوان بالتفصيل", #book-order-phone "رقم هاتفك"); "الاستمرار للدفع" stays disabled until both are filled.
//   - The PDF path goes straight to "إتمام الدفع": radios "الدفع الإلكتروني" and "محفظة التطبيق", the format and price, and "تأكيد الدفع".
//   - The student's wallet balance is in GET user/profile (data.user.student_detail.balance); the owned books are in GET user/my-books.
import { expect } from '@playwright/test';
import { apiClient } from '../../shared/api-client.js';

/** Opens the details page of a store book and waits for the buy button. */
export async function openBook(page, baseUrl, id, { landing = 'student', studentId } = {}) {
  const q = landing === 'parent' && studentId ? `?student_id=${studentId}` : '';
  await page.goto(`${baseUrl}/ar/${landing}/store/${id}${q}`);
  await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible({ timeout: 90_000 });
}

/** Presses "شراء" and returns the format dialog. */
export async function openFormatDialog(page) {
  await page.getByRole('button', { name: 'شراء', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('اختر نوع كتابك')).toBeVisible({ timeout: 30_000 });
  return dialog;
}

export const formatRadio = (dialog, kind) => dialog.getByRole('radio', { name: kind === 'printed' ? /نسخة مطبوعة/ : /نسخة PDF/ });

/** Chooses the format (pdf or printed) and presses "الاستمرار للدفع". Printed needs { address, phone }. */
export async function continueToCheckout(page, dialog, kind, delivery = {}) {
  await formatRadio(dialog, kind).click();
  if (kind === 'printed') {
    await dialog.locator('#book-order-address').fill(delivery.address ?? 'المهندسين، الجيزة، شارع الاختبار، الدور الثالث');
    await dialog.locator('#book-order-phone').fill(delivery.phone ?? '01012345678');
  }
  await dialog.getByRole('button', { name: 'الاستمرار للدفع' }).click();
  // "إتمام الدفع" appears twice (the heading and its description), so the pay button is the unambiguous marker.
  await expect(dialog.getByRole('button', { name: 'تأكيد الدفع' })).toBeVisible({ timeout: 30_000 });
  return dialog;
}

/** Selects a payment method in the checkout dialog: 'wallet' or 'card'. */
export async function choosePayment(dialog, method) {
  await dialog.getByRole('radio', { name: method === 'wallet' ? /محفظة التطبيق/ : /الدفع الإلكتروني/ }).click();
}

/**
 * Presses "تأكيد الدفع" and reports the first write request the app sends: { status, code, body, url }.
 * This CHANGES STAGING DATA (a purchase, and for the wallet a debit).
 */
export async function confirmPayment(page, dialog, { wait = 60_000 } = {}) {
  const answered = page.waitForResponse((r) => r.request().method() !== 'GET' && /\/api\//.test(r.url()), { timeout: wait }).catch(() => null);
  await dialog.getByRole('button', { name: 'تأكيد الدفع' }).click();
  const response = await answered;
  if (!response) return { sent: false };
  const body = await response.json().catch(() => ({}));
  return { sent: true, status: response.status(), code: body.code, body, url: response.url().split('/api/')[1], payload: response.request().postData() };
}

/** The wallet balance of the signed-in student, exact (the screens round to whole numbers). */
export async function studentBalance(page, baseUrl) {
  const api = await apiClient(page, baseUrl, 'student');
  const { body } = await api.get('user/profile');
  const user = body.data?.user ?? body.data ?? {};
  return Number((user.student_detail ?? body.data?.student_detail ?? {}).balance);
}

/**
 * What the student owns (GET user/my-books). Verified live: an item has id (the purchase record), book_id, title, purchase_type
 * ("pdf" or printed), material_name, classroom_name, pdf_files[] with a signed download_url, and delivery_status* for a printed order.
 */
export async function ownedBooks(page, baseUrl) {
  const api = await apiClient(page, baseUrl, 'student');
  const { body } = await api.get('user/my-books?pagination=on&limit_per_page=100&page=1');
  return body.data || [];
}

/** The book ids (not the purchase record ids) the student owns. */
export async function ownedBookIds(page, baseUrl) {
  return (await ownedBooks(page, baseUrl)).map((b) => b.book_id);
}

/**
 * Pays with the electronic method: confirms, follows the app to the test payment gateway (/pay-online/<n>/...) and presses its
 * "Success" or "Faild" [sic] button, then reports where the app ends up. CHANGES STAGING DATA when the outcome is success.
 */
export async function payByCard(page, dialog, outcome) {
  const request = await confirmPayment(page, dialog);
  if (!request.sent) return { request, reached: false };
  await page.waitForURL(/pay-online/, { timeout: 60_000 });
  const gatewayUrl = page.url();
  await page.getByRole('button', { name: outcome === 'success' ? 'Success' : 'Faild', exact: true }).or(page.getByText(outcome === 'success' ? 'Success' : 'Faild', { exact: true })).first().click();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(8000);
  return { request, reached: true, gatewayUrl, finalUrl: page.url(), text: (await page.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 300) };
}

/** The exact app wallet balance of the signed-in guardian (GET parent/wallet). */
export async function guardianBalance(page, baseUrl) {
  const api = await apiClient(page, baseUrl, 'parent');
  const { body } = await api.get('parent/wallet');
  return Number(body.balance);
}
