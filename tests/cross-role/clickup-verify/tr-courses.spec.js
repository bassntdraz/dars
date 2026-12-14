// ClickUp FIXED verification, TR-COURSES (tasks 60-68, 73, 109). Observation probes on a DISPOSABLE trainer.
// Nothing here asserts a business result: each probe records what the page shows to output/state/clickup-verify/tr-courses.json
// and the verdict is taken from that evidence. Course creation is only done on the disposable trainer.
import fs from 'node:fs';
import { roleTest as test, requireRole } from '../../../fixtures/roles.fixtures.js';
import { env } from '../../../config/env.js';
import { openStep1, toStep2, uniqueTitle, inMemoryFile } from '../../../flows/trainer/courses/courseCreate.flow.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';
import { runFile } from '../../../config/paths.js';
const files = (d) => d.locator('input[type=file]');
async function attachRequiredMedia(s1) {
  await files(s1.dialog).nth(0).setInputFiles(trainerFiles.photo);
  await files(s1.dialog).nth(1).setInputFiles(trainerFiles.video);
  await s1.dialog.getByText('training-video.mp4').waitFor({ timeout: 90000 });
}
async function fillStep1(s1, { title, description = 'وصف الكورس هنا' }) { await s1.fill({ title, description }); await attachRequiredMedia(s1); }

requireRole(test, 'disposableTrainerA');
const OUT = runFile('clickup-verify/tr-courses.json');
const rec = (k, v) => { const d = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {}; d[k] = v; fs.writeFileSync(OUT, JSON.stringify(d, null, 1)); };
const alerts = async (dialog) => (await dialog.locator('[role=alert]').allInnerTexts()).map((s) => s.trim()).filter(Boolean);
const invalid = async (loc) => ((await loc.count()) ? (await loc.getAttribute('aria-invalid')) === 'true' : 'n/a (field gone, advanced)');

test.describe.configure({ mode: 'serial' });
test.setTimeout(540_000);

test('60 | title/description minimum on Step 1', async ({ disposableTrainerAPage: page }) => {
  const out = {};
  for (const [label, title, description] of [['1char/4chars', 'ك', 'abcd'], ['2chars/5chars', 'كو', 'abcde'], ['valid', uniqueTitle(), 'وصف الكورس هنا']]) {
    const s1 = await openStep1(page, env.baseUrl);
    await s1.fill({ title, description });
    await attachRequiredMedia(s1);
    await s1.clickNext(); await page.waitForTimeout(1500);
    out[label] = { titleInvalid: await invalid(s1.title), descInvalid: await invalid(s1.description), alerts: await alerts(s1.dialog), advanced: await s1.dialog.getByRole('combobox', { name: 'التخصص' }).count() > 0 };
    await page.keyboard.press('Escape').catch(() => {});
    await page.goto(`${env.baseUrl}/ar/trainer/courses`);
  }
  rec('60', out);
});

test('Step 2 probes: 61, 62, 63, 64, 65, 109', async ({ disposableTrainerAPage: page }) => {
  const s1 = await openStep1(page, env.baseUrl);
  await fillStep1(s1, { title: uniqueTitle() });
  const s2 = await toStep2(page, s1);
  await s2.chooseRequiredDefaults(page);
  const out = {};
  // 109: unit text near the duration field
  out['109_labels'] = (await s2.dialog.innerText()).replace(/\s+/g, ' ').slice(0, 900);
  const tryNext = async (label, nums, extra = async () => {}) => {
    await s2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
    await s2.fillNumbers(nums); await extra();
    const advanced = await s2.clickNextAndCheckAdvanced();
    out[label] = { advanced, alerts: await alerts(s2.dialog), invalid: await s2.invalidCount() };
    rec('step2', out);
    if (advanced) { await s2.dialog.getByRole('button', { name: 'السابق' }).click(); await page.waitForTimeout(800); }
  };
  await tryNext('price0', { price: '0' });
  await tryNext('price-1', { price: '-1' });
  await tryNext('price100_ok', { price: '100' });
  await tryNext('lectures0', { lectures: '0' });
  await tryNext('duration4', { duration: '4' });
  await tryNext('duration5_ok', { duration: '5' });
  out.attrs = { price: await s2.price.evaluate((e) => ({ min: e.min, max: e.max, type: e.type })), lectures: await s2.lectureCount.evaluate((e) => ({ min: e.min, max: e.max, type: e.type })), duration: await s2.totalDuration.evaluate((e) => ({ min: e.min, max: e.max, type: e.type })) };
  await tryNext('req500', {}, () => s2.requirements.fill('أ'.repeat(500)));
  await tryNext('req501', {}, () => s2.requirements.fill('أ'.repeat(501)));
  await tryNext('out500', {}, async () => { await s2.requirements.fill(''); await s2.outcomes.fill('أ'.repeat(500)); });
  await tryNext('out501', {}, async () => { await s2.outcomes.fill('أ'.repeat(501)); });
  await s2.outcomes.fill('');
  // 63: topics
  const counts = [];
  for (let i = 1; i <= 22; i++) {
    await s2.learningTopics.fill(`موضوع ${i}`); await s2.learningTopics.press('Enter'); await page.waitForTimeout(100);
    const chips = await s2.dialog.locator('[aria-label$="✕"]').count();
    counts.push(chips);
  }
  out['63_chip_counts_after_each_add'] = counts; rec('step2', out);
  out['63_alerts'] = await alerts(s2.dialog);
  out['63_input_enabled'] = await s2.learningTopics.isEnabled();
  rec('step2', out);
});

