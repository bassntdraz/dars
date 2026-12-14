// Shared post-submit destinations. Each role's final URL is asserted in its own flow.
import { expect } from '@playwright/test';

export class WaitingPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Trainer ends here after submitting: pending admin approval. */
  async expectTrainerWaiting() {
    await expect(this.page).toHaveURL(/\/ar\/waiting$/, { timeout: 30_000 });
    await expect(this.page.getByText('تم تحديث الملف الشخصي بنجاح')).toBeVisible();
  }
}
