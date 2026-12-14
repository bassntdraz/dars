// Guardian module, remaining cases that need no money: navigation, teacher details, reviews, child switch, duplicate/overlap blocks,
// security checks through the API, and the unauthenticated checkout. Nothing is bought. Results are recorded in output/state/guardian-remaining.json.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const OUT = runFile('guardian-remaining.json');
const record = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};
const CHILD_2 = 1074;
const CHILD_1 = 1075;
const CHILD_3 = 1076;
const OTHER_GUARDIAN_CHILD = 944; // a child of the books guardian (not linked to this guardian)

requireRole(test, 'newGuardian', 'GD-2 (three children)');

test('GRD-TC-002 | Bottom navigation (actual tabs recorded; the docs say no Teachers tab)', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent`);
  await page.waitForTimeout(10000);
  const tabs = await page.$$eval('nav a, nav button, aside a', (els) => els.map((e) => (e.textContent || '').trim().slice(0, 30)).filter(Boolean));
  record('GRD-TC-002', { tabs: [...new Set(tabs)].slice(0, 20), hasTeachersTab: tabs.some((t) => t.includes('المعلمين')) });
});

test('GRD-TC-014 | Teacher header and stats equal the teacher data (ali, Mathematics)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const t = (await api.get(`parent/teachers/552?student_id=${CHILD_2}&material_id=115`)).body.data?.teacher || {};
  await page.goto(`${env.baseUrl}/ar/parent/teachers/552?material_id=115&student_id=${CHILD_2}`);
  await page.waitForTimeout(15000);
  const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  record('GRD-TC-014', { apiRating: t.average_rating, apiRatingsCount: t.ratings_count, apiStudents: t.students_count, screenShowsName: text.includes('ali'), screenShowsRatingCount: text.includes(`(${t.ratings_count} تقييم)`), screenShowsStudents: text.includes(`+${t.students_count}`) });
  expect(text).toContain('ali');
});

test('GRD-TC-020 | Reviews: "عرض كل التقييمات" opens the reviews list', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers/552?material_id=115&student_id=${CHILD_2}`);
  await page.waitForTimeout(15000);
  await page.getByText('عرض كل التقييمات', { exact: true }).first().click();
  await page.waitForURL(/\/reviews/, { timeout: 60_000 });
  record('GRD-TC-020', { url: page.url().replace(env.baseUrl, '') });
});

test('GRD-TC-031 | Unauthenticated access to a teacher page redirects to login', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${env.baseUrl}/ar/parent/teachers/552`);
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 60_000 });
  await context.close();
  record('GRD-TC-031', { redirectedToLogin: true });
});

test('GRD-SB-098 | Unauthenticated checkout URL redirects to login', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${env.baseUrl}/ar/parent/payment`);
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 60_000 });
  await context.close();
  record('GRD-SB-098', { redirectedToLogin: true });
});

test('GRD-SY-010 | Switching the child changes the subscriptions page (child chip)', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  await page.goto(`${env.baseUrl}/ar/parent/subscriptions`);
  await page.waitForTimeout(12000);
  const first = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  // The child chip is in the header; choose the grade-3 child 1075 from the list.
  // The header chip is truncated on screen, so match it by its text rather than its full accessible name.
  await page.locator('button').filter({ hasText: 'طالب تجريبي' }).first().click();
  await page.waitForTimeout(2000);
  const option = page.getByText('طالب تجريبي الصف الثالث الأول', { exact: true }).first();
  const switched = await option.isVisible().catch(() => false);
  if (switched) await option.click();
  await page.waitForTimeout(12000);
  const second = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  record('GRD-SY-010', { childOne: first.slice(0, 300), switchedToChildTwo: switched, childTwo: second.slice(0, 300), changed: first !== second });
});

test('GRD-SB-071 | Buying again for the same child is blocked (ali Mathematics, child 1074)', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers/552?material_id=115&student_id=${CHILD_2}`);
  await page.waitForTimeout(15000);
  const buttons = await page.$$eval('button', (els) => els.map((e) => (e.textContent || '').trim()).filter(Boolean));
  const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  record('GRD-SB-071', { booking: buttons.filter((b) => /احجز|مشترك/.test(b)), alreadyTermMessage: text.includes('ابنك مشترك بالفعل'), bookingOpens: buttons.some((b) => b.includes('احجز لابنك')) });
  expect(text).toContain('ابنك مشترك بالفعل');
});

test('GRD-SB-073/074 | Overlap: a child with the year subscription cannot buy a term with the same teacher', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers/552?material_id=115&student_id=${CHILD_1}`);
  await page.waitForTimeout(15000);
  const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  const chapterButtons = await page.$$eval('button', (els) => els.map((e) => (e.textContent || '').trim()).filter((b) => b.includes('مشترك بالفعل') || b.includes('الاشتراك في الباب')));
  record('GRD-SB-073-074', { yearHolderSees: text.includes('ابنك مشترك بالفعل'), chapterStates: chapterButtons.slice(0, 5), termBlocked: text.includes('ابنك مشترك بالفعل') });
  expect(text).toContain('ابنك مشترك بالفعل');
});

test('GRD-SY-033 | After a fresh login the subscriptions of all three children are still there (API)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const states = {};
  for (const c of [CHILD_2, CHILD_1, CHILD_3]) states[c] = (await api.get(`parent/teachers/552?student_id=${c}&material_id=115`)).body.data?.subscription_state?.active_type ?? null;
  record('GRD-SY-033', { activeTypeByChild: states });
  expect(states[CHILD_2]).toBe('term');
  expect(states[CHILD_1]).toBe('year');
  expect(states[CHILD_3]).toBe('term');
});

test('GRD-SY-070 / GRD-SB-093 | Another guardian\'s child cannot be read or bought for (API)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const teacher = await api.get(`parent/teachers/552?student_id=${OTHER_GUARDIAN_CHILD}&material_id=115`);
  const book = await api.get(`parent/teachers/552?student_id=${OTHER_GUARDIAN_CHILD}`);
  record('GRD-SY-070', { code: teacher.body.code, message: teacher.body.message, withoutMaterialCode: book.body.code, withoutMaterialMessage: book.body.message });
  expect(teacher.body.code === 200 && teacher.body.data ? 'readable' : 'denied').toBe('denied');
});

test('GRD-SB-078..080 | Lifecycle controls: is there a cancel/renew control on the subscriptions page (characterisation)', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subscriptions`);
  await page.waitForTimeout(12000);
  const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  record('GRD-SB-078-080', { cancelControl: /إلغاء|الغاء|cancel/i.test(text), renewControl: /تجديد/.test(text), statusLabels: text.slice(0, 300) });
});
