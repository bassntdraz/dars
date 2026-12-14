// Guardian module: the Subjects and Teachers UI cases that were not yet run (read-only, nothing bought).
// Results are recorded in output/state/guardian-subjects-teachers-ui.json; the screens are read as they are.
import fs from 'node:fs';
import { test, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { runFile } from '../../../config/paths.js';

const OUT = runFile('guardian-subjects-teachers-ui.json');
const record = (k, v) => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[k] = v;
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};
const mainText = async (page) => (await page.locator('main').innerText().catch(() => '')).replace(/\n+/g, ' | ');

requireRole(test, 'newGuardian', 'GD-2 (three children)');

test('GRD-SJ-004 | No duplicate subject tiles', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await page.waitForTimeout(12000);
  const names = (await mainText(page)).split(' | ').filter((s) => s && !/المواد|جارٍ|طالب/.test(s));
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  record('GRD-SJ-004', { tiles: names, duplicates: [...new Set(dup)] });
});

test('GRD-SJ-010 | Tapping a subject tile opens its details', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await page.waitForTimeout(12000);
  await page.getByText('مادة الرياضيات', { exact: true }).first().click();
  await page.waitForTimeout(8000);
  record('GRD-SJ-010', { url: page.url().replace(env.baseUrl, ''), text: (await mainText(page)).slice(0, 300) });
});

test('GRD-SJ-014 | Back from subject details keeps the subjects list', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await page.waitForTimeout(12000);
  await page.getByText('مادة الرياضيات', { exact: true }).first().click();
  await page.waitForTimeout(6000);
  await page.goBack();
  await page.waitForTimeout(8000);
  record('GRD-SJ-014', { url: page.url().replace(env.baseUrl, ''), listShown: (await mainText(page)).includes('اللغة الإنجليزية') });
});

test('GRD-SJ-015 | Home subjects carousel items are in the subjects list', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent`);
  await page.waitForTimeout(12000);
  const home = (await mainText(page)).split(' | ');
  await page.goto(`${env.baseUrl}/ar/parent/subjects`);
  await page.waitForTimeout(12000);
  const list = (await mainText(page)).split(' | ');
  const names = ['مادة الرياضيات', 'اللغة الإنجليزية', 'الرياضيات التحضيرية', 'اللغة الفرنسية', 'التاريخ'];
  record('GRD-SJ-015', { inHome: names.filter((n) => home.includes(n)), inList: names.filter((n) => list.includes(n)) });
});

test('GRD-TC-006 | Sort options and the chosen order', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers`);
  await page.waitForTimeout(12000);
  const before = (await mainText(page)).slice(0, 200);
  await page.getByText('ترتيب', { exact: false }).first().click().catch(() => {});
  await page.waitForTimeout(2000);
  const options = await page.getByRole('option').allInnerTexts().catch(() => []);
  record('GRD-TC-006', { current: before.match(/ترتيب[^|]*/)?.[0] ?? null, options });
});

test('GRD-TC-007 | Rating filter options', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers`);
  await page.waitForTimeout(12000);
  await page.getByText('تقييم', { exact: false }).first().click().catch(() => {});
  await page.waitForTimeout(2000);
  const options = await page.getByRole('option').allInnerTexts().catch(() => []);
  record('GRD-TC-007', { options });
});

test('GRD-TC-009 | Search a teacher by name (ali)', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers`);
  await page.waitForTimeout(12000);
  const search = page.getByPlaceholder(/ابحث|بحث/).first();
  await search.fill('ali').catch(() => {});
  await page.waitForTimeout(4000);
  const shown = (await mainText(page)).split(' | ').filter((s) => /^ali$/.test(s));
  record('GRD-TC-009', { typed: 'ali', aliCards: shown.length, sample: (await mainText(page)).slice(0, 250) });
});

test('GRD-TC-013 | Tapping a teacher card opens the teacher details', async ({ newGuardianPage: page }) => {
  await page.goto(`${env.baseUrl}/ar/parent/teachers`);
  await page.waitForTimeout(12000);
  await page.getByText('ali', { exact: true }).first().click();
  await page.waitForTimeout(10000);
  record('GRD-TC-013', { url: page.url().replace(env.baseUrl, '') });
});
