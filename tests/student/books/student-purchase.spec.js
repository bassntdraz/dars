// Books, Module 2 (Student): REAL purchases, and what they leave behind. BK-STP-020 … 030, 040, 043, 021, 024; BK-TBS-006/007 (the teacher's
// numbers after a sale); BK-STD (My Books); BK-STB-018 (the grade filter of My Books).
//
// These cases CHANGE STAGING DATA: they debit the books student's app wallet (120 EGP per book at the start: 800) and create purchases on
// the approved test books of the teacher's first admin round (test-data/books/admin-round1.json). Nothing is deleted. Purchases are
// serial because each one depends on the balance and ownership left by the one before; a purchase that was already made is not repeated.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { readBookApi } from '../../../flows/teacher/books/books.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { openBook, openFormatDialog, continueToCheckout, choosePayment, confirmPayment, payByCard, studentBalance, ownedBooks, ownedBookIds } from '../../../flows/student/books/booksStudent.flow.js';
import { runFile } from '../../../config/paths.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const LOG = runFile('books-purchase-log.json');
const log = (key, value) => {
  const data = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {};
  fs.writeFileSync(LOG, JSON.stringify({ ...data, [key]: value }, null, 2));
};
const recall = (key) => (fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8'))[key] : undefined);

test.describe.serial('Purchases (books student, books teacher)', () => {
  requireRole(test, ['bookStudent', 'bookTeacher'], 'STU, TCH1');

  test('BK-STP-020 | A PDF bought with the wallet debits the price and is recorded', async ({ bookStudentPage: student, bookTeacherPage: teacher }) => {
    const owned = await ownedBookIds(student, env.baseUrl);
    test.skip(owned.includes(round.approvedEveryone), `Already bought: book ${round.approvedEveryone} is in My Books (the result was recorded in ${LOG}).`);
    // The teacher's figures before the sale, for BK-TBS-006/007.
    const before = await readBookApi(teacher, env.baseUrl, round.approvedEveryone);
    log('teacherBefore', { sales: before.sales_count, details: Object.keys(before).join(',') });
    const balanceBefore = await studentBalance(student, env.baseUrl);
    await openBook(student, env.baseUrl, round.approvedEveryone);
    const dialog = await openFormatDialog(student);
    await continueToCheckout(student, dialog, 'pdf');
    await choosePayment(dialog, 'wallet');
    const result = await confirmPayment(student, dialog);
    log('purchase133', { balanceBefore, request: result.url, status: result.status, code: result.code, message: result.body?.message, data: JSON.stringify(result.body?.data ?? null).slice(0, 400) });
    expect(result.sent, 'a payment request is sent').toBe(true);
    expect(result.code, `The payment is accepted: ${JSON.stringify(result.body).slice(0, 300)}`).toBe(200);
    await student.waitForTimeout(4000);
    const balanceAfter = await studentBalance(student, env.baseUrl);
    log('balance133', { balanceBefore, balanceAfter });
    expect(balanceBefore - balanceAfter, 'the wallet is debited by the price').toBeCloseTo(120, 2);
    expect(await ownedBookIds(student, env.baseUrl), 'the book is in My Books').toContain(round.approvedEveryone);
    log('afterPayment133', { url: student.url().replace(env.baseUrl, ''), text: (await student.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 400) });
  });

  test('BK-STP-030 | The teacher\'s sales count grows after the purchase', async ({ bookTeacherPage: teacher }) => {
    const before = recall('teacherBefore');
    test.skip(!before, 'Needs BK-STP-020 to have run (it records the teacher\'s figures before the sale).');
    const after = await readBookApi(teacher, env.baseUrl, round.approvedEveryone);
    log('teacherAfter', { sales: after.sales_count });
    expect(after.sales_count, 'the sales count is one more').toBe(before.sales + 1);
  });

  test('BK-TBS-007 | The teacher\'s earnings are the price minus the platform commission', async ({ bookTeacherPage: teacher }) => {
    // Observed 2026-11-18: a sale of 120 EGP shows 114 EGP of earnings, a 5% commission (OQ-25 asked for the rate).
    const details = await readBookApi(teacher, env.baseUrl, round.approvedEveryone);
    const stats = details.statistics;
    test.skip(!stats || stats.total_sales < 1, 'Needs a sale (BK-STP-020).');
    test.info().annotations.push({ type: 'characterisation', description: `Price 120, earnings ${stats.total_profit}: commission ${(1 - stats.total_profit / 120) * 100}%.` });
    expect(stats.total_profit).toBeGreaterThan(0);
    expect(stats.total_profit).toBeLessThanOrEqual(120);
  });

  test('BK-STP-029 | An already-owned book cannot be bought again by mistake', async ({ bookStudentPage: student }) => {
    const owned = await ownedBookIds(student, env.baseUrl);
    test.skip(!owned.includes(round.approvedEveryone), 'Needs the PDF of book 133 to be owned (BK-STP-020).');
    await student.goto(`${env.baseUrl}/ar/student/store/${round.approvedEveryone}`);
    await expect(student.getByRole('button').filter({ hasText: /شراء|تنزيل|فتح|مشتري|تم الشراء/ }).first()).toBeVisible({ timeout: 90_000 });
    const text = (await student.locator('main').innerText()).replace(/\n+/g, ' | ');
    test.info().annotations.push({ type: 'characterisation', description: `Details of an owned book: ${text.slice(-200)}` });
    // The page must not offer the PDF purchase again as if the book were new (the API already knows: already_purchased).
    const api = await apiClient(student, env.baseUrl, 'student');
    const { body } = await api.get(`user/books/${round.approvedEveryone}`);
    expect(body.data.already_purchased, 'the API reports the book as owned').toBe(true);
    expect(await student.getByRole('button', { name: 'شراء', exact: true }).count(), 'the "شراء" button is not offered again').toBe(0);
  });

  test('BK-STP-041 | A student without a subscription to the subject cannot buy a subscribers-only book', async ({ bookStudentPage: student }) => {
    // Verified live: the details page of book 139 shows "هذا الكتاب غير متاح للشراء بشكل منفرد، ومتاح فقط ضمن اشتراك مادة مادة الرياضيات"
    // with a link "عرض المادة" and no "شراء" button. The API says is_subscribed_to_material=false for this student.
    await student.goto(`${env.baseUrl}/ar/student/store/${round.approvedSubscribers}`);
    await expect(student.getByText('غير متاح للشراء بشكل منفرد').first()).toBeVisible({ timeout: 90_000 });
    await expect(student.getByRole('button', { name: 'شراء', exact: true })).toHaveCount(0);
    await expect(student.getByText('عرض المادة').first()).toBeVisible();
    const api = await apiClient(student, env.baseUrl, 'student');
    const { body } = await api.get(`user/books/${round.approvedSubscribers}`);
    expect(body.data.is_subscribed_to_material).toBe(false);
    expect((await ownedBookIds(student, env.baseUrl))).not.toContain(round.approvedSubscribers);
  });

  test('BK-STP-047 | The printed copy of a subscribers-only book has the same restriction', async ({ bookStudentPage: student }) => {
    await student.goto(`${env.baseUrl}/ar/student/store/${round.approvedSubscribers}`);
    await expect(student.getByText('غير متاح للشراء بشكل منفرد').first()).toBeVisible({ timeout: 90_000 });
    // No buy button means neither format can be chosen.
    await expect(student.getByRole('button', { name: 'شراء', exact: true })).toHaveCount(0);
  });

  // Printed attempts on book 118: values the sheet rejects must not create an order or charge the wallet.
  for (const attempt of [
    { id: 'BK-STP-052', what: 'a 4-character address', delivery: { address: 'abcd', phone: '01012345678' } },
    { id: 'BK-STP-058', what: 'a 6-digit phone that is also not a valid Egyptian number', delivery: { address: 'المهندسين، الجيزة، شارع الاختبار', phone: '999999' } },
  ]) {
    test(`${attempt.id} | The server rejects ${attempt.what} (printed order of book ${round.approvedLongTitle})`, async ({ bookStudentPage: student }) => {
      const key = `printedAttempt_${attempt.id}`;
      test.skip(recall(key), `Already attempted (${JSON.stringify(recall(key))}).`);
      const balanceBefore = await studentBalance(student, env.baseUrl);
      await openBook(student, env.baseUrl, round.approvedLongTitle);
      const dialog = await openFormatDialog(student);
      await continueToCheckout(student, dialog, 'printed', attempt.delivery);
      await choosePayment(dialog, 'wallet');
      const result = await confirmPayment(student, dialog);
      await student.waitForTimeout(3000);
      const balanceAfter = await studentBalance(student, env.baseUrl);
      log(key, { balanceBefore, balanceAfter, status: result.status, code: result.code, message: result.body?.message, payload: result.payload });
      expect(result.sent, 'a payment request is sent').toBe(true);
      expect(result.code, `the server must reject ${attempt.what}: ${JSON.stringify(result.body).slice(0, 200)}`).not.toBe(200);
      expect(balanceAfter, 'the wallet is not charged').toBe(balanceBefore);
    });
  }

  test('BK-STP-061 | A printed order with valid data is created and charged', async ({ bookStudentPage: student }) => {
    const done = recall('printedOrder');
    test.skip(done, `Already bought: ${JSON.stringify(done)}`);
    const balanceBefore = await studentBalance(student, env.baseUrl);
    await openBook(student, env.baseUrl, round.approvedLongTitle);
    const dialog = await openFormatDialog(student);
    await continueToCheckout(student, dialog, 'printed', { address: 'المهندسين، الجيزة، شارع الاختبار، الدور الثالث، شقة 5', phone: '01012345678' });
    await choosePayment(dialog, 'wallet');
    const result = await confirmPayment(student, dialog);
    await student.waitForTimeout(4000);
    const balanceAfter = await studentBalance(student, env.baseUrl);
    log('printedOrder', { payload: result.payload, balanceBefore, balanceAfter, status: result.status, code: result.code, message: result.body?.message, data: JSON.stringify(result.body?.data ?? null).slice(0, 500), after: (await student.locator('body').innerText()).replace(/\n+/g, ' | ').slice(0, 300) });
    expect(result.code, JSON.stringify(result.body).slice(0, 300)).toBe(200);
    expect(balanceBefore - balanceAfter).toBeCloseTo(120, 2);
    const mine = (await ownedBooks(student, env.baseUrl)).find((b) => b.book_id === round.approvedLongTitle);
    expect(mine, 'the printed order is in My Books').toBeTruthy();
    expect(mine.purchase_type).not.toBe('pdf');
  });

  test('BK-STP-024 | A failed electronic payment creates no purchase and charges nothing', async ({ bookStudentPage: student }) => {
    const done = recall('cardFailed');
    test.skip(done, `Already attempted: ${JSON.stringify(done)}`);
    const balanceBefore = await studentBalance(student, env.baseUrl);
    const ownedBefore = (await ownedBooks(student, env.baseUrl)).filter((b) => b.book_id === round.approvedLongTitle && b.purchase_type === 'pdf').length;
    await openBook(student, env.baseUrl, round.approvedLongTitle);
    const dialog = await openFormatDialog(student);
    await continueToCheckout(student, dialog, 'pdf');
    await choosePayment(dialog, 'card');
    const result = await payByCard(student, dialog, 'fail');
    log('cardFailed', { request: result.request?.url, code: result.request?.code, gateway: result.gatewayUrl, finalUrl: result.finalUrl, text: result.text });
    expect(result.reached, 'the app sends the student to the payment gateway').toBe(true);
    expect(await studentBalance(student, env.baseUrl), 'the wallet is unchanged').toBe(balanceBefore);
    const ownedAfter = (await ownedBooks(student, env.baseUrl)).filter((b) => b.book_id === round.approvedLongTitle && b.purchase_type === 'pdf').length;
    expect(ownedAfter, 'no PDF purchase was recorded').toBe(ownedBefore);
  });

  test('BK-STP-021 | A successful electronic payment records the purchase and leaves the wallet unchanged', async ({ bookStudentPage: student }) => {
    const done = recall('cardSuccess');
    test.skip(done, `Already bought: ${JSON.stringify(done)}`);
    const balanceBefore = await studentBalance(student, env.baseUrl);
    await openBook(student, env.baseUrl, round.approvedLongTitle);
    const dialog = await openFormatDialog(student);
    await continueToCheckout(student, dialog, 'pdf');
    await choosePayment(dialog, 'card');
    const result = await payByCard(student, dialog, 'success');
    log('cardSuccess', { request: result.request?.url, code: result.request?.code, gateway: result.gatewayUrl, finalUrl: result.finalUrl, text: result.text });
    expect(result.reached).toBe(true);
    await student.waitForTimeout(4000);
    expect(await studentBalance(student, env.baseUrl), 'the wallet is unchanged').toBe(balanceBefore);
    const pdf = (await ownedBooks(student, env.baseUrl)).find((b) => b.book_id === round.approvedLongTitle && b.purchase_type === 'pdf');
    expect(pdf, 'the PDF purchase is in My Books').toBeTruthy();
  });
});
