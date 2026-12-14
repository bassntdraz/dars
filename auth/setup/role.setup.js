// Logs in each configured non-trainer role (admin, second approved trainer, student) once and saves its session.
// A role runs only when its phone and password variables are set (see config/env.js, ROLE_ENV).
//
// The login sequence is the same one verified for the trainer on staging (phone and password, then the
// new-device check with the OTP). The landing check is "not on the login page", because the role home pages
// were not inspected. If a role lands somewhere else, this check passes only when the login completes.
import { test as setup, expect } from '@playwright/test';
import { env, ROLE_ENV, roleCredentials, hasRole } from '../../config/env.js';
import { roleSessionPath } from '../../fixtures/roles.fixtures.js';

for (const role of Object.keys(ROLE_ENV)) {
  setup(`authenticate ${ROLE_ENV[role].label}`, async ({ page }) => {
    setup.skip(!hasRole(role), `Not configured: set ${ROLE_ENV[role].phone} and ${ROLE_ENV[role].password}.`);
    setup.skip(!env.otpCode, 'Missing environment variables: OTP_CODE');
    const { phone, password } = roleCredentials(role);

    // The admin is a separate web app on its own host (env.adminBaseUrl, documented but unverified); every other role
    // logs in on the main site. The admin login method (phone or email) is unknown: this assumes the same form.
    const loginBase = role === 'admin' ? env.adminBaseUrl : env.baseUrl;
    await page.goto(`${loginBase}/ar/login`);
    await page.locator('#phone').fill(phone);
    await page.locator('#password').fill(password);
    await page.getByRole('button', { name: 'تأكيد', exact: true }).first().click();

    // A new device shows the method dialog, then the four-digit device check.
    const dialog = page.getByRole('dialog');
    const needsDevice = await dialog.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false);
    if (needsDevice) {
      await page.waitForTimeout(800);
      await dialog.getByRole('button', { name: 'تأكيد', exact: true }).click();
      await expect(page.getByText('تحقق من جهازك')).toBeVisible({ timeout: 15_000 });
      const digits = env.otpCode.trim().split('');
      for (let i = 0; i < 4; i++) {
        await page.getByLabel(`رقم من الرمز ${i + 1}`).fill(digits[i]);
      }
      await page.getByRole('button', { name: 'تأكيد', exact: true }).click();
    }

    await expect(page).not.toHaveURL(/\/ar\/login/, { timeout: 30_000 });
    await page.context().storageState({ path: roleSessionPath(role) });
  });
}
