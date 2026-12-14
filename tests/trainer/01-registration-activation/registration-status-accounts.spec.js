// Trainer account states that need an existing account: TR-REG-011, 012, 013.
//
// These cannot be built by a test: an account cannot be backdated by 24 hours (TR-REG-011), and a rejection needs an admin
// (TR-REG-012, 013). They use accounts supplied through the environment (regData in data.js; REQUIRED-TEST-DATA.md
// 0.3). Each case logs in on a FRESH browser context. A missing account skips the case and names the variables.
// PROVISIONAL: the rejected-trainer screen ("تم رفض البيانات", "تعديل البيانات", from docs/03 section 2 [C S8]) and the
// resubmit control were not seen.
import { test, expect } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { submitLogin, passDeviceCheck } from '../../../flows/shared/login.flow.js';
import { regData, hasAccount } from './data.js';

/** Logs the account in on a fresh device and waits for the waiting or rejection screen. */
async function openAccount(browser, account) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await submitLogin(page, env.baseUrl, account);
  await passDeviceCheck(page, env.otpCode);
  await page.waitForTimeout(4000);
  return { context, page };
}

const supportControl = (page) =>
  page.getByRole('button', { name: /تواصل مع الدعم/ }).or(page.getByRole('link', { name: /تواصل مع الدعم/ }));

test.describe('Trainer account states from existing accounts', () => {
  test('TR-REG-011 | Verify Contact Support activation after 24 hours', async ({ browser }) => {
    test.skip(!hasAccount(regData.agedPending) || !env.otpCode, 'Needs DATA AGED_PENDING_TRAINER_PHONE and AGED_PENDING_TRAINER_PASSWORD: a Pending trainer created more than 24 hours ago (Q-API-03).');
    const { context, page } = await openAccount(browser, regData.agedPending);
    // Contact Support becomes available after 24 hours, without changing the Pending status.
    await expect(page).toHaveURL(/\/ar\/waiting/);
    await expect(supportControl(page).first()).toBeEnabled();
    await context.close();
  });

  test('TR-REG-012 | Verify rejected trainer can edit rejected information', async ({ browser }) => {
    test.skip(!hasAccount(regData.rejected) || !env.otpCode, 'Needs DATA REJECTED_TRAINER_PHONE and REJECTED_TRAINER_PASSWORD: a trainer an admin rejected with rejected information (ADM-01).');
    const { context, page } = await openAccount(browser, regData.rejected);
    // The rejection is shown, and "Edit Data" opens the page that holds the rejected data.
    await expect(page.getByText(/تم رفض البيانات/)).toBeVisible();
    await page.getByRole('button', { name: /تعديل البيانات/ }).or(page.getByRole('link', { name: /تعديل البيانات/ })).first().click();
    await expect(page).not.toHaveURL(/\/ar\/waiting/);
    // The trainer can modify it: a field on the page accepts input.
    const field = page.locator('input:not([type=file]):not([disabled]):not([readonly])').first();
    await expect(field).toBeEditable();
    await context.close();
  });

  test('TR-REG-013 | Verify resubmission after correcting rejected data', { tag: '@modifies-staging' }, async ({ browser }) => {
    test.skip(!hasAccount(regData.rejected) || !env.otpCode, 'Needs DATA REJECTED_TRAINER_PHONE and REJECTED_TRAINER_PASSWORD: a rejected trainer test account (this case resubmits it, so it is used once per rejection).');
    const { context, page } = await openAccount(browser, regData.rejected);
    await page.getByRole('button', { name: /تعديل البيانات/ }).or(page.getByRole('link', { name: /تعديل البيانات/ })).first().click();
    const field = page.locator('input:not([type=file]):not([disabled]):not([readonly])').first();
    await field.fill('Test Trainer Corrected');
    // PROVISIONAL submit control: the resubmit button text is not known.
    await page.getByRole('button', { name: /إرسال|حفظ|متابعة|إنشاء الحساب/ }).last().click();
    // The account status returns to Pending and the trainer lands on the Waiting Screen; features stay inaccessible.
    await expect(page).toHaveURL(/\/ar\/waiting/, { timeout: 30_000 });
    await page.goto(`${env.baseUrl}/ar/trainer`);
    await expect(page).toHaveURL(/\/ar\/waiting/, { timeout: 20_000 });
    await context.close();
  });
});
