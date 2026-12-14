// Edge cases, registration: EDGE-001 … EDGE-008.
//
// The EDGE rows give only a scenario and an expected result (no preconditions or steps). The preconditions below are
// chosen by the implementer from the module context and recorded in each test (Q-AR-07). One new trainer account is
// registered once (beforeAll) and taken through the steps in order; every case is tagged @creates-account.
// EDGE-006 and EDGE-008 interrupt or delay the network, which needs approval on staging (Q-AR-02); both are Pending
// Decision with the full test written. The expected results are the sheet's, unchanged.
import fs from 'node:fs';
import { test, expect } from '../../../fixtures/index.js';
import { env, missingEnv } from '../../../config/env.js';
import { newRegistrationIdentity } from '../../../test-data/generators/identity.js';
import { registerNewAccount, selectRole } from '../../../flows/registration/registration.flow.js';
import { TRAINER_ROLE } from '../../../flows/registration/trainer.js';
import { TrainerProfileStepPage } from '../../../pages/trainer/TrainerProfileStepPage.js';
import { trainerProfile, trainerFiles } from '../../../test-data/trainer/profile.js';

const missing = missingEnv('OTP_CODE', 'REGISTER_PASSWORD');
const SETTLE_MS = 3000;
const API = /twenty\.namiprotoflio\.com\/api\//;

/** An in-memory upload for the file chooser. */
const memoryFile = (name, mimeType, buffer) => ({ name, mimeType, buffer });

