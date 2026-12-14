// Trainer registration, Step 2: CV, certificates, introduction video, create account.
// Labels were mapped from the live staging site.
import { expect } from '@playwright/test';

export class TrainerDocumentsStepPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.cvButton = page.getByRole('button', { name: 'رفع السيرة الذاتية' });
    this.certificateButton = page.getByRole('button', { name: 'رفع الشهادة' });
    this.videoButton = page.getByRole('button', { name: 'رفع الفيديو' });
    this.createAccountButton = page.getByRole('button', { name: 'إنشاء الحساب', exact: true });
  }

  /** The document step is showing when the CV upload button is visible. */
  async expectOpened() {
    await expect(this.cvButton).toBeVisible();
  }

  /** @param {string} fileName e.g. "cv.pdf" */
  removeButton(fileName) {
    return this.page.getByRole('button', { name: `Remove ${fileName}` });
  }

  /**
   * Opens the file chooser from an upload button and selects a file.
   * @param {import('@playwright/test').Locator} button
   * @param {string} filePath
   */
  async upload(button, filePath) {
    const chooser = this.page.waitForEvent('filechooser');
    await button.click();
    (await chooser).setFiles(filePath);
  }

  /** @param {string} fileName */
  async isUploaded(fileName) {
    return this.removeButton(fileName).isVisible();
  }

  /** Uploads a file only when it is not already listed, then waits for it to appear. */
  async ensureUploaded(button, filePath, fileName, timeout = 15_000) {
    if (await this.isUploaded(fileName)) return;
    await this.upload(button, filePath);
    await expect(this.removeButton(fileName)).toBeVisible({ timeout });
  }

  /** @param {string} fileName */
  async remove(fileName) {
    await this.removeButton(fileName).click();
    await expect(this.removeButton(fileName)).toBeHidden();
  }

  /**
   * Clicks "create account" if it is enabled. Returns whether it was clickable.
   * When disabled, the trainer already cannot submit.
   */
  async trySubmit() {
    if (await this.createAccountButton.isEnabled()) {
      await this.createAccountButton.click();
      return true;
    }
    return false;
  }
}
