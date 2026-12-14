// Login and session: TR-AUTH-001 … TR-AUTH-009.
//
// These tests drive the login page itself, so each one uses a FRESH browser context and logs in on disposable trainer B.
// A logout or an expiry must never touch the saved sessions that other tests share. Invalid-login cases use a phone
// number that has no account, so no real account can be locked by repeated attempts.
// Verified: the login form, the wrong-password message, the device check (flows/login.flow.js). The sidebar logout
// button exists; what it does after the click is PROVISIONAL. Nothing here changes account data.
import { test, expect } from '../../../fixtures/index.js';
import { env, hasRole, roleCredentials } from '../../../config/env.js';
import { LOGIN_ERROR, submitLogin, passDeviceCheck, loginTrainer, logout } from '../../../flows/shared/login.flow.js';

const NO_ACCOUNT = { phone: '1200000000', password: 'Wrong-password-1' };

/** A fresh, session-free page plus the credentials of disposable trainer B; skips when they are not configured. */
async function freshTrainer(browser, role = 'disposableTrainerB') {
  test.skip(!hasRole(role) || !env.otpCode, `Needs the ${role} account and OTP_CODE (REQUIRED-TEST-DATA.md, section 0).`);
  const context = await browser.newContext();
  return { context, page: await context.newPage(), credentials: roleCredentials(role) };
}

test.describe('Login and session', () => {
  test('TR-AUTH-001 | Verify trainer login', async ({ browser }) => {
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    // The trainer logs in and reaches the trainer home.
    await expect(page.getByRole('button', { name: 'كورساتي', exact: true })).toBeVisible();
    await context.close();
  });

  test('TR-AUTH-002 | Verify invalid credentials', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await submitLogin(page, env.baseUrl, NO_ACCOUNT);
    // The login is rejected with feedback and the trainer stays on the login page.
    await expect(page.getByText(LOGIN_ERROR)).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/ar\/login/);
    await context.close();
  });

  test('TR-AUTH-003 | Verify required login fields', async ({ browser }) => {
    // The messages come from 04 §1 (AU-01, AU-03) and were not seen live; a different live wording is a finding.
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${env.baseUrl}/ar/login`);
    await page.getByRole('button', { name: 'تأكيد', exact: true }).first().click();
    await expect(page.getByText('أدخل رقم الموبايل')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('اكتب كلمة المرور')).toBeVisible();
    await expect(page).toHaveURL(/\/ar\/login/);
    await context.close();
  });

  test('TR-AUTH-004 | Verify suspended account login', async ({ browser }) => {
    // Pending Decision: "the configured suspended-account behavior" is not defined (Q-BA-13). Needs a trainer an admin
    // suspended (REQUIRED-TEST-DATA.md: Suspended trainer). Implemented: the login does not open the normal trainer
    // home, or it shows a suspension message.
    const { context, page, credentials } = await freshTrainer(browser, 'suspendedTrainer');
    await submitLogin(page, env.baseUrl, credentials);
    await passDeviceCheck(page, env.otpCode);
    await page.waitForTimeout(5000);
    const onHome = /\/ar\/trainer$/.test(page.url());
    const message = await page.getByText(/موقوف|إيقاف|تم إيقاف/).count();
    expect(!onHome || message > 0).toBe(true);
    await context.close();
  });

  test('TR-AUTH-005 | Verify logout', async ({ browser }) => {
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    await logout(page);
    await context.close();
  });

  test('TR-AUTH-006 | Verify protected page after logout', async ({ browser }) => {
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    await logout(page);
    // Protected content is not accessible without an active session.
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    await context.close();
  });

  test('TR-AUTH-007 | Verify session persistence after refresh', async ({ browser }) => {
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    await page.reload();
    // The session remains valid.
    await expect(page).toHaveURL(/\/ar\/trainer$/);
    await expect(page.getByRole('button', { name: 'كورساتي', exact: true })).toBeVisible({ timeout: 20_000 });
    await context.close();
  });

  test('TR-AUTH-008 | Verify session expiration', async ({ browser }) => {
    // Expiry is simulated on the client: the cookies and the local storage are cleared (the server lifetime is
    // unknown, Q-API-06). The website must redirect to the login page or show a clear message.
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    await context.clearCookies();
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await expect(async () => {
      const redirected = /\/ar\/login/.test(page.url());
      const message = await page.getByText(/انتهت|سجل الدخول|تسجيل الدخول/).count();
      expect(redirected || message > 0).toBe(true);
    }).toPass({ timeout: 20_000 });
    await context.close();
  });

  test('TR-AUTH-009 | Verify browser back after logout', async ({ browser }) => {
    const { context, page, credentials } = await freshTrainer(browser);
    await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
    await logout(page);
    await page.goBack();
    await page.waitForTimeout(3000);
    // Previously protected content is not accessible through the ended session.
    await expect(page.getByRole('button', { name: 'كورساتي', exact: true })).toHaveCount(0);
    await context.close();
  });
});
