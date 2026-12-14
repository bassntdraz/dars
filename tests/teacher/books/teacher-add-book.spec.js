// Books, Module 1 (Teacher): the "نشر كتاب" form. BK-ADD-001 … BK-ADD-097 (the cases that can run now).
//
// Built on what was VERIFIED LIVE on 2026-11-17 (docs/books/web-inspection.md, flows/books.flow.js): the teacher opens
// الدروس → مادة الرياضيات → الصف الثالث → الكتب, the dialog "نشر كتاب" holds the title, description, term, price, cover, PDFs and
// "who can buy"; an incomplete form shows inline messages and sends no request; the verdict of a sent form is the response's code.
// The expected results are the validation sheet's (source of truth), so an app that differs fails; each accepted case creates a
// real book that waits for admin review (unique titles, never deleted here).
//
// Cases that need an admin, a second teacher, a forced network failure, or the admin's PDF limit are skipped here with the exact
// reason (see the module report).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { FILES, SUBJECT, booksUrl, openAddBook, fillBook, validBook, submitBook, accepted, uniqueTitle, findBook, readBookApi, bookDetailUrl } from '../../../flows/teacher/books/books.flow.js';
import { runFile } from '../../../config/paths.js';

const SHEET_TITLE_REQUIRED = 'عنوان الكتاب مطلوب.';

/** Fills the dialog with a valid baseline plus overrides and presses "نشر". */
async function attempt(page, overrides = {}) {
  const dialog = await openAddBook(page, env.baseUrl);
  const book = validBook(overrides);
  await fillBook(dialog, book);
  const result = await submitBook(page, dialog);
  return { dialog, book, result };
}

/** The submission must not have created a book: blocked by the form, or rejected by the server. */
async function expectRejected(page, dialog, result, why) {
  if (!result.sent) {
    await expect(dialog, `${why}: the dialog stays open`).toBeVisible();
  } else {
    expect(result.noAnswer, `${why}: the request was sent but never answered`).toBeFalsy();
    expect(result.code, `${why}: the server must reject it`).not.toBe(200);
  }
}

/** A string of an exact length made of Arabic letters. */
const letters = (n) => 'ك'.repeat(n);

