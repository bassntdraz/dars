// Wallet actions for the Module 4 cases: bank accounts, withdrawal, and top-up dialogs.
//
// VERIFIED (read-only inspection, 2026-11-09): the add-bank dialog (name=accountHolder, a select with five bank options,
// name=accountNumber, "إضافة الحساب", "إغلاق"); the withdraw and top-up dialogs (heading "أدخل المبلغ", input name=amount,
// "سحب" / "شحن الرصيد", "إغلاق"); the transaction rows (flows/walletRead.flow.js).
// PROVISIONAL (never opened, because opening would require a write): the saved-account rows, their edit and delete
// controls, the withdrawal request representation in the transaction list, and what happens after a submit.
//
// Everything here that CLICKS a submit control changes staging data. Only tests tagged @modifies-staging that run on a
// DISPOSABLE trainer may call submitBank(), submitAmount(), editBank(), or deleteBank().
import { expect } from '@playwright/test';
import { AddBankDialog, BankAccountsPage } from '../../../pages/trainer/bank/BankAccountsPage.js';
import { AmountDialog } from '../../../pages/trainer/wallet/AmountDialog.js';
import { WalletPage } from '../../../pages/trainer/wallet/WalletPage.js';
import { readBalance, readWalletApi } from './walletRead.flow.js';

/** A valid-looking holder name used when a case does not test the holder field. */
export const VALID_HOLDER = 'Automation Holder';
/** Index of the bank option used by default (option 0 is the empty placeholder). */
export const DEFAULT_BANK_INDEX = 1;

/** Opens the bank accounts page and the add dialog. Nothing is submitted. */
export async function openAddBank(page, baseUrl) {
  const bank = new BankAccountsPage(page);
  await bank.goto(baseUrl);
  await bank.addButton.click();
  const dialog = new AddBankDialog(page);
  await expect(dialog.heading).toBeVisible();
  return { bank, dialog };
}

/** Fills the add-bank dialog. An undefined value leaves its field untouched; bankIndex 0 selects the empty option. */
export async function fillBank(dialog, { holder, bankIndex, iban }) {
  if (holder !== undefined) await dialog.accountHolder.fill(holder);
  if (bankIndex !== undefined) await dialog.bank.selectOption({ index: bankIndex });
  if (iban !== undefined) await dialog.iban.fill(iban);
}

/** The visible text of the selected bank option. */
export async function selectedBankName(dialog) {
  return (await dialog.bank.locator('option:checked').innerText()).trim();
}

/** Presses "إضافة الحساب" (a staging change when the data is valid). */
export async function submitBank(dialog) {
  await dialog.submit.click();
}

/** True when the dialog closed within the timeout: the submit was accepted. False means the dialog stayed open. */
export async function dialogClosed(dialog, timeout = 8000) {
  return dialog.heading.waitFor({ state: 'hidden', timeout }).then(() => true, () => false);
}

/** Saved account rows. PROVISIONAL: the list items under "الحسابات المسجلة". */
export function bankRows(page) {
  return page.locator('main ul > li');
}

/** Fills and submits one bank account; returns whether it was accepted (the dialog closed). */
export async function addBankAccount(page, baseUrl, values) {
  const { dialog } = await openAddBank(page, baseUrl);
  await fillBank(dialog, { holder: VALID_HOLDER, bankIndex: DEFAULT_BANK_INDEX, ...values });
  // The app answers HTTP 200 even for a rejected form (the verdict is the body's code), so judge by the POST answer, not by the
  // dialog closing, which can also happen on a rejection.
  const answered = page.waitForResponse((r) => r.request().method() === 'POST' && /\/api\/course\/bank-accounts$/.test(new URL(r.url()).pathname), { timeout: 15_000 }).catch(() => null);
  await submitBank(dialog);
  const response = await answered;
  if (!response) return false; // nothing was sent: blocked by the form itself
  const body = await response.json().catch(() => ({}));
  return body.code === 200;
}

/** Makes sure the trainer has at least one saved account, adding a valid one when none exists. */
export async function ensureBankAccount(page, baseUrl, iban) {
  const bank = new BankAccountsPage(page);
  await bank.goto(baseUrl);
  await page.waitForTimeout(2500);
  if ((await bankRows(page).count()) > 0) return;
  expect(await addBankAccount(page, baseUrl, { iban }), 'A valid bank account must be accepted').toBe(true);
}

