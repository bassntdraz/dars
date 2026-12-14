// Logs in the existing approved trainer once and saves the session for authenticated tests.
// Runs only when TRAINER_PHONE and TRAINER_PASSWORD are set (see playwright.config.js).
//
// Sequence verified by hand on staging (read-only inspection, not executed as a test):
//   login page -> phone + password -> method dialog -> "verify your device" with 4 code inputs -> /ar/trainer
// The code is the fixed staging OTP (OTP_CODE).
import { test as setup, expect } from '@playwright/test';
import { env, missingEnv } from '../../config/env.js';
import { APPROVED_TRAINER_SESSION } from '../../fixtures/trainer.fixtures.js';

setup('authenticate existing approved trainer', async ({ page }) => {
  const missing = missingEnv('OTP_CODE');
  setup.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

  await page.goto(`${env.baseUrl}/ar/login`);
  await page.locator('#phone').fill(env.trainerPhone);
  await page.locator('#password').fill(env.trainerPassword);
  // Two "تأكيد" buttons exist once the dialog opens; the login submit is the first.
  await page.getByRole('button', { name: 'تأكيد', exact: true }).first().click();

  // New-device verification: only a new or untrusted device shows the method dialog. A known device goes
  // straight to the dashboard (seen on staging), so the dialog steps run only when the dialog appears.
  const dialog = page.getByRole('dialog');
  const needsDevice = await dialog.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false);
  if (needsDevice) {
    // The dialog ignores a click made the instant it appears (observed on staging), so let it settle.
    await page.waitForTimeout(800);
    await dialog.getByRole('button', { name: 'تأكيد', exact: true }).click();

    // "Verify your device": four single-digit inputs.
    await expect(page.getByText('تحقق من جهازك')).toBeVisible({ timeout: 15_000 });
    const digits = env.otpCode.trim().split('');
    for (let i = 0; i < 4; i++) {
      await page.getByLabel(`رقم من الرمز ${i + 1}`).fill(digits[i]);
    }
    await page.getByRole('button', { name: 'تأكيد', exact: true }).click();
  }

  await expect(page).toHaveURL(/\/ar\/trainer$/, { timeout: 30_000 });
  await page.context().storageState({ path: APPROVED_TRAINER_SESSION });
});
