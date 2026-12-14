// Challenges: six students join challenge 125 ("QA تحدي ترتيب الطلاب ساعة", ten true/false questions, grades 2 and 3, one hour)
// and answer with different numbers of wrong answers (the last n answers flipped): A 0, B 1, C 2, D 3, E 4, F 5 wrong.
// Expected scores (mark 2 each): A 20, B 18, C 16, D 14, E 12, F 10. Results: reports/cross-role/challenges/results/results-batch-8.json.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { test as t } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

const OUT = reportFile('cross-role/challenges/results/results-batch-8.json');
const CH = 125;
const TITLE = 'QA تحدي ترتيب الطلاب ساعة';
const KEY = ['صح', 'خطأ', 'صح', 'خطأ', 'صح', 'صح', 'صح', 'صح', 'خطأ', 'صح'];
const rec = (k, status, actual) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = { status, actual, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};
const flip = (v) => (v === 'صح' ? 'خطأ' : 'صح');

async function participated(page) {
  const api = await apiClient(page, env.baseUrl, 'student');
  const d = (await api.get(`user/challenges/${CH}`)).body.data || {};
  return { participated: d.has_participated === true, can: d.can_participate, ends: d.ends_at ?? null };
}

async function run(page, label, wrong) {
  test.setTimeout(500_000);
  const before = await participated(page);
  if (before.participated) { rec(label, 'Not run', `${label} had already participated; ends ${before.ends}`); return; }
  if (before.can === false) { rec(label, 'Blocked', `cannot participate (ends ${before.ends})`); return; }
  await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main').getByText(TITLE).first()).toBeVisible({ timeout: 90_000 });
  const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
  if (await join.count()) {
    await join.click();
    await page.waitForURL(new RegExp(`/student/challenges/${CH}/solve`), { timeout: 60_000 });
  } else if (!/\/solve/.test(page.url())) {
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}/solve`, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(6000);
  const answers = KEY.map((v, i) => (i >= KEY.length - wrong ? flip(v) : v));
  for (let i = 0; i < answers.length; i++) {
    await page.getByRole('radio', { name: answers[i], exact: true }).nth(i).click();
    await page.waitForTimeout(250);
  }
  await page.getByRole('button', { name: 'إنهاء التحدي', exact: true }).first().click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'إنهاء التحدي', exact: true });
  await confirm.waitFor({ timeout: 15_000 });
  await confirm.click();
  await page.waitForTimeout(8000);
  const after = await participated(page);
  rec(label, after.participated ? 'Passed' : 'Failed', `${label}: participated ${after.participated}; wrong ${wrong}; expected score ${(10 - wrong) * 2}; ends ${after.ends}`);
  expect(after.participated).toBe(true);
}

t('RANK-125 A | 0 wrong (expected 20)', async ({ bookStudentPage }) => run(bookStudentPage, 'A', 0));
t('RANK-125 B | 1 wrong (expected 18)', async ({ chStudentBPage }) => run(chStudentBPage, 'B', 1));
t('RANK-125 C | 2 wrong (expected 16)', async ({ chStudentCPage }) => run(chStudentCPage, 'C', 2));
t('RANK-125 D | 3 wrong (expected 14)', async ({ chStudentDPage }) => run(chStudentDPage, 'D', 3));
t('RANK-125 E | 4 wrong (expected 12)', async ({ chStudentEPage }) => run(chStudentEPage, 'E', 4));
t('RANK-125 F | 5 wrong (expected 10)', async ({ chStudentFPage }) => run(chStudentFPage, 'F', 5));
