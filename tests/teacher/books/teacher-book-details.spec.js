// Books, Module 1 (Teacher): book details, status and sales. BK-TBS-001 … BK-TBS-015, plus the edit and delete controls the web
// build has (BK-TBS-016, 017).
//
// VERIFIED LIVE (2026-11-17): the details page /ar/teacher/lessons/3/books/<id>?… shows the title, a status badge ("جاري المراجعة"
// while pending), the buttons "تعديل الكتاب" and "حذف الكتاب", and "نظرة عامة" with the price, الأرباح, اجمالي المبيعات, عدد النسخ المطبوعة,
// عدد النسخ pdf and a chart "نشاط الاشتراكات" over a rolling list of months. Cases that need the admin's decision or a purchase skip
// with the exact action.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openAddBook, fillBook, validBook, submitBook, accepted, uniqueTitle, bookDetailUrl, readBooksApi, readBookApi, booksUrl } from '../../../flows/teacher/books/books.flow.js';

/** Creates a book and returns { id, title }. The book waits for admin review. */
async function createBook(page, overrides = {}) {
  const dialog = await openAddBook(page, env.baseUrl);
  const book = validBook(overrides);
  await fillBook(dialog, book);
  const result = await submitBook(page, dialog);
  expect(accepted(result), `The book is created: ${JSON.stringify(result.body ?? result).slice(0, 200)}`).toBe(true);
  return { id: result.body.data.id, title: book.title };
}

async function openDetails(page, id) {
  await page.goto(bookDetailUrl(env.baseUrl, id));
  await expect(page.getByRole('button', { name: 'تعديل الكتاب' })).toBeVisible({ timeout: 90_000 });
}

test.describe.serial('Book details of a pending book (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');
  let book;

  test('BK-TBS-002 | A book under review shows the "جاري المراجعة" banner', async ({ bookTeacherPage: page }) => {
    book = await createBook(page, { title: uniqueTitle('كتاب تفاصيل') });
    await openDetails(page, book.id);
    await expect(page.locator('main')).toContainText(book.title);
    await expect(page.locator('main')).toContainText('جاري المراجعة');
  });

  test('BK-TBS-005 | A new book has no sales and no earnings', async ({ bookTeacherPage: page }) => {
    await openDetails(page, book.id);
    const text = await page.locator('main').innerText();
    for (const label of ['الأرباح', 'اجمالي المبيعات', 'عدد النسخ المطبوعة', 'عدد النسخ pdf']) expect(text).toContain(label);
    // Every counter reads 0 (the design mock showed 1,248).
    expect(text).toMatch(/الأرباح\s*\n?\s*0/);
    expect(text).toMatch(/اجمالي المبيعات\s*\n?\s*0/);
    expect(text).toMatch(/عدد النسخ المطبوعة\s*\n?\s*0/);
    expect(text).toMatch(/عدد النسخ pdf\s*\n?\s*0/);
  });

  test('BK-TBS-009 | A book under review has no sales or earnings', async ({ bookTeacherPage: page }) => {
    const api = await readBookApi(page, env.baseUrl, book.id);
    expect(api.is_verified).toBe('pending');
    expect(api.sales_count).toBe(0);
  });

  test('BK-TBS-010 | The activity chart lists months', async ({ bookTeacherPage: page }) => {
    // Decision pending (OQ-49): the meaning of the highlighted value. Recorded: which months are drawn.
    await openDetails(page, book.id);
    // The chart loads after the rest of the page.
    await expect(page.locator('main')).toContainText(/يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر/, { timeout: 60_000 });
    const text = await page.locator('main').innerText();
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'].filter((m) => text.includes(m));
    test.info().annotations.push({ type: 'characterisation', description: `The chart shows ${months.length} months: ${months.join(', ')}` });
    expect(months.length).toBeGreaterThan(0);
  });

  test('BK-TBS-011 | The details page offers edit and delete', async ({ bookTeacherPage: page }) => {
    // The design had no actions (OQ-06/07); the web build has them. Recorded, and the edit dialog must open with the saved data.
    await openDetails(page, book.id);
    await expect(page.getByRole('button', { name: 'تعديل الكتاب' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'حذف الكتاب' })).toBeVisible();
    await page.getByRole('button', { name: 'تعديل الكتاب' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await expect(dialog.locator('#book-title')).toHaveValue(book.title);
    await dialog.getByRole('button', { name: 'إغلاق', exact: true }).click();
  });

  test('BK-TBS-014 | The currency is the same on the form, the list card and the details', async ({ bookTeacherPage: page }) => {
    const dialog = await openAddBook(page, env.baseUrl);
    await expect(dialog.getByText('ج.م', { exact: true }).first()).toBeVisible();
    await page.goto(booksUrl(env.baseUrl));
    const card = page.locator('main article').filter({ hasText: book.title });
    await expect(card).toBeVisible({ timeout: 90_000 });
    await expect(card).toContainText('ج.م');
    await openDetails(page, book.id);
    await expect(page.locator('main')).toContainText('ج.م');
    expect(await page.locator('main').innerText()).not.toMatch(/ر\.\s?س|\bSAR\b|﷼/);
  });
});

test.describe('Book details: other cases (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-TBS-015 | A 1000-character description is fully readable and the layout holds', async ({ bookTeacherPage: page }) => {
    const list = await readBooksApi(page, env.baseUrl);
    const long = list.find((b) => (b.description || '').length === 1000);
    test.skip(!long, 'Needs the book created by BK-ADD-024 (1000-character description).');
    await openDetails(page, long.id);
    const text = await page.locator('main').innerText();
    expect(text).toContain(long.description.slice(0, 40));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'no horizontal overflow').toBeLessThanOrEqual(1);
  });

  test('BK-TBS-016 | Deleting an unsold book removes it (extra case from the web build)', async ({ bookTeacherPage: page }) => {
    const throwaway = await createBook(page, { title: uniqueTitle('كتاب للحذف') });
    await openDetails(page, throwaway.id);
    await page.getByRole('button', { name: 'حذف الكتاب' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    const deleted = page.waitForResponse((r) => r.request().method() === 'DELETE' && new RegExp(`/api/teacher/books/${throwaway.id}`).test(r.url()), { timeout: 30_000 });
    await dialog.getByRole('button', { name: /حذف|تأكيد/ }).last().click();
    expect((await (await deleted).json()).code).toBe(200);
    const after = await readBooksApi(page, env.baseUrl);
    expect(after.some((b) => b.id === throwaway.id)).toBe(false);
  });

  // Cases that need an admin decision, a purchase, or a second teacher.
  test('BK-TBS-006 | The sales count grows with each purchase', async () => {
    test.skip(true, 'Pending admin and Student module: needs the book approved and bought (covered in the cross-role module).');
  });
  test('BK-TBS-007 | Earnings equal the price minus commission', async () => {
    test.skip(true, 'Pending admin and Student module: needs a purchase; the commission rate is undefined (OQ-25).');
  });
  test('BK-TBS-008 | Printed and PDF sales are both counted', async () => {
    test.skip(true, 'Pending admin and Student module: needs a printed and a PDF purchase.');
  });
  test('BK-TBS-013 | Another teacher cannot open the book', async () => {
    test.skip(true, 'Blocked: no second teacher account (TCH2) is available.');
  });
});

void fillBook;
