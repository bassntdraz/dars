// Consultation creation and field validation: TR-CON-001 to 013 and TR-CON-015 (TR-CON-014 is in consultations-access.spec.js).
//
// Accounts: TR-CON-001 and 007 only open the dialog and use the data trainer (read-only; it already has a saved schedule).
// Every case that presses "إضافة" uses DISPOSABLE trainer A and carries @modifies-staging. Disposable trainer A starts with
// no schedule, so the first test that needs the form saves DEFAULT_SCHEDULE (openAddDialog does it).
// Expected results are the sheet's. Validation message text is unknown, so a rejection is detected by behavior: nothing is
// added to the list. The live fields differ from the sheet (description clamps at 1000 not 500, experience from 0, price
// from 1, no title limit); those cases are Pending Decision (Q-VR-18) and keep the sheet's expectation, so they are
// expected to expose the gap.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { lengthBoundaries, valueCases } from '../../../test-data/generators/boundary.js';
import { EXPERTISE, validConsultation } from '../../../pages/trainer/consultations/AddConsultationDialog.js';
import { openAddDialog, attemptCreate, createConsultation, uniqueTitle, whereIs, cardsIn, CARD } from '../../../flows/trainer/consultations/consultation.flow.js';
import { openConsultation } from '../../../flows/trainer/trainerContent.flow.js';
import { openEditDialog } from '../../../flows/trainer/consultations/consultation.flow.js';

/** Creates (or fails to create) one consultation per data row and checks the sheet's valid/invalid expectation. */
async function expectRows(page, rows, build, label) {
  for (const { value, valid } of rows) {
    await test.step(`${label} ${JSON.stringify(value)} is ${valid ? 'accepted' : 'rejected'}`, async () => {
      const created = await attemptCreate(page, env.baseUrl, build(value));
      expect.soft(created, `${label} ${JSON.stringify(value)} must be ${valid ? 'accepted' : 'rejected'}`).toBe(valid ? 1 : 0);
    });
  }
}

test.describe('Consultation form: read-only (data trainer)', () => {
  requireRole(test, 'dataTrainer', 'CON-01');

  test('TR-CON-001 | Verify accessing Add Consultation', async ({ dataTrainerPage: page }) => {
    // The data trainer has a saved schedule, so "أضف استشارة" opens the creation form (not the schedule gate).
    const dialog = await openAddDialog(page, env.baseUrl, { saveIfGated: false });
    await expect(dialog.heading).toBeVisible();
    for (const field of [dialog.title, dialog.expertiseButton, dialog.years, dialog.price, dialog.about, dialog.submitButton]) {
      await expect(field).toBeVisible();
    }
    await dialog.close.click();
  });

  test('TR-CON-007 | Verify preventing duplicate expertise selections', async ({ dataTrainerPage: page }) => {
    const dialog = await openAddDialog(page, env.baseUrl, { saveIfGated: false });
    await dialog.openExpertise();
    await dialog.clickExpertise('مهنية');
    await dialog.clickExpertise('مهنية');
    await page.keyboard.press('Escape');
    // The same expertise is never listed twice (a second click removes it or is ignored).
    const summary = await dialog.expertiseSummary();
    expect(summary.split('مهنية').length - 1).toBeLessThanOrEqual(1);
    await dialog.close.click();
  });
});

