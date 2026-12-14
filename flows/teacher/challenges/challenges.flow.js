// Challenges module: the teacher's create form (/ar/teacher/challenges/create), the lists, and the student's challenge area.
//
// VERIFIED LIVE (2026-11-19): the form is one page with #challenge-image (file, image/*), #challenge-title, #challenge-prize,
// a subject button per taught subject (click it to open a grade checklist, role=checkbox "الصف الثالث"), #challenge-duration
// (number, min 1), type buttons "أسئلة" (default) / "مهمة", per question: #challenge-question-<i>, answer radios "صح" (preselected) / "خطأ" inside a radiogroup per question,
// #challenge-question-grade-<i> (step 0.01), "إضافة سؤال آخر", then #challenge-description and the submit button "إنشاء".
// An incomplete form shows inline errors and sends NO request. Lists: teacher/challenges?status=current|previous,
// student user/challenges?source=teachers|platform and user/challenges/my?status=current. The app answers HTTP 200 for
// validation failures too: the verdict is the body's code.
import path from 'node:path';
import { expect } from '@playwright/test';

export const CH_FILES = Object.freeze({
  image: path.resolve('test-data/books/files/cover-ok.png'),
  image2mb: path.resolve('test-data/books/files/cover-2mb.png'),
  image2mbPlus1: path.resolve('test-data/books/files/cover-2mb-plus1.png'),
  imageJpg: path.resolve('test-data/books/files/cover-small.jpg'),
  notImage: path.resolve('test-data/books/files/cover-bad.pdf'),
});

export const CREATE_URL = (baseUrl, area = 'teacher') => `${baseUrl}/ar/${area}/challenges/create`;
export const LIST_URL = (baseUrl, area = 'teacher') => `${baseUrl}/ar/${area}/challenges`;

/** Letters, digits and spaces only (the SH rule), unique per run. */
export const chTitle = (prefix = 'QA تحدي') => `${prefix} ${Date.now().toString().slice(-9)}`;

/** The valid baseline challenge (type questions, grade 3 maths, 2 true/false questions). Override any field. */
export function validChallenge(overrides = {}) {
  const id = Date.now().toString().slice(-9);
  return {
    image: CH_FILES.image,
    title: `QA تحدي ${id}`,
    prize: `QA جائزة ${id}`,
    subject: 'مادة الرياضيات',
    grades: ['الصف الثالث'],
    duration: '1',
    type: 'questions',
    questions: [{ text: `QA سؤال 1 ${id}`, answer: 'صح', mark: '1' }, { text: `QA سؤال 2 ${id}`, answer: 'خطأ', mark: '1' }],
    description: `وصف تحدي للاختبار الآلي ${id}`,
    ...overrides,
  };
}

export async function openCreate(page, baseUrl, area = 'teacher') {
  await page.goto(CREATE_URL(baseUrl, area));
  await expect(page.locator('#challenge-title')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(1500); // the subject list loads after the form
}

/** Fills the form. A field left undefined is untouched; null/'' clears it. */
export async function fillChallenge(page, c) {
  if (c.image) await page.locator('#challenge-image').setInputFiles(c.image);
  if (c.title !== undefined) await page.locator('#challenge-title').fill(c.title ?? '');
  if (c.prize !== undefined) await page.locator('#challenge-prize').fill(c.prize ?? '');
  if (c.subject && c.grades?.length) {
    await page.getByRole('button', { name: c.subject, exact: true }).click();
    for (const g of c.grades) {
      const box = page.getByRole('checkbox', { name: g });
      if ((await box.getAttribute('aria-checked')) !== 'true') await box.click();
    }
    await page.keyboard.press('Escape').catch(() => {});
  }
  if (c.duration !== undefined) await page.locator('#challenge-duration').fill(c.duration ?? '');
  if (c.type === 'task') await page.getByRole('button', { name: 'مهمة', exact: true }).click();
  if (c.type === 'questions' && c.questions) {
    for (let i = 0; i < c.questions.length; i++) {
      if (i > 0) await page.getByRole('button', { name: 'إضافة سؤال آخر' }).click();
      const q = c.questions[i];
      if (q.text !== undefined) await page.locator(`#challenge-question-${i}`).fill(q.text ?? '');
      if (q.answer) {
        // Opening a new question collapses the earlier cards, so each question's radios are found through its own card.
        const card = page.locator(`#challenge-question-${i}`).locator(`xpath=ancestor::div[.//input[@id="challenge-question-grade-${i}"]][1]`);
        await card.getByRole('radio', { name: q.answer, exact: true }).click();
      }
      if (q.mark !== undefined) await page.locator(`#challenge-question-grade-${i}`).fill(q.mark ?? '');
    }
  }
  if (c.description !== undefined) await page.locator('#challenge-description').fill(c.description ?? '');
}

/**
 * Presses "إنشاء" and reports { sent, status, code, body }. sent=false means the form blocked it (no request left the page).
 */
export async function submitChallenge(page, { startWait = 4000, wait = 120_000 } = {}) {
  let started = false;
  const isCreate = (r) => r.method() === 'POST' && /\/api\/teacher\/challenges(\?|$)/.test(r.url());
  const onRequest = (r) => { if (isCreate(r)) started = true; };
  page.on('request', onRequest);
  // The predicate receives a Response: only its request can be tested (a Response has no method()).
  const answer = page.waitForResponse((r) => isCreate(r.request()), { timeout: wait }).catch(() => null);
  try {
    await page.getByRole('button', { name: 'إنشاء', exact: true }).click();
    const deadline = Date.now() + startWait;
    while (!started && Date.now() < deadline) await page.waitForTimeout(100);
    if (!started) return { sent: false };
    const response = await answer;
    if (!response) return { sent: true, status: 0, noAnswer: true };
    const body = await response.json().catch(() => ({}));
    return { sent: true, status: response.status(), code: body.code, body };
  } finally {
    page.off('request', onRequest);
  }
}

export const created = (r) => r.sent && r.code === 200;
