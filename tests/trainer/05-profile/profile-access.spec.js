// Profile and account: TR-PRO-001, 002, 012, 013, 014, 026, 027.
//
// Read-only. None of these tests saves a profile, changes a password, uploads a file, or deletes the account
// (the confirm buttons are never clicked). No staging tag is needed.
// Every locator was seen in read-only inspection (2026-11-09).
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { ProfilePage, PasswordDialog, DeleteAccountDialog } from '../../../pages/trainer/profile/ProfilePage.js';

test.describe('Trainer profile and account: read-only access', () => {
  requireApprovedTrainer(test);

  test('TR-PRO-001 | Verify accessing trainer profile', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    await expect(profile.basicInfo).toBeVisible();
    await expect(profile.phone).toBeVisible();
    await expect(profile.deleteAccount).toBeVisible();
  });

  test('TR-PRO-002 | Verify displaying saved profile information', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    // The saved name and phone are displayed (non-empty; the values themselves are account data).
    await expect(profile.fullName).not.toHaveValue('');
    await expect(profile.phone).not.toHaveValue('');
  });

  test('TR-PRO-012 | Verify accessing account settings', async ({ approvedTrainerPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/trainer/settings`);
    await expect(page.getByRole('heading', { name: 'الإعدادات', level: 1 })).toBeVisible();
    // The settings page lists the account and finance entries.
    for (const name of [/^الحساب الشخصي/, /^المحفظة/, /^الحسابات البنكية/]) {
      await expect(page.getByRole('link', { name })).toBeVisible();
    }
  });

  test('TR-PRO-013 | Verify accessing change password form', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    await profile.passwordEdit.click();
    const dialog = new PasswordDialog(page);
    await expect(dialog.heading).toBeVisible();
    await expect(dialog.current).toBeVisible();
    await expect(dialog.next).toBeVisible();
    await expect(dialog.confirm).toBeVisible();
    await dialog.close.click();
  });

  test('TR-PRO-014 | Verify required password validation', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    await profile.passwordEdit.click();
    const dialog = new PasswordDialog(page);
    await expect(dialog.heading).toBeVisible();
    // With the required fields empty, the save control stays disabled: the password cannot be changed.
    // The button is never clicked.
    await expect(dialog.save).toBeDisabled();
    await dialog.close.click();
  });

  test('TR-PRO-026 | Verify accessing account deletion', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    await profile.deleteAccount.click();
    const dialog = new DeleteAccountDialog(page);
    await expect(dialog.heading).toBeVisible();
    await expect(dialog.cancel).toBeVisible();
    await expect(dialog.confirm).toBeVisible();
    // Cancel: the confirm button is never clicked.
    await dialog.cancel.click();
  });

  test('TR-PRO-027 | Verify cancelling account deletion', async ({ approvedTrainerPage: page }) => {
    const profile = new ProfilePage(page);
    await profile.goto(page, env.baseUrl);
    await profile.deleteAccount.click();
    const dialog = new DeleteAccountDialog(page);
    await expect(dialog.heading).toBeVisible();
    await dialog.cancel.click();
    // The account remains active: the dialog closes and the trainer stays on the profile.
    await expect(dialog.heading).toBeHidden();
    await expect(profile.heading).toBeVisible();
    await expect(profile.fullName).toBeVisible();
  });
});
