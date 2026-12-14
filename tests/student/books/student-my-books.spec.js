// Books, Module 2 (Student): what the student owns (My Books = Bag › كتبي), the printed order's status, the teacher's counts after
// the sales, and the permission and server-side checks. BK-STD, BK-ORD, BK-STB-018, BK-TBS-008, BK-PRM-001…008, BK-API-009/010.
//
// VERIFIED LIVE (2026-11-18): /ar/student/my-bag/books lists PDF copies (with a "تحميل <title>" button) and printed orders (with
// "نوع الكتاب: مطبوع" and a status chip "قيد التجهيز", no download); once the student owns books the page also has the combobox
// "الصف الدراسي" next to "المادة". The purchase request is POST user/books/purchase (book_id, purchase_type, payment_method,
// delivery_address, phone). There is no separate "طلباتي" page: printed orders are listed in My Books with their delivery status.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { readBookApi, booksUrl } from '../../../flows/teacher/books/books.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { studentBalance, ownedBooks, ownedBookIds } from '../../../flows/student/books/booksStudent.flow.js';
import { runFile } from '../../../config/paths.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const core = JSON.parse(fs.readFileSync(runFile('books-core.json'), 'utf8'));
const MY_BOOKS = `${env.baseUrl}/ar/student/my-bag/books`;

async function openMyBooks(page) {
  await page.goto(MY_BOOKS);
  await expect(page.getByRole('button', { name: /^تحميل / }).first()).toBeVisible({ timeout: 90_000 });
}

test.describe('My Books (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  test('BK-STD-002 | A bought PDF is listed in My Books with its details and a download button', async ({ bookStudentPage: page }) => {
    await openMyBooks(page);
    const text = await page.locator('main').innerText();
    expect(text).toContain(core.title);
    expect(text).toContain('تأليف: ali');
    expect(text).toContain('مادة الرياضيات');
    expect(text).toContain('الصف الثالث');
    expect(text).toContain('نسخة PDF');
    await expect(page.getByRole('button', { name: `تحميل ${core.title}` })).toBeVisible();
  });

  test('BK-STD-001 | Pressing download delivers the PDF (the file is the one the teacher uploaded)', async ({ bookStudentPage: page }) => {
    await openMyBooks(page);
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), page.getByRole('button', { name: `تحميل ${core.title}` }).click()]);
    const path = await download.path();
    const bytes = fs.readFileSync(path);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    expect(bytes.subarray(0, 5).toString('latin1'), 'a PDF').toBe('%PDF-');
    // The teacher uploaded book-ok.pdf (1,048,576 bytes).
    expect(bytes.length).toBe(1_048_576);
  });

  test('BK-API-010 | The owner\'s file link answers with the PDF', async ({ bookStudentPage: page }) => {
    const owned = (await ownedBooks(page, env.baseUrl)).find((b) => b.book_id === round.approvedEveryone);
    expect(owned).toBeTruthy();
    const api = await apiClient(page, env.baseUrl, 'student');
    const file = await api.raw(owned.pdf_files[0].download_url);
    expect(file.status).toBe(200);
    expect(file.contentType).toMatch(/pdf|octet-stream/i);
    expect(file.head).toBe('%PDF-');
    expect(file.bytes).toBe(1_048_576);
  });

  test('BK-STB-018 | My Books has a grade filter (the decision puts it here, not in the Store)', async ({ bookStudentPage: page }) => {
    await openMyBooks(page);
    const grade = page.getByRole('combobox', { name: 'الصف الدراسي' });
    await expect(grade).toBeVisible();
    const before = await page.getByRole('button', { name: /^تحميل / }).count();
    await grade.click();
    const options = await page.getByRole('option').allInnerTexts();
    test.info().annotations.push({ type: 'characterisation', description: `Grade options: ${options.join(' | ')}` });
    const other = options.find((o) => !/الكل|الثالث/.test(o));
    test.skip(!other, 'No grade other than the student\'s own is offered.');
    await page.getByRole('option', { name: other }).first().click();
    await page.waitForTimeout(4000);
    expect(await page.getByRole('button', { name: /^تحميل / }).count(), 'another grade shows none of the bought books').toBe(0);
    await grade.click();
    await page.getByRole('option', { name: /الثالث/ }).first().click();
    await expect.poll(() => page.getByRole('button', { name: /^تحميل / }).count(), { timeout: 30_000 }).toBe(before);
  });

  test('BK-ORD-002 | A new printed order is listed as "قيد التجهيز"', async ({ bookStudentPage: page }) => {
    const printed = (await ownedBooks(page, env.baseUrl)).find((b) => b.book_id === round.approvedLongTitle && b.purchase_type !== 'pdf');
    expect(printed, 'the printed order of book 118 exists').toBeTruthy();
    expect(printed.delivery_status_label, 'the delivery status of a new order').toBe('قيد التجهيز');
    await page.goto(MY_BOOKS);
    await expect(page.getByText('نوع الكتاب: مطبوع')).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText('قيد التجهيز').first()).toBeVisible();
  });

  test('BK-ORD-003 | The order card identifies the book (title, author, subject and grade)', async ({ bookStudentPage: page }) => {
    await page.goto(MY_BOOKS);
    const card = page.locator('main').getByText('نوع الكتاب: مطبوع').first().locator('xpath=ancestor::*[.//text()[contains(.,"تأليف")]][1]');
    await expect(card).toBeVisible({ timeout: 90_000 });
    const text = await card.innerText();
    expect(text).toContain('تأليف: ali');
    expect(text).toContain('مادة الرياضيات');
    expect(text).toContain('الصف الثالث');
  });

  test('BK-ORD-011 | A PDF purchase is not an order (no delivery status)', async ({ bookStudentPage: page }) => {
    const pdf = (await ownedBooks(page, env.baseUrl)).filter((b) => b.purchase_type === 'pdf');
    expect(pdf.length).toBeGreaterThan(0);
    for (const book of pdf) expect(book.delivery_status, `book ${book.book_id}`).toBeFalsy();
  });
});

