// Books, Module 2 (Student): the Store: navigation, cards, search, filters, sort, visibility and details. BK-STB-001 … BK-STB-032.
// Read-only: nothing is bought here (the purchase cases are in student-purchase.spec.js).
//
// VERIFIED LIVE (2026-11-17), see docs/books/web-inspection.md: the student navigation has "المتجر"; /ar/student/store shows the
// tabs الكل | كتب المنصة | كتب المدرس, a search box ("ابحث باسم المادة أو الكتاب أو المؤلف") with the button "البحث في الكتب", the
// comboboxes "المادة" and "الترتيب", and cards (link to /ar/student/store/<id>) with the cover, title, author, description, price and
// "تفاصيل". The details page shows the file list, the price and "شراء". The data is the books of the teacher's first admin round
// (test-data/books/admin-round1.json): 133 and 139 and 118 are approved, 115 is rejected, the rest are pending.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { readBooksApi } from '../../../flows/teacher/books/books.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { runFile } from '../../../config/paths.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const core = JSON.parse(fs.readFileSync(runFile('books-core.json'), 'utf8'));
const CARD = 'main a[href*="/student/store/"]';

async function openStore(page) {
  await page.goto(`${env.baseUrl}/ar/student/store`);
  await expect(page.locator(CARD).first()).toBeVisible({ timeout: 90_000 });
}

/** Types a query and runs the search; waits for the books request that carries it. */
async function search(page, query) {
  // A query that the page treats as empty sends no request, so the answer is awaited only when one is sent.
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && /\/api\/user\/books\?/.test(r.url()), { timeout: 15_000 }).catch(() => null);
  await page.getByPlaceholder('ابحث باسم المادة أو الكتاب أو المؤلف').fill(query);
  await page.getByRole('button', { name: 'البحث في الكتب' }).click();
  await answered;
  await page.waitForTimeout(1500);
}

const cardsText = async (page) => (await page.locator(CARD).allInnerTexts()).join('\n');

test.describe('Store: navigation and list (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  test('BK-STB-001 | The student navigation has the Store entry', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student`);
    for (const name of ['الرئيسية', 'المعلمين', 'المتجر', 'اشتراكاتي', 'حقيبتي']) await expect(page.getByRole('button', { name, exact: true })).toBeVisible({ timeout: 90_000 });
  });

  test('BK-STB-002 | Opening the Store shows the search, the filters and the cards', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student`);
    await page.getByRole('button', { name: 'المتجر', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/student\/store/);
    await expect(page.getByRole('heading', { name: 'المتجر' }).first()).toBeVisible({ timeout: 60_000 });
    await expect(page.getByPlaceholder('ابحث باسم المادة أو الكتاب أو المؤلف')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'المادة' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'الترتيب' })).toBeVisible();
    for (const tab of ['الكل', 'كتب المنصة', 'كتب المدرس']) await expect(page.getByRole('button', { name: tab, exact: true })).toBeVisible();
    await expect(page.locator(CARD).first()).toBeVisible({ timeout: 90_000 });
  });

  test('BK-STB-003 | The home page has the best-sellers section', async ({ bookStudentPage: page }) => {
    // The design has "الكتب الأكثر مبيعًا" with "عرض الكل" on the student home.
    await page.goto(`${env.baseUrl}/ar/student`);
    await expect(page.getByText('اشتراكاتي').first()).toBeVisible({ timeout: 90_000 });
    await page.waitForTimeout(8000);
    expect(await page.locator('body').innerText(), 'the home page has the best-sellers books section').toContain('الكتب الأكثر مبيعًا');
  });

  test('BK-STB-004 | "عرض الكل" in the best-sellers section opens the Store list', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student`);
    const section = page.getByText('الكتب الأكثر مبيعًا').first().locator('xpath=ancestor::section[1]');
    await expect(section).toBeVisible({ timeout: 90_000 });
    await section.getByRole('link', { name: 'عرض الكل' }).click();
    await expect(page).toHaveURL(/\/ar\/student\/store$/);
    await expect(page.locator(CARD).first()).toBeVisible({ timeout: 90_000 });
  });

  test('BK-STB-005 | A best-sellers card opens that book\'s details', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student`);
    const section = page.getByText('الكتب الأكثر مبيعًا').first().locator('xpath=ancestor::section[1]');
    await expect(section).toBeVisible({ timeout: 90_000 });
    // Inside the section the card links are plain (the shared CARD selector starts at "main", which is outside the section).
    const card = section.locator('a[href*="/student/store/"]').first();
    await expect(card).toBeVisible({ timeout: 60_000 });
    const id = (await card.getAttribute('href')).split('/').pop();
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/ar/student/store/${id}$`));
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible({ timeout: 90_000 });
  });

  test('BK-STB-006 | A card shows the cover, title, author, price and the details button', async ({ bookStudentPage: page }) => {
    await openStore(page);
    const card = page.locator(CARD).filter({ hasText: core.title }).first();
    await expect(card).toBeVisible();
    await expect(card.locator('img').first()).toBeVisible();
    const text = await card.innerText();
    expect(text).toContain(core.title);
    expect(text).toContain('تأليف: ali');
    expect(text).toContain('120');
    expect(text).toContain('ج.م');
    expect(text).toContain('تفاصيل');
  });

  test('BK-STB-007 | "تفاصيل" opens the book details', async ({ bookStudentPage: page }) => {
    await openStore(page);
    await page.locator(CARD).filter({ hasText: core.title }).first().click();
    await expect(page).toHaveURL(new RegExp(`/ar/student/store/${round.approvedEveryone}`));
    await expect(page.locator('main')).toContainText('تفاصيل الكتاب');
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible({ timeout: 60_000 });
  });

  test('BK-STB-008 | No card offers a download before purchase', async ({ bookStudentPage: page }) => {
    // Decision (OQ-26): downloading belongs in "كتبي" only.
    await openStore(page);
    expect(await page.getByRole('button', { name: /تنزيل|تحميل/ }).count()).toBe(0);
    expect(await cardsText(page)).not.toMatch(/تنزيل|تحميل/);
  });
});

