// Creates the guardian account (requested 2026-11-26: one guardian and three students, all to be linked by the QA lead).
// Stops on the role screen after OTP and records the role options, so the right role can be chosen. Never re-creates an account:
// the plan file keeps each phone once it has been created.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount } from '../../../flows/registration/registration.flow.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');

test('guardian: register to OTP and read the role options', async ({ page }) => {
  test.setTimeout(240_000);
  const plan = fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {};
  expect(plan.guardian, 'the guardian must not be created twice').toBeFalsy();
  const identity = newRegistrationIdentity();
  await registerNewAccount(page, env.baseUrl, identity);
  plan.guardian = { phone: identity.phone, status: 'otp-confirmed; role not chosen yet' };
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  await page.waitForURL(/\/role$/, { timeout: 60_000 });
  const options = await page.getByRole('button').allInnerTexts();
  fs.writeFileSync(runFile('accounts-role-options.json'), JSON.stringify(options.map((t) => t.trim()).filter(Boolean), null, 1));
});
