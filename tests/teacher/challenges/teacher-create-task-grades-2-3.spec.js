// Challenges, Module 1 (Teacher): a task-type challenge ("مهمة") for grades 2 and 3 of mathematics (requested 2026-11-22).
// A task has no questions. Never submits twice: looks for its own title in the teacher's list first.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, CH_FILES } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const TITLE = 'QA تحدي مهمة للصفين';
const DESCRIPTION = ('مطلوب من الطلاب تنفيذ المهمة المرفقة في وصف التحدي، وهي تطبيق على درس الرياضيات للصفين الثاني والثالث. ').repeat(4).slice(0, 480);

test('CH-TV-001b | A task challenge for grades 2 and 3 is created', async ({ bookTeacherPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const listed = async () => ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []);
  const existing = (await listed()).find((x) => x.title === TITLE);
  if (existing) {
    fs.writeFileSync(runFile('challenges-task-2-3.json'), JSON.stringify({ note: 'created in an earlier run; verified from the list', id: existing.id, title: TITLE }, null, 1));
    return;
  }
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, {
    image: CH_FILES.image,
    title: TITLE,
    prize: 'QA جائزة المهمة',
    subject: 'مادة الرياضيات',
    grades: ['الصف الثاني', 'الصف الثالث'],
    duration: '1',
    type: 'task',
    description: DESCRIPTION,
  });
  const result = await submitChallenge(page);
  expect(result.sent, 'the form sent the request').toBe(true);
  expect(result.code, `accepted (${JSON.stringify(result.body ?? null).slice(0, 200)})`).toBe(200);
  const mine = (await listed()).find((x) => x.title === TITLE);
  expect(mine, 'listed as current').toBeTruthy();
  fs.writeFileSync(runFile('challenges-task-2-3.json'), JSON.stringify({ id: mine.id, title: TITLE, type: mine.type, descriptionLength: DESCRIPTION.length }, null, 1));
});
