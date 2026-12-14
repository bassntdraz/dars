// Trainer registration validation: TR-REG-002, 003, 004, 005, 007.
//
// One new account is registered once (beforeAll) and walked through Step 1 and Step 2, instead of
// creating five accounts. Tests run in order and share the page:
//   Step 1:  TR-REG-002 (mandatory fields)  ->  TR-REG-004 (location, then proceed to Step 2)
//   Step 2:  TR-REG-005 (CV formats)  ->  TR-REG-007 (unsupported formats)  ->  TR-REG-003 (mandatory documents)
// TR-REG-003 is last because it attempts to submit; nothing after it needs the page.
// No test here submits a valid registration.
import { test, expect } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount, selectRole } from '../../../flows/registration/registration.flow.js';
import { TRAINER_ROLE } from '../../../flows/registration/trainer.js';
import { TrainerProfileStepPage } from '../../../pages/trainer/TrainerProfileStepPage.js';
import { trainerProfile, trainerFiles } from '../../../test-data/trainer/profile.js';

const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');

// Short settle time used only to prove that something did NOT happen (no navigation).
const SETTLE_MS = 2500;

test.describe('Trainer registration: Step 1 and Step 2 validation', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

  /** @type {import('@playwright/test').BrowserContext} */
  let context;
  /** @type {import('@playwright/test').Page} */
  let page;
  /** @type {TrainerProfileStepPage} */
  let profile;
  /** @type {import('../../../pages/trainer/TrainerDocumentsStepPage.js').TrainerDocumentsStepPage} */
  let docs;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    const identity = newRegistrationIdentity();
    await registerNewAccount(page, env.baseUrl, identity);
    await selectRole(page, TRAINER_ROLE);
    profile = new TrainerProfileStepPage(page);
    docs = profile.documents;
    await profile.expectOpened();
  });

  test.afterEach(async ({}, testInfo) => {
    if (page && testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('page-at-failure', { body: await page.screenshot(), contentType: 'image/png' });
    }
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('TR-REG-002 | Verify mandatory fields validation in Step 1', { tag: '@creates-account' }, async () => {
    const full = {
      photo: trainerFiles.photo,
      name: trainerProfile.fullName,
      country: trainerProfile.country,
      region: trainerProfile.region,
      city: trainerProfile.city,
    };
    // Each required field is left empty in turn. Governorate needs a country and city needs a
    // governorate (dependent dropdowns), so leaving country empty also leaves the ones below it empty.
    const cases = [
      ['photo', { ...full, photo: undefined }],
      ['name', { ...full, name: undefined }],
      ['country', { ...full, country: undefined, region: undefined, city: undefined }],
      ['governorate', { ...full, region: undefined, city: undefined }],
      ['city', { ...full, city: undefined }],
    ];

    for (const [field, data] of cases) {
      await test.step(`Empty ${field}: trainer cannot proceed`, async () => {
        await page.reload();
        await profile.expectOpened();
        await profile.fill(data);
        await profile.tryContinue();
        await page.waitForTimeout(SETTLE_MS);
        await expect.soft(docs.cvButton, `Step 2 must not open with empty ${field}`).toBeHidden();
        await expect.soft(page).toHaveURL(/\/register\/trainer$/);
      });
    }
  });

  test('TR-REG-004 | Verify location dropdown selection', { tag: '@creates-account' }, async () => {
    await page.reload();
    await profile.expectOpened();

    const { location } = profile;
    const picks = [
      [location.country, trainerProfile.country],
      [location.region, trainerProfile.region],
      [location.city, trainerProfile.city],
    ];
    for (const [trigger, optionText] of picks) {
      await trigger.click();
      const option = page.getByText(optionText, { exact: true }).first();
      await expect(option).toBeVisible(); // the option is offered
      await option.click();
      await expect(trigger).toContainText(optionText); // and the selection is shown
    }

    await profile.fill({ photo: trainerFiles.photo, name: trainerProfile.fullName });
    await profile.tryContinue();
    await docs.expectOpened(); // trainer proceeds with the valid selections
  });

  test('TR-REG-005 | Verify CV upload with supported formats', { tag: '@creates-account' }, async () => {
    await docs.expectOpened();
    // DOC first, then PDF, so the PDF stays uploaded for the next tests.
    await docs.ensureUploaded(docs.cvButton, trainerFiles.cvDoc, 'cv.doc');
    await expect(docs.removeButton('cv.doc')).toBeVisible();
    await docs.remove('cv.doc');
    await docs.ensureUploaded(docs.cvButton, trainerFiles.cv, 'cv.pdf');
    await expect(docs.removeButton('cv.pdf')).toBeVisible();
  });

  test('TR-REG-007 | Verify rejection of unsupported document formats', { tag: '@creates-account' }, async () => {
    try {
      // Empty the CV slot so a rejection is observable, then try an unsupported CV (JPG).
      if (await docs.isUploaded('cv.pdf')) await docs.remove('cv.pdf');
      await docs.upload(docs.cvButton, trainerFiles.cvJpg);
      await page.waitForTimeout(SETTLE_MS);
      await expect(docs.removeButton('cv.jpg'), 'cv.jpg must be rejected as a CV').toBeHidden();

      // Unsupported certificate (DOC).
      await docs.upload(docs.certificateButton, trainerFiles.certificateDoc);
      await page.waitForTimeout(SETTLE_MS);
      await expect(docs.removeButton('certificate.doc'), 'certificate.doc must be rejected').toBeHidden();
    } finally {
      // Restore a valid CV for the next test.
      await docs.ensureUploaded(docs.cvButton, trainerFiles.cv, 'cv.pdf');
    }
  });

  test('TR-REG-003 | Verify mandatory documents validation in Step 2', { tag: '@creates-account' }, async () => {
    await docs.ensureUploaded(docs.cvButton, trainerFiles.cv, 'cv.pdf');
    await docs.ensureUploaded(docs.certificateButton, trainerFiles.certificate, 'certificate.pdf');
    await docs.ensureUploaded(docs.videoButton, trainerFiles.video, 'training-video.mp4', 60_000);

    // Each document is removed in turn and a submit is attempted. Video is last so it is not re-uploaded.
    const cases = [
      ['CV', 'cv.pdf', docs.cvButton, trainerFiles.cv],
      ['certificates', 'certificate.pdf', docs.certificateButton, trainerFiles.certificate],
      ['introduction video', 'training-video.mp4', docs.videoButton, trainerFiles.video],
    ];

    for (const [label, fileName, button, filePath] of cases) {
      await test.step(`Missing ${label}: registration cannot be submitted`, async () => {
        await docs.remove(fileName);
        await docs.trySubmit();
        await page.waitForTimeout(SETTLE_MS);
        await expect.soft(page, `Registration must not be submitted without the ${label}`).not.toHaveURL(/\/ar\/waiting/);
        await expect.soft(page).toHaveURL(/\/register\/trainer$/);
      });
      if (/\/ar\/waiting/.test(page.url())) break; // submitted unexpectedly; nothing more can run
      if (label !== 'introduction video') await docs.ensureUploaded(button, filePath, fileName);
    }
  });
});
