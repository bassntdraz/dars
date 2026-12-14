// Challenges, Module 1 (Teacher): negative and boundary validation of the create form (CH-TV-*).
// Each case must be blocked on the form: no request leaves the page, so nothing is created on staging.
// Error texts are checked only where they were observed on the live form (2026-11-19); other texts are recorded, not asserted.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, validChallenge } from '../../../flows/teacher/challenges/challenges.flow.js';

requireRole(test, 'bookTeacher', 'TCH1');

const CASES = [
  { id: 'CH-TV-010', name: 'image missing', over: { image: null }, text: 'من فضلك ارفع صورة التحدي' },
  { id: 'CH-TV-020', name: 'title empty', over: { title: '' }, text: 'يجب أن يكون العنوان من 5 إلى 200 حرف' },
  { id: 'CH-TV-021', name: 'title 4 characters', over: { title: 'abcd' }, text: 'يجب أن يكون العنوان من 5 إلى 200 حرف' },
  { id: 'CH-TV-030', name: 'prize empty', over: { prize: '' }, text: 'يجب أن تكون الجائزة من 5 إلى 1000 حرف' },
  { id: 'CH-TV-031', name: 'prize 4 characters', over: { prize: 'abcd' }, text: 'يجب أن تكون الجائزة من 5 إلى 1000 حرف' },
  { id: 'CH-TV-040', name: 'no subject or grade selected', over: { subject: undefined, grades: undefined }, text: null },
  { id: 'CH-TV-050', name: 'duration empty', over: { duration: '' }, text: 'هذا الحقل مطلوب' },
  { id: 'CH-TV-051', name: 'duration 0', over: { duration: '0' }, text: null },
  { id: 'CH-TV-070', name: 'description empty', over: { description: '' }, text: 'يجب أن يكون الوصف من 10 إلى 2000 حرف' },
  { id: 'CH-TV-071', name: 'description 9 characters', over: { description: '123456789' }, text: 'يجب أن يكون الوصف من 10 إلى 2000 حرف' },
  { id: 'CH-TV-081', name: 'question text empty', over: { questions: [{ text: '', answer: 'صح', mark: '1' }] }, text: 'هذا الحقل مطلوب' },
  { id: 'CH-TV-089', name: 'question mark 0', over: { questions: [{ text: 'QA سؤال صفر', answer: 'صح', mark: '0' }] }, text: null },
  { id: 'CH-TV-090', name: 'question mark negative', over: { questions: [{ text: 'QA سؤال سالب', answer: 'صح', mark: '-1' }] }, text: null },
];

for (const c of CASES) {
  test(`${c.id} | Blocked: ${c.name}`, async ({ bookTeacherPage: page }) => {
    await openCreate(page, env.baseUrl);
    await fillChallenge(page, validChallenge(c.over));
    const result = await submitChallenge(page, { startWait: 3000 });
    expect(result.sent, `${c.id}: the form must block the submission`).toBe(false);
    if (c.text) await expect(page.locator('main')).toContainText(c.text, { timeout: 10_000 });
    test.info().annotations.push({ type: 'observed', description: c.text ? `error shown: ${c.text}` : 'blocked without a visible error text (recorded)' });
  });
}
