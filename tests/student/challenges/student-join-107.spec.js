// Challenges, Module 2 (Student): six students join the approved teacher challenge 107 (grades 2 and 3, mathematics), answer
// its ten true/false questions and finish it. Different numbers of wrong answers give the leaderboard a real order.
// Correct answers (the teacher's own key): T T T T F F T F T T. Wrong answers flip the LAST n answers of the key.
// A student already in the challenge is not joined again.
import fs from 'node:fs';
import { test } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { runFile } from '../../../config/paths.js';

const KEY = ['صح', 'صح', 'صح', 'صح', 'خطأ', 'خطأ', 'صح', 'خطأ', 'صح', 'صح'];
const OUT = runFile('challenges-107-students.json');
const CH = 107;
const flip = (v) => (v === 'صح' ? 'خطأ' : 'صح');
const answersWithWrong = (n) => KEY.map((v, i) => (i >= KEY.length - n ? flip(v) : v));
const save = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

async function solve(page, label, wrong) {
  test.setTimeout(300_000);
  await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}`);
  await page.waitForTimeout(6000);
  const join = page.getByRole('button', { name: 'اشترك في التحدي' }).first();
  if (await join.count()) {
    await join.click();
    await page.waitForURL(new RegExp(`/student/challenges/${CH}/solve`), { timeout: 60_000 });
  } else if (!/\/solve/.test(page.url())) {
    await page.goto(`${env.baseUrl}/ar/student/challenges/${CH}/solve`);
  }
  await page.waitForTimeout(3000);
  const answers = answersWithWrong(wrong);
  for (let i = 0; i < answers.length; i++) {
    // The answers are radio buttons (role=radio), two per question, named "صح" or "خطأ".
    await page.getByRole('radio', { name: answers[i], exact: true }).nth(i).click();
    await page.waitForTimeout(300);
  }
  // "إنهاء التحدي" opens a confirmation dialog; the submission happens only when its own confirm button is pressed.
  await page.getByRole('button', { name: 'إنهاء التحدي', exact: true }).first().click();
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'إنهاء التحدي', exact: true });
  await confirm.waitFor({ timeout: 15_000 });
  await confirm.click();
  await page.waitForTimeout(8000);
  save(label, { wrong, expectedCorrect: KEY.length - wrong, urlAfter: page.url().replace(env.baseUrl, ''), text: (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(0, 400) });
}

test('student B (…8109, grade 3): all correct', async ({ chStudentBPage: p }) => solve(p, 'B_8109', 0));
test('student C (…3226, grade 3): two wrong', async ({ chStudentCPage: p }) => solve(p, 'C_3226', 2));
test('student D (…6487, grade 2): four wrong', async ({ chStudentDPage: p }) => solve(p, 'D_6487_grade2', 4));
test('student E (…9256, grade 2): one wrong', async ({ chStudentEPage: p }) => solve(p, 'E_9256_grade2', 1));
test('student F (…1699, grade 3): three wrong', async ({ chStudentFPage: p }) => solve(p, 'F_1699', 3));
test('student A (…1539, grade 3): all correct (tie with B)', async ({ bookStudentPage: p }) => solve(p, 'A_1539', 0));
