// OTP verification screen: four single-digit inputs.
import { expect } from '@playwright/test';

export class OtpPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.confirmButton = page.getByRole('button', { name: 'تأكيد الرمز' });
  }

  async expectOpened() {
    await expect(this.page).toHaveURL(/\/otp$/);
  }

  /** @param {string} code four digits */
  async enterCode(code) {
    const digits = code.trim().split('');
    if (digits.length !== 4) {
      throw new Error(`OTP must be 4 digits for this screen, got ${digits.length}`);
    }
    for (let i = 0; i < 4; i++) {
      await this.page.getByLabel(`رقم من الرمز ${i + 1}`).fill(digits[i]);
    }
  }

  async confirm() {
    await this.confirmButton.click();
  }
}
