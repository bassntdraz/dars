// Trainer-specific registration: profile step and documents step.
// Shared steps (account, OTP, role) come from flows/registration/registration.flow.js.
import { expect } from '@playwright/test';
import { LocationSelect } from '../../pages/shared/components/LocationSelect.js';
import { WaitingPage } from '../../pages/shared/WaitingPage.js';
import { trainerProfile, trainerFiles } from '../../test-data/trainer/profile.js';

export const TRAINER_ROLE = /^مدرب/;

/**
 * Profile step: photo, name, country, governorate, city.
 * @param {import('@playwright/test').Page} page
 */
export async function completeTrainerProfile(page) {
  await expect(page).toHaveURL(/\/register\/trainer$/);
  await page.locator('input[type=file]').setInputFiles(trainerFiles.photo);
  await page.locator('#assistant-full-name').fill(trainerProfile.fullName);
  // Trainer location fields use the "assistant" id prefix on the live site.
  await new LocationSelect(page, 'assistant').select(
    trainerProfile.country,
    trainerProfile.region,
    trainerProfile.city,
  );
  await page.getByRole('button', { name: 'متابعة', exact: true }).click();
}

/**
 * Documents step: CV, certificate, and introduction video.
 * @param {import('@playwright/test').Page} page
 */
export async function uploadTrainerDocuments(page) {
  const upload = async (buttonName, file) => {
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: buttonName }).click();
    (await chooser).setFiles(file);
  };

  await upload('رفع السيرة الذاتية', trainerFiles.cv);
  await expect(page.getByRole('button', { name: 'Remove cv.pdf' })).toBeVisible();
  await upload('رفع الشهادة', trainerFiles.certificate);
  await expect(page.getByRole('button', { name: 'Remove certificate.pdf' })).toBeVisible();
  await upload('رفع الفيديو', trainerFiles.video);
  await expect(page.getByRole('button', { name: 'Remove training-video.mp4' })).toBeVisible({
    timeout: 60_000,
  });
}

/**
 * Submits the registration and checks the trainer lands on the waiting screen.
 * @param {import('@playwright/test').Page} page
 */
export async function submitTrainerRegistration(page) {
  await page.getByRole('button', { name: 'إنشاء الحساب', exact: true }).click();
  await new WaitingPage(page).expectTrainerWaiting();
}
