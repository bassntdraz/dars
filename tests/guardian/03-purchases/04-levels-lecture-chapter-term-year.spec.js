// Guardian purchases at each level for the grade-2 child (1074), paid from the guardian's app wallet (authorised 2026-11-29).
//   LECTURE : "المحاضرة الثانية" in "باب QA" (teacher 507, English)   -> lecture price, full (second subscription for 1074)
//   CHAPTER : "الباب الأول" (chapter 16, teacher 507, English)         -> chapter price, full (second subscription for 1074)
//   TERM    : اشتراك الفصل الدراسي (teacher 543 "teacher1", History)   -> current term price, full (second subscription for 1074)
//   YEAR    : اشتراك سنوي (teacher 543 "teacher1", English)             -> year price, full (second subscription for 1074)
// Each level is bought once: the state is read first, the plan records the attempt before the confirm click, and the wallet and the
// subscription state are checked afterwards. Expected charges come from the API prices, not from the rounded checkout summary.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const CHILD = 1074;
const PLAN = runFile('guardian-purchases-plan.json');
const load = () => (fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {});
const save = (p) => fs.writeFileSync(PLAN, JSON.stringify(p, null, 1));
const todayIso = () => new Date().toISOString().slice(0, 10);
// F-1 (confirmed 2026-11-29): the family discount applies only to a child's FIRST subscription.
// CHILD 1074 already has one (ali term, -50 in the wallet ledger), so every level here is a second subscription at full price.
const SECOND_SUBSCRIPTION_FULL_PRICE = 1;
const round2 = (n) => Math.round(n * 100) / 100;

requireRole(test, 'newGuardian', 'GD-2 (three children)');

// Records the attempt before the confirm click, so a rerun never buys again.
async function payWithWallet(page, key, expectedCharge, balanceBefore, label) {
  const p = load();
  p.levels = { ...(p.levels || {}), [key]: { submitted: true, expectedCharge, balanceBefore, label, at: new Date().toISOString() } };
  save(p);
  await page.getByText('محفظة التطبيق', { exact: true }).first().click();
  await page.getByRole('button', { name: 'تأكيد الدفع', exact: true }).click();
  await page.waitForTimeout(12000);
}

test('LECTURE 8 | Buy "المحاضرة الثانية" (120, full price as 1074 is not new) with the wallet', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  test.skip(load().levels?.lecture?.submitted === true, 'lecture already bought in an earlier run');
  const chapter = (await api.get(`parent/teachers/507/chapters/20?student_id=${CHILD}&material_id=118`)).body;
  const lecture = (chapter.data || []).find((l) => l.id === 8);
  expect(lecture, 'lecture 8 exists').toBeTruthy();
  test.skip(lecture.is_subscribed === true, 'lecture already subscribed');
  const expectedCharge = round2(lecture.price * SECOND_SUBSCRIPTION_FULL_PRICE);
  const balanceBefore = (await api.get('parent/wallet')).body.balance;
  await page.goto(`${env.baseUrl}/ar/parent/teachers/507/chapters/20?student_id=${CHILD}&material_id=118`);
  await page.waitForTimeout(15000);
  await page.getByRole('button', { name: 'شراء المحاضرة' }).first().click();
  await page.waitForTimeout(6000);
  await payWithWallet(page, 'lecture', expectedCharge, balanceBefore, 'طالب تجريبي الصف الثاني');
  const lectureAfter = ((await api.get(`parent/teachers/507/chapters/20?student_id=${CHILD}&material_id=118`)).body.data || []).find((l) => l.id === 8);
  const balanceAfter = (await api.get('parent/wallet')).body.balance;
  const p = load(); p.levels.lecture.balanceAfter = balanceAfter; p.levels.lecture.isSubscribedAfter = lectureAfter?.is_subscribed; save(p);
  expect(lectureAfter?.is_subscribed, 'the lecture is now bought for the child').toBe(true);
  expect(round2(balanceBefore - balanceAfter), 'the wallet paid the exact lecture price with the discount').toBe(expectedCharge);
});

