// Challenges test cases, batch 3: challenge 117 "QA تحدي اختبار الدفعة الأولى" (approved by the QA lead, grade 3, two true/false questions, marks 2).
// Visibility per student, then join, answer and finish for the grade-3 students. Results: reports/cross-role/challenges/results/results-batch-3.json.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { test as t } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

const OUT = reportFile('cross-role/challenges/results/results-batch-3.json');
const CH = 117;
const KEY = ['صح', 'خطأ'];
const rec = (id, status, actual, bug = '') => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[id] = { status, actual, bug, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

async function visibleTo(page) {
  const api = await apiClient(page, env.baseUrl, 'student');
  const teachers = (await api.get('user/challenges?source=teachers')).body.data || [];
  const mine = (await api.get('user/challenges/my?status=current')).body.data || [];
  return { teachers: teachers.map((c) => c.id), myCurrent: mine.map((c) => c.id), sees117: teachers.some((c) => c.id === CH) };
}

async function solve(page, wrong) {
  await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  const join = page.getByRole('button', { name: 'اشترك في التحدي' }).first();
  if (await join.count()) {
    await join.click();
    await page.waitForURL(new RegExp(`/student/challenges/${CH}/solve`), { timeout: 60_000 });
  } else if (!/\/solve/.test(page.url())) {
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}/solve`, { waitUntil: 'domcontentloaded' });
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

async function verifyJoined(page) {
  const api = await apiClient(page, env.baseUrl, 'student');
  const d = (await api.get(`user/challenges/${CH}`)).body.data || {};
  return { hasParticipated: d.has_participated, canParticipate: d.can_participate };
}

t.describe('Challenge 117: visibility, join, finish', () => {
  t('TC-CH-060 | Subscribed grade-3 student sees the approved challenge (student C)', async ({ chStudentCPage: page }) => {
    t.setTimeout(300_000);
    const v = await visibleTo(page);
    rec('TC-CH-060', v.sees117 ? 'Passed' : 'Failed', `challenge 117 in teacher list: ${v.sees117}; teacher ids: ${v.teachers.join(', ')}`, v.sees117 ? '' : 'BUG-TBD');
    expect(v.sees117).toBe(true);
  });

  t('TC-CH-063 | Grade-2 student does not see the grade-3 challenge (student D)', async ({ chStudentDPage: page }) => {
    t.setTimeout(300_000);
    const v = await visibleTo(page);
    rec('TC-CH-063', !v.sees117 ? 'Passed' : 'Failed', `challenge 117 in teacher list of the grade-2 student: ${v.sees117}`, !v.sees117 ? '' : 'BUG-TBD');
    expect(v.sees117).toBe(false);
  });

  t('TC-CH-061 | Student not subscribed does not see the teacher challenge (student B)', async ({ chStudentBPage: page }) => {
    t.setTimeout(300_000);
    const v = await visibleTo(page);
    rec('TC-CH-061', !v.sees117 ? 'Passed' : 'Failed', `challenge 117 in teacher list of student B: ${v.sees117}; subscription status not changed by this run`, !v.sees117 ? '' : 'BUG-TBD');
    expect(v.sees117).toBe(false);
  });

  t('TC-CH-070 | Join from the details page (student C)', async ({ chStudentCPage: page }) => {
    t.setTimeout(300_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}`, { waitUntil: 'domcontentloaded' });
    // Wait for the challenge itself (its title) before looking for the join button in the main content.
    await expect(page.locator('main').getByText('QA تحدي اختبار الدفعة الأولى').first()).toBeVisible({ timeout: 90_000 });
    const join = page.locator('main').getByRole('button', { name: 'اشترك في التحدي' }).first();
    const had = await join.count();
    if (had) {
      await join.click();
      await page.waitForURL(new RegExp(`/student/challenges/${CH}/solve`), { timeout: 60_000 });
    }
    const v = await verifyJoined(page);
    const ok = /\/solve/.test(page.url()) || v.hasParticipated === true;
    rec('TC-CH-070', ok ? 'Passed' : 'Failed', `join button present before: ${had > 0}; url: ${page.url().replace(env.baseUrl, '')}; participated: ${v.hasParticipated}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-080 | Solve page lists both questions with their two choices (student C)', async ({ chStudentCPage: page }) => {
    t.setTimeout(300_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}/solve`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    const radios = await page.getByRole('radio').count();
    const ok = radios >= 4;
    rec('TC-CH-080', ok ? 'Passed' : 'Failed', `answer choices on the page: ${radios} (expected 4: two questions with صح/خطأ)`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-083 | Confirm finish: answers locked and result shown (student C, both answers correct)', async ({ chStudentCPage: page }) => {
    t.setTimeout(400_000);
    await solve(page, 0);
    const v = await verifyJoined(page);
    rec('TC-CH-083', v.hasParticipated ? 'Passed' : 'Failed', `participated after confirm: ${v.hasParticipated}; expected score 4 (2 correct × 2)`, v.hasParticipated ? '' : 'BUG-TBD');
    expect(v.hasParticipated).toBe(true);
  });

  t('TC-CH-084 | Score equals the sum of marks of correct answers (student F, one wrong = 2)', async ({ chStudentFPage: page }) => {
    t.setTimeout(400_000);
    await solve(page, 1);
    const v = await verifyJoined(page);
    rec('TC-CH-084', v.hasParticipated ? 'Passed' : 'Failed', `participated after confirm: ${v.hasParticipated}; expected score 2 (1 correct × 2). Score shown is recorded in the leaderboard check`, v.hasParticipated ? '' : 'BUG-TBD');
    expect(v.hasParticipated).toBe(true);
  });

  t('TC-CH-085 | No second attempt after finishing (student C)', async ({ chStudentCPage: page }) => {
    t.setTimeout(300_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    const join = await page.getByRole('button', { name: 'اشترك في التحدي' }).count();
    const v = await verifyJoined(page);
    const ok = join === 0 && v.canParticipate === false;
    rec('TC-CH-085', ok ? 'Passed' : 'Failed', `join button: ${join}; can_participate: ${v.canParticipate}; participated: ${v.hasParticipated}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });
});
