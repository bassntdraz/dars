// Continues the guardian account created in 01: logs in with the saved phone, chooses the guardian role and reads the profile screen.
// Does not submit the profile: the screen fields are recorded first.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');

test('guardian: choose role, read the profile screen (no submit)', async ({ page }) => {
  test.setTimeout(300_000);
  const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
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
  const out = { afterLoginUrl: page.url().replace(env.baseUrl, '') };
  if (/\/role$/.test(page.url())) {
    await page.getByRole('button', { name: /^ولي أمر/ }).click();
    await page.getByRole('button', { name: 'متابعة', exact: true }).click();
    await page.waitForTimeout(5000);
  }
  out.profileUrl = page.url().replace(env.baseUrl, '');
  out.fields = await page.locator('input, select, textarea, [role=combobox], [role=switch], button').evaluateAll((els) => els.map((e) => [e.tagName, e.type || '', e.id || '', e.getAttribute('name') || '', e.getAttribute('placeholder') || '', e.getAttribute('aria-label') || '', (e.innerText || e.value || '').trim().slice(0, 40)].join(' | ')));
  out.text = (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 700);
  await page.screenshot({ path: runFile('accounts-guardian-profile.png'), fullPage: true });
  fs.writeFileSync(runFile('accounts-guardian-profile.json'), JSON.stringify(out, null, 1));
});
