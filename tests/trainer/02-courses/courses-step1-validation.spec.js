// Course creation, Step 1 validation: TR-CRS-004, 006, 008, 010, 011.
//
// Safe by design: each test only opens the "Add course" dialog, fills the two text fields, and clicks
// "next". No file is uploaded, so Step 1 never passes (cover image and intro video stay empty) and
// nothing is saved. Because nothing is created or modified, these tests carry no staging tag.
//
// Oracles (verified on staging by read-only inspection):
//   - a text field that fails validation has aria-invalid="true";
//   - the wizard stays on Step 1 (the Step 1 item keeps aria-current="step");
//   - the cover image and intro video errors are matched by their exact text (no aria hook exists).
// Expected results come from the sheet, unchanged. Where the live app may differ, the test reports it.
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { MyCoursesPage } from '../../../pages/trainer/courses/MyCoursesPage.js';
import { courseTitleCases, courseDescriptionCases } from '../../../test-data/trainer/courses.js';

const VALID_TITLE = 'Test Course Title';
const VALID_DESCRIPTION = 'A valid course description.';

/**
 * Opens the Educational Step 1 dialog. Nothing is saved and no file is uploaded.
 * @param {import('@playwright/test').Page} page
 */
async function openStep1(page) {
  const myCourses = new MyCoursesPage(page);
  await myCourses.goto(env.baseUrl);
  return myCourses.openAddCourse('educational');
}

test.describe('Trainer courses: Add Course Step 1 validation', () => {
  requireApprovedTrainer(test);

  test('TR-CRS-004 | Verify mandatory cover image validation', async ({ approvedTrainerPage: page }) => {
    const dialog = await openStep1(page);
    await dialog.fill({ title: VALID_TITLE, description: VALID_DESCRIPTION });
    await dialog.clickNext(); // no cover image uploaded
    // The trainer cannot proceed without a cover image.
    await expect(dialog.coverRequiredMessage).toBeVisible();
    await dialog.expectOnStep1();
  });

  test('TR-CRS-006 | Verify mandatory introduction video validation', async ({ approvedTrainerPage: page }) => {
    const dialog = await openStep1(page);
    await dialog.fill({ title: VALID_TITLE, description: VALID_DESCRIPTION });
    await dialog.clickNext(); // no introduction video uploaded
    // The trainer cannot proceed without a valid introduction video.
    await expect(dialog.videoRequiredMessage).toBeVisible();
    await dialog.expectOnStep1();
  });

  test('TR-CRS-008 | Verify course title boundary validation', async ({ approvedTrainerPage: page }) => {
    // Titles of 1, 2, 150, and 151 characters. Only 2 to 150 characters are accepted.
    // Each row uses a fresh dialog so the validation wait cannot be satisfied by an earlier click.
    for (const { length, text, valid } of courseTitleCases) {
      await test.step(`Title of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const dialog = await openStep1(page);
        await dialog.fill({ title: text, description: VALID_DESCRIPTION });
        await dialog.clickNextAndWaitForValidation();
        const message = `A title of ${length} characters must be ${valid ? 'accepted' : 'rejected'}`;
        if (valid) await dialog.expectFieldValid(dialog.title, message, { soft: true });
        else await dialog.expectFieldInvalid(dialog.title, message, { soft: true });
      });
    }
  });

  test('TR-CRS-010 | Verify course description boundary validation', async ({ approvedTrainerPage: page }) => {
    // Descriptions of 4, 5, 500, and 501 characters. Only 5 to 500 characters are accepted.
    for (const { length, text, valid } of courseDescriptionCases) {
      await test.step(`Description of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const dialog = await openStep1(page);
        await dialog.fill({ title: VALID_TITLE, description: text });
        await dialog.clickNextAndWaitForValidation();
        const message = `A description of ${length} characters must be ${valid ? 'accepted' : 'rejected'}`;
        if (valid) await dialog.expectFieldValid(dialog.description, message, { soft: true });
        else await dialog.expectFieldInvalid(dialog.description, message, { soft: true });
      });
    }
  });

  test('TR-CRS-011 | Verify required description validation', async ({ approvedTrainerPage: page }) => {
    const dialog = await openStep1(page);
    await dialog.fill({ title: VALID_TITLE, description: '' });
    await dialog.clickNext();
    // The course cannot proceed without a description; the valid title is not flagged.
    await dialog.expectFieldInvalid(dialog.description, 'An empty description must be rejected');
    await dialog.expectFieldValid(dialog.title, 'The valid title must not be flagged');
    await dialog.expectOnStep1();
  });
});
