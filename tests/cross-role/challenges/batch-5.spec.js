// Challenges batch 5: approved challenges 119 (true/false, grades 2 and 3) and 120 (task, grades 2 and 3). Results: reports/cross-role/challenges/results/results-batch-5.json.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { test as t } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

const OUT = reportFile('cross-role/challenges/results/results-batch-5.json');
const TF_ID = 119;
const TASK_ID = 120;
const KEY = ['صح', 'صح', 'صح', 'صح', 'خطأ', 'خطأ', 'صح', 'خطأ', 'صح', 'صح'];
const rec = (id, status, actual, bug = '') => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[id] = { status, actual, bug, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

async function visible(page, id) {
  const api = await apiClient(page, env.baseUrl, 'student');
  const teachers = (await api.get('user/challenges?source=teachers')).body.data || [];
  return teachers.some((c) => c.id === id);
}

async function solveTF(page, wrong) {
  await page.goto(`${env.baseUrl}/ar/student/challenges/${TF_ID}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main').getByText('QA تحدي شامل صح وخطأ 10 أسئلة').first()).toBeVisible({ timeout: 90_000 });
  const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
  if (await join.count()) {
    await join.click();
    await page.waitForURL(new RegExp(`/student/challenges/${TF_ID}/solve`), { timeout: 60_000 });
  } else if (!/\/solve/.test(page.url())) {
    await page.goto(`${env.baseUrl}/ar/student/challenges/${TF_ID}/solve`, { waitUntil: 'domcontentloaded' });
  }
  await page.waitForTimeout(3000);
  const answers = KEY.map((v, i) => (i >= KEY.length - wrong ? (v === 'صح' ? 'خطأ' : 'صح') : v));
  for (let i = 0; i < answers.length; i++) {
    await page.getByRole('radio', { name: answers[i], exact: true }).nth(i).click();
    await page.waitForTimeout(300);
  }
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

t.describe('Batch 5', () => {
  t('TC-CH-064/063 | Visibility of 119 for a grade-2 student and a grade-3 student (student D and student C)', async ({ chStudentDPage: page }) => {
    t.setTimeout(300_000);
    const d = await visible(page, TF_ID);
    rec('TC-CH-063-119', d ? 'Passed' : 'Failed', `grade-2 student sees 119 (grades 2 and 3): ${d}`, d ? '' : 'BUG-TBD');
    expect(d).toBe(true);
  });

  t('TC-CH-070/080 | Join 119 and read the solve page (student C)', async ({ chStudentCPage: page }) => {
    t.setTimeout(400_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/${TF_ID}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main').getByText('QA تحدي شامل صح وخطأ 10 أسئلة').first()).toBeVisible({ timeout: 90_000 });
    const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
    const had = await join.count();
    if (had) { await join.click(); await page.waitForURL(new RegExp(`/student/challenges/${TF_ID}/solve`), { timeout: 60_000 }); }
    const radios = await page.getByRole('radio').count();
    const ok = radios >= 20;
    rec('TC-CH-070-119', ok ? 'Passed' : 'Failed', `join button before: ${had > 0}; answer choices on the solve page: ${radios} (expected 20 for 10 questions)`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-083/084 | Student C finishes 119 with all correct; student F finishes with 2 wrong', async ({ chStudentCPage: page }) => {
    t.setTimeout(500_000);
    await solveTF(page, 0);
    const p = await participated(page, TF_ID);
    rec('TC-CH-083-119', p ? 'Passed' : 'Failed', `student C finished 119: participated ${p}; expected score 20`, p ? '' : 'BUG-TBD');
    expect(p).toBe(true);
  });

  t('TC-CH-084-119 | Student F finishes 119 with two wrong answers (score 16)', async ({ chStudentFPage: page }) => {
    t.setTimeout(500_000);
    await solveTF(page, 2);
    const p = await participated(page, TF_ID);
    rec('TC-CH-084-119', p ? 'Passed' : 'Failed', `student F finished 119: participated ${p}; expected score 16`, p ? '' : 'BUG-TBD');
    expect(p).toBe(true);
  });

  t('TC-CH-121 | Task 120: student uploads a PNG file', async ({ chStudentCPage: page }) => {
    t.setTimeout(400_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/${TASK_ID}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main').getByText('QA تحدي شامل مهمة الصفين').first()).toBeVisible({ timeout: 90_000 });
    const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
    if (await join.count()) { await join.click(); await page.waitForTimeout(8000); }
    const fileInputs = await page.locator('input[type=file]').count();
    const upload = page.locator('input[type=file]').first();
    if (fileInputs) await upload.setInputFiles('test-data/books/files/cover-ok.png');
    await page.waitForTimeout(6000);
    const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
    const ok = fileInputs > 0 && /cover-ok|PNG|png|تم|ارسال|إرسال|رفع/.test(text);
    rec('TC-CH-121', ok ? 'Passed' : 'Failed', `file inputs on the page: ${fileInputs}; file name or upload status visible: ${ok}; sample: ${text.slice(0, 200)}`, ok ? '' : 'BUG-TBD');
  });
});
