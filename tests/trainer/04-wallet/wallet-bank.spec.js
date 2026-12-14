// Bank accounts: TR-WAL-018 … TR-WAL-034.
//
// Every case here presses "إضافة الحساب" or changes a saved account, so all run on DISPOSABLE trainer A and carry
// @modifies-staging. The primary and data trainers are never touched. Verified: the add dialog fields and the bank
// select (five options). The validation MESSAGES are unknown (no message appears on blur), so a rejection is asserted by
// behavior: the dialog stays open and no account row is added. The saved-account rows and their edit and delete controls
// are PROVISIONAL (flows/wallet.flow.js). The rules asserted come from the sheet only (Q-VR-01, Q-VR-06, Q-VR-07).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { BankAccountsPage } from '../../../pages/trainer/bank/BankAccountsPage.js';
import {
  openAddBank, fillBank, submitBank, dialogClosed, bankRows, addBankAccount, ensureBankAccount, selectedBankName,
  editBank, deleteBank, VALID_HOLDER, DEFAULT_BANK_INDEX, readBankAccountsApi,
} from '../../../flows/trainer/wallet/wallet.flow.js';
import {
  validIban, invalidCheckDigits, invalidCountry, withSpaces, withSpecialCharacter, ibanLengthCases, holderOfLength,
} from '../../../test-data/generators/iban.js';
import { needs } from '../../../test-data/trainer/wallet-data.js';
import { withdrawalRows } from '../../../flows/trainer/wallet/wallet.flow.js';
import { readBalance } from '../../../flows/trainer/wallet/walletRead.flow.js';

const GOOD_IBAN = validIban(24);

/** Count of saved accounts shown on the bank accounts page. */
async function savedCount(page) {
  // From the API: the on-screen list fills in late and a row count read too early is 0.
  return (await readBankAccountsApi(page, env.baseUrl)).length;
}

/** Submits one set of values and reports whether the account was accepted, then checks the saved count moved as expected. */
async function attempt(page, values) {
  const before = await savedCount(page);
  const accepted = await addBankAccount(page, env.baseUrl, values);
  const after = await savedCount(page);
  return { accepted, before, after };
}

