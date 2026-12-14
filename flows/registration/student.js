// Student (graduate) registration: education step, profile step, and submit.
// Shared steps (account, OTP, role) come from flows/registration/registration.flow.js.
import { expect } from '@playwright/test';
import { LocationSelect } from '../../pages/shared/components/LocationSelect.js';
import { graduateEducation, graduateProfile } from '../../test-data/student/profile.js';

export const STUDENT_ROLE = /^طالب/;

/**
 * Education step for a graduate: faculty, specialization, graduation year.
 * @param {import('@playwright/test').Page} page
 */
export async function completeGraduateEducation(page) {
  await expect(page).toHaveURL(/\/register\/student$/);
  await page.getByRole('button', { name: 'خريج', exact: true }).click();
  await page.locator('#student-college').click();
  await page.getByText(graduateEducation.college, { exact: true }).first().click();
  await page.locator('#student-major').click();
  await page.getByText(graduateEducation.major, { exact: true }).first().click();
  await page.locator('#student-graduation-year').click();
  await page.getByText(graduateEducation.graduationYear, { exact: true }).first().click();
  await page.getByRole('button', { name: 'متابعة', exact: true }).click();
}

/**
 * Profile step: photo, name, location, and the friend-invite toggle turned off.
 * @param {import('@playwright/test').Page} page
 */
export async function completeGraduateProfile(page) {
  await page.locator('input[type=file]').setInputFiles(graduateProfile.photo);
  await page.locator('#student-full-name').fill(graduateProfile.fullName);
  await new LocationSelect(page, 'student').select(
    graduateProfile.country,
    graduateProfile.region,
    graduateProfile.city,
  );
  const friendToggle = page.getByRole('switch', { name: 'هل سجلت عن طريق صديق؟' });
  if ((await friendToggle.getAttribute('aria-checked')) === 'true') {
    await friendToggle.click();
  }
  await expect(friendToggle).toHaveAttribute('aria-checked', 'false');
}

/**
 * Submits the registration and checks the graduate lands on the student Home screen.
 * @param {import('@playwright/test').Page} page
 */
export async function submitGraduateRegistration(page) {
  await page.getByRole('button', { name: 'إنشاء الحساب', exact: true }).click();
  await expect(page).toHaveURL(/\/ar\/student$/, { timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'أهلاً، Test Student' })).toBeVisible({
    timeout: 60_000,
  });
}
