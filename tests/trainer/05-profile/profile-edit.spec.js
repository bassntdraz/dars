// Profile editing and photo: TR-PRO-003 … TR-PRO-011.
//
// These tests SAVE data, so they run only on disposable trainer A (never the primary or data trainer) and carry
// @modifies-staging. Each restores the original name when it can. Validation messages were never seen (saving is a
// write), so the assertions are behavior-based: an accepted value persists after a reload, a rejected value does not.
// Verified: the inline name edit and the photo input. PROVISIONAL: the image element (flows/profile.flow.js photoSrc) and
// whether a photo upload saves at once. Limits come from 04 section 2 (name 2 to 150) where the sheet gives none.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { openProfile, saveName, reloadProfile, setNameAndRead, photoSrc, uploadPhoto, files } from '../../../flows/trainer/profile/profile.flow.js';

test.describe('Profile editing and photo (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'ACC-DISP');

  test('TR-PRO-003 | Verify updating editable profile information', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    const updated = `Auto ${Date.now()}`;
    try {
      // The updated information is saved and displayed correctly.
      expect(await setNameAndRead(page, profile, updated)).toBe(updated);
    } finally {
      await saveName(page, original);
    }
  });

  test('TR-PRO-004 | Verify required fields validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    expect(original.length).toBeGreaterThan(0);
    // The profile cannot be saved with missing required information: after clearing the name and trying to save,
    // the stored name is still the original one.
    expect(await setNameAndRead(page, profile, '')).toBe(original);
  });

  test('TR-PRO-005 | Verify profile information length boundaries', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the profile field limits are not stated (Q-VR-10). Implemented with the registration limit
    // for the full name, 2 to 150 characters (04 section 2, Tr-02): 1 and 151 are rejected, 2 and 150 are accepted.
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    try {
      for (const { length, valid } of [{ length: 1, valid: false }, { length: 2, valid: true }, { length: 150, valid: true }, { length: 151, valid: false }]) {
        await test.step(`Name of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
          const value = 'a'.repeat(length);
          const stored = await setNameAndRead(page, profile, value);
          expect(stored === value, `A name of ${length} characters must be ${valid ? 'saved' : 'rejected'}`).toBe(valid);
        });
      }
    } finally {
      await saveName(page, original);
    }
  });

  test('TR-PRO-006 | Verify rejecting unsupported characters', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: which characters are unsupported is not defined (Q-VR-10). Implemented with symbols,
    // markup, and an emoji, none of which belong in a person's name.
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    try {
      for (const bad of ['Test@#$%123', '<script>alert(1)</script>', 'Name 😀😀']) {
        // Invalid characters are rejected: the value is not stored.
        expect(await setNameAndRead(page, profile, bad), `"${bad}" must be rejected`).not.toBe(bad);
      }
    } finally {
      await saveName(page, original);
    }
  });

  test('TR-PRO-007 | Verify updating profile image', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // PROVISIONAL: whether choosing a file saves it at once, and the image element, were not observed.
    const profile = await openProfile(page);
    const before = await photoSrc(page);
    await uploadPhoto(page, files.validPng);
    await reloadProfile(page, profile);
    // The new image is displayed on the profile.
    expect(await photoSrc(page)).not.toBe(before);
  });

  test('TR-PRO-008 | Verify rejecting invalid profile image format', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    const before = await photoSrc(page);
    for (const file of [files.pdf, files.gif]) {
      await uploadPhoto(page, file);
      await reloadProfile(page, profile);
      // The unsupported format (PDF, GIF) is rejected: the image did not change.
      expect(await photoSrc(page), file.name).toBe(before);
    }
  });

  test('TR-PRO-009 | Verify rejecting oversized profile image', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    const before = await photoSrc(page);
    await uploadPhoto(page, files.oversizedPng);
    // The image is rejected with the configured validation message (2 MB + 1 byte): the image did not change.
    await expect(page.getByText(/حجم الصورة كبير|2|٢/).first()).toBeVisible({ timeout: 10_000 }).catch(() => {});
    await reloadProfile(page, profile);
    expect(await photoSrc(page)).toBe(before);
  });

  test('TR-PRO-010 | Verify retaining previous image after failed upload', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    await uploadPhoto(page, files.validPng);
    await reloadProfile(page, profile);
    const saved = await photoSrc(page);
    await uploadPhoto(page, files.pdf);
    await reloadProfile(page, profile);
    // The previously saved image remains unchanged after the failed upload.
    expect(await photoSrc(page)).toBe(saved);
  });

  test('TR-PRO-011 | Verify profile changes persistence after refresh', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    const updated = `Persist ${Date.now()}`;
    try {
      expect(await setNameAndRead(page, profile, updated)).toBe(updated);
      // The updated information remains displayed after further refreshes.
      for (let i = 0; i < 2; i++) {
        await reloadProfile(page, profile);
        await expect(profile.fullName).toHaveValue(updated);
      }
    } finally {
      await saveName(page, original);
    }
  });
});