test('CHAPTER 16 | Buy "الباب الأول" (100, full price as 1074 is not new) with the wallet', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  test.skip(load().levels?.chapter?.submitted === true, 'chapter already bought in an earlier run');
  const detail = (await api.get(`parent/teachers/507/chapters/16?student_id=${CHILD}&material_id=118`)).body.chapter || {};
  test.skip(detail.is_subscribed === true, 'chapter already subscribed');
  const expectedCharge = round2(detail.price * SECOND_SUBSCRIPTION_FULL_PRICE);
  const balanceBefore = (await api.get('parent/wallet')).body.balance;
  await page.goto(`${env.baseUrl}/ar/parent/teachers/507?material_id=118&student_id=${CHILD}`);
  await page.waitForTimeout(15000);
  const card = page.locator('a[href*="/chapters/16"]').first().locator('xpath=ancestor::div[.//button[contains(., "الاشتراك في الباب")]][1]');
  await card.getByRole('button', { name: /الاشتراك في الباب/ }).first().click();
  await page.waitForTimeout(6000);
  await payWithWallet(page, 'chapter', expectedCharge, balanceBefore, 'طالب تجريبي الصف الثاني');
  const chapterAfter = (await api.get(`parent/teachers/507/chapters/16?student_id=${CHILD}&material_id=118`)).body.chapter || {};
  const balanceAfter = (await api.get('parent/wallet')).body.balance;
  const p = load(); p.levels.chapter.balanceAfter = balanceAfter; p.levels.chapter.isSubscribedAfter = chapterAfter.is_subscribed; save(p);
  expect(chapterAfter.is_subscribed, 'the chapter is now bought for the child').toBe(true);
  expect(round2(balanceBefore - balanceAfter), 'the wallet paid the exact chapter price with the discount').toBe(expectedCharge);
});

async function termOrYear(page, { key, teacher, material, option, expectedPrice, label, check }) {
  const api = await apiClient(page, env.baseUrl, 'parent');
  test.skip(load().levels?.[key]?.submitted === true, `${key} already bought in an earlier run`);
  const before = (await api.get(`parent/teachers/${teacher}?student_id=${CHILD}&material_id=${material}`)).body.data || {};
  test.skip(before.subscription_state?.is_term_subscribed || before.subscription_state?.is_year_subscribed, 'already subscribed with this teacher');
  const expectedCharge = round2(expectedPrice * SECOND_SUBSCRIPTION_FULL_PRICE);
  const balanceBefore = (await api.get('parent/wallet')).body.balance;
  await page.goto(`${env.baseUrl}/ar/parent/teachers/${teacher}?material_id=${material}&student_id=${CHILD}`);
  await page.waitForTimeout(15000);
  await page.getByRole('button', { name: /احجز لابنك مع هذا المعلم/ }).first().click();
  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  await dialog.getByRole('radio', { name: option }).first().click();
  await dialog.getByRole('button', { name: 'الاستمرار للدفع', exact: true }).click();
  await page.waitForTimeout(6000);
  await payWithWallet(page, key, expectedCharge, balanceBefore, label);
  const after = (await api.get(`parent/teachers/${teacher}?student_id=${CHILD}&material_id=${material}`)).body.data?.subscription_state || {};
  const balanceAfter = (await api.get('parent/wallet')).body.balance;
  const p = load(); p.levels[key].balanceAfter = balanceAfter; p.levels[key].subscriptionAfter = after; save(p);
  expect(check(after), 'the child is subscribed at this level').toBe(true);
  expect(round2(balanceBefore - balanceAfter), 'the wallet paid the exact price with the discount').toBe(expectedCharge);
}

test('TERM | اشتراك الفصل الدراسي (400, full price as 1074 is not new, History teacher1)', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  const d = (await api.get(`parent/teachers/543?student_id=${CHILD}&material_id=131`)).body.data || {};
  const term = (d.prices?.terms || []).find((t) => t.start_date <= todayIso() && todayIso() <= t.end_date);
  expect(term, 'today is inside one term').toBeTruthy();
  await termOrYear(page, { key: 'term', teacher: 543, material: 131, option: /اشتراك الفصل الدراسي/, expectedPrice: term.price, label: 'طالب تجريبي الصف الثاني', check: (s) => s.is_term_subscribed });
});

test('YEAR | اشتراك سنوي (199, full price as 1074 is not new, English teacher1)', async ({ newGuardianPage: page }) => {
  test.setTimeout(400_000);
  const api = await apiClient(page, env.baseUrl, 'parent');
  const d = (await api.get(`parent/teachers/543?student_id=${CHILD}&material_id=118`)).body.data || {};
  expect(d.prices?.year_price, 'the teacher has a year price').toBeTruthy();
  await termOrYear(page, { key: 'year', teacher: 543, material: 118, option: /اشتراك سنوي/, expectedPrice: d.prices.year_price, label: 'طالب تجريبي الصف الثاني', check: (s) => s.is_year_subscribed });
});
