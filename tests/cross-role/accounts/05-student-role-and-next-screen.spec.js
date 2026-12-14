// Continues a student account (ACCOUNT_KEY) from the plan: logs in, chooses "طالب أو خريج", and records the next screen's options (no submit).
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');
const KEY = process.env.ACCOUNT_KEY;

async function loginWithOtp(page, phone) {
  await page.goto(`${env.baseUrl}/ar/login`);
  await page.locator('#phone').fill(phone);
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
}

test('student: choose the student-or-graduate role and read the next screen (no submit)', async ({ page }) => {
  test.setTimeout(300_000);
  test.skip(!KEY, 'Set ACCOUNT_KEY.');
  const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
  await loginWithOtp(page, plan[KEY].phone);
  if (/\/role$/.test(page.url())) {
    await page.getByRole('button', { name: /^طالب أو خريج/ }).click();
    await page.getByRole('button', { name: 'متابعة', exact: true }).click();
    await page.waitForTimeout(5000);
  }
  const out = { key: KEY, url: page.url().replace(env.baseUrl, '') };
  out.buttons = (await page.getByRole('button').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  out.fields = await page.locator('input, select, textarea, [role=combobox], [role=radio], [role=switch]').evaluateAll((els) => els.map((e) => [e.tagName, e.type || '', e.id || '', e.getAttribute('name') || '', e.getAttribute('placeholder') || ''].join(' | ')));
  out.text = (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 700);
  await page.screenshot({ path: runFile(`accounts-${KEY}-next.png`), fullPage: true });
  fs.writeFileSync(runFile(`accounts-${KEY}-next.json`), JSON.stringify(out, null, 1));
  plan[KEY].status = `role step reached: ${out.url}`;
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
});
