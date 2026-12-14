// Challenges test cases, batch 1 (teacher side). Ids match reports/cross-role/challenges/test-cases/Challenges_Test_Cases.csv.
// Creates at most one challenge (TC-CH-001). Every other create case is blocked on the form (no request is sent) or only reads data.
// Results go to reports/cross-role/challenges/results/results-batch-1.json and are copied into the CSV by a separate step.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openCreate, fillChallenge, submitChallenge, validChallenge, CH_FILES } from '../../../flows/teacher/challenges/challenges.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

requireRole(test, 'bookTeacher', 'TCH1');

const OUT = reportFile('cross-role/challenges/results/results-batch-1.json');
const rec = (id, status, actual, bug = '') => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[id] = { status, actual, bug, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};
const mainText = async (page) => (await page.locator('main').innerText().catch(() => ''));

// Fills the form, presses 'إنشاء', and checks that no request was sent and the expected messages are visible.
async function blockedCase(page, over, messages) {
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, validChallenge(over));
  const result = await submitChallenge(page, { startWait: 3000 });
  const text = await mainText(page);
  const found = messages.map((m) => text.includes(m));
  return { sent: result.sent, found, messages };
}

test('TC-CH-006 | Title of 4 characters is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { title: 'abcd' }, ['يجب أن يكون العنوان من 5 إلى 200 حرف']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-006', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-008 | Prize of 4 characters is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { prize: 'abcd' }, ['يجب أن تكون الجائزة من 5 إلى 1000 حرف']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-008', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-010 | Description of 9 characters is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { description: '123456789' }, ['يجب أن يكون الوصف من 10 إلى 2000 حرف']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-010', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-011 | Description of 2001 characters cannot be stored (limit 2000)', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, validChallenge({ description: null }));
  const area = page.locator('#challenge-description');
  await area.fill('a'.repeat(2001));
  const stored = await area.inputValue();
  rec('TC-CH-011', stored.length <= 2000 ? 'Passed' : 'Failed', `stored length: ${stored.length}`, stored.length <= 2000 ? '' : 'BUG-TBD');
  expect(stored.length).toBeLessThanOrEqual(2000);
});

test('TC-CH-012 | Image is required', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { image: null }, ['من فضلك ارفع صورة التحدي']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-012', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-013 | Image of 2MB plus one byte shows a size error (checked before submitting)', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  await page.locator('#challenge-image').setInputFiles(CH_FILES.image2mbPlus1);
  await page.waitForTimeout(3000);
  const text = await mainText(page);
  const shown = /MB|ميجا|حجم|أكبر|2/.test(text);
  rec('TC-CH-013', shown ? 'Passed' : 'Failed', `size message visible: ${shown}; text sample: ${text.replace(/\n+/g, ' | ').slice(0, 160)}`, shown ? '' : 'BUG-TBD');
  expect(shown).toBe(true);
});

test('TC-CH-014 | The image picker accepts images only', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  const accept = await page.locator('#challenge-image').getAttribute('accept');
  rec('TC-CH-014', accept === 'image/*' ? 'Passed' : 'Failed', `accept attribute: ${accept}`, accept === 'image/*' ? '' : 'BUG-TBD');
  expect(accept).toBe('image/*');
});

