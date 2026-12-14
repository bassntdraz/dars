// Books, Module 2 (Student): the format dialog, the printed-delivery fields and the checkout, WITHOUT paying.
// BK-STP-001 … 013, 050 … 060, 062 (nothing is bought here: the payment cases are in student-purchase.spec.js).
//
// The expected results are the validation sheet's (SH ST-01 address 5–500, ST-02 phone 7–15). Where the web build only shows the
// state of the button "الاستمرار للدفع" (no inline messages were seen), a value the sheet rejects must leave it disabled.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openBook, openFormatDialog, formatRadio, continueToCheckout } from '../../../flows/student/books/booksStudent.flow.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const BOOK = round.approvedEveryone; // 133, 120 EGP, everyone
const CONTINUE = 'الاستمرار للدفع';

test.describe('Format dialog and checkout (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  test('BK-STP-001 | The format dialog opens from the details page', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await expect(formatRadio(dialog, 'pdf')).toBeVisible();
    await expect(formatRadio(dialog, 'printed')).toBeVisible();
    await expect(dialog.getByRole('button', { name: CONTINUE })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'إغلاق' }).first()).toBeVisible();
  });

  test('BK-STP-002 | "نسخة PDF" is selected by default and the continue button is usable', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await expect(formatRadio(dialog, 'pdf')).toHaveAttribute('aria-checked', 'true');
    await expect(formatRadio(dialog, 'printed')).toHaveAttribute('aria-checked', 'false');
    await expect(dialog.getByRole('button', { name: CONTINUE })).toBeEnabled();
  });

  test('BK-STP-003 | Exactly one format is selected at a time', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await formatRadio(dialog, 'printed').click();
    await expect(formatRadio(dialog, 'printed')).toHaveAttribute('aria-checked', 'true');
    await expect(formatRadio(dialog, 'pdf')).toHaveAttribute('aria-checked', 'false');
    await formatRadio(dialog, 'pdf').click();
    await expect(formatRadio(dialog, 'pdf')).toHaveAttribute('aria-checked', 'true');
    await expect(formatRadio(dialog, 'printed')).toHaveAttribute('aria-checked', 'false');
  });

  test('BK-STP-004 | Closing the dialog leaves the details page and creates nothing', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const writes = [];
    page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('/api/')) writes.push(r.url()); });
    const dialog = await openFormatDialog(page);
    await dialog.getByRole('button', { name: 'إغلاق' }).first().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'شراء', exact: true })).toBeVisible();
    expect(writes, 'no write request was sent').toEqual([]);
  });

  test('BK-STP-005 | A book the teacher published without a printed edition', async ({ bookStudentPage: page }) => {
    // Decision pending (OQ-31): the teacher's form has no printed option, yet the buyer is offered "نسخة مطبوعة" for every book.
    // Recorded: the printed option is offered.
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    const offered = await formatRadio(dialog, 'printed').isVisible();
    test.info().annotations.push({ type: 'characterisation', description: `The teacher's form has no printed edition, and the buyer is ${offered ? '' : 'not '}offered "نسخة مطبوعة".` });
    expect(offered).toBe(false);
  });

  test('BK-STP-006 | The checkout amount follows the selected format', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await expect(dialog.getByRole('radio', { name: /نسخة PDF/ })).toContainText('120');
    await expect(dialog.getByRole('radio', { name: /نسخة مطبوعة/ })).toContainText('120');
    await continueToCheckout(page, dialog, 'pdf');
    await expect(dialog).toContainText('120');
  });

  test('BK-STP-010 | The checkout shows both payment methods and the pay button', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await continueToCheckout(page, dialog, 'pdf');
    await expect(dialog.getByText('إتمام الدفع').first()).toBeVisible();
    await expect(dialog.getByRole('radio', { name: /الدفع الإلكتروني/ })).toBeVisible();
    await expect(dialog.getByRole('radio', { name: /محفظة التطبيق/ })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'تأكيد الدفع' })).toBeVisible();
  });

  test('BK-STP-011 | The checkout amount equals the book price', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await continueToCheckout(page, dialog, 'pdf');
    const text = await dialog.innerText();
    expect(text).toMatch(/120/);
    expect(text).not.toMatch(/رسوم|ضريبة/);
  });

  test('BK-STP-012 | Closing the checkout charges nothing', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const writes = [];
    page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('/api/')) writes.push(r.url()); });
    const dialog = await openFormatDialog(page);
    await continueToCheckout(page, dialog, 'pdf');
    await dialog.getByRole('button', { name: 'إغلاق' }).first().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(writes, 'no write request was sent').toEqual([]);
  });

  test('BK-STP-013 | One payment method is selected at a time', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await continueToCheckout(page, dialog, 'pdf');
    const card = dialog.getByRole('radio', { name: /الدفع الإلكتروني/ });
    const wallet = dialog.getByRole('radio', { name: /محفظة التطبيق/ });
    await wallet.click();
    await expect(wallet).toHaveAttribute('aria-checked', 'true');
    await expect(card).toHaveAttribute('aria-checked', 'false');
    await card.click();
    await expect(card).toHaveAttribute('aria-checked', 'true');
    await expect(wallet).toHaveAttribute('aria-checked', 'false');
  });

  test('BK-STP-062 | A PDF purchase does not ask for an address or a phone', async ({ bookStudentPage: page }) => {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await expect(dialog.locator('#book-order-address')).toHaveCount(0);
    await expect(dialog.locator('#book-order-phone')).toHaveCount(0);
    await continueToCheckout(page, dialog, 'pdf');
    await expect(dialog.locator('#book-order-address')).toHaveCount(0);
  });
});