test.describe('Add book: structure and entry (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-001 | Form shows all designed fields', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await expect(dialog.getByText('نشر كتاب', { exact: true }).first()).toBeVisible();
    for (const label of ['عنوان الكتاب', 'وصف مختصر', 'سعر الكتاب', 'غلاف الكتاب', 'ملفات PDF للكتاب']) await expect(dialog.getByText(label, { exact: true }).first()).toBeVisible();
    await expect(dialog.locator('#book-title')).toBeVisible();
    await expect(dialog.locator('#book-description')).toBeVisible();
    await expect(dialog.locator('#book-price')).toBeVisible();
    await expect(dialog.getByText('ج.م', { exact: true }).first()).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'نشر', exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'إغلاق', exact: true })).toBeVisible();
  });

  test('BK-ADD-002 | The purchase-access control exists', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await expect(dialog.getByText('من يمكنه شراء هذا الكتاب؟')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'جميع الطلاب', exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'المشتركون فقط', exact: true })).toBeVisible();
  });

  test('BK-ADD-003 | The book is attached to the subject and grade of the route', async ({ bookTeacherPage: page }) => {
    // Decision (OQ-02): the subject and grade come from الدروس → subject → grade → الكتب, not from form fields.
    const { book, result } = await attempt(page, { title: uniqueTitle('كتاب ربط المادة') });
    expect(accepted(result), `The book is created: ${JSON.stringify(result.body).slice(0, 200)}`).toBe(true);
    const stored = await findBook(page, env.baseUrl, book.title);
    expect(stored, 'The book is listed under the Third grade of Mathematics').toBeTruthy();
    const details = await readBookApi(page, env.baseUrl, stored.id);
    expect(JSON.stringify(details)).toContain(String(SUBJECT.classroomId));
    expect(JSON.stringify(details)).toMatch(/115|الرياضيات/);
  });

  test('BK-ADD-004 | Add book is reachable from the teacher navigation', async ({ bookTeacherPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/teacher`);
    await page.getByRole('button', { name: 'الدروس', exact: true }).click();
    await page.getByRole('button', { name: SUBJECT.materialName, exact: true }).click();
    await page.locator(`main a[href*="/lessons/${SUBJECT.classroomId}?"]`).first().click();
    await page.getByRole('button', { name: 'الكتب', exact: true }).click();
    await expect(page.getByRole('button', { name: 'إضافة كتاب' })).toBeVisible({ timeout: 60_000 });
    await page.getByRole('button', { name: 'إضافة كتاب' }).click();
    await expect(page.getByRole('dialog').getByText('نشر كتاب', { exact: true }).first()).toBeVisible();
  });

  test('BK-ADD-005 | Closing the dialog without changes creates nothing', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.getByRole('button', { name: 'إغلاق', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('BK-ADD-006 | Closing the dialog with unsaved data discards it', async ({ bookTeacherPage: page }) => {
    // Decision pending (OQ-37): either a discard confirmation or a silent discard. Recorded, and nothing may be created.
    const title = uniqueTitle('كتاب لن يحفظ');
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.locator('#book-title').fill(title);
    await dialog.getByRole('button', { name: 'إغلاق', exact: true }).click();
    await page.waitForTimeout(1500);
    expect(await findBook(page, env.baseUrl, title)).toBeUndefined();
  });
});

test.describe('Add book: title (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-010 | Empty title is rejected with the required message', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { title: '' });
    await expectRejected(page, dialog, result, 'empty title');
    // The sheet's message is "عنوان الكتاب مطلوب."; the app shows "أدخل عنوان الكتاب.".
    expect.soft(await dialog.innerText(), 'The title error text of the sheet').toContain(SHEET_TITLE_REQUIRED);
    await expect(dialog.getByText(/عنوان الكتاب/).first()).toBeVisible();
  });

  test('BK-ADD-011 | Spaces-only title is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { title: '      ' });
    await expectRejected(page, dialog, result, 'spaces-only title');
  });

  test('BK-ADD-012 | A 4-character title is rejected (minimum 5)', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { title: 'كتاب' });
    await expectRejected(page, dialog, result, '4-character title');
  });

  test('BK-ADD-013 | A 5-character title is accepted', async ({ bookTeacherPage: page }) => {
    const { book, result } = await attempt(page, { title: 'مبادئ' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(book.title).toHaveLength(5);
  });

  test('BK-ADD-014 | A 150-character title is accepted and stored whole', async ({ bookTeacherPage: page }) => {
    const title = letters(150);
    const { result } = await attempt(page, { title });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.title).toBe(title);
  });

  test('BK-ADD-015 | A 151-character title is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { title: letters(151) });
    await expectRejected(page, dialog, result, '151-character title');
  });

  test('BK-ADD-016 | Leading and trailing spaces are trimmed', async ({ bookTeacherPage: page }) => {
    const core = uniqueTitle('كتاب تقليم');
    const { result } = await attempt(page, { title: `   ${core}   ` });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.title).toBe(core);
  });

  test('BK-ADD-017 | Arabic, English, digits and spaces are accepted', async ({ bookTeacherPage: page }) => {
    const title = `Chemistry 101 كيمياء ${Date.now().toString().slice(-5)}`;
    const { result } = await attempt(page, { title });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.title).toBe(title);
  });

  test('BK-ADD-018 | Script or markup text in the title is rejected or stripped', async ({ bookTeacherPage: page }) => {
    // Decision (2026-11-17): script/markup must not be stored or executed; ordinary symbols are fine (see BK-ADD-019).
    const { dialog, result } = await attempt(page, { title: 'كتاب<script>alert(1)</script> للاختبار' });
    if (accepted(result)) expect(result.body.data.title).not.toMatch(/<\s*script|<\/|<[a-z]/i);
    else await expectRejected(page, dialog, result, 'script text in the title');
  });

  test('BK-ADD-019 | Common symbols such as parentheses and underscore are accepted in the title', async ({ bookTeacherPage: page }) => {
    // Decision (2026-11-17): titles need symbols like ( ) and _ . The sheet's letters/digits/spaces rule is too narrow.
    const title = `كتاب (الجزء 1) _ نسخة ${Date.now().toString().slice(-5)}`;
    const { result } = await attempt(page, { title });
    expect(accepted(result), JSON.stringify(result.body ?? result).slice(0, 200)).toBe(true);
    expect(result.body.data.title).toBe(title);
  });
});

test.describe('Add book: description (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-020 | Empty description is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { description: '' });
    await expectRejected(page, dialog, result, 'empty description');
  });

  test('BK-ADD-021 | Spaces-only description is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { description: '            ' });
    await expectRejected(page, dialog, result, 'spaces-only description');
  });

  test('BK-ADD-022 | A 9-character description is rejected (minimum 10)', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { description: letters(9) });
    await expectRejected(page, dialog, result, '9-character description');
  });

  test('BK-ADD-023 | A 10-character description is accepted', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { description: letters(10) });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
  });

  test('BK-ADD-024 | A 1000-character description is accepted and stored whole', async ({ bookTeacherPage: page }) => {
    const description = letters(1000);
    const { result } = await attempt(page, { description });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.description).toBe(description);
  });

  test('BK-ADD-025 | A 1001-character description is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { description: letters(1001) });
    await expectRejected(page, dialog, result, '1001-character description');
  });

  test('BK-ADD-026 | Description spaces are trimmed', async ({ bookTeacherPage: page }) => {
    const core = 'وصف كاف للكتاب';
    const { result } = await attempt(page, { description: `   ${core}   ` });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.description).toBe(core);
  });
});

test.describe('Add book: price (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-030 | Empty price is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { price: '' });
    await expectRejected(page, dialog, result, 'empty price');
  });

  test('BK-ADD-031 | A price of 0 is rejected (free books are not allowed)', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { price: '0' });
    await expectRejected(page, dialog, result, 'price 0');
  });

  test('BK-ADD-032 | A price of 1 is accepted', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { price: '1' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.price).toBe(1);
  });

  test('BK-ADD-033 | A price of 999999 is accepted', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { price: '999999' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.price).toBe(999999);
  });

  test('BK-ADD-034 | A 7-digit price is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { price: '1000000' });
    await expectRejected(page, dialog, result, '7-digit price');
  });

  test('BK-ADD-035 | A negative price is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { price: '-5' });
    await expectRejected(page, dialog, result, 'negative price');
  });

  test('BK-ADD-036 | Leading zeros are ignored (0066 becomes 66)', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { price: '0066' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.price).toBe(66);
  });

  test('BK-ADD-037 | A decimal price is rejected (the rule is an integer)', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { price: '12.5' });
    await expectRejected(page, dialog, result, 'decimal price');
  });

  test('BK-ADD-038 | Non-numeric characters are not accepted in the price', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    const price = dialog.locator('#book-price');
    await price.click();
    await page.keyboard.type('abc');
    expect(await price.inputValue(), 'letters never reach the field').toBe('');
    await price.fill('');
    await price.click();
    // "e", "+" and "-" are allowed by a native number field; the sheet allows digits only (soft check).
    await page.keyboard.type('1e5');
    expect.soft(await price.inputValue(), 'the field keeps only digits').toBe('15');
  });

  test('BK-ADD-039 | Arabic-Indic digits in the price are converted or rejected consistently', async ({ bookTeacherPage: page }) => {
    // Decision pending (OQ-40): converted to 50 or rejected. Either is fine; a mangled value is not.
    const dialog = await openAddBook(page, env.baseUrl);
    const price = dialog.locator('#book-price');
    await price.click();
    await page.keyboard.type('٥٠');
    const value = await price.inputValue();
    test.info().annotations.push({ type: 'characterisation', description: `Typing ٥٠ leaves the field with "${value}".` });
    expect(['', '50']).toContain(value);
  });

  test('BK-ADD-040 | The price carries the currency suffix', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await expect(dialog.getByText('ج.م', { exact: true }).first()).toBeVisible();
  });
});

test.describe('Add book: cover (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-050 | A missing cover is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { cover: null });
    await expectRejected(page, dialog, result, 'missing cover');
    await expect(dialog.getByText('ارفع غلاف الكتاب.')).toBeVisible();
  });

  test('BK-ADD-051 | A valid PNG of about 500 KB is taken and previewed', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.locator('#book-cover').setInputFiles(FILES.cover);
    await page.waitForTimeout(1500);
    // The inline cover error disappears and the file is shown (a preview or its name).
    await expect(dialog.getByText('ارفع غلاف الكتاب.')).toHaveCount(0);
    expect(await dialog.locator('img').count() + (await dialog.innerText()).split('cover-ok').length - 1, 'a preview or the file name is shown').toBeGreaterThan(0);
  });

  test('BK-ADD-052 | A cover of exactly 2 MB is accepted', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { cover: FILES.cover2mb });
    // Verified live: the form itself blocks a 2,097,152-byte cover (nothing is sent), although the sheet's limit is 2 MB inclusive.
    const shown = (await dialog.innerText()).replace(/\n+/g, ' | ').slice(-260);
    expect(accepted(result), `A cover of exactly 2 MB is accepted (sent=${result.sent}; dialog says: ${shown})`).toBe(true);
  });

  test('BK-ADD-053 | A cover of 2 MB + 1 byte is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { cover: FILES.cover2mbPlus1 });
    await expectRejected(page, dialog, result, '2 MB + 1 byte cover');
  });

  test('BK-ADD-054 | A PDF is rejected as a cover', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { cover: FILES.coverBad });
    await expectRejected(page, dialog, result, 'a PDF as the cover');
  });

  test('BK-ADD-055 | A JPG cover is accepted', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { cover: FILES.coverJpg });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
  });

  test('BK-ADD-056 | A second cover replaces the first', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    // Verified live: the dialog lists the chosen file by name with a "Remove <name>" button, and clears the file input.
    await dialog.locator('#book-cover').setInputFiles(FILES.cover);
    await expect(dialog.getByText('cover-ok.png')).toBeVisible({ timeout: 15_000 });
    await dialog.locator('#book-cover').setInputFiles(FILES.coverJpg);
    await expect(dialog.getByText('cover-small.jpg')).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByText('cover-ok.png')).toHaveCount(0);
  });
});

test.describe('Add book: PDF files (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-060 | No PDF is rejected', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { pdfs: [] });
    await expectRejected(page, dialog, result, 'no PDF');
    await expect(dialog.getByText('ارفع ملف PDF واحد على الأقل.')).toBeVisible();
  });

  test('BK-ADD-061 | One valid PDF is accepted and kept under its file name', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { pdfs: [FILES.pdf] });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.pdf_files).toHaveLength(1);
    expect(result.body.data.pdf_files[0].original_name).toBe('book-ok.pdf');
  });

  test('BK-ADD-062 | Five PDFs are accepted', async ({ bookTeacherPage: page }) => {
    const { result } = await attempt(page, { pdfs: FILES.pdfs.slice(0, 5) });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.pdf_files).toHaveLength(5);
  });

  test('BK-ADD-063 | A sixth PDF is rejected (maximum 5)', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { pdfs: FILES.pdfs });
    await expectRejected(page, dialog, result, 'six PDFs');
  });

  test('BK-ADD-065 | The maximum PDF size is shown to the teacher', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    expect(await dialog.innerText(), 'a size limit (MB) is stated near the PDF field').toMatch(/MB|ميجا|ميغا/i);
  });

  test('BK-ADD-069 | Removing one of several PDFs keeps the others', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.locator('#book-pdfs').setInputFiles(FILES.pdfs.slice(0, 3));
    for (const name of ['p1.pdf', 'p2.pdf', 'p3.pdf']) await expect(dialog.getByText(name, { exact: true })).toBeVisible();
    // Verified live: each chosen file has a button "Remove <file name>".
    await dialog.getByRole('button', { name: 'Remove p2.pdf', exact: true }).click();
    await expect(dialog.getByText('p2.pdf', { exact: true })).toHaveCount(0);
    await expect(dialog.getByText('p1.pdf', { exact: true })).toBeVisible();
    await expect(dialog.getByText('p3.pdf', { exact: true })).toBeVisible();
  });

  test('BK-ADD-070 | Two PDFs with the same name (decision pending, recorded)', async ({ bookTeacherPage: page }) => {
    // Decision pending (OQ-44): both kept or a conflict message. The behaviour is recorded, nothing is asserted.
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.locator('#book-pdfs').setInputFiles([FILES.pdf]);
    await dialog.locator('#book-pdfs').setInputFiles([FILES.pdf]);
    await page.waitForTimeout(1500);
    const listed = await dialog.getByText('book-ok.pdf', { exact: true }).count();
    test.info().annotations.push({ type: 'characterisation', description: `Selecting the same PDF twice lists it ${listed} time(s).` });
    expect(listed).toBeGreaterThan(0);
  });

  test('BK-ADD-066 | A PDF of exactly 10 MB is accepted', async ({ bookTeacherPage: page }) => {
    // The limit is 10 MB per file for now (decision 2026-11-17); the admin setting is not reachable by the tests.
    test.setTimeout(240_000);
    const { dialog, result } = await attempt(page, { pdfs: [FILES.pdfLimit] });
    const shown = (await dialog.innerText().catch(() => '')).replace(/\n+/g, ' | ').slice(-220);
    expect(accepted(result), `A 10 MB PDF is accepted (sent=${result.sent}; ${shown})`).toBe(true);
  });

  test('BK-ADD-067 | A PDF of 10 MB + 1 byte is rejected', async ({ bookTeacherPage: page }) => {
    test.setTimeout(240_000);
    const { dialog, result } = await attempt(page, { pdfs: [FILES.pdfOver] });
    await expectRejected(page, dialog, result, 'a PDF over 10 MB');
  });

  test('BK-ADD-068 | A non-PDF file is rejected as the book file', async ({ bookTeacherPage: page }) => {
    const { dialog, result } = await attempt(page, { pdfs: [FILES.docx] });
    await expectRejected(page, dialog, result, 'a .docx as the book file');
  });
});

test.describe('Add book: purchase access (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-080 | A purchase-access option is always selected', async ({ bookTeacherPage: page }) => {
    // Verified live: "جميع الطلاب" is preselected, so the "required selection" error cannot be reached.
    const dialog = await openAddBook(page, env.baseUrl);
    const pressed = await dialog.getByRole('button').evaluateAll((es) => es.filter((e) => /جميع الطلاب|المشتركون فقط/.test(e.innerText)).map((e) => e.getAttribute('aria-pressed')));
    expect(pressed.filter((p) => p === 'true')).toHaveLength(1);
  });

  test('BK-ADD-081 | Exactly one access option is selected at a time', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    const everyone = dialog.getByRole('button', { name: 'جميع الطلاب', exact: true });
    const subscribers = dialog.getByRole('button', { name: 'المشتركون فقط', exact: true });
    await subscribers.click();
    await expect(subscribers).toHaveAttribute('aria-pressed', 'true');
    await expect(everyone).toHaveAttribute('aria-pressed', 'false');
    await everyone.click();
    await expect(everyone).toHaveAttribute('aria-pressed', 'true');
    await expect(subscribers).toHaveAttribute('aria-pressed', 'false');
  });

  test('BK-ADD-082 | The chosen access is kept after publishing', async ({ bookTeacherPage: page }) => {
    const { book, result } = await attempt(page, { title: uniqueTitle('كتاب للمشتركين'), access: 'subscribers' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    expect(result.body.data.is_for_subscribers_only).toBe(true);
    const stored = await findBook(page, env.baseUrl, book.title);
    const details = await readBookApi(page, env.baseUrl, stored.id);
    expect(details.is_for_subscribers_only).toBe(true);
  });
});

test.describe('Add book: submit (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-090 | A valid book goes under review and is listed with its banner', async ({ bookTeacherPage: page }) => {
    const title = uniqueTitle('كتاب أساسي للمسار');
    const { result } = await attempt(page, { title, price: '120' });
    expect(accepted(result), JSON.stringify(result.body).slice(0, 200)).toBe(true);
    const stored = await findBook(page, env.baseUrl, title);
    expect(stored.is_verified, 'The new book waits for admin review').toBe('pending');
    // The banner "جاري المراجعة" shows on the card (the list is slow to load).
    await page.goto(booksUrl(env.baseUrl));
    const card = page.locator('main article').filter({ hasText: title });
    await expect(card).toBeVisible({ timeout: 90_000 });
    await expect(card).toContainText('جاري المراجعة');
    await expect(card).toContainText('120');
    // Kept for the admin round and the student, guardian and cross-role modules.
    const fs = await import('node:fs');
    fs.writeFileSync(runFile('books-core.json'), JSON.stringify({ title, id: stored.id, price: 120 }, null, 2));
  });

  test('BK-ADD-092 | A double click on "نشر" creates exactly one book', async ({ bookTeacherPage: page }) => {
    const title = uniqueTitle('كتاب نقرة مزدوجة');
    const dialog = await openAddBook(page, env.baseUrl);
    await fillBook(dialog, validBook({ title }));
    const sent = [];
    page.on('request', (r) => { if (r.method() === 'POST' && /\/api\/teacher\/books(\?|$)/.test(r.url())) sent.push(r.url()); });
    await dialog.getByRole('button', { name: 'نشر', exact: true }).dblclick();
    await page.waitForTimeout(8000);
    const list = await (await import('../../../flows/teacher/books/books.flow.js')).readBooksApi(page, env.baseUrl);
    expect(list.filter((b) => b.title === title), 'exactly one book exists with that title').toHaveLength(1);
    expect(sent.length, 'one create request').toBe(1);
  });

  test('BK-ADD-093 | An empty form shows every required error at once', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await dialog.getByRole('button', { name: 'نشر', exact: true }).click();
    for (const message of ['أدخل عنوان الكتاب.', 'أدخل وصفاً مختصراً.', 'اختر الترم.', 'أدخل سعر الكتاب.', 'ارفع غلاف الكتاب.', 'ارفع ملف PDF واحد على الأقل.']) {
      await expect(dialog.getByText(message)).toBeVisible();
    }
  });

  test('BK-ADD-091 | A pending book is not listed for the student or the guardian', async ({ bookTeacherPage: page, bookStudentPage: student, bookGuardianPage: guardian }) => {
    const fs = await import('node:fs');
    const core = JSON.parse(fs.readFileSync(runFile('books-core.json'), 'utf8'));
    // The student store and the guardian store do not list it, and a direct request does not find it.
    const api = async (p, landing, path) => {
      let token; let origin;
      p.on('request', (r) => { const a = r.headers().authorization; if (a && r.url().includes('/api/')) { token = a; origin = new URL(r.url()).origin; } });
      await p.goto(`${env.baseUrl}/ar/${landing}`);
      await expect.poll(() => token, { timeout: 60_000 }).toBeTruthy();
      const response = await p.request.get(`${origin}/api/${path}`, { headers: { authorization: token, accept: 'application/json', 'accept-language': 'ar' } });
      return response.json();
    };
    const studentList = await api(student, 'student', 'user/books?source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((studentList.data || []).some((b) => b.title === core.title)).toBe(false);
    const direct = await api(student, 'student', `user/books/${core.id}`);
    expect(direct.code).not.toBe(200);
    const guardianList = await api(guardian, 'parent', 'parent/books?student_id=944&source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((guardianList.data || []).some((b) => b.title === core.title)).toBe(false);
  });
});

test.describe('Add book: cases that cannot run now (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-ADD-064 | Rename a PDF', async () => {
    test.skip(true, 'Blocked (OQ-43): the dialog has no per-file name field; a file keeps its own name (BK-ADD-061).');
  });
  test('BK-ADD-071 | Upload progress and failure', async () => {
    test.skip(true, 'Blocked: needs network throttling or interruption on staging, which has not been approved for Books.');
  });
  test('BK-ADD-072 | The admin changes the PDF limit', async () => {
    test.skip(true, 'Blocked (OQ-22): needs an admin session; admin actions are done manually.');
  });
  test('BK-ADD-094 | An account under review cannot add a book', async () => {
    test.skip(true, 'Blocked: no teacher account under review is available (TCH-PEND).');
  });
  test('BK-ADD-095 | Server error on submit', async () => {
    test.skip(true, 'Blocked: forcing a 500 needs request interception on staging, which has not been approved for Books.');
  });
  test('BK-ADD-096 | Session expired on submit', async () => {
    test.skip(true, 'Blocked: expiring the session mid-form needs token manipulation, not approved for the shared teacher session.');
  });
  test('BK-ADD-057 | The uploaded cover is shown to buyers', async () => {
    test.skip(true, 'Pending admin: the book must be approved first; checked in the Student module (store card and details).');
  });
  test('BK-ADD-097 | A 150-character title renders on the store card and details', async () => {
    test.skip(true, 'Pending admin: the book must be approved first; checked in the Student module (store card and details).');
  });
});

void bookDetailUrl;