test('66 | invalid attachment / cover / video in Step 1', async ({ disposableTrainerAPage: page }) => {
  const s1 = await openStep1(page, env.baseUrl);
  const out = {};
  const dlg = s1.dialog;
  const text = async () => (await dlg.innerText()).replace(/\s+/g, ' ');
  await s1.title.fill(uniqueTitle()); await s1.description.fill('وصف الكورس هنا');
  await files(dlg).nth(2).setInputFiles(inMemoryFile('bad.txt', 'text/plain', Buffer.from('hello')));
  await page.waitForTimeout(1500);
  out.txtAttachment = { alerts: await alerts(dlg), listed: /bad\.txt/.test(await text()) }; rec('66', out);
  await files(dlg).nth(2).setInputFiles(inMemoryFile('big.pdf', 'application/pdf', 30 * 1024 * 1024));
  await page.waitForTimeout(2500);
  out.bigPdf = { alerts: await alerts(dlg), listed: /big\.pdf/.test(await text()) }; rec('66', out);
  await files(dlg).nth(0).setInputFiles(inMemoryFile('cover.txt', 'text/plain', Buffer.from('x')));
  await page.waitForTimeout(1500);
  out.badCover = { alerts: await alerts(dlg), listed: /cover\.txt/.test(await text()) }; rec('66', out);
  await files(dlg).nth(1).setInputFiles(inMemoryFile('video.txt', 'text/plain', Buffer.from('x')));
  await page.waitForTimeout(1500);
  out.badVideo = { alerts: await alerts(dlg), listed: /video\.txt/.test(await text()) }; rec('66', out); await dlg.screenshot({ path: runFile('clickup-verify/p66-final.png') });
  rec('66', out);
});

test('62/63/109 clean probes on Step 2', async ({ disposableTrainerAPage: page }) => {
  const s1 = await openStep1(page, env.baseUrl);
  await fillStep1(s1, { title: uniqueTitle() });
  const s2 = await toStep2(page, s1);
  await s2.chooseRequiredDefaults(page);
  const out = {};
  const dlg = s2.dialog;
  // 109
  out.durationField = await s2.totalDuration.evaluate((e) => ({ placeholder: e.placeholder, labelText: (e.closest('div')?.parentElement?.innerText || '').replace(/\s+/g, ' ').slice(0, 160) }));
  out.durationContext = (await dlg.innerText()).replace(/\s+/g, ' ').match(/عدد المحاضرات.{0,260}/)?.[0];
  // 62
  for (const [name, loc] of [['requirements', s2.requirements], ['outcomes', s2.outcomes]]) {
    await loc.fill('أ'.repeat(500)); await loc.blur(); await page.waitForTimeout(500);
    const ok = { value: (await loc.inputValue()).length, counter: (await dlg.innerText()).match(/\d+\/500 \(متبقي \d+\)/g), alerts: await alerts(dlg), maxlength: await loc.getAttribute('maxlength') };
    await loc.fill('أ'.repeat(501)); await loc.blur(); await page.waitForTimeout(700);
    const over = { value: (await loc.inputValue()).length, counter: (await dlg.innerText()).match(/\d+\/500 \(متبقي -?\d+\)/g), alerts: await alerts(dlg), invalid: await invalid(loc) };
    out[name] = { at500: ok, at501: over };
    await loc.fill('');
  }
  rec('62_109', out);
  // 63
  const counts = [];
  let blockedAt = null;
  for (let i = 1; i <= 22; i++) {
    const before = await dlg.locator('[aria-label$="✕"]').count();
    if (!(await s2.learningTopics.isEnabled())) { blockedAt = `input disabled before adding ${i}`; break; }
    await s2.learningTopics.fill(`موضوع جديد ${i}`); await s2.learningTopics.press('Enter'); await page.waitForTimeout(250);
    counts.push(await dlg.locator('[aria-label$="✕"]').count());
    if (i >= 20) out[`after_add_${i}_alerts`] = await alerts(dlg);
  }
  out.topics = { counts, blockedAt, addControls: await dlg.getByText('إضافة عنصر جديد').count() };
  rec('62_109', out);
});