/** Edits the first saved account. PROVISIONAL: the row control "تعديل", an edit dialog, and a save button. */
export async function editBank(page, { holder }) {
  await bankRows(page).first().getByRole('button', { name: /تعديل/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name=accountHolder]').fill(holder);
  // Verified live (2026-11-16): the button is "حفظ التعديلات" and sends PUT /api/course/bank-accounts/<id>. Wait for the answer:
  // navigating away early cancels the request.
  const saved = page.waitForResponse((r) => r.request().method() === 'PUT' && /\/api\/course\/bank-accounts\/\d+$/.test(new URL(r.url()).pathname), { timeout: 30_000 });
  await dialog.getByRole('button', { name: 'حفظ التعديلات' }).click();
  expect((await (await saved).json()).code, 'The edit is saved').toBe(200);
}

/** Deletes the first saved account and confirms. PROVISIONAL: the row control "حذف" and a confirmation button. */
export async function deleteBank(page) {
  await bankRows(page).first().getByRole('button', { name: /حذف/ }).click();
  const dialog = page.getByRole('dialog');
  // Verified live: the confirmation dialog has "إلغاء" and "حذف" and sends DELETE /api/course/bank-accounts/<id>.
  const deleted = page.waitForResponse((r) => r.request().method() === 'DELETE' && /\/api\/course\/bank-accounts\/\d+$/.test(new URL(r.url()).pathname), { timeout: 30_000 });
  await dialog.getByRole('button', { name: 'حذف', exact: true }).click();
  expect((await (await deleted).json()).code, 'The account is deleted').toBe(200);
}

/** Opens the wallet and the withdraw ("سحب رصيد") or top-up ("شحن رصيد") dialog. Nothing is submitted. */
export async function openAmountDialog(page, baseUrl, kind) {
  const wallet = new WalletPage(page);
  await wallet.goto(baseUrl);
  await (kind === 'withdraw' ? wallet.withdrawButton : wallet.topUpButton).click();
  const dialog = new AmountDialog(page, kind);
  await expect(dialog.heading).toBeVisible();
  return { wallet, dialog };
}

/** Types an amount (as text, so "0100" and "-1" stay as typed) and presses the confirm button (a staging change). */
export async function submitAmount(dialog, amount) {
  if (amount !== undefined) await dialog.amount.fill(String(amount));
  await dialog.confirm.click();
}

/** True when the amount dialog closed within the timeout. False means it stayed open (the amount was not accepted). */
export async function amountDialogClosed(dialog, timeout = 8000) {
  return dialog.heading.waitFor({ state: 'hidden', timeout }).then(() => true, () => false);
}

/**
 * Withdrawal requests in the transaction list. PROVISIONAL: a request is assumed to appear as a transaction whose type
 * mentions "سحب" ("أحدث الأرباح وطلبات السحب الخاصة بك" on the wallet page says requests are listed there).
 */
export async function withdrawalRows(page, baseUrl) {
  // From the API: the on-screen list loads in pages of 12 and a long history is not fully on screen at once.
  return (await readWalletApi(page, baseUrl)).transactions.filter((t) => /سحب/.test(t.typeText) && !/خصم رصيد من الإدارة/.test(t.typeText));
}

/** Balance and the number of withdrawal rows right now. */
export async function walletState(page, baseUrl) {
  return { balance: await readBalance(page, baseUrl), withdrawals: (await withdrawalRows(page, baseUrl)).length };
}

/**
 * The saved bank accounts as the API returns them. Verified 2026-11-16: the bank accounts list shows only the bank name and the
 * last six digits of the IBAN (for example "56 78 90"), never the account holder, so holder and full IBAN are read from here.
 * @returns {Promise<{ id: number, holder: string, iban: string, bank: string }[]>}
 */
export async function readBankAccountsApi(page, baseUrl) {
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && /\/api\/course\/bank-accounts\?/.test(r.url()), { timeout: 60_000 });
  await page.goto(`${baseUrl}/ar/trainer/bank-accounts`);
  const body = await (await answered).json();
  return (body.data || []).map((a) => ({ id: a.id, holder: a.account_owner_name, iban: a.iban, bank: a.bank?.name }));
}
