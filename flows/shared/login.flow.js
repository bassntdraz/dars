// Login for tests that exercise the login page itself (TR-AUTH-*). Uses a FRESH browser context, never the saved
// session: logging out or expiring a saved session would break every other test that shares it.
//
// Verified on staging (read-only inspection, 2026-11-09):
//   - /ar/login has the tabs "رقم الموبايل" and "البريد الإلكتروني", the inputs #phone and #password, the button "تأكيد",
//     "نسيت كلمة المرور؟", and "إنشاء حساب";
//   - a wrong password shows "رقم الهاتف أو كلمة المرور غير صحيحة" and stays on /ar/login;
//   - a new device shows a method dialog, then "تحقق من جهازك" with four inputs labelled "رقم من الرمز N".
import { expect } from '@playwright/test';

export const LOGIN_ERROR = 'رقم الهاتف أو كلمة المرور غير صحيحة';

/** Fills the login form and presses "تأكيد" once. Does not wait for the result. */
export async function submitLogin(page, baseUrl, { phone, password }) {
  await page.goto(`${baseUrl}/ar/login`);
  await page.locator('#phone').fill(phone);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'تأكيد', exact: true }).first().click();
}

/** Completes the new-device check (method dialog, then the four-digit code) when it appears. */
export async function passDeviceCheck(page, otp) {
  const dialog = page.getByRole('dialog');
  const needed = await dialog.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false);
  if (!needed) return false;
  await page.waitForTimeout(800); // the dialog ignores a click made the instant it appears
  await dialog.getByRole('button', { name: 'تأكيد', exact: true }).click();
  await expect(page.getByText('تحقق من جهازك')).toBeVisible({ timeout: 15_000 });
  const digits = otp.trim().split('');
  for (let i = 0; i < 4; i++) await page.getByLabel(`رقم من الرمز ${i + 1}`).fill(digits[i]);
  await page.getByRole('button', { name: 'تأكيد', exact: true }).click();
  return true;
}

/** Full login: submit, pass the device check, and wait for the trainer home. */
export async function loginTrainer(page, baseUrl, credentials, otp) {
  await submitLogin(page, baseUrl, credentials);
  await passDeviceCheck(page, otp);
  await expect(page).toHaveURL(/\/ar\/trainer$/, { timeout: 30_000 });
}

/** Clicks the sidebar logout button, handling a confirmation dialog if one appears. PROVISIONAL: the result of the click. */
export async function logout(page) {
  await page.getByRole('button', { name: 'تسجيل الخروج', exact: true }).click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: /تأكيد|تسجيل الخروج|نعم/ });
  if (await confirm.count()) await confirm.first().click();
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
}