test.describe('Printed delivery fields (books student)', () => {
  requireRole(test, 'bookStudent', 'STU');

  /** Opens the printed option; returns the dialog and a helper that reports whether "الاستمرار للدفع" is usable. */
  async function printed(page) {
    await openBook(page, env.baseUrl, BOOK);
    const dialog = await openFormatDialog(page);
    await formatRadio(dialog, 'printed').click();
    const address = dialog.locator('#book-order-address');
    const phone = dialog.locator('#book-order-phone');
    await expect(address).toBeVisible();
    const usable = async () => dialog.getByRole('button', { name: CONTINUE }).isEnabled();
    return { dialog, address, phone, usable };
  }
  const VALID_PHONE = '01012345678';
  const VALID_ADDRESS = 'المهندسين، الجيزة، شارع الاختبار';

  test('BK-STP-050 | The printed option asks for the address and the phone before payment', async ({ bookStudentPage: page }) => {
    const { dialog, address, phone, usable } = await printed(page);
    await expect(dialog.getByText('العنوان بالتفصيل')).toBeVisible();
    await expect(dialog.getByText('رقم هاتفك')).toBeVisible();
    await expect(dialog).toContainText('غير شامل رسوم التوصيل');
    expect(await usable(), 'continue is disabled until both are filled').toBe(false);
    await address.fill(VALID_ADDRESS);
    await phone.fill(VALID_PHONE);
    expect(await usable()).toBe(true);
  });

  test('BK-STP-051 | An empty address blocks the continue button', async ({ bookStudentPage: page }) => {
    const { phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    expect(await usable()).toBe(false);
  });

  test('BK-STP-052 | A 4-character address is rejected (minimum 5)', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    await address.fill('abcd');
    expect(await usable()).toBe(false);
  });

  test('BK-STP-053 | A 5-character address is accepted', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    await address.fill('abcde');
    expect(await usable()).toBe(true);
  });

  test('BK-STP-054 | A 500-character address is accepted', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    await address.fill('ا'.repeat(500));
    expect(await usable()).toBe(true);
  });

  test('BK-STP-055 | A 501-character address is rejected', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    await address.fill('ا'.repeat(501));
    const kept = (await address.inputValue()).length;
    expect(kept <= 500 || !(await usable()), `the field keeps ${kept} characters and the button is ${(await usable()) ? 'enabled' : 'disabled'}`).toBe(true);
  });

  test('BK-STP-056 | Letters, digits and punctuation are accepted in the address', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await phone.fill(VALID_PHONE);
    await address.fill('المهندسين، الجيزة — الدور الثالث، شقة 5');
    expect(await usable()).toBe(true);
  });

  test('BK-STP-057 | An empty phone blocks the continue button', async ({ bookStudentPage: page }) => {
    const { address, usable } = await printed(page);
    await address.fill(VALID_ADDRESS);
    expect(await usable()).toBe(false);
  });

  test('BK-STP-058 | A 6-digit phone is rejected and a 7-digit one accepted', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await address.fill(VALID_ADDRESS);
    await phone.fill('123456');
    expect(await usable(), '6 digits').toBe(false);
    await phone.fill('1234567');
    expect(await usable(), '7 digits').toBe(true);
  });

  test('BK-STP-059 | A 15-digit phone is accepted and a 16-digit one rejected', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await address.fill(VALID_ADDRESS);
    await phone.fill('123456789012345');
    expect(await usable(), '15 digits').toBe(true);
    await phone.fill('1234567890123456');
    const kept = (await phone.inputValue()).length;
    expect(kept <= 15 || !(await usable()), `16 digits: the field keeps ${kept} and the button is ${(await usable()) ? 'enabled' : 'disabled'}`).toBe(true);
  });

  test('BK-STP-060 | A phone that is invalid for the country is rejected', async ({ bookStudentPage: page }) => {
    const { address, phone, usable } = await printed(page);
    await address.fill(VALID_ADDRESS);
    // The student's country is Egypt: a number made of one repeated digit is not a valid Egyptian mobile number.
    await phone.fill('9999999999');
    expect(await usable(), 'an invalid Egyptian number').toBe(false);
  });
});
