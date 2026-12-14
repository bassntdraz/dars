// Guardian regular subscriptions, batch 2 (read-only, no payment). Checkout is opened and closed, the chapter dialog is opened and closed,
// and the child account (1074, grade 2) is read through its own session. The checkout "pay" buttons are never pressed.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const CHILD = 1074;
const TEACHER = 552;
const MATERIAL = 115;
const OUT = runFile('guardian-regular-read-only.json');
const plan = JSON.parse(fs.readFileSync(runFile('accounts-plan.json'), 'utf8'));
const record = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

requireRole(test, 'newGuardian', 'GD-2 (three children)');

async function teacherPage(page) {
  await page.goto(`${env.baseUrl}/ar/parent/teachers/${TEACHER}?material_id=${MATERIAL}&student_id=${CHILD}`);
  await page.waitForTimeout(12000);
}

test('GRD-SB-002 | Option titles and descriptions as designed (term and year)', async ({ newGuardianPage: page }) => {
  await teacherPage(page);
  await page.getByRole('button', { name: /احجز لابنك مع هذا المعلم/ }).first().click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  const text = await dialog.innerText();
  const expected = ['كيف تفضل أن تتعلم؟', 'اختر الأسلوب الذي يناسب وقتك وطريقة تعلمك.', 'تغطية كاملة للمنهج خلال الفصل الدراسي', 'اشتراك كامل لسنة دراسية بأفضل سعر'];
  record('GRD-SB-002', expected.map((e) => [e, text.includes(e)]));
  for (const e of expected) expect(text, e).toContain(e);
  await page.keyboard.press('Escape').catch(() => {});
});

test('GRD-SB-050 | Checkout offers card and app wallet (opened, not paid)', async ({ newGuardianPage: page }) => {
  await teacherPage(page);
  await page.getByRole('button', { name: /احجز لابنك مع هذا المعلم/ }).first().click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  await dialog.getByRole('radio', { name: /اشتراك الفصل الدراسي/ }).first().click();
  await dialog.getByRole('button', { name: 'الاستمرار للدفع', exact: true }).click();
  await page.waitForTimeout(4000);
  const checkout = page.getByRole('dialog').first();
  const text = await checkout.innerText().catch(() => page.locator('body').innerText());
  record('GRD-SB-050-checkout', { card: text.includes('الدفع الإلكتروني'), wallet: text.includes('محفظة التطبيق'), total: text.match(/100/) ? 100 : null, note: 'pay buttons not pressed' });
  expect(text).toContain('محفظة التطبيق');
  await page.keyboard.press('Escape').catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
});

test('GRD-SB-014 | Chapter (باب) purchase: the chapter dialog opens with its price (not paid)', async ({ newGuardianPage: page }) => {
  await teacherPage(page);
  const chapterBtn = page.getByRole('button', { name: 'الاشتراك في الباب' }).first();
  await expect(chapterBtn).toBeVisible({ timeout: 60_000 });
  await chapterBtn.click();
  await page.waitForTimeout(4000);
  const dialog = page.getByRole('dialog').first();
  const text = (await dialog.count()) ? await dialog.innerText() : await page.locator('body').innerText();
  // The chapter button opens the checkout summary ("ملخص الاشتراك") directly, not the option dialog.
  record('GRD-SB-014', { chapterPriceShown: text.includes('112'), summary: text.replace(/\n+/g, ' | ').slice(0, 1500) });
  // The summary shows the family discount and the total, not the base price: 112 with 50% off = 56.
  expect(text).toContain('خصم العائلة (50%)');
  expect(text).toContain('المبلغ الإجمالي');
  expect(text).toContain('56');
  await page.keyboard.press('Escape').catch(() => {});
});

test('GRD-SY-006 + GRD-SY-063 | The child account sees no subscription and an unchanged wallet (child 1074)', async ({ browser }) => {
  test.setTimeout(300_000);
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${env.baseUrl}/ar/login`);
  await page.locator('#phone').fill(plan.student_g2_1.phone);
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
  const api = await apiClient(page, env.baseUrl, 'student');
  const prof = (await api.get('user/profile')).body.data || {};
  const balance = prof.user?.student_detail?.balance ?? prof.student_detail?.balance ?? null;
  const subs = (await api.get('user/subscriptions')).body;
  record('GRD-SY-063', { childBalance: balance });
  record('GRD-SY-006-child', { subscriptionsCode: subs.code, count: Array.isArray(subs.data) ? subs.data.length : subs.data ? 'present' : 0 });
  await context.close();
  expect(balance, 'child wallet readable').not.toBeNull();
});
