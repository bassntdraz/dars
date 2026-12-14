// Challenges: a new one-hour questions challenge for the ranking run (requested 2026-12-02): ten questions, grades 2 and 3, long description.
// Created once (the title is checked first). It must be approved by the admin before students can see it.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, CH_FILES } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const TITLE = 'QA تحدي ترتيب الطلاب ساعة';
const OUT = reportFile('cross-role/challenges/results/new-one-hour.json');
const LONG = 'هذا التحدي مخصص لترتيب الطلاب، ويعلن الفائز بعد انتهاء الساعة. الطالب يجيب عن كل الأسئلة بعناية، والدرجة تحسب من مجموع الأسئلة الصحيحة. ';
const DESCRIPTION = (LONG.repeat(12)).slice(0, 1900) + ' نهاية الوصف.';
const QUESTIONS = [
  ['الرياضيات علم يدرس الأعداد والأشكال', 'صح'],
  ['الصفر ليس عدداً زوجياً', 'خطأ'],
  ['مجموع زوايا المربع 360 درجة', 'صح'],
  ['العدد 12 عدد أولي', 'خطأ'],
  ['ناتج 9 × 3 يساوي 27', 'صح'],
  ['المثلث المتساوي الأضلاع زواياه متساوية', 'صح'],
  ['الجذر التربيعي للعدد 81 هو 9', 'صح'],
  ['العدد 21 يقبل القسمة على 7', 'صح'],
  ['الدائرة لها ثلاثة أضلاع', 'خطأ'],
  ['مجموع 15 و 15 يساوي 30', 'صح'],
].map(([text, answer], i) => ({ text: `سؤال ترتيب رقم ${i + 1}: ${text}`, answer, mark: '2' }));

test('NEW-ONE-HOUR | Questions challenge, ten questions, one hour, grades 2 and 3', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const existing = ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []).find((c) => c.title === TITLE);
  if (existing) { fs.writeFileSync(OUT, JSON.stringify({ id: existing.id, title: TITLE, note: 'created earlier' }, null, 1)); return; }
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, {
    image: CH_FILES.image, title: TITLE, prize: 'QA جائزة ترتيب الطلاب', subject: 'مادة الرياضيات', grades: ['الصف الثاني', 'الصف الثالث'],
    duration: '1', type: 'questions', questions: QUESTIONS, description: DESCRIPTION,
  });
  const r = await submitChallenge(page);
  const list = (await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || [];
  const mine = list.find((c) => c.title === TITLE);
  fs.writeFileSync(OUT, JSON.stringify({ sent: r.sent, code: r.code, message: r.body?.message, id: mine?.id ?? null, title: TITLE, created_at: mine?.created_at ?? null }, null, 1));
  expect(r.code).toBe(200);
});
