// Trainer service settings: TR-SET-001 … TR-SET-007.
//
// PROVISIONAL: no Service Settings screen was found (Q-PR-02): it is not in the sidebar, and Settings lists only
// Profile, Wallet, Bank accounts, Contact us, FAQ, Privacy, and Terms. Each test tries the likely routes and skips with
// that reason when none shows a matching heading. Once Product gives the route, only SETTINGS_PATHS changes.
// Commission, fine, and editable-setting definitions are open (Q-BA-04, Q-BA-08); where a value must be compared with
// an admin configuration, the test asserts the display only and says so.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openScreenOrSkip } from '../../../flows/trainer/provisionalScreen.flow.js';

const SETTINGS_PATHS = ['/ar/trainer/service-settings', '/ar/trainer/settings/service', '/ar/trainer/services'];
const HEADING = /إعدادات الخدمة|إعدادات الخدمات|الخدمات/;

const open = (page) => openScreenOrSkip(page, env.baseUrl, { paths: SETTINGS_PATHS, heading: HEADING, question: 'Q-PR-02', test });

test.describe('Service settings: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'SET-01');

  test('TR-SET-001 | Verify service settings access', async ({ dataTrainerPage: page }) => {
    const heading = await open(page);
    // The available trainer service settings are displayed.
    await expect(heading).toBeVisible();
    await expect(page.locator('main')).not.toHaveText(/^\s*$/);
  });

  test('TR-SET-002 | Verify course commission display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the configured commission is an admin value (Q-BA-04). Implemented: a course commission
    // row shows a percentage. Comparing it with the admin configuration needs the admin account (ADM-01).
    await open(page);
    const row = page.locator('main').getByText(/عمولة (الكورس|الكورسات)/).first().locator('xpath=ancestor::*[self::li or self::div][1]');
    await expect(row).toContainText(/\d+(\.\d+)?\s*%/);
  });

  test('TR-SET-003 | Verify consultation commission display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: same as TR-SET-002 (Q-BA-04).
    await open(page);
    const row = page.locator('main').getByText(/عمولة (الاستشارة|الاستشارات)/).first().locator('xpath=ancestor::*[self::li or self::div][1]');
    await expect(row).toContainText(/\d+(\.\d+)?\s*%/);
  });

  test('TR-SET-004 | Verify consultation fines and penalties display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: fine amounts and windows are not defined (Q-BA-08). Implemented: a fines row shows a value.
    await open(page);
    const row = page.locator('main').getByText(/غرامة|غرامات|جزاءات/).first().locator('xpath=ancestor::*[self::li or self::div][1]');
    await expect(row).toContainText(/\d/);
  });

  test('TR-SET-007 | Verify settings authorization', async ({ dataTrainerPage: page }) => {
    // The trainer cannot change settings that are not editable by the trainer: no enabled input sits next to a
    // commission or fine label. Read-only: nothing is typed or saved.
    await open(page);
    for (const label of [/عمولة/, /غرامة|غرامات|جزاءات/]) {
      const rows = page.locator('main').getByText(label);
      for (let i = 0; i < await rows.count(); i++) {
        const container = rows.nth(i).locator('xpath=ancestor::*[self::li or self::div][1]');
        await expect(container.locator('input:not([disabled]):not([readonly]), textarea:not([disabled])')).toHaveCount(0);
      }
    }
  });
});

test.describe('Service settings: disposable trainer A (changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'SET-01');

  test('TR-SET-005 | Verify settings persistence', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Needs an editable setting (SET-01). Updates the first editable field, saves, reloads, and checks the value.
    await open(page);
    const field = page.locator('main input:not([disabled]):not([readonly])').first();
    test.skip((await field.count()) === 0, 'Needs DATA SET-01: an editable service setting for the trainer.');
    const type = await field.getAttribute('type');
    const value = type === 'number' ? '7' : 'Automation value';
    await field.fill(value);
    await page.getByRole('button', { name: /حفظ|تأكيد/ }).first().click();
    await page.reload();
    // The saved value remains displayed correctly.
    await expect(page.locator('main input:not([disabled]):not([readonly])').first()).toHaveValue(value);
  });

  test('TR-SET-006 | Verify settings validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the approved validation rules for these fields are not defined (Q-VR-01). Implemented:
    // a negative number is not saved. Needs an editable number setting (SET-01).
    await open(page);
    const field = page.locator('main input[type=number]:not([disabled]):not([readonly])').first();
    test.skip((await field.count()) === 0, 'Needs DATA SET-01: an editable numeric service setting.');
    const before = await field.inputValue();
    await field.fill('-1');
    await page.getByRole('button', { name: /حفظ|تأكيد/ }).first().click();
    await page.reload();
    // Invalid values are rejected: after a reload the old value is still shown.
    await expect(page.locator('main input[type=number]:not([disabled]):not([readonly])').first()).toHaveValue(before);
  });
});
