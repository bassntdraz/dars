// Wallet cases that need another party: a student paying, a payment gateway, or the admin deciding a withdrawal.
//
// PROVISIONAL, and this file says so: no payment screen, student purchase or booking screen, gateway page, or admin
// withdrawal screen has been inspected. The payment gateway is documented as "not designed" (docs/06 section 5), no admin
// account exists (Q-RP-01), and the graduate students hold no subscription. Selectors are guesses from common patterns
// and must be verified at the first run. Every function that pays, buys, or decides changes staging data, so the tests
// that call them are tagged @modifies-staging and run on a DISPOSABLE trainer.
import { expect } from '@playwright/test';
import { env } from '../../../config/env.js';

const PAY = /ادفع|دفع|إتمام الدفع|تأكيد الدفع|Pay/i;
const CANCEL_PAY = /إلغاء|رجوع|Cancel|Fail/i;

/** Completes (or abandons) the payment gateway page that opens after a top-up or a purchase. PROVISIONAL. */
export async function completeGateway(page, { succeed }) {
  await page.waitForLoadState('domcontentloaded');
  // Verified live (2026-11-16): the test gateway (/pay-online/<n>/charge_wallet) has two buttons, "Success" and "Faild" [sic].
  const button = page.getByRole('button', { name: succeed ? 'Success' : 'Faild', exact: true }).or(page.getByText(succeed ? 'Success' : 'Faild', { exact: true })).first();
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
}

/** A student buys a course by title from the student area. PROVISIONAL screens. Stops at the gateway. */
export async function studentBuyCourse(student, baseUrl, title) {
  await student.goto(`${baseUrl}/ar/student`);
  await student.getByRole('button', { name: 'الكورسات', exact: true }).click();
  await student.getByText(title, { exact: false }).first().click();
  await student.getByRole('button', { name: /اشترك|شراء|اشتري/ }).first().click();
}

/** A student books a consultation by title. PROVISIONAL screens. Stops at the gateway. */
export async function studentBookConsultation(student, baseUrl, title) {
  await student.goto(`${baseUrl}/ar/student`);
  await student.getByRole('button', { name: 'المعلمين', exact: true }).click();
  await student.getByText(title, { exact: false }).first().click();
  await student.getByRole('button', { name: /احجز|حجز/ }).first().click();
}

/** Re-opens the page the gateway returned to, to replay a "payment confirmed" event from the browser. PROVISIONAL. */
export async function replayGatewayReturn(page, returnUrl) {
  await page.goto(returnUrl);
  await page.waitForLoadState('domcontentloaded');
}

/** The admin web app's withdrawals list. PROVISIONAL path on the documented admin host (env.adminBaseUrl). */
export async function openAdminWithdrawals(admin) {
  await admin.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await admin.getByRole('link', { name: /السحب|طلبات السحب|Withdraw/i }).first().click();
}

/** Finds a pending withdrawal by amount on the admin list and approves or rejects it. PROVISIONAL. */
export async function decideWithdrawal(admin, { amount, decision }) {
  await openAdminWithdrawals(admin);
  const row = admin.locator('tr, li').filter({ hasText: String(amount) }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await admin.getByRole('button', { name: decision === 'approve' ? /موافقة|قبول|Approve/i : /رفض|Reject/i }).first().click();
  const confirm = admin.getByRole('dialog').getByRole('button', { name: /تأكيد|نعم|Confirm/i });
  if (await confirm.count()) await confirm.first().click();
}

/** Sets an admin configuration value (commission or minimum withdrawal). PROVISIONAL screens and labels. */
export async function setAdminConfig(admin, { label, value }) {
  await admin.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await admin.getByRole('link', { name: /الإعدادات|Settings/i }).first().click();
  const field = admin.getByLabel(label);
  await field.fill(String(value));
  await admin.getByRole('button', { name: /حفظ|Save/i }).first().click();
}

/** Opens a trainer's financial details on the admin side by trainer phone. PROVISIONAL. */
export async function openAdminTrainerFinancials(admin, phone) {
  await admin.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await admin.getByRole('link', { name: /المدربين|Trainers/i }).first().click();
  await admin.getByText(phone, { exact: false }).first().click();
}
