// Completes the guardian profile created in 01 (name and location, the same test location as the other accounts) and submits it once.
// The plan file records the outcome. Never submits twice: if the plan already says "submitted", the test stops.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { LocationSelect } from '../../../pages/shared/components/LocationSelect.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');
const NAME = 'ولي امر تجريبي للاختبار';

test('guardian: fill the profile and submit once', async ({ page }) => {
  test.setTimeout(300_000);
  const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
  test.skip(plan.guardian.submitted === true, 'already submitted');
  await page.goto(`${env.baseUrl}/ar/login`);
  await page.locator('#phone').fill(plan.guardian.phone);
  await page.locator('#password').fill(env.registerPassword);
  await page.getByRole('button', { name: 'تأكيد', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  if (await dialog.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false)) {
    await page.waitForTimeout(800);
    await dialog.getByRole('button', { name: 'تأكيد', exact: true }).click();
    await expect(page.getByText('تحقق من جهازك')).toBeVisible({ timeout: 15_000 });
    for (let i = 0; i < 4; i++) await page.getByLabel(`رقم من الرمز ${i + 1}`).fill(env.otpCode.trim()[i]);
    await page.getByRole('button', { name: 'تأكيد', exact: true }).click();
  }
  await page.waitForTimeout(6000);
  if (!/\/register\/guardian$/.test(page.url())) await page.goto(`${env.baseUrl}/ar/register/guardian`);
  await expect(page.locator('#guardian-full-name')).toBeVisible({ timeout: 60_000 });
  await page.locator('#guardian-full-name').fill(NAME);
  await new LocationSelect(page, 'guardian').select('جمهورية مصر العربية', 'القاهرة', 'مدينة نصر');
  await page.getByRole('button', { name: 'إنشاء الحساب', exact: true }).click();
  // Submitted once: record the attempt before checking the result, so a rerun never submits again.
  plan.guardian.submitted = true;
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  await page.waitForTimeout(12000);
  const result = { url: page.url().replace(env.baseUrl, ''), text: (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 300) };
  plan.guardian.result = result;
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  await page.screenshot({ path: runFile('accounts-guardian-submitted.png'), fullPage: false });
  console.log('GUARDIAN RESULT', result.url);
});
