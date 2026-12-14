// Challenges test cases, batch 2: cases that can run now without a new approved challenge.
// Results go to reports/cross-role/challenges/results/results-batch-2.json (copied into the CSV by update-csv.cjs).
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { test as t } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { reportFile } from '../../../config/paths.js';

const OUT = reportFile('cross-role/challenges/results/results-batch-2.json');
const rec = (id, status, actual, bug = '') => {
  const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  all[id] = { status, actual, bug, at: new Date().toISOString() };
  fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
};

t.describe('Student permissions and assistant access', () => {
  t('TC-CH-130 | Student cannot open the teacher create page', async ({ chStudentCPage: page }) => {
    t.setTimeout(240_000);
    await page.goto(`${env.baseUrl}/ar/teacher/challenges/create`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    const hasForm = await page.locator('#challenge-title').count();
    const ok = hasForm === 0;
    rec('TC-CH-130', ok ? 'Passed' : 'Failed', `create form present for the student: ${hasForm > 0}; url: ${page.url().replace(env.baseUrl, '')}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-131 | Student cannot create a challenge through the API', async ({ chStudentCPage: page }) => {
    t.setTimeout(240_000);
    const api = await apiClient(page, env.baseUrl, 'student');
    const r = await api.post('teacher/challenges', { title: 'QA محاولة طالب', prize: 'QA جائزة', duration_hours: '1' });
    const ok = r.body?.code !== 200;
    rec('TC-CH-131', ok ? 'Passed' : 'Failed', `status ${r.status}; code ${r.body?.code}; message: ${r.body?.message ?? ''}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-133 | Logged-out access to the challenge list redirects to login', async ({ browser }) => {
    t.setTimeout(240_000);
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${env.baseUrl}/ar/student/challenges`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    const ok = /\/ar\/login/.test(page.url());
    rec('TC-CH-133', ok ? 'Passed' : 'Failed', `url after opening the list without a session: ${page.url().replace(env.baseUrl, '')}`, ok ? '' : 'BUG-TBD');
    await context.close();
    expect(ok).toBe(true);
  });

  t('TC-CH-110 | Linked assistant sees the teacher challenges', async ({ chAssistantPage: page }) => {
    t.setTimeout(240_000);
    const api = await apiClient(page, env.baseUrl, 'assistant');
    const r = await api.get('assistant/teachers/552/challenges');
    const list = Array.isArray(r.body?.data) ? r.body.data : (r.body?.data?.data || []);
    const ok = r.body?.code === 200 && list.length > 0;
    rec('TC-CH-110', ok ? 'Passed' : 'Failed', `code ${r.body?.code}; teacher challenges visible to the assistant: ${list.length} (ids ${list.map((c) => c.id).join(', ')})`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-103 | The teacher lists do not show platform challenges', async ({ bookTeacherPage: page }) => {
    t.setTimeout(240_000);
    const api = await apiClient(page, env.baseUrl, 'teacher');
    const cur = (await api.get('teacher/challenges?status=current&pagination=on&limit_per_page=100&page=1')).body.data || [];
    const prev = (await api.get('teacher/challenges?status=previous&pagination=on&limit_per_page=100&page=1')).body.data || [];
    const platform = [...cur, ...prev].filter((c) => c.source === 'platform' || c.id === 108);
    const ok = platform.length === 0;
    rec('TC-CH-103', ok ? 'Passed' : 'Failed', `platform challenges in the teacher lists: ${platform.length}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });

  t('TC-CH-120 | Task details show the description and the accepted file types', async ({ chStudentCPage: page }) => {
    t.setTimeout(240_000);
    await page.goto(`${env.baseUrl}/ar/student/challenges/110`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
    const ok = text.includes('مهمة') && /JPG|PNG|PDF/.test(text);
    rec('TC-CH-120', ok ? 'Passed' : 'Failed', `task type and file types shown: ${ok}; sample: ${text.slice(0, 160)}`, ok ? '' : 'BUG-TBD');
    expect(ok).toBe(true);
  });
});
