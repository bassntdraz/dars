// Role selection screen (after OTP). Options are shared across roles; each role's
// profile steps live in flows/registration/.
import { expect } from '@playwright/test';

export class RoleSelectPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.continueButton = page.getByRole('button', { name: 'متابعة', exact: true });
  }

  async expectOpened() {
    await expect(this.page).toHaveURL(/\/role$/);
  }

  /**
   * @param {RegExp} roleName accessible name of the role option, e.g. /^مدرب/ for trainer
   */
  async select(roleName) {
    await this.page.getByRole('button', { name: roleName }).click();
  }

  async continue() {
    await this.continueButton.click();
  }
}
