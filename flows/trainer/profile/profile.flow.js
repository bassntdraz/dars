// Profile and account flows for Module 5. Every function that CHANGES data (saves a name, uploads a photo, changes a
// password, deletes the account) must be called only on a DISPOSABLE trainer (config/env.js DISPOSABLE_ROLES). The
// primary trainer, the data trainer, and the second trainer are never changed.
//
// Verified on staging (read-only inspection, 2026-11-09): the name inline edit ("تعديل", then "إلغاء" and "حفظ" inside the
// "المعلومات الأساسية" card), the password dialog (current, new, confirm; "حفظ كلمة المرور" disabled while empty), the
// delete-account dialog, and the photo input #trainer-profile (accept="image/*").
// PROVISIONAL: what happens AFTER a save or an upload (messages, whether a photo upload needs a separate save, and the
// image element), and the admin suspension screen. Those were never triggered because that would write data.
import { expect } from '@playwright/test';
import { env, hasRole, roleCredentials } from '../../../config/env.js';
import { ProfilePage, PasswordDialog, DeleteAccountDialog } from '../../../pages/trainer/profile/ProfilePage.js';
import { loginTrainer } from '../../shared/login.flow.js';

/** Success text for a password change, from 04 section 3 (not seen live). */
export const PASSWORD_CHANGED = 'تم تغيير كلمة المرور بنجاح';

// A valid 1 x 1 PNG and a valid 1 x 1 GIF, used for upload cases (no file is read from disk).
const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const GIF_1X1 = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

export const files = {
  validPng: { name: 'valid-photo.png', mimeType: 'image/png', buffer: PNG_1X1 },
  gif: { name: 'animated-like.gif', mimeType: 'image/gif', buffer: GIF_1X1 },
  /** A real PDF header, wrong for a photo field. */
  pdf: { name: 'document.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF') },
  /** 2 MB + 1 byte: a PNG padded after its end marker. */
  oversizedPng: { name: 'oversized.png', mimeType: 'image/png', buffer: Buffer.concat([PNG_1X1, Buffer.alloc(2 * 1024 * 1024 + 1)]) },
};

/**
 * A page logged in on a FRESH context (never the saved session), for tests that change a password or delete the account.
 * Skips the test when the role or the code is not configured.
 */
export async function freshLoggedIn(browser, test, role, password) {
  test.skip(!hasRole(role) || !env.otpCode, `Needs the ${role} account and OTP_CODE (REQUIRED-TEST-DATA.md section 0).`);
  const context = await browser.newContext();
  const page = await context.newPage();
  const credentials = { ...roleCredentials(role), ...(password ? { password } : {}) };
  await loginTrainer(page, env.baseUrl, credentials, env.otpCode);
  return { context, page, credentials };
}

/** Opens the profile and waits for the name field. */
export async function openProfile(page) {
  const profile = new ProfilePage(page);
  await profile.goto(page, env.baseUrl);
  return profile;
}

/** The "المعلومات الأساسية" card that holds the name field and its "تعديل" / "إلغاء" / "حفظ" buttons. */
export function basicInfoCard(page) {
  return page.getByText('المعلومات الأساسية', { exact: true }).locator('xpath=ancestor::*[.//button][1]');
}

/** Types a new name through the inline edit and presses "حفظ" when it is enabled. A staging change. */
export async function saveName(page, value) {
  const card = basicInfoCard(page);
  await card.getByRole('button', { name: 'تعديل', exact: true }).first().click();
  const field = page.locator('#trainer-profile-full-name');
  await field.fill(value);
  const save = card.getByRole('button', { name: 'حفظ', exact: true });
  const enabled = await save.isEnabled();
  if (enabled) await save.click();
  return { saveWasEnabled: enabled };
}

/** Reloads the profile and waits until the name field is back. */
export async function reloadProfile(page, profile) {
  await page.reload();
  await expect(profile.fullName).toBeVisible({ timeout: 20_000 });
}

/** Saves a name, reloads, and returns the name shown afterwards. */
export async function setNameAndRead(page, profile, value) {
  await saveName(page, value);
  await page.waitForTimeout(1500);
  await reloadProfile(page, profile);
  return profile.fullName.inputValue();
}

/** The photo's image source (PROVISIONAL element: the img inside the "صورة الملف الشخصي" button), or null. */
export async function photoSrc(page) {
  const img = page.getByRole('button', { name: 'صورة الملف الشخصي' }).locator('img').first();
  return (await img.count()) ? img.getAttribute('src') : null;
}

/** Chooses a file in the photo input. PROVISIONAL: whether the choice saves at once or needs another click. */
export async function uploadPhoto(page, file) {
  await page.locator('#trainer-profile').setInputFiles(file);
  await page.waitForTimeout(3000);
}

/**
 * Opens the password dialog, fills the three fields, and presses "حفظ كلمة المرور" when it is enabled. A staging change.
 * @returns {Promise<{ dialog: PasswordDialog, saveWasEnabled: boolean }>}
 */
export async function changePassword(page, { current, next, confirm = next }) {
  const profile = await openProfile(page);
  await profile.passwordEdit.click();
  const dialog = new PasswordDialog(page);
  await expect(dialog.heading).toBeVisible();
  await dialog.current.fill(current);
  await dialog.next.fill(next);
  await dialog.confirm.fill(confirm);
  const saveWasEnabled = await dialog.save.isEnabled();
  if (saveWasEnabled) await dialog.save.click();
  return { dialog, saveWasEnabled };
}

export async function expectPasswordChanged(page) {
  await expect(page.getByText(PASSWORD_CHANGED, { exact: false })).toBeVisible({ timeout: 15_000 });
}

/** Changes the password back from a temporary one, on a fresh context, so the disposable account stays usable. */
export async function restorePassword(browser, test, role, temporary, original) {
  const { context, page } = await freshLoggedIn(browser, test, role, temporary);
  await changePassword(page, { current: temporary, next: original });
  await expectPasswordChanged(page);
  await context.close();
}

/** Opens the delete confirmation and confirms. IRREVERSIBLE: only for a disposable trainer and only when deletion is enabled. */
export async function deleteOwnAccount(page) {
  const profile = await openProfile(page);
  await profile.deleteAccount.click();
  const dialog = new DeleteAccountDialog(page);
  await expect(dialog.heading).toBeVisible();
  await dialog.confirm.click();
  // The live confirmation says the trainer is logged out immediately.
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 30_000 });
}

/**
 * Suspends or restores a trainer in the admin app. PROVISIONAL: the admin app was never inspected (no admin account);
 * the path and labels are guesses from common admin patterns. A staging change.
 */
export async function adminSetSuspension(adminPage, { phone, suspended }) {
  await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
  await adminPage.getByRole('link', { name: /المدربين|Trainers/i }).first().click();
  await adminPage.getByText(phone, { exact: false }).first().click();
  await adminPage.getByRole('button', { name: suspended ? /إيقاف|تعليق|Suspend/i : /تفعيل|استعادة|Activate|Restore/i }).first().click();
  const confirm = adminPage.getByRole('dialog').getByRole('button', { name: /تأكيد|نعم|Confirm/i });
  if (await confirm.count()) await confirm.first().click();
}
