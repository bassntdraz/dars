// Password change: TR-PRO-015 … TR-PRO-020.
//
// SAFETY: these change a password, so they run ONLY on disposable trainer B, on FRESH browser contexts (never the saved
// session), and carry @modifies-staging. A test that really changes the password restores it afterwards in a
// finally block, so the account stays usable. The primary trainer's password is never touched (it would lock every
// authenticated test out). Success text "تم تغيير كلمة المرور بنجاح" comes from 04 section 3 and was not seen live.
// Validation outcomes are asserted by behavior: after a rejected change the ORIGINAL password still logs in.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env, roleCredentials } from '../../../config/env.js';
import { loginTrainer, submitLogin, passDeviceCheck, LOGIN_ERROR } from '../../../flows/shared/login.flow.js';
import { freshLoggedIn, changePassword, expectPasswordChanged, restorePassword, openProfile, PASSWORD_CHANGED } from '../../../flows/trainer/profile/profile.flow.js';
import { PasswordDialog } from '../../../pages/trainer/profile/ProfilePage.js';
import { TEMP_PASSWORD } from '../../../test-data/trainer/accountScenarios.js';

const ROLE = 'disposableTrainerB';

/** The original password still logs in on a brand-new context. */
async function expectOriginalStillWorks(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await loginTrainer(page, env.baseUrl, roleCredentials(ROLE), env.otpCode);
  await context.close();
}

test.describe('Password change (disposable trainer B, fresh contexts)', () => {
  requireRole(test, ROLE, 'ACC-DISP');

  test('TR-PRO-015 | Verify current password validation', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page } = await freshLoggedIn(browser, test, ROLE);
    await changePassword(page, { current: 'Wrong-current-1', next: TEMP_PASSWORD });
    await page.waitForTimeout(4000);
    // The password change is rejected: no success message, and the original password still works.
    await expect(page.getByText(PASSWORD_CHANGED, { exact: false })).toHaveCount(0);
    await context.close();
    await expectOriginalStillWorks(browser);
  });

  test('TR-PRO-016 | Verify new password confirmation matching', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page, credentials } = await freshLoggedIn(browser, test, ROLE);
    await changePassword(page, { current: credentials.password, next: TEMP_PASSWORD, confirm: 'Different-123' });
    await page.waitForTimeout(4000);
    // The change is rejected when the two values do not match.
    await expect(page.getByText(PASSWORD_CHANGED, { exact: false })).toHaveCount(0);
    await context.close();
    await expectOriginalStillWorks(browser);
  });

  test('TR-PRO-017 | Verify successful password change', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page, credentials } = await freshLoggedIn(browser, test, ROLE);
    let changed = false;
    try {
      await changePassword(page, { current: credentials.password, next: TEMP_PASSWORD });
      // The password is changed successfully.
      await expectPasswordChanged(page);
      changed = true;
    } finally {
      await context.close();
      if (changed) await restorePassword(browser, test, ROLE, TEMP_PASSWORD, credentials.password);
    }
  });

  test('TR-PRO-018 | Verify login using the new password', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page, credentials } = await freshLoggedIn(browser, test, ROLE);
    let changed = false;
    try {
      await changePassword(page, { current: credentials.password, next: TEMP_PASSWORD });
      await expectPasswordChanged(page);
      changed = true;
      // Login succeeds with the new password, on a new context.
      const second = await browser.newContext();
      const secondPage = await second.newPage();
      await loginTrainer(secondPage, env.baseUrl, { ...credentials, password: TEMP_PASSWORD }, env.otpCode);
      await second.close();
    } finally {
      await context.close();
      if (changed) await restorePassword(browser, test, ROLE, TEMP_PASSWORD, credentials.password);
    }
  });

  test('TR-PRO-019 | Verify rejecting old password after password change', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page, credentials } = await freshLoggedIn(browser, test, ROLE);
    let changed = false;
    try {
      await changePassword(page, { current: credentials.password, next: TEMP_PASSWORD });
      await expectPasswordChanged(page);
      changed = true;
      // Login using the old password is rejected.
      const second = await browser.newContext();
      const secondPage = await second.newPage();
      await submitLogin(secondPage, env.baseUrl, credentials);
      await passDeviceCheck(secondPage, env.otpCode);
      await expect(secondPage.getByText(LOGIN_ERROR)).toBeVisible({ timeout: 20_000 });
      await expect(secondPage).toHaveURL(/\/ar\/login/);
      await second.close();
    } finally {
      await context.close();
      if (changed) await restorePassword(browser, test, ROLE, TEMP_PASSWORD, credentials.password);
    }
  });

  test('TR-PRO-020 | Verify handling password change with an expired session', { tag: '@modifies-staging' }, async ({ browser }) => {
    const { context, page, credentials } = await freshLoggedIn(browser, test, ROLE);
    // The dialog is filled first, THEN the session is expired on the client (the server lifetime is unknown, Q-API-06:
    // cookies and storage are cleared), THEN the form is submitted.
    const profile = await openProfile(page);
    await profile.passwordEdit.click();
    const dialog = new PasswordDialog(page);
    await expect(dialog.heading).toBeVisible();
    await dialog.current.fill(credentials.password);
    await dialog.next.fill(TEMP_PASSWORD);
    await dialog.confirm.fill(TEMP_PASSWORD);
    await context.clearCookies();
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    if (await dialog.save.isEnabled()) await dialog.save.click();
    // The unauthenticated request is rejected and the trainer is redirected to login (or the page re-authenticates).
    await expect(async () => {
      expect(page.url().includes('/ar/login') || (await page.getByText(PASSWORD_CHANGED, { exact: false }).count()) === 0).toBe(true);
    }).toPass({ timeout: 20_000 });
    await page.goto(`${env.baseUrl}/ar/trainer/profile`);
    await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    await context.close();
    // The password was not changed: the original still works.
    await expectOriginalStillWorks(browser);
  });
});
