// Course creation, Step 2 validation: TR-CRS-019 (lecture count) and TR-CRS-020 (total duration).
//
// Each case is data-driven. Each row opens a FRESH wizard, sets the value, clicks "التالي" once, and
// checks whether Step 2 advanced. Nothing is saved, submitted, or published.
//
// Expected results come from the sheet, unchanged:
//   TR-CRS-019: only positive integers are accepted for lecture count.
//   TR-CRS-020: only integers from 5 are accepted for total duration.
// On the live site (inspected 2026-11-09), some values are NOT rejected as the sheet requires:
//   lecture count 0, -1, 1.5 advance; duration 4 and 5.5 advance. These are application bugs. The
//   expectations stay as the sheet states, so these rows are expected to FAIL until fixed.
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openEducationalStep2 } from '../../../flows/trainer/courses/courses.flow.js';
import { lectureCountCases, totalDurationCases } from '../../../test-data/trainer/courses.js';

test.describe('Trainer courses: Add Course Step 2 numeric validation', () => {
  requireApprovedTrainer(test);

  test('TR-CRS-019 | Verify lecture count required and positive integer validation', async ({ approvedTrainerPage: page }) => {
    for (const { value, valid } of lectureCountCases) {
      const label = value === '' ? '(empty)' : value;
      await test.step(`Lecture count ${label} is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const { step2 } = await openEducationalStep2(page, env.baseUrl);
        await step2.chooseRequiredDefaults(page);
        await step2.fillNumbers({ lectures: value, duration: '5', price: '100' });
        const advanced = await step2.clickNextAndCheckAdvanced();
        if (valid) {
          expect.soft(advanced, `Lecture count "${label}" must be accepted`).toBe(true);
        } else {
          expect.soft(advanced, `Lecture count "${label}" must be rejected`).toBe(false);
          expect.soft(await step2.invalidCount(), `Lecture count "${label}" must be flagged`).toBeGreaterThan(0);
        }
      });
    }
  });

  test('TR-CRS-020 | Verify total duration boundary validation', async ({ approvedTrainerPage: page }) => {
    for (const { value, valid } of totalDurationCases) {
      await test.step(`Duration ${value} is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const { step2 } = await openEducationalStep2(page, env.baseUrl);
        await step2.chooseRequiredDefaults(page);
        await step2.fillNumbers({ lectures: '1', duration: value, price: '100' });
        const advanced = await step2.clickNextAndCheckAdvanced();
        if (valid) {
          expect.soft(advanced, `Duration ${value} must be accepted`).toBe(true);
        } else {
          expect.soft(advanced, `Duration ${value} must be rejected`).toBe(false);
          expect.soft(await step2.invalidCount(), `Duration ${value} must be flagged`).toBeGreaterThan(0);
        }
      });
    }
  });
});
