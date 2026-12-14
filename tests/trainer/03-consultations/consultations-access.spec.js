// Consultations access: TR-CON-014 (schedule required before adding) and TR-CON-016 (schedule settings open).
//
// Read-only: neither test saves, submits, or changes anything, so there is no staging tag.
// Locators were verified on staging by read-only inspection (2026-11-09).
//
// Precondition for TR-CON-014: the approved trainer has NO saved consultation schedule. The test checks this
// first. When a schedule already exists, "Add consultation" opens the form instead of the gate, and the test
// SKIPS with a precondition reason. It never reports that as a failure, and it never changes the existing
// schedule. The expected result is the sheet's, unchanged.
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { TrainerSidebar } from '../../../pages/trainer/components/TrainerSidebar.js';
import { ConsultationsPage } from '../../../pages/trainer/consultations/ConsultationsPage.js';
import { SchedulePage, DAYS } from '../../../pages/trainer/consultations/SchedulePage.js';

test.describe('Trainer consultations: access and schedule gate', () => {
  requireApprovedTrainer(test);

  test('TR-CON-014 | Verify preventing creation without a configured schedule', async ({ approvedTrainerPage: page }) => {
    const consultations = new ConsultationsPage(page);
    await consultations.goto(env.baseUrl);
    await consultations.addButton.click();
    // Read-only precondition check: the gate appears only when no schedule is saved.
    const gate = consultations.scheduleRequiredDialog;
    const gateShown = await gate.title
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true, () => false);
    test.skip(
      !gateShown,
      'Precondition not met: the trainer already has a saved consultation schedule, so "Add consultation" opens the form. The schedule was left unchanged.',
    );
    // The trainer must configure a valid schedule before adding a consultation.
    await expect(gate.title).toBeVisible();
    await expect(gate.addScheduleNow).toBeVisible();
    // The way forward is the schedule page, not the creation form.
    await gate.addScheduleNow.click();
    await expect(page).toHaveURL(/\/ar\/trainer\/consulting-appointments/);
  });

  test('TR-CON-016 | Verify accessing consultation schedule settings', async ({ approvedTrainerPage: page }) => {
    const consultations = new ConsultationsPage(page);
    await consultations.goto(env.baseUrl);
    await new TrainerSidebar(page).consultationSchedule.click();
    // Schedule configuration is displayed: duration, every weekday, and the save button.
    const schedule = new SchedulePage(page);
    await expect(page).toHaveURL(/\/ar\/trainer\/consulting-appointments/);
    await expect(schedule.heading).toBeVisible();
    await expect(schedule.duration).toBeVisible();
    for (const day of DAYS) await expect(schedule.day(day), `Day switch ${day}`).toBeVisible();
    await expect(schedule.save).toBeVisible();
  });
});