test('67 + 68: lecture title minimum, then create one course', async ({ disposableTrainerAPage: page }) => {
  const { waitForCourseSaved } = await import('../../../flows/trainer/courses/courseCreate.flow.js');
  const { CourseStep3Page } = await import('../../../pages/trainer/courses/CourseStep3Page.js');
  const s1 = await openStep1(page, env.baseUrl);
  const title = uniqueTitle();
  await fillStep1(s1, { title });
  const s2 = await toStep2(page, s1);
  await s2.chooseRequiredDefaults(page);
  await s2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  await s2.next.click();
  const step3 = new CourseStep3Page(page, s2.dialog);
  await step3.expectOpened();
  await step3.fileMode.click(); await step3.videoInput.setInputFiles(trainerFiles.video); await page.waitForTimeout(1500);
  const out = {};
  let posted = 0; let fields = null;
  const FIELD = /name="([^"]+)"\r\n\r\n([^\r]{0,60})\r\n/g;
  page.on('request', (r) => {
    if (r.method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname)) {
      posted++; const buf = r.postDataBuffer();
      fields = buf ? [...buf.toString('latin1').matchAll(FIELD)].map((m) => m[1] + '=' + m[2]) : null;
    }
  });
  // 67: one-character lecture title
  await step3.fillTitle('ا'); await step3.lectureTitle.first().blur(); await page.waitForTimeout(800);
  out.title1char_beforeSubmit = { alerts: await alerts(step3.dialog), invalid: await invalid(step3.lectureTitle.first()) };
  await step3.submitButton.click(); await page.waitForTimeout(4000);
  out.title1char_afterSubmit = { alerts: await alerts(step3.dialog), dialogStillOpen: await step3.dialog.count(), posted };
  rec('67', out);
  if (!(await step3.dialog.count()) || posted > 0) { rec('67_note', 'a 1-character lecture title was submitted'); return; }
  // 68: valid lecture, then observe what follows the submit
  await step3.fillTitle('محاضرة اختبار'); await page.waitForTimeout(500);
  const saved = waitForCourseSaved(page);
  await step3.submitButton.click();
  const seen = []; const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    const dl = await page.getByRole('dialog').allInnerTexts().catch(() => []);
    const tt = await page.locator('[data-sonner-toast],[role=status],[role=alert]').allInnerTexts().catch(() => []);
    const str = JSON.stringify({ dl: dl.map((x) => x.replace(/\s+/g, ' ').slice(0, 240)), tt: tt.map((x) => x.replace(/\s+/g, ' ').slice(0, 120)) });
    if (seen[seen.length - 1]?.[1] !== str) seen.push([Date.now() - t0, str]);
    await page.waitForTimeout(400);
  }
  const resp = await saved.catch(() => null);
  rec('68', { title, seen, fields, status: resp && resp.status(), body: resp && (await resp.text()).slice(0, 300) });
});

test('dump step 3', async ({ disposableTrainerAPage: page }) => {
  const s1 = await openStep1(page, env.baseUrl);
  await fillStep1(s1, { title: uniqueTitle() });
  const s2 = await toStep2(page, s1);
  await s2.chooseRequiredDefaults(page);
  await s2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  await s2.next.click(); await page.waitForTimeout(2500);
  const d = s2.dialog;
  rec('step3dump', {
    text: (await d.innerText()).replace(/\s+/g, ' ').slice(0, 900),
    buttons: await d.locator('button').evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 30))),
    inputs: await d.locator('input,textarea').evaluateAll((es) => es.map((e) => [e.type, e.name, e.placeholder, e.accept || ''].join('|'))),
  });
  await d.screenshot({ path: runFile('clickup-verify/p_step3.png') });
});

