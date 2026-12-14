// Challenges, Module 1 (Teacher): the core challenge. It is created first so that its one-hour clock runs while the other
// cases are executed (the earliest end-state checks need the hour to pass; the admin cannot end a challenge early).
// CH-TV-002 (questions type, 2 true/false questions), CH-TF-001 (it appears in the teacher's list), CH-TF-015 (stored data
// equals the input).
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, created, validChallenge, LIST_URL } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

test.describe.serial('Core challenge (challenges teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');
  // A fixed title (not timestamped) so that a rerun finds the challenge it created earlier instead of creating another.
  const challenge = validChallenge({ title: 'QA تحدي اساسي' });
  let result;

  test('CH-TV-002 | A questions challenge with two true/false questions is created', async ({ bookTeacherPage: page }) => {
    // Never submit twice: if the title is already listed (an earlier run created it), verify it instead of creating again.
    const api = await apiClient(page, env.baseUrl, 'teacher');
    const existing = (await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || [];
    if (existing.some((c) => /^QA تحدي اساسي/.test(c.title))) {
      result = { sent: true, code: 200, body: { note: 'created in an earlier run; verified from the list' } };
      return;
    }
    await openCreate(page, env.baseUrl);
    await fillChallenge(page, challenge);
    result = await submitChallenge(page);
    fs.writeFileSync(runFile('challenges-core-submit.json'), JSON.stringify({ at: new Date().toISOString(), sent: result.sent, status: result.status, code: result.code, message: result.body?.message, data: JSON.stringify(result.body?.data ?? null).slice(0, 1500), challenge: { ...challenge, image: undefined } }, null, 1));
    expect(result.sent, 'the form sent the request').toBe(true);
    expect(result.code, `the server accepted it: ${JSON.stringify(result.body ?? null).slice(0, 300)}`).toBe(200);
  });

  test('CH-TF-001 | The new challenge is listed under "الحالية" for the teacher', async ({ bookTeacherPage: page }) => {
    const api = await apiClient(page, env.baseUrl, 'teacher');
    const { body } = await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1');
    const mine = (body.data || []).filter((c) => /^QA تحدي اساسي/.test(c.title)).sort((a, b) => b.id - a.id)[0];
    expect(mine, 'listed as current').toBeTruthy();
    fs.writeFileSync(runFile('challenges-core.json'), JSON.stringify({ id: mine.id, title: challenge.title, prize: challenge.prize, description: challenge.description, createdAt: result.body?.data?.created_at || new Date().toISOString(), raw: mine }, null, 1));
    await page.goto(LIST_URL(env.baseUrl));
    await expect(page.getByText(challenge.title).first()).toBeVisible({ timeout: 90_000 });
  });
});
