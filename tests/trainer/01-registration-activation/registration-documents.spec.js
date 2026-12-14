// Trainer registration, Step 2 documents: TR-REG-006 and TR-REG-008.
//
// One new account is registered once (beforeAll) and taken to Step 2. Both cases create a staging account (tagged
// @creates-account); neither submits a registration. CONFLICTS B-01: the sheet says certificates allow 5 MB per file
// but the live site shows 2 MB. The sheet's expected results are used unchanged, so a mismatch is reported as a bug
// candidate (Pending Decision, Q-VR-02). Boundary files are generated in memory, so no large file is stored.
import { test, expect } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount, selectRole } from '../../../flows/registration/registration.flow.js';
import { TRAINER_ROLE } from '../../../flows/registration/trainer.js';
import { TrainerProfileStepPage } from '../../../pages/trainer/TrainerProfileStepPage.js';
import { trainerProfile, trainerFiles } from '../../../test-data/trainer/profile.js';

const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');
const MB = 1024 * 1024;
const SETTLE_MS = 3000;

/** An in-memory PDF of EXACTLY `bytes` bytes (valid header and trailer, padded with spaces). */
function pdfOfSize(name, bytes) {
  const head = Buffer.from('%PDF-1.4\n');
  const tail = Buffer.from('\n%%EOF');
  const filler = Buffer.alloc(bytes - head.length - tail.length, 0x20);
  return { name, mimeType: 'application/pdf', buffer: Buffer.concat([head, filler, tail]) };
}

test.describe('Trainer registration: Step 2 documents', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

  /** @type {import('@playwright/test').BrowserContext} */
  let context;
  /** @type {import('@playwright/test').Page} */
  let page;
  /** @type {import('../../../pages/trainer/TrainerDocumentsStepPage.js').TrainerDocumentsStepPage} */
  let docs;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await registerNewAccount(page, env.baseUrl, newRegistrationIdentity());
    await selectRole(page, TRAINER_ROLE);
    const profile = new TrainerProfileStepPage(page);
    await profile.expectOpened();
    await profile.fill({
      photo: trainerFiles.photo,
      name: trainerProfile.fullName,
      country: trainerProfile.country,
      region: trainerProfile.region,
      city: trainerProfile.city,
    });
    await profile.tryContinue();
    docs = profile.documents;
    await docs.expectOpened();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('TR-REG-006 | Verify certificate upload with multiple supported files', { tag: '@creates-account' }, async () => {
    // Pending Decision: the "maximum of 5MB per file" part conflicts with the live 2 MB limit (B-01, Q-VR-02) and is
    // covered by TR-REG-008. Implemented: a PDF, a JPG, and a PNG are each accepted and listed.
    const certificates = [
      [trainerFiles.certificate, 'certificate.pdf'],
      [trainerFiles.cvJpg, 'cv.jpg'],
      [trainerFiles.photo, 'profile-photo.png'],
    ];
    for (const [file, name] of certificates) {
      await docs.ensureUploaded(docs.certificateButton, file, name);
      await expect(docs.removeButton(name), `${name} must be accepted as a certificate`).toBeVisible();
    }
    // Each uploaded certificate is processed: all three stay listed together.
    for (const [, name] of certificates) await expect(docs.removeButton(name)).toBeVisible();
  });

  test('TR-REG-008 | Verify document size limit', { tag: '@creates-account' }, async () => {
    // Pending Decision: 5 MB (sheet) versus 2 MB certificates on the live site (B-01, Q-VR-02). The sheet's result is
    // asserted unchanged: exactly 5 MB is accepted, 5 MB + 1 byte is rejected.
    for (const [label, button, prefix] of [
      ['CV', docs.cvButton, 'size-cv'],
      ['certificate', docs.certificateButton, 'size-cert'],
    ]) {
      const exact = pdfOfSize(`${prefix}-5mb.pdf`, 5 * MB);
      await docs.upload(button, exact);
      await expect(docs.removeButton(exact.name), `${label}: a file of exactly 5 MB must be accepted`).toBeVisible({ timeout: 60_000 });
      await docs.remove(exact.name);

      const over = pdfOfSize(`${prefix}-over.pdf`, 5 * MB + 1);
      await docs.upload(button, over);
      await page.waitForTimeout(SETTLE_MS);
      await expect(docs.removeButton(over.name), `${label}: a file of 5 MB + 1 byte must be rejected`).toBeHidden();
    }
  });
});
