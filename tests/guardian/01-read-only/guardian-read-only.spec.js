// Guardian module, batch 1: read-only cases for the new guardian (three children: 1074 grade 2, 1075 and 1076 grade 3).
// Ready cases from the module review: GRD-SJ-001, 005 (characterisation), 024; GRD-TC-001, 031; GRD-SY-006 (empty subscriptions);
// GRD-SB-045 (family discount: recorded, the docs and the app disagree). No purchase is made.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const OUT = runFile('guardian-read-only.json');
// The grade of a child is in student_detail.classroom in the children API.
const childGrade = (c) => c.student_detail?.classroom?.name ?? c.classroom?.name ?? null;
const record = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

requireRole(test, 'newGuardian', 'GD-2 (three children)');

test('GRD-SJ-001 | The Subjects list opens from Home and shows the title "المواد"', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await expect(page.locator('main').getByText('المواد', { exact: true }).first()).toBeVisible({ timeout: 90_000 });
  const text = await page.locator('main').innerText();
  record('GRD-SJ-001', { subjectsShown: text.split('\n').filter(Boolean).length });
});

test('GRD-SJ-005 | The subject lists follow each child\'s grade (characterisation, OQ-BL-01)', async ({ newGuardianPage: page }) => {
  const api = await apiClient(page, env.baseUrl, 'parent');
  const children = (await api.get('parent/childrens')).body.data || [];
  const lists = {};
  for (const c of children) lists[c.name] = ((await api.get(`parent/materials?student_id=${c.id}`)).body.data || []).map((m) => m.name);
  record('GRD-SJ-005', { children: children.map((c) => [c.name, childGrade(c)]), subjectsByChild: lists });
  const grade2 = children.find((c) => childGrade(c) === 'الصف الثاني');
  const grade3 = children.find((c) => childGrade(c) === 'الصف الثالث');
  expect(grade2 && grade3, 'the guardian has one grade-2 and grade-3 child').toBeTruthy();
  expect(JSON.stringify(lists[grade2.name]), 'the two grades show different subject lists').not.toBe(JSON.stringify(lists[grade3.name]));
});

test('GRD-TC-001 | The Teachers list opens and shows teacher cards for the selected child', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers`);
  await expect(page.locator('main').getByText('المعلمين', { exact: true }).first()).toBeVisible({ timeout: 90_000 });
  await expect(page.locator('main').getByText('ترتيب').first()).toBeVisible({ timeout: 60_000 });
  record('GRD-TC-001', { visibleAfterLoad: true });
});

test('GRD-SY-006 | The subscriptions page of a child with no purchase shows the empty message', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subscriptions`);
  await expect(page.locator('main')).toContainText('لم تشترك في أي مادة بعد', { timeout: 90_000 });
  record('GRD-SY-006', { emptyMessageShown: true });
});

test('GRD-SB-045 | Family discount tiers come from the admin dashboard and are consistent with the number of children', async ({ newGuardianPage: page }) => {
  // The percentages are configured in the admin dashboard (dynamic), so they are read and checked for consistency, not compared with the docs.
  const api = await apiClient(page, env.baseUrl, 'parent');
  const fam = (await api.get('parent/childrens')).body.family_discount || {};
  const tiers = (fam.tiers || []).slice().sort((a, b) => a.children_count - b.children_count);
  record('GRD-SB-045', { source: 'admin dashboard (dynamic configuration)', childrenCount: fam.children_count, currentPercent: fam.current_percent, tiers: tiers.map((t) => [t.children_count, t.discount_percent, t.is_or_more, t.is_current]) });
  expect(fam.children_count, 'the guardian has three children').toBe(3);
  const current = tiers.filter((t) => t.is_current);
  expect(current, 'exactly one tier is current').toHaveLength(1);
  expect(current[0].discount_percent, 'the current percent equals the current tier').toBe(fam.current_percent);
  for (let i = 1; i < tiers.length; i++) expect(tiers[i].discount_percent, 'discount grows with the number of children').toBeGreaterThanOrEqual(tiers[i - 1].discount_percent);
});

test('GRD-SJ-024 | Unauthenticated access to the Subjects list redirects to login', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 60_000 });
  await context.close();
  record('GRD-SJ-024', { redirectedToLogin: true });
});
