// Country → governorate → city custom dropdowns (shared by all roles).
// Element IDs differ by role: `${prefix}-country`, `${prefix}-region`, `${prefix}-city`.
// Trainer uses prefix "assistant" on the live site; student uses "student".

export class LocationSelect {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} prefix element id prefix for the role's location fields
   */
  constructor(page, prefix) {
    this.page = page;
    this.country = page.locator(`#${prefix}-country`);
    this.region = page.locator(`#${prefix}-region`);
    this.city = page.locator(`#${prefix}-city`);
  }

  /**
   * Picks option text from an open custom dropdown.
   * @param {import('@playwright/test').Locator} trigger
   * @param {string} optionText
   */
  async pick(trigger, optionText) {
    await trigger.click();
    await this.page.getByText(optionText, { exact: true }).first().click();
  }

  /** @param {string} countryText @param {string} regionText @param {string} cityText */
  async select(countryText, regionText, cityText) {
    await this.pick(this.country, countryText);
    await this.pick(this.region, regionText);
    await this.pick(this.city, cityText);
  }
}