test.describe('Edge cases: trainer registration', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(missing.length > 0, `Missing environment variables: ${missing.join(', ')}`);

  /** @type {import('@playwright/test').BrowserContext} */
  let context;
  /** @type {import('@playwright/test').Page} */
  let page;
  /** @type {TrainerProfileStepPage} */
  let profile;

  const valid = {
    photo: trainerFiles.photo,
    name: trainerProfile.fullName,
    country: trainerProfile.country,
    region: trainerProfile.region,
    city: trainerProfile.city,
  };

  /** Brings the page to the documents step, whichever step it is on now. */
  async function ensureDocsStep() {
    if (await profile.documents.cvButton.isVisible()) return;
    await profile.expectOpened();
    await profile.fill(valid);
    await profile.tryContinue();
    await profile.documents.expectOpened();
  }

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await registerNewAccount(page, env.baseUrl, newRegistrationIdentity());
    await selectRole(page, TRAINER_ROLE);
    profile = new TrainerProfileStepPage(page);
    await profile.expectOpened();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('EDGE-001 | Refresh page while completing profile data', { tag: '@creates-account' }, async () => {
    // Precondition chosen: Step 1 with the name typed. BA CONFIRMATION NEEDED: the form's save behavior (Q-PR-09).
    await profile.fullName.fill('Edge Refresh Name');
    await page.reload();
    await page.waitForTimeout(SETTLE_MS);
    // Entered data is retained or handled according to the form's save behavior without corruption.
    await expect(page).toHaveURL(/\/register\/trainer$|\/ar\/login|\/ar\/register/);
    if (await profile.fullName.isVisible()) {
      const value = await profile.fullName.inputValue();
      expect(['', 'Edge Refresh Name']).toContain(value);
    }
    await profile.expectOpened().catch(async () => {
      // The refresh ended the session: sign in again is outside this case; the account remains usable by later cases.
      throw new Error('The profile step was not restored after a refresh (the data was neither kept nor cleanly reset)');
    });
  });

  test('EDGE-007 | Change country/governorate repeatedly before submission', { tag: '@creates-account' }, async () => {
    await profile.expectOpened();
    const { location } = profile;
    await profile.fill({ country: valid.country, region: valid.region, city: valid.city });
    // Change the governorate repeatedly: pick another option each time.
    for (let i = 0; i < 3; i++) {
      const current = (await location.region.innerText()).trim();
      await location.region.click();
      const options = await page.locator('[role=option], [role=listbox] button, [role=listbox] li').allInnerTexts();
      const other = options.map((o) => o.trim()).find((o) => o && o !== current);
      test.skip(!other, 'The governorate dropdown offers no second option to switch to.');
      await page.getByText(other, { exact: true }).first().click();
      // Dependent location fields remain consistent and do not retain an invalid previous selection:
      // the city chosen for the old governorate is no longer shown.
      await expect(location.city).not.toContainText(valid.city);
    }
    // Restore a valid selection for the next cases.
    await profile.fill({ region: valid.region, city: valid.city });
  });

  test('EDGE-002 | Navigate Back/Forward during profile completion', { tag: '@creates-account' }, async () => {
    await profile.fullName.fill(valid.name);
    await profile.fill({ photo: valid.photo, country: valid.country, region: valid.region, city: valid.city });
    await profile.tryContinue();
    await profile.documents.expectOpened();
    await page.goBack();
    await page.waitForTimeout(SETTLE_MS);
    await page.goForward();
    await page.waitForTimeout(SETTLE_MS);
    // Previously entered data and the current step remain consistent: exactly one step is showing, and when it is
    // Step 1 the name is still there.
    const onDocs = await profile.documents.cvButton.isVisible();
    const onProfile = await profile.fullName.isVisible();
    expect(onDocs !== onProfile, 'Exactly one registration step must be shown').toBe(true);
    if (onProfile) await expect(profile.fullName).toHaveValue(valid.name);
    await ensureDocsStep();
  });

  test('EDGE-003 | Upload corrupted, empty, or unsupported file with a valid extension', { tag: '@creates-account' }, async () => {
    await ensureDocsStep();
    const { documents: docs } = profile;
    const files = [
      memoryFile('empty.pdf', 'application/pdf', Buffer.alloc(0)),
      memoryFile('corrupted.pdf', 'application/pdf', Buffer.from('not a pdf, random bytes \u0000\u0001\u0002 garbage')),
      memoryFile('text-as.pdf', 'application/pdf', Buffer.from('plain text file saved with a pdf extension')),
    ];
    for (const file of files) {
      await docs.upload(docs.cvButton, file);
      await page.waitForTimeout(SETTLE_MS);
      // The file is rejected with a clear validation message: it is not listed as uploaded.
      await expect(docs.removeButton(file.name), `${file.name} must be rejected`).toBeHidden();
    }
  });

  test('EDGE-004 | Upload a file whose actual content type differs from its extension', { tag: '@creates-account' }, async () => {
    await ensureDocsStep();
    const { documents: docs } = profile;
    // A real PNG image stored under a .pdf name.
    const png = memoryFile('image-as.pdf', 'application/pdf', fs.readFileSync(trainerFiles.photo));
    await docs.upload(docs.cvButton, png);
    await page.waitForTimeout(SETTLE_MS);
    // The invalid file is rejected.
    await expect(docs.removeButton(png.name)).toBeHidden();
  });

  test('EDGE-005 | Upload the same certificate/file more than once', { tag: '@creates-account' }, async () => {
    // Pending Decision: "duplicate handling follows the platform rules" without stating them (Q-VR-02). Implemented:
    // the same certificate chosen twice never shows two identical entries.
    await ensureDocsStep();
    const { documents: docs } = profile;
    await docs.ensureUploaded(docs.certificateButton, trainerFiles.certificate, 'certificate.pdf');
    await docs.upload(docs.certificateButton, trainerFiles.certificate);
    await page.waitForTimeout(SETTLE_MS);
    expect(await docs.removeButton('certificate.pdf').count(), 'No unintended duplication').toBeLessThanOrEqual(1);
  });

  test('EDGE-006 | Interrupt file upload or lose connection during upload', { tag: '@creates-account' }, async () => {
    // Pending Decision: connection loss on staging needs approval (Q-AR-02). Implemented: the connection is cut while
    // the video uploads, and no incomplete file is treated as uploaded.
    await ensureDocsStep();
    const { documents: docs } = profile;
    if (await docs.isUploaded('training-video.mp4')) await docs.remove('training-video.mp4');
    const chooser = page.waitForEvent('filechooser');
    await docs.videoButton.click();
    (await chooser).setFiles(trainerFiles.video);
    await context.setOffline(true);
    await page.waitForTimeout(SETTLE_MS);
    await context.setOffline(false);
    await page.waitForTimeout(SETTLE_MS);
    // An interrupted upload is never shown as a successful upload unless it actually completed after reconnecting.
    const listed = await docs.removeButton('training-video.mp4').isVisible();
    if (listed) await expect(docs.createAccountButton).toBeEnabled();
    else await expect(docs.createAccountButton).toBeDisabled();
  });

  test('EDGE-008 | Submit profile after changing data while an earlier submission is still processing', { tag: '@creates-account' }, async () => {
    // Pending Decision: request delay on staging needs approval (Q-AR-02). Implemented: the final submit is slowed and
    // pressed twice; at most one write request leaves the browser.
    await ensureDocsStep();
    const { documents: docs } = profile;
    await docs.ensureUploaded(docs.cvButton, trainerFiles.cv, 'cv.pdf');
    await docs.ensureUploaded(docs.certificateButton, trainerFiles.certificate, 'certificate.pdf');
    await docs.ensureUploaded(docs.videoButton, trainerFiles.video, 'training-video.mp4', 60_000);
    const writes = [];
    page.on('request', (r) => { if (API.test(r.url()) && r.method() === 'POST') writes.push(r.url()); });
    await page.route(API, async (route) => { await new Promise((resolve) => setTimeout(resolve, 3000)); await route.continue(); });
    await docs.createAccountButton.click();
    await docs.createAccountButton.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(8000);
    // No duplicate or conflicting submissions are created.
    expect(writes.length, 'The submit must send at most one write request').toBeLessThanOrEqual(1);
  });
});