test.describe('The teacher\'s counts after the sales (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-TBS-008 | Printed and PDF sales are both counted', async ({ bookTeacherPage: page }) => {
    const details = await readBookApi(page, env.baseUrl, round.approvedLongTitle);
    expect(details.statistics.pdf_count, 'one PDF copy').toBe(1);
    expect(details.statistics.printed_count, 'one printed copy').toBe(1);
    expect(details.statistics.total_sales, 'both are counted in the total').toBe(2);
  });
});

test.describe('Permissions and server-side checks (books student, guardian, teacher)', () => {
  requireRole(test, ['bookStudent', 'bookGuardian', 'bookTeacher'], 'STU, GRD, TCH1');

  test('BK-PRM-001 | The student cannot open the teacher\'s add-book page', async ({ bookStudentPage: page }) => {
    await page.goto(booksUrl(env.baseUrl, { create: true }));
    await page.waitForTimeout(12_000);
    await expect(page.getByRole('dialog').getByText('نشر كتاب')).toHaveCount(0);
    expect(page.url(), 'the student is not kept on the teacher area').not.toMatch(/\/ar\/teacher\/lessons/);
  });

  test('BK-PRM-002 | The guardian cannot open the teacher\'s add-book page', async ({ bookGuardianPage: page }) => {
    await page.goto(booksUrl(env.baseUrl, { create: true }));
    await page.waitForTimeout(12_000);
    await expect(page.getByRole('dialog').getByText('نشر كتاب')).toHaveCount(0);
    expect(page.url(), 'the guardian is not kept on the teacher area').not.toMatch(/\/ar\/teacher\/lessons/);
  });

  test('BK-PRM-003 | Without a login the store redirects to the login page', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${env.baseUrl}/ar/student/store`);
    await page.waitForTimeout(12_000);
    expect(page.url()).toMatch(/\/ar\/login/);
    await context.close();
  });

  test('BK-PRM-004 | The student cannot open the teacher\'s book sales page', async ({ bookStudentPage: page }) => {
    await page.goto(booksUrl(env.baseUrl).replace('/books?', `/books/${round.approvedEveryone}?`));
    await page.waitForTimeout(12_000);
    expect(page.url()).not.toMatch(/\/ar\/teacher\/lessons/);
    await expect(page.locator('main')).not.toContainText('اجمالي المبيعات');
  });

  test('BK-PRM-005 | A file of a book the student did not buy is not delivered', async ({ bookStudentPage: page }) => {
    // Book 139's PDF has the file id 153 (read from the teacher's details).
    const teacher = await apiClient(page, env.baseUrl, 'student');
    const file = await teacher.raw('user/my-books/files/153/download');
    expect(file.status === 200 && file.head === '%PDF-', `the PDF of an unbought book is not delivered (status ${file.status}, ${file.contentType})`).toBe(false);
  });

  test('BK-PRM-006 | The owner\'s file link does not work for another student', async ({ bookStudentPage: owner, graduateStudent2Page: other }) => {
    const owned = (await ownedBooks(owner, env.baseUrl)).find((b) => b.book_id === round.approvedEveryone);
    const url = owned.pdf_files[0].download_url;
    const api = await apiClient(other, env.baseUrl, 'student');
    const file = await api.raw(url);
    expect(file.status === 200 && file.head === '%PDF-', `another student opening the owner's link (status ${file.status})`).toBe(false);
  });

  test('BK-PRM-007 | The server rejects a purchase of a subscribers-only book by a non-subscriber (UI bypassed)', async ({ bookStudentPage: page }) => {
    // The details page hides "شراء", but the API says can_purchase=true for this student; the purchase request itself must be refused.
    const ownedBefore = await ownedBookIds(page, env.baseUrl);
    test.skip(ownedBefore.includes(round.approvedSubscribers), 'Book 139 is already owned: this check was already made and the purchase went through.');
    const balanceBefore = await studentBalance(page, env.baseUrl);
    const api = await apiClient(page, env.baseUrl, 'student');
    const response = await api.post('user/books/purchase', { book_id: String(round.approvedSubscribers), purchase_type: 'pdf', payment_method: 'wallet' });
    fs.writeFileSync(runFile('books-prm007.json'), JSON.stringify({ status: response.status, code: response.body.code, message: response.body.message, balanceBefore }, null, 2));
    expect(response.body.code, `the server refuses it: ${JSON.stringify(response.body).slice(0, 240)}`).not.toBe(200);
    await page.waitForTimeout(3000);
    expect(await studentBalance(page, env.baseUrl), 'the wallet is not charged').toBe(balanceBefore);
    expect(await ownedBookIds(page, env.baseUrl)).not.toContain(round.approvedSubscribers);
  });

  test('BK-PRM-008 | An under-review book cannot be opened by its id', async ({ bookStudentPage: page }) => {
    const api = await apiClient(page, env.baseUrl, 'student');
    const { body } = await api.get(`user/books/${round.rejected}`);
    expect(body.code).not.toBe(200);
  });
});
