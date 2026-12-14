// Registration: account details and verification-method dialog.
// Labels and selectors were mapped from the live staging site (see earlier exploration runs).
import { expect } from '@playwright/test';

export class RegisterPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.phone = page.locator('#register-phone');
    this.password = page.locator('#register-password');
    this.confirmPassword = page.locator('#register-confirm-password');
    this.countryCode = page.getByRole('button', { name: 'كود الدولة' });
    this.continueButton = page.getByRole('button', { name: 'متابعة', exact: true });
    this.createAccountButton = page.getByRole('button', { name: 'إنشاء حساب' });
  }

  /** Opens the login page and clicks "create account". */
  async startFromLogin(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/login`);
    await this.createAccountButton.click();
    await expect(this.page).toHaveURL(/\/register$/);
  }

  /** Default country code must be +20. */
  async expectDefaultCountryCode() {
    await expect(this.countryCode).toHaveText(/\+20/);
  }

  /**
   * @param {{ phone: string, password: string }} identity
   */
  async fillAccountDetails({ phone, password }) {
    await this.phone.fill(phone);
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
  }

  async continue() {
    await this.continueButton.click();
  }

  /** Confirms the verification method dialog (WhatsApp is preselected). */
  async confirmVerificationMethod() {
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'تأكيد', exact: true }).click();
  }
}