test('server request field names (request aborted)', async ({ disposableTrainerAPage: page }) => {
  const { CourseStep3Page } = await import('../../../pages/trainer/courses/CourseStep3Page.js');
  const s1 = await openStep1(page, env.baseUrl);
  await fillStep1(s1, { title: uniqueTitle() });
  const s2 = await toStep2(page, s1);
  await s2.chooseRequiredDefaults(page);
  await s2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
  await s2.next.click();
  const step3 = new CourseStep3Page(page, s2.dialog);
  await step3.expectOpened();
  await step3.fillTitle('محاضرة اختبار'); await step3.fileMode.click(); await step3.videoInput.setInputFiles(trainerFiles.video);
  const reqs = [];
  await page.route('**/*', async (route) => {
    const r = route.request();
    if (r.method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname)) {
      const buf = r.postDataBuffer();
      const names = buf ? [...buf.toString('latin1').matchAll(/name="([^"]+)"(?:; filename="[^"]*")?\r\n(?:Content-Type: [^\r]+\r\n)?\r\n([^\r]{0,50})/g)].map((m) => m[1] + '=' + m[2].slice(0, 40)) : [];
      reqs.push({ ct: r.headers()['content-type'], len: buf ? buf.length : 0, names, text: buf ? buf.toString('latin1').slice(0, 400) : null });
      return route.abort();
    }
    return route.continue();
  });
  await step3.submitButton.click(); await page.waitForTimeout(25000);
  rec('request_shape', reqs);
});

// Server-side rules through the API with real files (a UI replay cannot resend file parts).
const BASE_FORM = () => ({
  type: 'educational', name: uniqueTitle('Server Rule'), description: 'وصف الكورس هنا', price: '100', specialization_id: '4',
  'what_learn[]': '17', total_time_minute: '5', total_lectures: '1',
  lecture_title: 'محاضرة اختبار', lecture_vedio_type: 'bunny', lecture_video: '693fc7eb-9bdb-4e7f-b61e-6e7ba0ccb0a2', lecture_bunny_library_id: '2',
});
const SERVER_CASES = [
  ['control_valid', {}],
  ['duration4', { total_time_minute: '4' }],
  ['price0', { price: '0' }],
  ['price-1', { price: '-1' }],
  ['lectures0', { total_lectures: '0' }],
  ['name1char', { name: 'ك' }],
  ['desc4chars', { description: 'abcd' }],
  ['lectureTitle1char', { lecture_title: 'ا' }],
  ['requirements501', { requirements: 'أ'.repeat(501) }],
  ['outcomes501', { outcomes: 'أ'.repeat(501) }],
  ['topics21', { 'what_learn[]': Array.from({ length: 21 }, (_, i) => String(17 + i)).join(',') }],
];
test('server rules via API', async ({ disposableTrainerAPage: page }) => {
  const { apiClient } = await import('../../../flows/shared/api-client.js');
  const fs2 = await import('node:fs');
  const api = await apiClient(page, env.baseUrl, 'trainer/courses');
  const out = {};
  for (const [label, over] of SERVER_CASES) {
    const form = { ...BASE_FORM(), ...over };
    form.image = { name: 'cover.png', mimeType: 'image/png', buffer: fs2.readFileSync(trainerFiles.photo) };
    form.intro_video = { name: 'intro.mp4', mimeType: 'video/mp4', buffer: fs2.readFileSync(trainerFiles.video) };
    const r = await api.post('course/courses', form);
    out[label] = { http: r.status, code: r.body.code, message: r.body.message, id: r.body.data?.id, errors: r.body.errors ? JSON.stringify(r.body.errors).slice(0, 200) : undefined };
    rec('server_api', out);
  }
});

test('server rule: 21 topics', async ({ disposableTrainerAPage: page }) => {
  const { apiClient } = await import('../../../flows/shared/api-client.js');
  const fs2 = await import('node:fs');
  const api = await apiClient(page, env.baseUrl, 'trainer/courses');
  const topics = await api.get('course/specializations/4/what-learn').catch(() => null);
  const make = (n) => {
    const f = new FormData();
    const base = BASE_FORM();
    for (const [k, v] of Object.entries(base)) if (k !== 'what_learn[]') f.append(k, v);
    for (let i = 0; i < n; i++) f.append('what_learn[]', '17');
    f.append('image', new Blob([fs2.readFileSync(trainerFiles.photo)], { type: 'image/png' }), 'cover.png');
    f.append('intro_video', new Blob([fs2.readFileSync(trainerFiles.video)], { type: 'video/mp4' }), 'intro.mp4');
    return f;
  };
  const out = { topicsEndpoint: topics && topics.status };
  for (const n of [20, 21]) {
    const r = await api.post('course/courses', make(n));
    out[`n${n}`] = { code: r.body.code, message: r.body.message, id: r.body.data?.id, topicsReturned: r.body.data?.what_learn?.length };
    rec('server_topics', out);
  }
});
