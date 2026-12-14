// Guardian wallet top-up (authorised 2026-11-29): 200 ج.م through the test payment gateway (success). Runs once: the plan file records
// the top-up so a rerun never tops up again. Navigation follows the path that worked in the read-only probe (Settings → المحفظة).
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const PLAN = runFile('guardian-purchases-plan.json');
const AMOUNT = '320';
const load = () => (fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {});
const save = (p) => fs.writeFileSync(PLAN, JSON.stringify(p, null, 1));

requireRole(test, 'newGuardian', 'GD-2 (three children)');

test('TOPUP-2 | Guardian wallet is charged 320 for the lecture, chapter, term and year purchases', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const plan = load();
  test.skip(plan.topup2?.submitted === true, 'second top-up already done in an earlier run');
  // apiClient() opens the landing page to capture the token, so it runs first, before the wallet screen is opened.
  const api = await apiClient(page, env.baseUrl, 'parent');
  const before = (await api.get('parent/wallet')).body.balance;
  await page.goto(`${env.baseUrl}/ar/parent/settings`);
  await page.waitForTimeout(12000);
  await page.getByText('المحفظة', { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(12000);
  const topupButton = page.getByRole('button', { name: 'شحن رصيد' }).first();
  await expect(topupButton, 'the wallet screen has the top-up button').toBeVisible({ timeout: 60_000 });
  await topupButton.click();
  const dlg = page.getByRole('dialog').first();
  await expect(dlg).toBeVisible({ timeout: 30_000 });
  await dlg.locator('#charge-amount').fill(AMOUNT);
  // Recorded before the submit, so a rerun can never top up twice.
  plan.topup2 = { submitted: true, amount: AMOUNT, balanceBefore: before, at: new Date().toISOString() };
  save(plan);
  await dlg.getByRole('button', { name: 'شحن', exact: true }).click();
  await page.waitForTimeout(12000);
  // Read the payment screen in this same session (a new session loses the pending payment), then continue from it.
  const payScreen = {
    url: page.url().replace(env.baseUrl, ''),
    text: (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 800),
    buttons: await page.$$eval('button, a, [role=radio]', (els) => els.map((e) => (e.textContent || '').trim().slice(0, 60)).filter((s) => s)),
  };
  plan.topup2.paymentScreen = payScreen;
  save(plan);
  const gatewayText = payScreen.text;
  // The test gateway is an iframe ("Payment Information"): its "Success" button is inside the frame.
  // Search every frame on the page for the gateway's Success button (the form may be in a nested frame).
  let successButton = null;
  for (let i = 0; i < 60 && !successButton; i++) {
    for (const frame of page.frames()) {
      // The gateway's button may be a <button> or an <input type=submit value="Success">.
      // The gateway's "Success" is a styled element: match it by its visible text.
      const b = frame.getByText('Success', { exact: true });
      if (await b.count().catch(() => 0)) { successButton = b.first(); break; }
    }
    if (!successButton) await page.waitForTimeout(1000);
  }
  plan.topup2.frames = page.frames().map((f) => f.url().replace(env.baseUrl, '').slice(0, 80));
  save(plan);
  expect(successButton, 'the gateway Success button is in some frame').not.toBeNull();
  await successButton.click();
  await page.waitForTimeout(12000);
  const after = (await api.get('parent/wallet')).body.balance;
  plan.topup2.balanceAfter = after;
  plan.topup2.gatewayUrl = page.url().replace(env.baseUrl, '');
  plan.topup2.gatewayText = gatewayText;
  save(plan);
  expect(after, 'the wallet grew by the top-up amount').toBe(before + Number(AMOUNT));
});
