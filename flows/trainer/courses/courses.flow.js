// Course creation wizard flows. Client-side only: nothing here saves, submits, or publishes.
// Step 1 uses the existing cover and intro-video fixtures (no other uploads).
import { expect } from '@playwright/test';
import { MyCoursesPage } from '../../../pages/trainer/courses/MyCoursesPage.js';
import { CourseStep2Page } from '../../../pages/trainer/courses/CourseStep2Page.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';

/**
 * Opens the Educational wizard, fills Step 1 with fixtures, and advances to Step 2.
 * The cover and video are the existing files from test-data/files (profile-photo.png, training-video.mp4).
 * @param {import('@playwright/test').Page} page
 * @param {string} baseUrl
 * @returns {Promise<{ dialog: import('@playwright/test').Locator, step2: CourseStep2Page }>}
 */
export async function openEducationalStep2(page, baseUrl) {
  const myCourses = new MyCoursesPage(page);
  await myCourses.goto(baseUrl);
  const step1 = await myCourses.openAddCourse('educational');
  await step1.fill({ title: 'Automation Temp Title', description: 'Automation temporary description.' });
  await step1.dialog.locator('input[type=file][accept="image/*"]').setInputFiles(trainerFiles.photo);
  await expect(step1.dialog.getByText('profile-photo.png')).toBeVisible();
  await step1.dialog.locator('input[type=file][accept="video/*"]').setInputFiles(trainerFiles.video);
  await expect(step1.dialog.getByText('training-video.mp4')).toBeVisible({ timeout: 60_000 });
  await step1.clickNext();
  const step2 = new CourseStep2Page(page, step1.dialog);
  await step2.expectOpened();
  return { dialog: step1.dialog, step2 };
}