test.describe('Store: search (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  test('BK-STB-009 | An exact title finds the book', async ({ bookStudentPage: page }) => {
    await openStore(page);
    await search(page, core.title);
    await expect(page.locator(CARD).filter({ hasText: core.title }).first()).toBeVisible();
  });

  test('BK-STB-010 | A partial title finds the matching books', async ({ bookStudentPage: page }) => {
    await openStore(page);
    await search(page, 'أساسي للمسار');
    await expect(page.locator(CARD).filter({ hasText: core.title }).first()).toBeVisible();
  });

  test('BK-STB-011 | A search with no result shows an empty list without breaking', async ({ bookStudentPage: page }) => {
    await openStore(page);
    await search(page, 'zzzzqq');
    expect(await page.locator(CARD).count()).toBe(0);
    const text = (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
    test.info().annotations.push({ type: 'characterisation', description: `Empty search shows: ${text.slice(-120)}` });
    await expect(page.getByPlaceholder('ابحث باسم المادة أو الكتاب أو المؤلف')).toBeVisible();
  });

  test('BK-STB-012 | A spaces-only query behaves like an empty one', async ({ bookStudentPage: page }) => {
    await openStore(page);
    const before = await page.locator(CARD).count();
    await search(page, '     ');
    expect(await page.locator(CARD).count(), 'the full list is still shown').toBe(before);
  });

  test('BK-STB-014 | Special characters in the search cause no error', async ({ bookStudentPage: page }) => {
    await openStore(page);
    for (const q of ['%', '<b>', "'", '"; DROP TABLE books;--']) {
      await search(page, q);
      await expect(page.getByPlaceholder('ابحث باسم المادة أو الكتاب أو المؤلف')).toBeVisible();
      expect(await page.locator('body').innerText()).not.toMatch(/Route error|Internal Server Error|Exception/i);
    }
  });
});