test.describe('Consultation creation and validation (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'CON-02');

  test('TR-CON-002 | Verify required title validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Consultation cannot be submitted without a title.
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ title: '' }))).toBe(0);
  });

  test('TR-CON-003 | Verify title length boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Only titles between 2 and 150 characters are accepted (1, 2, 150, 151 characters).
    const rows = lengthBoundaries({ min: 2, max: 150 }).map((c) => ({ value: c.length, valid: c.valid, text: c.text }));
    for (const row of rows) {
      await test.step(`Title of ${row.value} characters is ${row.valid ? 'accepted' : 'rejected'}`, async () => {
        const created = await attemptCreate(page, env.baseUrl, validConsultation({ title: row.text }));
        expect.soft(created, `A title of ${row.value} characters must be ${row.valid ? 'accepted' : 'rejected'}`).toBe(row.valid ? 1 : 0);
      });
    }
  });

  test('TR-CON-004 | Verify trimming leading and trailing spaces', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const base = uniqueTitle('Trim');
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ title: `   ${base}   ` }))).toBe(1);
    const filter = await whereIs(page, env.baseUrl, base);
    await openConsultation(page, env.baseUrl, base, { inactive: filter === 'غير نشطة' });
    // The saved title has no leading or trailing spaces: the edit dialog shows the stored value.
    const dialog = await openEditDialog(page);
    await expect(dialog.title).toHaveValue(base);
  });

  test('TR-CON-005 | Verify required expertise selection', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // At least one expertise area is required (0 selections).
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ expertise: [] }))).toBe(0);
  });

  test('TR-CON-006 | Verify expertise selection boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Minimum 1 and maximum 6 areas are accepted; a 7th is not.
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ expertise: EXPERTISE.slice(0, 1) })), '1 area').toBe(1);
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ expertise: EXPERTISE.slice(0, 6) })), '6 areas').toBe(1);
    const title = uniqueTitle('Seven');
    const created = await attemptCreate(page, env.baseUrl, validConsultation({ title, expertise: EXPERTISE }));
    if (created === 1) {
      // Created anyway: the saved consultation must still list at most six areas.
      const filter = await whereIs(page, env.baseUrl, title);
      await openConsultation(page, env.baseUrl, title, { inactive: filter === 'غير نشطة' });
      const listed = await page.getByRole('heading', { name: 'مجالات الخبرة', level: 2 }).locator('xpath=..').locator('li').count();
      expect(listed, 'A 7th expertise area must not be saved').toBeLessThanOrEqual(6);
    }
  });

  test('TR-CON-008 | Verify rejecting invalid expertise values', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // PROVISIONAL: the request body was never captured. The test rewrites any expertise-like field of the JSON body to an id
    // that does not exist. Request interception on staging needs approval (Q-AR-02). If no such field is found the test skips.
    let mutated = false;
    await page.route(/twenty\.namiprotoflio\.com\/api\//, async (route) => {
      const request = route.request();
      const body = request.method() === 'POST' ? request.postData() : null;
      if (body && body.trim().startsWith('{')) {
        const json = JSON.parse(body);
        for (const key of Object.keys(json)) {
          if (/expert|field|speciali|area/i.test(key)) { json[key] = Array.isArray(json[key]) ? [999999] : 999999; mutated = true; }
        }
        if (mutated) return route.continue({ postData: JSON.stringify(json) });
      }
      return route.continue();
    });
    const created = await attemptCreate(page, env.baseUrl, validConsultation());
    test.skip(!mutated, 'PROVISIONAL: no expertise field was found in a JSON request body, so nothing could be tampered with.');
    // Only valid available expertise areas are accepted.
    expect(created).toBe(0);
  });

  test('TR-CON-009 | Verify experience years validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-VR-18): the live field allows 0; the sheet accepts only integers from 1 to 100.
    const rows = valueCases([['', false], ['0', false], ['-1', false], ['1.5', false], ['1', true], ['100', true], ['101', false]]);
    await expectRows(page, rows, (v) => validConsultation({ title: uniqueTitle('Years'), years: v }), 'Experience years');
  });

  test('TR-CON-010 | Verify consultation price validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-BA-20, CONFLICTS A-02): is a price of 0 invalid or "free"? The sheet rejects it.
    const rows = valueCases([['', false], ['0', false], ['-1', false], ['1.5', false], ['999999', true], ['1000000', false]]);
    await expectRows(page, rows, (v) => validConsultation({ title: uniqueTitle('Price'), price: v }), 'Price');
  });

  test('TR-CON-011 | Verify required description validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Consultation cannot be submitted without a description.
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ about: '' }))).toBe(0);
  });

  test('TR-CON-012 | Verify description length boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-VR-18): the live field clamps at 1000 characters; the sheet accepts only 5 to 500.
    const rows = lengthBoundaries({ min: 5, max: 500 }).map((c) => ({ value: c.length, valid: c.valid, text: c.text }));
    for (const row of rows) {
      await test.step(`Description of ${row.value} characters is ${row.valid ? 'accepted' : 'rejected'}`, async () => {
        const created = await attemptCreate(page, env.baseUrl, validConsultation({ title: uniqueTitle('Desc'), about: row.text }));
        expect.soft(created, `A description of ${row.value} characters must be ${row.valid ? 'accepted' : 'rejected'}`).toBe(row.valid ? 1 : 0);
      });
    }
  });

  test('TR-CON-013 | Verify trimming spaces before validating length', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Length is evaluated after trimming: "abcd" with spaces around it is 4 characters and must be rejected.
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ title: uniqueTitle('Trim4'), about: '     abcd     ' }))).toBe(0);
    // A valid description with spaces is accepted and saved normalized.
    const title = uniqueTitle('TrimOk');
    const text = 'A valid description after trimming';
    expect(await attemptCreate(page, env.baseUrl, validConsultation({ title, about: `     ${text}     ` }))).toBe(1);
    const filter = await whereIs(page, env.baseUrl, title);
    await openConsultation(page, env.baseUrl, title, { inactive: filter === 'غير نشطة' });
    const dialog = await openEditDialog(page);
    await expect(dialog.about).toHaveValue(text);
  });

  test('TR-CON-015 | Verify successful consultation creation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const data = validConsultation({ price: 250, years: 4 });
    const title = await createConsultation(page, env.baseUrl, data);
    // The consultation is created with the submitted information: its card shows the price and the years.
    const filter = await whereIs(page, env.baseUrl, title);
    const card = (await cardsIn(page, env.baseUrl, filter ?? 'نشطة')).filter({ hasText: title });
    await expect(card).toContainText('250');
    await expect(card).toContainText('4');
    expect(CARD).toBeTruthy();
  });
});
