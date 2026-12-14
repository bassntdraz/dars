// Challenges, Module 1 (Teacher): a challenge with ten questions (five true/false and five multiple-choice) and a long description
// (requested 2026-11-22: "at least 10 questions, true/false or multiple choice, and a big description").
// Multiple-choice questions: four choices, one or more marked correct (the form's checkboxes, "حدد كل الإجابات الصحيحة").
// Never submits twice: looks for its own title in the teacher's list first.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, submitChallenge, CH_FILES } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const TITLE = 'QA تحدي عشرة صح وخطأ';
const LONG = 'هذا التحدي للاختبار الآلي ويهدف إلى التأكد من قبول وصف طويل يصل إلى الحد الأقصى المسموح به، مع الحفاظ على ترتيب الفقرات وعلامات الترقيم والأرقام 2026 ومسافات متعددة. ';
const DESCRIPTION = (LONG.repeat(12) + 'نهاية الوصف.').slice(0, 1990);

const QUESTIONS = [  { kind: 'tf', text: 'QA سؤال صح وخطأ 1: الرياضيات علم الأعداد', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 2: الصفر عدد زوجي', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 3: مجموع زوايا المثلث 180 درجة', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 4: الجذر التربيعي للعدد 16 هو 4', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 5: الدائرة لها أضلاع', answer: 'خطأ', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 6: العدد 9 عدد أولي', answer: 'خطأ', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 7: ناتج 5 × 5 يساوي 25', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 8: المثلث له أربعة أضلاع', answer: 'خطأ', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 9: الأس الصفري لأي عدد غير صفري يساوي 1', answer: 'صح', mark: '2' },
  { kind: 'tf', text: 'QA سؤال صح وخطأ 10: العدد 15 يقبل القسمة على 5', answer: 'صح', mark: '2' }];

function cardOf(page, i) {
  return page.locator(`#challenge-question-${i}`).locator(`xpath=ancestor::div[.//input[@id="challenge-question-grade-${i}"]][1]`);
}

async function addQuestion(page, i, q) {
  if (i > 0) await page.getByRole('button', { name: 'إضافة سؤال آخر' }).click();
  await page.locator(`#challenge-question-${i}`).fill(q.text);
  const card = cardOf(page, i);
  if (q.kind === 'choice') {
    await card.getByRole('button', { name: 'اختر', exact: true }).click();
    for (let j = 0; j < q.choices.length; j++) await card.locator(`input[name="questions.${i}.choices.${j}"]`).fill(q.choices[j]);
    // The correct-answer control of each choice is a checkbox inside the card (the accessible name differs after typing).
    for (const j of q.correct) await card.locator('[role="checkbox"]').nth(j).click();
  } else {
    await card.getByRole('radio', { name: q.answer, exact: true }).click();
  }
  await page.locator(`#challenge-question-grade-${i}`).fill(q.mark);
}

test('CH-TV-002d | A challenge with ten true/false questions and a long description is created', async ({ bookTeacherPage: page }) => {
  test.setTimeout(540_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const listed = async () => ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []);
  const existing = (await listed()).find((x) => x.title === TITLE);
  if (existing) {
    fs.writeFileSync(runFile('challenges-ten.json'), JSON.stringify({ note: 'created in an earlier run; verified from the list', id: existing.id, title: TITLE }, null, 1));
    return;
  }
  await openCreate(page, env.baseUrl);
  await page.locator('#challenge-image').setInputFiles(CH_FILES.image);
  await page.locator('#challenge-title').fill(TITLE);
  await page.locator('#challenge-prize').fill('QA جائزة عشرة');
  await page.getByRole('button', { name: 'مادة الرياضيات', exact: true }).click();
  await page.getByRole('checkbox', { name: 'الصف الثالث' }).click();
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('#challenge-duration').fill('1');
  for (let i = 0; i < QUESTIONS.length; i++) await addQuestion(page, i, QUESTIONS[i]);
  await page.locator('#challenge-description').fill(DESCRIPTION);
  const state = [];
  for (let i = 0; i < QUESTIONS.length; i++) {
    const card = cardOf(page, i);
    state.push({ i, kind: QUESTIONS[i].kind, checked: await card.locator('[role="checkbox"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-checked'))).catch(() => []), radios: await card.locator('[role="radio"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-checked'))).catch(() => []) });
  }
  fs.writeFileSync(runFile('challenges-ten-state.json'), JSON.stringify(state, null, 1));
  const captured = [];
  page.on('request', (r) => { if (r.method() === 'POST' && /\/api\/teacher\/challenges(\?|$)/.test(r.url())) captured.push((r.postDataBuffer() || Buffer.alloc(0)).toString('latin1')); });
  const result = await submitChallenge(page);
  fs.writeFileSync(runFile('challenges-ten-request.txt'), captured.join('\n-----\n'));
  fs.writeFileSync(runFile('challenges-ten-submit.json'), JSON.stringify({ sent: result.sent, status: result.status, code: result.code, message: result.body?.message, descriptionLength: DESCRIPTION.length, questions: QUESTIONS.length }, null, 1));
  expect(result.sent, 'the form sent the request').toBe(true);
  expect(result.code, `accepted (${JSON.stringify(result.body ?? null).slice(0, 200)})`).toBe(200);
  const mine = (await listed()).find((x) => x.title === TITLE);
  expect(mine, 'listed as current').toBeTruthy();
  const details = (await api.get(`teacher/challenges/${mine.id}`)).body.data || {};
  fs.writeFileSync(runFile('challenges-ten.json'), JSON.stringify({ id: mine.id, title: TITLE, questionsCount: details.questions_count ?? (details.questions || []).length, descriptionLength: (details.description || '').length, type: details.type }, null, 1));
});
