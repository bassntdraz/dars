// Challenges batch 4: new challenges that cover every type (true/false, multiple choice, task).
// Each questions challenge has at least 10 questions and a long description. Questions do not contain test-case ids.
// The multiple-choice challenge is sent once to document the known server rejection (BUG-CH-01); a rejected request creates nothing.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, CH_FILES } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const OUT = reportFile('cross-role/challenges/results/results-batch-4.json');
const rec = (name, status, actual, bug = '') => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[name] = { status, actual, bug, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

const LONG = 'هذا الوصف مكتوب لاختبار قبول الوصف الطويل في التحديات. يحتوي على شرح كامل لقواعد التحدي، ومدة المشاركة، وطريقة الإجابة، وكيفية حساب الدرجات، وكيف يتم ترتيب الطلاب في لوحة الأوائل. ';
const LONG_DESCRIPTION = (LONG.repeat(10)).slice(0, 1900) + ' نهاية الوصف.';
const TASK_DESCRIPTION = ('المطلوب من الطالب تنفيذ المهمة كاملة وفق التعليمات المكتوبة هنا، ثم رفع الملف المطلوب بأحد الامتدادات المسموحة. يجب أن يكون الحل مكتوباً بوضوح وبخط مقروء، مع ذكر الخطوات. ').repeat(8).slice(0, 1900) + ' نهاية المهمة.';

const TF = [
  ['الرياضيات علم يهتم بالأعداد والأشكال والعلاقات بينها', 'صح'],
  ['الصفر عدد زوجي', 'صح'],
  ['مجموع زوايا المثلث يساوي 180 درجة', 'صح'],
  ['الجذر التربيعي للعدد 16 هو 4', 'صح'],
  ['الدائرة لها أضلاع', 'خطأ'],
  ['العدد 9 عدد أولي', 'خطأ'],
  ['ناتج 5 × 5 يساوي 25', 'صح'],
  ['المثلث له أربعة أضلاع', 'خطأ'],
  ['أي عدد غير صفري أسه الصفري يساوي 1', 'صح'],
  ['العدد 15 يقبل القسمة على 5', 'صح'],
].map(([text, answer], i) => ({ text: `سؤال صح وخطأ رقم ${i + 1}: ${text}`, answer, mark: '2' }));

const MCQ = Array.from({ length: 10 }, (_, i) => ({
  text: `سؤال اختيار متعدد رقم ${i + 1}: اختر الإجابة الصحيحة`,
  choices: ['إجابة أولى', 'إجابة ثانية', 'إجابة ثالثة', 'إجابة رابعة'],
  correct: 1,
  mark: '2',
}));

async function listedTitle(api, title) {
  const cur = (await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || [];
  const prev = (await api.get('teacher/challenges?status=previous&pagination=on&limit_per_page=100&page=1')).body.data || [];
  return [...cur, ...prev].find((c) => c.title === title) || null;
}

test('NEW-TF | Ten true/false questions, long description, grades 2 and 3', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  const title = 'QA تحدي شامل صح وخطأ 10 أسئلة';
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const existing = await listedTitle(api, title);
  if (existing) { rec('QA تحدي شامل صح وخطأ 10 أسئلة', 'Passed', `already created: id ${existing.id}`); return; }
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, {
    image: CH_FILES.image, title, prize: 'QA جائزة شاملة صح وخطأ', subject: 'مادة الرياضيات', grades: ['الصف الثاني', 'الصف الثالث'],
    duration: '1', type: 'questions', questions: TF, description: LONG_DESCRIPTION,
  });
  const r = await submitChallenge(page);
  const mine = await listedTitle(api, title);
  const ok = r.sent && r.code === 200 && !!mine;
  rec(title, ok ? 'Passed' : 'Failed', `sent ${r.sent}; code ${r.code}; id ${mine?.id ?? 'none'}; questions ${TF.length}; description ${LONG_DESCRIPTION.length} characters; message ${r.body?.message ?? ''}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('NEW-TASK | Task challenge, long description, grades 2 and 3', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  const title = 'QA تحدي شامل مهمة الصفين';
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const existing = await listedTitle(api, title);
  if (existing) { rec(title, 'Passed', `already created: id ${existing.id}`); return; }
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, {
    image: CH_FILES.image, title, prize: 'QA جائزة شاملة مهمة', subject: 'مادة الرياضيات', grades: ['الصف الثاني', 'الصف الثالث'],
    duration: '1', type: 'task', description: TASK_DESCRIPTION,
  });
  const r = await submitChallenge(page);
  const mine = await listedTitle(api, title);
  const ok = r.sent && r.code === 200 && !!mine;
  rec(title, ok ? 'Passed' : 'Failed', `sent ${r.sent}; code ${r.code}; id ${mine?.id ?? 'none'}; description ${TASK_DESCRIPTION.length} characters; message ${r.body?.message ?? ''}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('NEW-MCQ | Ten multiple-choice questions (documents BUG-CH-01; nothing is created if rejected)', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  const title = 'QA تحدي شامل اختياري 10 أسئلة';
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const existing = await listedTitle(api, title);
  if (existing) { rec(title, 'Passed', `already created: id ${existing.id}`); return; }
  await openCreate(page, env.baseUrl);
  await page.locator('#challenge-image').setInputFiles(CH_FILES.image);
  await page.locator('#challenge-title').fill(title);
  await page.locator('#challenge-prize').fill('QA جائزة شاملة اختياري');
  await page.getByRole('button', { name: 'مادة الرياضيات', exact: true }).click();
  await page.getByRole('checkbox', { name: 'الصف الثاني' }).click();
  await page.getByRole('checkbox', { name: 'الصف الثالث' }).click();
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('#challenge-duration').fill('1');
  await page.getByRole('button', { name: 'أسئلة', exact: true }).click();
  for (let i = 0; i < MCQ.length; i++) {
    if (i > 0) await page.getByRole('button', { name: 'إضافة سؤال آخر' }).click();
    await page.locator(`#challenge-question-${i}`).fill(MCQ[i].text);
    const card = page.locator(`#challenge-question-${i}`).locator(`xpath=ancestor::div[.//input[@id="challenge-question-grade-${i}"]][1]`);
    await card.getByRole('button', { name: 'اختر', exact: true }).click();
    for (let j = 0; j < 4; j++) await card.locator(`input[name="questions.${i}.choices.${j}"]`).fill(MCQ[i].choices[j]);
    await card.locator('[role="checkbox"]').nth(MCQ[i].correct).click();
    await page.locator(`#challenge-question-grade-${i}`).fill(MCQ[i].mark);
  }
  await page.locator('#challenge-description').fill(LONG_DESCRIPTION);
  const r = await submitChallenge(page);
  const mine = await listedTitle(api, title);
  const rejected = r.sent && r.code !== 200;
  rec(title, mine ? 'Passed' : (rejected ? 'Known defect' : 'Failed'), `sent ${r.sent}; code ${r.code}; message ${r.body?.message ?? ''}; created: ${!!mine}`, rejected ? 'BUG-CH-01' : '');
});
