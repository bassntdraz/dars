// Guardian regular subscriptions, distributed across the three children (authorised 2026-11-29). Paid from the guardian's app wallet.
//   1074 (grade 2): اشتراك الفصل الدراسي (term)   · 1075 (grade 3): اشتراك سنوي (year)   · 1076 (grade 3): اشتراك الفصل الدراسي (term)
// Each child is bought once: the subscription state is read first, and the plan records the attempt before the confirm click.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('guardian-purchases-plan.json');
const TEACHER = 552;
const MATERIAL = 115;
const load = () => (fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {});
const save = (p) => fs.writeFileSync(PLAN, JSON.stringify(p, null, 1));

requireRole(test, 'newGuardian', 'GD-2 (three children)');

async function state(api, child) {
  const d = (await api.get(`parent/teachers/${TEACHER}?student_id=${child}&material_id=${MATERIAL}`)).body.data || {};
  return { subscription: d.subscription_state, prices: d.prices };
}

async function buy(page, api, { child, option, label }) {
  const plan = load();
  test.skip(plan.purchases?.[child]?.submitted === true, `child ${child} already bought in an earlier run`);
  const before = await state(api, child);
  test.skip(before.subscription?.is_term_subscribed || before.subscription?.is_year_subscribed, 'already subscribed');
  const balanceBefore = (await api.get('parent/wallet')).body.balance;
  await page.goto(`${env.baseUrl}/ar/parent/teachers/${TEACHER}?material_id=${MATERIAL}&student_id=${child}`);
  await page.waitForTimeout(12000);
  await page.getByRole('button', { name: /احجز لابنك مع هذا المعلم/ }).first().click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  await dialog.getByRole('radio', { name: option }).first().click();
  await dialog.getByRole('button', { name: 'الاستمرار للدفع', exact: true }).click();
  await page.waitForTimeout(6000);
  const checkout = page.getByRole('dialog').first();
  const summary = (await checkout.innerText().catch(() => page.locator('body').innerText())).replace(/\n+/g, ' | ');
  expect(summary, 'the checkout is for this child').toContain(label);
  await checkout.getByText('محفظة التطبيق', { exact: true }).first().click();
  const total = (summary.match(/المبلغ الإجمالي \| ([\d.]+)/) || [])[1] ?? null;
  // Recorded before the confirm click, so a rerun never buys again.
  const next = load();
  next.purchases = { ...(next.purchases || {}), [child]: { submitted: true, option, balanceBefore, expectedTotal: total, summary: summary.slice(0, 500), at: new Date().toISOString() } };
  save(next);
  await checkout.getByRole('button', { name: 'تأكيد الدفع', exact: true }).click();
  await page.waitForTimeout(12000);
  const after = await state(api, child);
  const balanceAfter = (await api.get('parent/wallet')).body.balance;
  const done = load();
  done.purchases[child] = { ...done.purchases[child], balanceAfter, subscriptionAfter: after.subscription };
  save(done);
  // The exact charge is the API price with the family discount. The checkout summary rounds to whole numbers (7.5 shows as 8), so it is recorded, not used as the expected charge.
  const pct = (await api.get('parent/childrens')).body.family_discount?.current_percent ?? 0;
  const price = option.source.includes('سنوي') ? before.prices.year_price : (before.prices.terms || []).find((t) => t.start_date <= new Date().toISOString().slice(0, 10) && new Date().toISOString().slice(0, 10) <= t.end_date)?.price;
  const exactCharge = Math.round(price * (1 - pct / 100) * 100) / 100;
  const doneNow = load();
  doneNow.purchases[child] = { ...doneNow.purchases[child], exactCharge, displayedTotal: total };
  save(doneNow);
  expect(balanceAfter, 'the wallet was charged the exact price with the family discount').toBeCloseTo(balanceBefore - exactCharge, 2);
  expect(after.subscription.is_term_subscribed || after.subscription.is_year_subscribed, 'the child is now subscribed').toBe(true);
}

test('PURCHASE 1074 (grade 2) term subscription with the wallet', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  await buy(page, api, { child: 1074, option: /اشتراك الفصل الدراسي/, label: 'طالب تجريبي الصف الثاني' });
});

test('PURCHASE 1075 (grade 3) year subscription with the wallet', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  await buy(page, api, { child: 1075, option: /اشتراك سنوي/, label: 'طالب تجريبي الصف الثالث الأول' });
});

test('PURCHASE 1076 (grade 3) term subscription with the wallet', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  await buy(page, api, { child: 1076, option: /اشتراك الفصل الدراسي/, label: 'طالب تجريبي الصف الثالث الثاني' });
});