test.describe('Bank accounts (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'DISPOSABLE-A');

  test('TR-WAL-018 | Verify required account holder name', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { accepted, before, after } = await attempt(page, { holder: '', iban: GOOD_IBAN });
    // The account cannot be saved without an account holder name.
    expect(accepted).toBe(false);
    expect(after).toBe(before);
  });

  test('TR-WAL-019 | Verify account holder name boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Lengths 0, 1, 100, and 101: only 1 to 100 characters are accepted (sheet; Q-VR-07).
    for (const [length, valid] of [[0, false], [101, false], [1, true], [100, true]]) {
      const { accepted, before, after } = await attempt(page, { holder: holderOfLength(length), iban: GOOD_IBAN });
      expect(accepted, `holder of ${length} characters`).toBe(valid);
      expect(after, `saved count for ${length}`).toBe(valid ? before + 1 : before);
    }
  });

  test('TR-WAL-020 | Verify account holder name allowed characters', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Arabic, English, numbers, and spaces are accepted; unsupported characters are rejected (sheet; Q-VR-07).
    for (const [holder, valid] of [['Ahmed 123', true], ['محمد أحمد', true], ['Ahmed @#$%', false], ['Ahmed <b>', false]]) {
      const { accepted } = await attempt(page, { holder, iban: GOOD_IBAN });
      expect(accepted, `holder "${holder}"`).toBe(valid);
    }
  });

  test('TR-WAL-021 | Verify required bank selection', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { accepted, before, after } = await attempt(page, { bankIndex: 0, iban: GOOD_IBAN });
    // The bank account cannot be saved without selecting a bank.
    expect(accepted).toBe(false);
    expect(after).toBe(before);
  });

  test('TR-WAL-022 | Verify selecting a valid bank', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { dialog } = await openAddBank(page, env.baseUrl);
    await fillBank(dialog, { holder: VALID_HOLDER, bankIndex: 2, iban: GOOD_IBAN });
    const chosen = await selectedBankName(dialog);
    expect(chosen).not.toBe('');
    await submitBank(dialog);
    expect(await dialogClosed(dialog)).toBe(true);
    // The selected bank is saved correctly: its name appears in the saved list. PROVISIONAL row content.
    await new BankAccountsPage(page).goto(env.baseUrl);
    await expect(page.locator('main')).toContainText(chosen, { timeout: 20_000 });
  });

  test('TR-WAL-023 | Verify required IBAN validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { accepted, before, after } = await attempt(page, { iban: '' });
    // The bank account cannot be saved without an IBAN.
    expect(accepted).toBe(false);
    expect(after).toBe(before);
  });

  test('TR-WAL-024 | Verify IBAN length boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // 14, 15, 34, and 35 characters, each structurally valid: only 15 to 34 are accepted (sheet; Q-VR-06).
    // The generated strings use the country SA, whose IBANs are always 24 long, so a 15-character "SA" IBAN is rejected for its
    // country structure, not its length. The accepted boundary therefore uses a real 15-character IBAN (Norway). No real IBAN
    // has 34 characters, so that boundary cannot be built and is recorded as not covered.
    test.info().annotations.push({ type: 'not-covered', description: 'IBAN of 34 characters: no real IBAN has this length (the app validates the country structure).' });
    const cases = ibanLengthCases().filter((c) => c.length !== 34).map((c) => (c.length === 15 ? { ...c, iban: 'NO9386011117947' } : c));
    for (const { length, iban, valid } of cases) {
      const { accepted } = await attempt(page, { iban });
      expect(accepted, `IBAN of ${length} characters`).toBe(valid);
    }
  });

  test('TR-WAL-025 | Verify accepting valid IBAN structure', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A structurally valid IBAN (country code, valid check digits) is accepted (sheet; Q-VR-06).
    const { accepted, before, after } = await attempt(page, { iban: validIban(24) });
    expect(accepted).toBe(true);
    expect(after).toBe(before + 1);
  });

  test('TR-WAL-026 | Verify rejecting invalid IBAN check digits', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { accepted, before, after } = await attempt(page, { iban: invalidCheckDigits(validIban(24)) });
    expect(accepted).toBe(false);
    expect(after).toBe(before);
  });

  test('TR-WAL-027 | Verify rejecting invalid country code', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { accepted, before, after } = await attempt(page, { iban: invalidCountry(24, 'ZZ') });
    expect(accepted).toBe(false);
    expect(after).toBe(before);
  });

  test('TR-WAL-028 | Verify handling spaces within IBAN input', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const iban = validIban(24);
    const { accepted } = await attempt(page, { iban: withSpaces(iban) });
    // The IBAN is accepted and saved without unnecessary spaces. PROVISIONAL: the list shows the number, possibly masked,
    // so the last four digits are compared, and no spaced form may appear.
    expect(accepted).toBe(true);
    // Verified: the list masks the IBAN, so the saved value is read from the API: the exact IBAN, with no spaces.
    const saved = await readBankAccountsApi(page, env.baseUrl);
    expect(saved.map((a) => a.iban)).toContain(iban);
    expect(saved.some((a) => /\s/.test(a.iban))).toBe(false);
  });

  test('TR-WAL-029 | Verify rejecting unsupported IBAN characters', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // The sheet's example is "SA12@345678"; the same shape is built at full length so only the character differs.
    const { accepted, before, after } = await attempt(page, { iban: withSpecialCharacter(validIban(24), '@') });
    expect(accepted).toBe(false);
    expect(after).toBe(before);
    const short = await attempt(page, { iban: 'SA12@345678' });
    expect(short.accepted).toBe(false);
  });

  test('TR-WAL-030 | Verify saving a bank account with valid data', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const holder = `Holder ${Date.now()}`;
    const { accepted, before, after } = await attempt(page, { holder, iban: validIban(24) });
    // The account is saved and displayed in the bank accounts list.
    expect(accepted).toBe(true);
    expect(after).toBe(before + 1);
    // The list does not show the holder (see TR-WAL-031), so the saved holder is confirmed from the API.
    expect((await readBankAccountsApi(page, env.baseUrl)).map((a) => a.holder)).toContain(holder);
  });

  test('TR-WAL-031 | Verify displaying saved bank account details', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Creates its own account first (a staging change), then reads it back after a reload.
    const holder = `Details ${Date.now()}`;
    const iban = validIban(24);
    const { dialog } = await openAddBank(page, env.baseUrl);
    await fillBank(dialog, { holder, bankIndex: DEFAULT_BANK_INDEX, iban });
    const bankName = await selectedBankName(dialog);
    await submitBank(dialog);
    expect(await dialogClosed(dialog)).toBe(true);
    // The account is saved correctly (API): holder, bank and IBAN.
    const saved = (await readBankAccountsApi(page, env.baseUrl)).find((a) => a.holder === holder);
    expect(saved, 'The new account is saved').toBeTruthy();
    expect(saved.bank).toBe(bankName);
    expect(saved.iban).toBe(iban);
    // The correct account holder, bank name, and IBAN are displayed (sheet). Verified live: the list row shows the bank name and
    // only the last six digits of the IBAN, never the holder.
    await page.waitForTimeout(2500);
    const rows = await bankRows(page).allInnerTexts();
    const digits = iban.slice(-6).replace(/(\d\d)(?=\d)/g, '$1 ');
    expect(rows.some((t) => t.includes(bankName) && t.includes(digits)), 'A row shows the bank name and the IBAN end').toBe(true);
    expect.soft(rows.some((t) => t.includes(holder)), 'The account holder is displayed in the list').toBe(true);
  });

  test('TR-WAL-032 | Verify editing an existing bank account', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // PROVISIONAL edit control (never opened). Needs a saved account; one is created when none exists.
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const updated = `Updated ${Date.now()}`;
    await editBank(page, { holder: updated });
    // The updated information is saved correctly. The list never shows the holder, so it is read from the API.
    await expect.poll(async () => (await readBankAccountsApi(page, env.baseUrl)).map((a) => a.holder), { timeout: 30_000 }).toContain(updated);
  });

  test('TR-WAL-033 | Verify deleting an existing bank account', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Deleting a bank account on a DISPOSABLE trainer only. PROVISIONAL delete control and confirmation.
    await ensureBankAccount(page, env.baseUrl, validIban(24));
    const before = await savedCount(page);
    await new BankAccountsPage(page).goto(env.baseUrl);
    await bankRows(page).first().waitFor({ timeout: 30_000 });
    await deleteBank(page);
    // The deleted bank account is no longer listed, so it cannot be chosen for a withdrawal.
    await expect.poll(() => savedCount(page), { timeout: 30_000 }).toBe(before - 1);
  });

  test('TR-WAL-034 | Verify handling withdrawal when the associated bank account is deleted', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the policy for a pending withdrawal whose bank account is deleted is not defined (Q-BA-02).
    // Needs a Pending withdrawal on this trainer (DATA W-01: a funded disposable trainer with a request in Pending).
    const pending = await withdrawalRows(page, env.baseUrl);
    needs(test, pending.length > 0 && (await readBalance(page, env.baseUrl)) > 0, 'W-01', 'disposable trainer A with a Pending withdrawal request');
    await new BankAccountsPage(page).goto(env.baseUrl);
    await page.waitForTimeout(2500);
    await deleteBank(page);
    // The existing request remains consistent: it is still listed after the bank account is gone.
    const after = await withdrawalRows(page, env.baseUrl);
    expect(after.length).toBe(pending.length);
    // A new withdrawal now follows the current bank requirements: with no account, the wallet withdraw opens bank setup.
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await page.getByRole('button', { name: 'سحب رصيد', exact: true }).click();
    await expect(page).toHaveURL(/bank-accounts/, { timeout: 10_000 });
  });
});
