// Challenges, Module 1 (Teacher): positive and boundary creations (CH-TV-003, 022, 023, 032, 033, 043, 072, 073, 091, 092).
// Approved 2026-11-19: about 10–15 real challenges, each titled with the "QA" prefix and a one-hour duration.
// Each case first looks for its own title in the teacher's list and never submits twice.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, validChallenge } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const RESULTS = runFile('challenges-teacher-positive.json');
const save = (k, v) => {
  const all = fs.existsSync(RESULTS) ? JSON.parse(fs.readFileSync(RESULTS, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(RESULTS, JSON.stringify(all, null, 1));
};

const CASES = [
  { id: 'CH-TV-003', name: 'Arabic, English, digits and spaces', title: 'QA تحدي Math 2026', prize: 'QA جائزة Gold 100' },
  { id: 'CH-TV-022', name: 'title of 5 characters', title: 'QA ab' },
  { id: 'CH-TV-023', name: 'title of 200 characters', title: 'QA ' + 'a'.repeat(197) },
  { id: 'CH-TV-032', name: 'prize of 5 characters', prize: 'QA ab' },
  { id: 'CH-TV-033', name: 'prize of 1000 characters', prize: 'QA ' + 'b'.repeat(997) },
  { id: 'CH-TV-072', name: 'description of 10 characters', description: 'QA 1234567' },
  { id: 'CH-TV-073', name: 'description of 2000 characters', description: 'QA ' + 'c'.repeat(1997) },
  { id: 'CH-TV-043', name: 'one subject, several grades', grades: ['الصف الأول', 'الصف الثاني', 'الصف الثالث'] },
  { id: 'CH-TV-091', name: 'question mark 0.01', questions: [{ text: 'QA سؤال علامة صغيرة', answer: 'صح', mark: '0.01' }] },
  { id: 'CH-TV-092', name: 'question mark 99999.99', questions: [{ text: 'QA سؤال علامة كبيرة', answer: 'خطأ', mark: '99999.99' }] },
];

for (const c of CASES) {
  test(`${c.id} | Accepted: ${c.name}`, async ({ bookTeacherPage: page }) => {
    test.setTimeout(240_000);
    const over = { ...c };
    delete over.id; delete over.name;
    const challenge = validChallenge(over);
    const api = await apiClient(page, env.baseUrl, 'teacher');
    const listed = async () => ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []);
    const existing = (await listed()).find((x) => x.title === challenge.title);
    if (existing) {
      save(c.id, { note: 'already created in an earlier run; verified from the list', id: existing.id, title: existing.title });
      expect(existing.title).toBe(challenge.title);
      return;
    }
    await openCreate(page, env.baseUrl);
    await fillChallenge(page, challenge);
    const result = await submitChallenge(page);
    save(c.id, { sent: result.sent, status: result.status, code: result.code, message: result.body?.message, title: challenge.title });
    expect(result.sent, `${c.id}: the form sent the request`).toBe(true);
    expect(result.code, `${c.id}: accepted (${JSON.stringify(result.body ?? null).slice(0, 200)})`).toBe(200);
    const mine = (await listed()).find((x) => x.title === challenge.title);
    expect(mine, `${c.id}: listed as current`).toBeTruthy();
    save(c.id, { sent: true, code: 200, id: mine.id, title: mine.title, listed: true });
  });
}
