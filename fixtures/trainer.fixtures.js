// Trainer fixtures. Two paths:
//  - Existing approved trainer: an authenticated page from the saved session
//    (created by auth/setup/trainer-existing.setup.js).
//  - New accounts: use base newUser() and flows/registration/registration.flow.js.
// Tests that need the approved account must call requireApprovedTrainer() first, which
// skips them with a Blocked reason when no session exists. They are not run and not hidden.
import fs from 'node:fs';
import path from 'node:path';
import { test as base } from '@playwright/test';
import { env } from '../config/env.js';

export const APPROVED_TRAINER_SESSION = path.resolve('auth', '.auth', 'trainer.json');

export const BLOCKED_NO_APPROVED_TRAINER =
  'Blocked [NO-APPROVED-TRAINER]: needs an existing approved trainer. Set TRAINER_PHONE and TRAINER_PASSWORD; the setup project (trainer-existing-setup) must run first to save the session.';

/** True when a saved approved-trainer session exists. */
export function hasApprovedTrainerSession() {
  return fs.existsSync(APPROVED_TRAINER_SESSION) && env.hasApprovedTrainer;
}

/**
 * Call inside a describe block (or at file level):
 *   requireApprovedTrainer(test)
 * Skips each test with a Blocked reason when the approved account is not available.
 * The check runs in a beforeEach hook, AFTER the setup project has saved the session. Checking at
 * collection time would run before the setup and always skip.
 * @param {import('@playwright/test').TestType<any, any>} t
 */
export function requireApprovedTrainer(t) {
  t.beforeEach(() => {
    t.skip(!hasApprovedTrainerSession(), BLOCKED_NO_APPROVED_TRAINER);
  });
}

export const test = base.extend({
  /** Page opened with the saved approved-trainer session. */
  approvedTrainerPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: APPROVED_TRAINER_SESSION });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});
