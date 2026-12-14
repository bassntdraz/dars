// Challenges batch 6: every test student participates with a different number of wrong answers, to produce a real final ranking.
//   119 (true/false, grades 2 and 3): A (0 wrong), B (1 wrong), D (3 wrong), E (4 wrong). C (0 wrong) and F (2 wrong) already finished 119.
//   121 (multiple choice, grades 2 and 3, correct = 'إجابة ثانية'): A 0 wrong, B 2, C 4, D 6, E 8, F 10.
//   120 (task): joining fails (BUG-CH-04); recorded, not run.
// Results: reports/cross-role/challenges/results/results-batch-6.json.
import fs from 'node:fs';
import { test as base, expect } from '@playwright/test';
import { test } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

const OUT = reportFile('cross-role/challenges/results/results-batch-6.json');
const TF_ID = 119;
const MC_ID = 121;
const TF_KEY = ['صح', 'صح', 'صح', 'صح', 'خطأ', 'خطأ', 'صح', 'خطأ', 'صح', 'صح'];
const rec = (k, status, actual) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = { status, actual, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

async function openChallenge(page, id, title) {
  await page.goto(`${env.baseUrl}/ar/student/challenges/${id}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main').getByText(title).first()).toBeVisible({ timeout: 90_000 });
  const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
  if (await join.count()) {
    await join.click();
    await page.waitForURL(new RegExp(`/student/challenges/${id}/solve`), { timeout: 60_000 });
  } else if (!/\/solve/.test(page.url())) {
    await page.goto(`${env.baseUrl}/ar/student/challenges/${id}/solve`, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(6000);
}

async function finish(page) {
  await page.getByRole('button', { name: 'إنهاء التحدي', exact: true }).first().click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'إنهاء التحدي', exact: true });
  await confirm.waitFor({ timeout: 15_000 });
  await confirm.click();
  await page.waitForTimeout(8000);
}

async function participated(page, id) {
  const api = await apiClient(page, env.baseUrl, 'student');
  return (await api.get(`user/challenges/${id}`)).body.data?.has_participated === true;
}

async function solveTF(page, wrong) {
  await openChallenge(page, TF_ID, 'QA تحدي شامل صح وخطأ 10 أسئلة');
  const answers = TF_KEY.map((v, i) => (i >= TF_KEY.length - wrong ? (v === 'صح' ? 'خطأ' : 'صح') : v));
  for (let i = 0; i < answers.length; i++) {
    await page.getByRole('radio', { name: answers[i], exact: true }).nth(i).click();
    await page.waitForTimeout(250);
  }
  await finish(page);
}

async function solveMC(page, wrong) {
  await openChallenge(page, MC_ID, 'QA تحدي شامل اختياري 10 أسئلة');
  const radios = await page.getByRole('radio').count();
  const kind = radios >= 40 ? 'radio' : 'checkbox';
  for (let i = 0; i < 10; i++) {
    const pick = i < wrong ? 'إجابة أولى' : 'إجابة ثانية';
    await page.getByRole(kind, { name: pick, exact: true }).nth(i).click();
    await page.waitForTimeout(250);
  }
  await finish(page);
  return kind;
}


const runTF = (label, wrong, page) => async () => {
  test.setTimeout(500_000);
  if (await participated(page, TF_ID)) { rec('119-' + label, 'Not run', label + ' had already participated in 119'); return; }
  await solveTF(page, wrong);
  const p = await participated(page, TF_ID);
  rec('119-' + label, p ? 'Passed' : 'Failed', label + ': participated ' + p + '; wrong ' + wrong + '; expected score ' + ((10 - wrong) * 2));
  expect(p).toBe(true);
};
const runMC = (label, wrong, page) => async () => {
  test.setTimeout(500_000);
  if (await participated(page, MC_ID)) { rec('121-' + label, 'Not run', label + ' had already participated in 121'); return; }
  const kind = await solveMC(page, wrong);
  const p = await participated(page, MC_ID);
  rec('121-' + label, p ? 'Passed' : 'Failed', label + ': participated ' + p + '; answer control: ' + kind + '; wrong ' + wrong + '; expected score ' + ((10 - wrong) * 2));
  expect(p).toBe(true);
};
test('TC-CH-119 A | True/false 119: 0 wrong', async ({ bookStudentPage }) => runTF('A', 0, bookStudentPage)());
test('TC-CH-119 B | True/false 119: 1 wrong', async ({ chStudentBPage }) => runTF('B', 1, chStudentBPage)());
test('TC-CH-119 D | True/false 119: 3 wrong', async ({ chStudentDPage }) => runTF('D', 3, chStudentDPage)());
test('TC-CH-119 E | True/false 119: 4 wrong', async ({ chStudentEPage }) => runTF('E', 4, chStudentEPage)());
test('TC-CH-121 A | Multiple choice 121: 0 wrong', async ({ bookStudentPage }) => runMC('A', 0, bookStudentPage)());
test('TC-CH-121 B | Multiple choice 121: 2 wrong', async ({ chStudentBPage }) => runMC('B', 2, chStudentBPage)());
test('TC-CH-121 C | Multiple choice 121: 4 wrong', async ({ chStudentCPage }) => runMC('C', 4, chStudentCPage)());
test('TC-CH-121 D | Multiple choice 121: 6 wrong', async ({ chStudentDPage }) => runMC('D', 6, chStudentDPage)());
test('TC-CH-121 E | Multiple choice 121: 8 wrong', async ({ chStudentEPage }) => runMC('E', 8, chStudentEPage)());
test('TC-CH-121 F | Multiple choice 121: 10 wrong', async ({ chStudentFPage }) => runMC('F', 10, chStudentFPage)());

base('TC-CH-120 | Task challenge 120: join is not possible (BUG-CH-04), recorded', async () => {
  rec('120', 'Failed', 'Joining the task challenge does not register the student (BUG-CH-04, see earlier result).');
});
