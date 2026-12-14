// Trainer profile (/ar/trainer/profile, opened from Settings → "الحساب الشخصي").
// Locators verified on staging by read-only inspection (2026-11-09). Profile content loads slowly (about 4 s),
// so callers wait for the heading and the name field before asserting.
// Inline edits (name, phone, password) open an edit mode. This page object never clicks "حفظ" (a write), never
// touches the phone field (it can send a code), and never touches the photo input (an upload).
import { expect } from '@playwright/test';

export class ProfilePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'الملف الشخصي', level: 1 });
    this.basicInfo = page.getByRole('heading', { name: 'المعلومات الأساسية' });
    this.fullName = page.locator('#trainer-profile-full-name');
    this.email = page.locator('#trainer-profile-email');
    this.phone = page.locator('#trainer-profile-phone');
    this.deleteAccount = page.getByRole('button', { name: 'حذف الحساب', exact: true });
    // The "تعديل" button in the password section (the section that holds the "كلمة المرور" heading).
    this.passwordEdit = page
      .getByText('كلمة المرور', { exact: true })
      .first()
      .locator('xpath=ancestor::*[.//button[normalize-space()="تعديل"]][1]')
      .getByRole('button', { name: 'تعديل', exact: true });
  }

  /** Opens the profile from Settings, the way the trainer reaches it. */
  async goto(page, baseUrl) {
    await page.goto(`${baseUrl}/ar/trainer/settings`);
    await expect(page.getByRole('heading', { name: 'الإعدادات', level: 1 })).toBeVisible();
    await page.getByRole('link', { name: /^الحساب الشخصي/ }).click();
    await expect(this.heading).toBeVisible({ timeout: 15_000 });
    await expect(this.fullName).toBeVisible();
  }
}

/** "تغيير كلمة المرور" dialog, opened from the profile's password section. Never clicks "حفظ كلمة المرور". */
export class PasswordDialog {
  constructor(page) {
    this.dialog = page.getByRole('dialog');
    this.heading = this.dialog.getByRole('heading', { name: 'تغيير كلمة المرور' });
    this.current = this.dialog.locator('#change-password-current');
    this.next = this.dialog.locator('#change-password-new');
    this.confirm = this.dialog.locator('#change-password-confirm');
    this.save = this.dialog.getByRole('button', { name: 'حفظ كلمة المرور' }); // never clicked
    this.close = this.dialog.getByRole('button', { name: 'إغلاق' });
  }
}

/**
 * "حذف الحساب" confirmation. Its text says the deletion is scheduled and happens permanently after 30 days,
 * and that the trainer is logged out immediately. This page object only opens it and cancels. It never clicks
 * the confirm button, which is destructive.
 */
export class DeleteAccountDialog {
  constructor(page) {
    this.dialog = page.getByRole('dialog');
    this.heading = this.dialog.getByRole('heading', { name: 'هل أنت متأكد من حذف حسابك؟' });
    this.cancel = this.dialog.getByRole('button', { name: 'إلغاء', exact: true });
    this.confirm = this.dialog.getByRole('button', { name: 'حذف الحساب', exact: true }); // never clicked
  }
}
