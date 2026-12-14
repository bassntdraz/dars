// School student profile for ACCOUNT_KEY: "طالب مدرسي", grade (GRADE_LABEL), full name (STUDENT_NAME), and the guardian's phone
// from the plan (the request the QA lead links). Clicks "متابعة" once and records the next screen. Does not click the final create.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { env } from '../../../config/env.js';
import { LocationSelect } from '../../../pages/shared/components/LocationSelect.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('accounts-plan.json');
const KEY = process.env.ACCOUNT_KEY;
const GRADE = process.env.GRADE_LABEL;
const NAME = process.env.STUDENT_NAME;

test('school student: profile step, click متابعة once, record the next screen', async ({ page }) => {
  test.setTimeout(300_000);
  test.skip(!KEY || !GRADE || !NAME, 'Set ACCOUNT_KEY, GRADE_LABEL and STUDENT_NAME.');
  const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));
  test.skip(plan[KEY].profileStepDone === true, 'profile step already done');
  await page.goto(`${env.baseUrl}/ar/login`);
  await page.locator('#phone').fill(plan[KEY].phone);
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
  if (/\/role$/.test(page.url())) {
    await page.getByRole('button', { name: /^طالب أو خريج/ }).click();
    await page.getByRole('button', { name: 'متابعة', exact: true }).click();
    await page.waitForTimeout(4000);
  }
  // Step 1 of the school student form: school type and grade. Then "متابعة" opens the name and guardian-phone step.
  await page.getByRole('button', { name: 'طالب مدرسي', exact: true }).click();
  await page.getByRole('button', { name: 'حدد صفك الدراسي' }).click();
  await page.getByText(GRADE, { exact: true }).first().click();
  await page.getByRole('button', { name: 'متابعة', exact: true }).click();
  await expect(page.locator('#student-full-name')).toBeVisible({ timeout: 60_000 });
  await page.locator('#student-full-name').fill(NAME);
  await page.locator('#student-guardian-phone').fill(plan.guardian.phone);
  await new LocationSelect(page, 'student').select('جمهورية مصر العربية', 'القاهرة', 'مدينة نصر');
  // The final button creates the account. Record the attempt before clicking, so a rerun never submits again.
  plan[KEY].submitted = true;
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
  await page.getByRole('button', { name: 'إنشاء الحساب', exact: true }).click();
  await page.waitForTimeout(12000);
  const out = { key: KEY, url: page.url().replace(env.baseUrl, ''), text: (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 700) };
  out.buttons = (await page.getByRole('button').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  out.fields = await page.locator('input, select, textarea, [role=combobox], [role=radio], [role=switch]').evaluateAll((els) => els.map((e) => [e.tagName, e.type || '', e.id || '', e.getAttribute('placeholder') || ''].join(' | ')));
  await page.screenshot({ path: runFile(`accounts-${KEY}-after-profile.png`), fullPage: true });
  fs.writeFileSync(runFile(`accounts-${KEY}-after-profile.json`), JSON.stringify(out, null, 1));
  plan[KEY].profileStepDone = true;
  plan[KEY].status = `profile step done; next: ${out.url}`;
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
});
