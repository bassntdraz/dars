// Guardian, regular subscriptions (no packages). Read-only: opens the teacher's booking dialog for the grade-2 child (1074),
// checks the options and prices against the teacher API, and closes without paying. No purchase is made.
// Observed 2026-11-29: term (اشتراك الفصل الدراسي) 100 ج.م for the current term (first term), year (اشتراك سنوي) 200 ج.م,
// and chapter "باب التحديات" 112 ج.م through its own button. The dialog has no single-lecture or monthly option.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const CHILD = 1074;
const TEACHER = 552;
const MATERIAL = 115;
const OUT = runFile('guardian-regular-read-only.json');
const record = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

requireRole(test, 'newGuardian', 'GD-2 (three children)');

async function openDialog(page) {
  await page.goto(`${env.baseUrl}/ar/parent/teachers/${TEACHER}?material_id=${MATERIAL}&student_id=${CHILD}`);
  await page.waitForTimeout(12000);
  await page.getByRole('button', { name: /احجز لابنك مع هذا المعلم/ }).first().click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  return dialog;
}

test('GRD-SB-001 | The booking dialog offers the regular options: term and year', async ({ newGuardianPage: page }) => {
  const dialog = await openDialog(page);
  const text = await dialog.innerText();
  record('GRD-SB-001', { options: ['اشتراك الفصل الدراسي', 'اشتراك سنوي'].map((o) => [o, text.includes(o)]), singleLecture: text.includes('حصة فردية'), monthly: text.includes('اشتراك شهري') });
  expect(text).toContain('اشتراك الفصل الدراسي');
  expect(text).toContain('اشتراك سنوي');
  await page.keyboard.press('Escape').catch(() => {});
});

test('GRD-SB-003 | Option prices equal the teacher prices (current term and year)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const d = (await api.get(`parent/teachers/${TEACHER}?student_id=${CHILD}&material_id=${MATERIAL}`)).body.data || {};
  const today = new Date().toISOString().slice(0, 10);
  const currentTerm = (d.prices?.terms || []).find((t) => t.start_date <= today && today <= t.end_date);
  const dialog = await openDialog(page);
  const text = await dialog.innerText();
  record('GRD-SB-003', { today, currentTerm: currentTerm ? [currentTerm.name, currentTerm.price] : null, yearPrice: d.prices?.year_price, dialogShowsTermPrice: currentTerm ? text.includes(String(currentTerm.price)) : null, dialogShowsYearPrice: text.includes(String(d.prices?.year_price)) });
  expect(currentTerm, 'today falls in one term window').toBeTruthy();
  expect(text).toContain(String(currentTerm.price));
  expect(text).toContain(String(d.prices.year_price));
  await page.keyboard.press('Escape').catch(() => {});
});

test('GRD-SB-056 | Closing the dialog without paying creates no subscription', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const before = (await api.get(`parent/teachers/${TEACHER}?student_id=${CHILD}&material_id=${MATERIAL}`)).body.data?.subscription_state;
  const dialog = await openDialog(page);
  await page.keyboard.press('Escape').catch(() => {});
  await expect(dialog).toBeHidden({ timeout: 15_000 });
  const after = (await api.get(`parent/teachers/${TEACHER}?student_id=${CHILD}&material_id=${MATERIAL}`)).body.data?.subscription_state;
  record('GRD-SB-056', { before, after });
  expect(after).toEqual(before);
  expect(after.is_term_subscribed).toBe(false);
  expect(after.is_year_subscribed).toBe(false);
});

test('GRD-SB-050 | Wallet balance of the guardian (read, for the later purchase approval)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const w = await api.get('parent/wallet');
  record('GRD-SB-050-wallet', { code: w.body.code, balance: w.body.balance });
  expect(w.body.code).toBe(200);
});