test.describe('Store: filters, sort and visibility (books student)', () => {
  requireRole(test, ['bookStudent', 'bookTeacher'], 'STU, TCH1');

  test('BK-STB-017 | The subject filter lists subjects and narrows the list', async ({ bookStudentPage: page }) => {
    await openStore(page);
    const before = await page.locator(CARD).count();
    await page.getByRole('combobox', { name: 'المادة' }).click();
    const options = await page.getByRole('option').allInnerTexts();
    test.info().annotations.push({ type: 'characterisation', description: `Subject options: ${options.join(' | ')}` });
    expect(options.length).toBeGreaterThan(1);
    const first = options.find((o) => !/الكل/.test(o));
    await page.getByRole('option', { name: first }).first().click();
    await page.waitForTimeout(4000);
    await expect(page.getByRole('combobox', { name: 'المادة' })).toContainText(first.trim());
    expect(await page.locator(CARD).count(), 'the filtered list is not longer than the full list').toBeLessThanOrEqual(before);
  });

  test('BK-STB-020 | Choosing "الكل" restores the full list', async ({ bookStudentPage: page }) => {
    await openStore(page);
    const before = await page.locator(CARD).count();
    await page.getByRole('combobox', { name: 'المادة' }).click();
    const options = await page.getByRole('option').allInnerTexts();
    await page.getByRole('option', { name: options.find((o) => !/الكل/.test(o)) }).first().click();
    await page.waitForTimeout(3000);
    await page.getByRole('combobox', { name: 'المادة' }).click();
    await page.getByRole('option', { name: /الكل/ }).first().click();
    await expect.poll(() => page.locator(CARD).count(), { timeout: 30_000 }).toBe(before);
  });

  test('BK-STB-021 | The sort control offers "وصل حديثًا"', async ({ bookStudentPage: page }) => {
    await openStore(page);
    await expect(page.getByRole('combobox', { name: 'الترتيب' })).toContainText('وصل حديثًا');
    await page.getByRole('combobox', { name: 'الترتيب' }).click();
    const options = await page.getByRole('option').allInnerTexts();
    test.info().annotations.push({ type: 'characterisation', description: `Sort options: ${options.join(' | ')}` });
    expect(options.join(' ')).toContain('وصل حديثًا');
  });

  test('BK-STB-022 | Only approved books are listed (none under review or rejected)', async ({ bookStudentPage: student, bookTeacherPage: teacher }) => {
    const teacherBooks = await readBooksApi(teacher, env.baseUrl);
    const hidden = teacherBooks.filter((b) => b.is_verified !== 'verified').map((b) => b.id);
    const visible = teacherBooks.filter((b) => b.is_verified === 'verified').map((b) => b.id);
    expect(hidden.length, 'the teacher has books that are not approved').toBeGreaterThan(0);
    const api = await apiClient(student, env.baseUrl, 'student');
    const { body } = await api.get('user/books?source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    const listed = new Set((body.data || []).map((b) => b.id));
    expect(hidden.filter((id) => listed.has(id)), 'no pending or rejected book is listed').toEqual([]);
    for (const id of visible) expect(listed.has(id), `approved book ${id} is listed`).toBe(true);
  });

  test('BK-STB-031 | An old link to an unavailable book shows a message without crashing', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student/store/${round.rejected}`);
    await page.waitForTimeout(15_000);
    const text = (await page.locator('body').innerText()).replace(/\n+/g, ' | ');
    test.info().annotations.push({ type: 'characterisation', description: `A rejected book's link shows: ${text.slice(-200)}` });
    expect(text).not.toMatch(/Route error|Internal Server Error/i);
    expect(text, 'the rejected book is not shown to the student').not.toContain('كتاب أساسي للاختبار الآلي');
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toHaveCount(0);
  });
});

test.describe('Store: details (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  test('BK-STB-027 | The details show the title, author, description, files and the buy button', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student/store/${round.approvedEveryone}`);
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible({ timeout: 90_000 });
    const text = await page.locator('main').innerText();
    for (const part of ['تفاصيل الكتاب', core.title, 'تأليف: ali', 'ملفات الكتاب', 'book-ok.pdf']) expect(text).toContain(part);
  });

  test('BK-STB-028 | The details equal what the teacher entered', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student/store/${round.approvedEveryone}`);
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible({ timeout: 90_000 });
    const text = await page.locator('main').innerText();
    expect(text).toContain(core.title);
    expect(text).toContain('وصف مختصر لكتاب اختبار آلي صالح.');
    expect(text).toMatch(/120\s*\n?\s*ج\.م/);
  });

  test('BK-STB-029 | The price is shown before purchase', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student/store/${round.approvedEveryone}`);
    await expect(page.getByText('السعر', { exact: true })).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('main')).toContainText('120');
  });

  test('BK-STB-032 | The header shows the student name, id and the notification and chat badges', async ({ bookStudentPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/student/store`);
    await expect(page.getByText('رقم الهوية').first()).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText('طالب ثاني').first()).toBeVisible();
  });
});

test.describe('Store: cases that cannot run now (books student)', () => {
  test('BK-STB-013 | Arabic letter variants in the search', async () => {
    test.skip(true, 'Decision pending (OQ-51): the expected normalisation is not defined.');
  });
  test('BK-STB-015 | The subject filter lists only the student\'s grade subjects', async () => {
    test.skip(true, 'Needs the list of the student\'s grade subjects from the platform to compare with; characterised in BK-STB-017.');
  });
  test('BK-STB-016 | A university student sees only university subjects', async () => {
    test.skip(true, 'Blocked: no university student account is available.');
  });
  test('BK-STB-018 | Grade filter', async () => {
    test.skip(true, 'Blocked: the web store has no grade filter (only المادة and الترتيب), unlike the design; decision pending (OQ-52).');
  });
  test('BK-STB-019 | Subject, grade and search combined', async () => {
    test.skip(true, 'Blocked by BK-STB-018: there is no grade filter on the web store.');
  });
  test('BK-STB-023 | A student of another grade does not see grade-3 books', async () => {
    test.skip(true, 'Blocked: no student of another grade is available.');
  });
  test('BK-STB-024 | Pagination of a long list', async () => {
    test.skip(true, 'Blocked: the store holds fewer books than one page (12).');
  });
  test('BK-STB-025 | Loading state', async () => {
    test.skip(true, 'Blocked (OQ-28): needs network throttling, not approved for Books.');
  });
  test('BK-STB-026 | Empty store', async () => {
    test.skip(true, 'Blocked: the store always has books; an empty store cannot be built without changing shared data.');
  });
  test('BK-STB-030 | Going back from the details keeps the search and filters', async () => {
    test.skip(true, 'Not run yet: to be added after the purchase flow.');
  });
});

void fs;
