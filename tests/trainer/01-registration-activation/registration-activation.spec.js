// Trainer account activation: TR-REG-009, TR-REG-010, TR-REG-014.
//
// One new trainer is registered completely (beforeAll) and left Pending on the waiting screen. The cases then run in
// order on that account: 009 and 010 while it is Pending, and 014 last, when an admin approves it. Each case that uses
// the new account is tagged @creates-account; 014 also changes data (an admin decision) and carries @modifies-staging.
// PROVISIONAL: the admin screens (flows/adminDecision.flow.js) and the Contact Support control on the waiting screen
// (not visible on the captured page, Q-BA-33). Without an admin account, 014 skips and names it.
import { test, expect, hasRoleSession, roleSessionPath } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount, selectRole } from '../../../flows/registration/registration.flow.js';
import {
  TRAINER_ROLE, completeTrainerProfile, uploadTrainerDocuments, submitTrainerRegistration,
} from '../../../flows/registration/trainer.js';
import { decideRegistration } from '../../../flows/admin/adminDecision.flow.js';
import { loginTrainer } from '../../../flows/shared/login.flow.js';

const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');

test.describe('Trainer account activation (one Pending account)', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

  /** @type {import('@playwright/test').BrowserContext} */
  let context;
  /** @type {import('@playwright/test').Page} */
  let page;
  let identity;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    identity = newRegistrationIdentity();
    await registerNewAccount(page, env.baseUrl, identity);
    await selectRole(page, TRAINER_ROLE);
    await completeTrainerProfile(page);
    await uploadTrainerDocuments(page);
    await submitTrainerRegistration(page);
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('TR-REG-009 | Verify trainer remains restricted while account is Pending', { tag: '@creates-account' }, async () => {
    // BA CONFIRMATION NEEDED: which features are restricted is not listed (Q-BA-14). Implemented: the home page and
    // three feature pages all send the Pending trainer back to the waiting screen.
    for (const path of ['/ar/trainer', '/ar/trainer/courses', '/ar/trainer/wallet', '/ar/trainer/consulting']) {
      await page.goto(`${env.baseUrl}${path}`);
      // The trainer remains on the Waiting Screen and cannot access platform features before admin approval.
      await expect(page, `${path} must not open for a Pending trainer`).toHaveURL(/\/ar\/waiting/, { timeout: 20_000 });
    }
  });

  test('TR-REG-010 | Verify Contact Support availability before 24 hours', { tag: '@creates-account' }, async () => {
    // Pending Decision: the Contact Support control was not visible on the captured waiting-screen text, so its place
    // and wording are unknown (Q-BA-33). Implemented: the control, when it exists, is not usable.
    await page.goto(`${env.baseUrl}/ar/waiting`);
    await page.waitForTimeout(3000);
    const control = page.getByRole('button', { name: /تواصل مع الدعم/ }).or(page.getByRole('link', { name: /تواصل مع الدعم/ }));
    if (await control.count()) {
      const disabled = (await control.first().isDisabled()) || (await control.first().getAttribute('aria-disabled')) === 'true';
      expect(disabled, 'Contact Support must not be activated before 24 hours').toBe(true);
    } else {
      await expect(control).toHaveCount(0);
    }
  });

  test('TR-REG-014 | Verify trainer access after admin approval', { tag: ['@creates-account', '@modifies-staging'] }, async ({ browser }) => {
    // PROVISIONAL admin screens. Needs the admin account (ADMIN_PHONE and ADMIN_PASSWORD, ADM-01).
    test.skip(!hasRoleSession('admin'), 'Needs the admin account (ADMIN_PHONE, ADMIN_PASSWORD) and the role setup (ADM-01).');
    const adminContext = await browser.newContext({ storageState: roleSessionPath('admin') });
    const adminPage = await adminContext.newPage();
    await decideRegistration(adminPage, { phone: identity.phone, decision: 'approve' });
    await adminContext.close();

    // The trainer, on a fresh device, now reaches the home page and the platform features.
    const trainerContext = await browser.newContext();
    const trainerPage = await trainerContext.newPage();
    await loginTrainer(trainerPage, env.baseUrl, { phone: identity.phone, password: identity.password }, env.otpCode);
    await expect(trainerPage.getByRole('button', { name: 'كورساتي', exact: true })).toBeVisible();
    await trainerPage.goto(`${env.baseUrl}/ar/trainer/courses`);
    await expect(trainerPage).toHaveURL(/\/ar\/trainer\/courses$/);
    await trainerContext.close();
  });
});
