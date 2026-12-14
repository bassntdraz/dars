// Creates one student account (key given by env ACCOUNT_KEY, e.g. student_g2_1) up to the role screen, and records it in the plan.
// Never re-creates: if the key already exists in the plan, the test stops.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount } from '../../../flows/registration/registration.flow.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');
const KEY = process.env.ACCOUNT_KEY;

test('student: register to OTP and stop on the role screen', async ({ page }) => {
  test.setTimeout(240_000);
  test.skip(!KEY, 'Set ACCOUNT_KEY (for example student_g2_1).');
  const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
  expect(plan[KEY], `${KEY} must not be created twice`).toBeFalsy();
  const identity = newRegistrationIdentity();
  await registerNewAccount(page, env.baseUrl, identity);
  plan[KEY] = { phone: identity.phone, status: 'otp-confirmed; role not chosen yet' };
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  await page.waitForURL(/\/role$/, { timeout: 60_000 });
});
