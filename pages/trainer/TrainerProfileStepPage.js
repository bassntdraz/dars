// Trainer registration, Step 1: photo, name, country, governorate, city.
// Trainer location fields use the "assistant" id prefix on the live site.
import { expect } from '@playwright/test';
import { LocationSelect } from '../shared/components/LocationSelect.js';
import { TrainerDocumentsStepPage } from './TrainerDocumentsStepPage.js';

export class TrainerProfileStepPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.photoInput = page.locator('input[type=file]');
    this.fullName = page.locator('#assistant-full-name');
    this.location = new LocationSelect(page, 'assistant');
    this.continueButton = page.getByRole('button', { name: 'متابعة', exact: true });
    this.documents = new TrainerDocumentsStepPage(page);
  }

  async expectOpened() {
    await expect(this.page).toHaveURL(/\/register\/trainer$/);
    await expect(this.fullName).toBeVisible();
  }

  /**
   * Fills only the fields that are provided. Leave a field undefined to keep it empty.
   * Region needs a country, and city needs a region (dependent dropdowns).
   * @param {{ photo?: string, name?: string, country?: string, region?: string, city?: string }} data
   */
  async fill({ photo, name, country, region, city }) {
    if (photo) await this.photoInput.setInputFiles(photo);
    if (name) await this.fullName.fill(name);
    if (country) await this.location.pick(this.location.country, country);
    if (region) await this.location.pick(this.location.region, region);
    if (city) await this.location.pick(this.location.city, city);
  }

  /** Clicks "continue" when enabled. Returns whether it was clickable. */
  async tryContinue() {
    if (await this.continueButton.isEnabled()) {
      await this.continueButton.click();
      return true;
    }
    return false;
  }
}