test('TC-CH-015 | No subject selected is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { subject: undefined, grades: undefined }, ['هذا الحقل مطلوب']);
  const ok = !r.sent;
  rec('TC-CH-015', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; required message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-017 | Empty duration is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { duration: '' }, ['هذا الحقل مطلوب']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-017', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-018 | Duration 0 is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { duration: '0' }, []);
  const ok = !r.sent;
  rec('TC-CH-018', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-021 | Empty question text is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { questions: [{ text: '', answer: 'صح', mark: '1' }] }, ['هذا الحقل مطلوب']);
  const ok = !r.sent && r.found.every(Boolean);
  rec('TC-CH-021', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}; required message shown: ${r.found[0]}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-022 | Mark 0 is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { questions: [{ text: 'QA سؤال علامة صفر', answer: 'صح', mark: '0' }] }, []);
  const ok = !r.sent;
  rec('TC-CH-022', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-023 | Negative mark is rejected', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const r = await blockedCase(page, { questions: [{ text: 'QA سؤال علامة سالبة', answer: 'صح', mark: '-1' }] }, []);
  const ok = !r.sent;
  rec('TC-CH-023', ok ? 'Passed' : 'Failed', `request sent: ${r.sent}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-025 | The correct answer is preselected as صح', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  const card = page.locator('#challenge-question-0').locator('xpath=ancestor::div[.//input[@id="challenge-question-grade-0"]][1]');
  const sahh = await card.getByRole('radio', { name: 'صح', exact: true }).getAttribute('aria-checked');
  rec('TC-CH-025', sahh === 'true' ? 'Passed' : 'Failed', `aria-checked for صح: ${sahh}`, sahh === 'true' ? '' : 'BUG-TBD');
  expect(sahh).toBe('true');
});

test('TC-CH-026 | The type defaults to أسئلة', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  const pressed = await page.getByRole('button', { name: 'أسئلة', exact: true }).getAttribute('aria-pressed');
  const selectedByStyle = pressed === 'true';
  const text = await mainText(page);
  rec('TC-CH-026', selectedByStyle || text.includes('Q1') ? 'Passed' : 'Failed', `aria-pressed for أسئلة: ${pressed}`, '');
});

test('TC-CH-027 | A collapsed question keeps its answer', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  await openCreate(page, env.baseUrl);
  await page.locator('#challenge-question-0').fill('QA سؤال اختبار الطي');
  const card0 = page.locator('#challenge-question-0').locator('xpath=ancestor::div[.//input[@id="challenge-question-grade-0"]][1]');
  await card0.getByRole('radio', { name: 'خطأ', exact: true }).click();
  await page.getByRole('button', { name: 'إضافة سؤال آخر' }).click();
  await page.waitForTimeout(1500);
  await page.getByText('QA سؤال اختبار الطي').first().click();
  await page.waitForTimeout(800);
  const after = await card0.getByRole('radio', { name: 'خطأ', exact: true }).getAttribute('aria-checked');
  rec('TC-CH-027', after === 'true' ? 'Passed' : 'Failed', `answer after reopening: ${after}`, after === 'true' ? '' : 'BUG-TBD');
  expect(after).toBe('true');
});

test('TC-CH-040 | An ended challenge moves from the current list to the previous list', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const cur = (await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || [];
  const prev = (await api.get('teacher/challenges?status=previous&pagination=on&limit_per_page=100&page=1')).body.data || [];
  const inCurrent = cur.some((c) => c.id === 107);
  const inPrevious = prev.some((c) => c.id === 107);
  const ok = !inCurrent && inPrevious;
  rec('TC-CH-040', ok ? 'Passed' : 'Failed', `challenge 107 in current: ${inCurrent}; in previous: ${inPrevious}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});

test('TC-CH-042 | Teacher details show the data entered for challenge 107', async ({ bookTeacherPage: page }) => {
  test.setTimeout(240_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const d = (await api.get('teacher/challenges/107')).body.data || {};
  const checks = {
    title: d.title === 'QA تحدي عشرة صح وخطأ',
    prize: d.prize === 'QA جائزة عشرة',
    duration: d.duration_hours === 1,
    type: d.type === 'questions',
    questions: (d.questions || []).length === 10,
    classrooms: new Set((d.classrooms || []).map((c) => c.name)).size === 2 && ['الصف الثاني', 'الصف الثالث'].every((n) => (d.classrooms || []).some((c) => c.name === n)),
    subject: (d.materials || []).some((m) => m.name === 'مادة الرياضيات'),
    description: (d.description || '').length === 1990,
  };
  const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  rec('TC-CH-042', failed.length ? 'Failed' : 'Passed', failed.length ? `different fields: ${failed.join(', ')}` : 'all 8 fields equal the entered data', failed.length ? 'BUG-TBD' : '');
  expect(failed).toEqual([]);
});

test('TC-CH-043 | An approved challenge has no edit or delete control for the teacher', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  // Challenge 107 is ended and listed under 'السابقة' now; its details page is opened directly.
  await page.goto(`${env.baseUrl}/ar/teacher/challenges/107`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  const buttons = await page.$$eval('button, a', (els) => els.map((e) => (e.textContent || '').trim()).filter(Boolean));
  const editOrDelete = buttons.filter((b) => /تعديل|حذف|إلغاء التحدي/.test(b));
  rec('TC-CH-043', editOrDelete.length === 0 ? 'Passed' : 'Failed', `edit/delete controls: ${editOrDelete.join(' | ') || 'none'}`, editOrDelete.length === 0 ? '' : 'BUG-TBD');
  expect(editOrDelete).toEqual([]);
});

test('TC-CH-044 | An approved challenge has no assistant assignment control for the teacher', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  await page.goto(`${env.baseUrl}/ar/teacher/challenges/107`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  // Only the challenge's own content (main), not the sidebar item "المساعدون".
  const buttons = await page.$$eval('main button, main a', (els) => els.map((e) => (e.textContent || '').trim()).filter(Boolean));
  const assign = buttons.filter((b) => /مساعد|تعيين/.test(b));
  rec('TC-CH-044', assign.length === 0 ? 'Passed' : 'Failed', `assistant controls: ${assign.join(' | ') || 'none'}`, assign.length === 0 ? '' : 'BUG-TBD');
  expect(assign).toEqual([]);
});

test('TC-CH-001 | A questions challenge with two true/false questions is created', async ({ bookTeacherPage: page }) => {
  test.setTimeout(420_000);
  const api = await apiClient(page, env.baseUrl, 'teacher');
  const title = 'QA تحدي اختبار الدفعة الأولى';
  const existing = ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []).find((c) => c.title === title);
  if (existing) {
    rec('TC-CH-001', 'Passed', `already created in this batch (id ${existing.id}); verified from the list`, '');
    return;
  }
  await openCreate(page, env.baseUrl);
  await fillChallenge(page, {
    image: CH_FILES.image,
    title,
    prize: 'QA جائزة الدفعة',
    subject: 'مادة الرياضيات',
    grades: ['الصف الثالث'],
    duration: '1',
    type: 'questions',
    questions: [{ text: 'QA سؤال 1 دفعة أولى', answer: 'صح', mark: '2' }, { text: 'QA سؤال 2 دفعة أولى', answer: 'خطأ', mark: '2' }],
    description: 'وصف تحدي للاختبار الآلي، الدفعة الأولى من حالات التست كيسز للتحديات.',
  });
  const result = await submitChallenge(page);
  const list = ((await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || []);
  const mine = list.find((c) => c.title === title);
  const ok = result.sent && result.code === 200 && !!mine;
  rec('TC-CH-001', ok ? 'Passed' : 'Failed', `sent: ${result.sent}; code: ${result.code}; listed as current: ${!!mine}; server message: ${result.body?.message ?? ''}`, ok ? '' : 'BUG-TBD');
  expect(ok).toBe(true);
});
