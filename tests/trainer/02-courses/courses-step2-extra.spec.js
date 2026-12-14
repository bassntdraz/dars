// Course creation, Step 2 (المميزات): TR-CRS-015, 016, 017, 018, 021.
//
// Each data row opens a FRESH wizard (Step 1 with the fixtures, then Next), sets one value, presses "التالي" once, and
// checks whether the wizard advanced to Step 3. All of it is client-side except TR-CRS-018, which creates a course (a
// staging change, @modifies-staging) so that the custom topic can be checked after saving. Everything runs on disposable
// trainer A. Expected results come from the sheet, unchanged.
//
// Observed on staging (INSPECTION-courses.md): requirements and outcomes have no maxlength; a 501-character text kept in
// full and in one run advanced to Step 3 (bug candidate, not confirmed). The topics control is a free-text combobox
// ("ماذا سنتعلم"); confirming a custom topic with Enter is PROVISIONAL.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openEducationalStep2 } from '../../../flows/trainer/courses/courses.flow.js';
import { addTopic, createCourse, uniqueTitle } from '../../../flows/trainer/courses/courseCreate.flow.js';
import { CourseStep3Page } from '../../../pages/trainer/courses/CourseStep3Page.js';
import { openCourse } from '../../../flows/trainer/trainerContent.flow.js';
import { longTextCases, learningTopicCountCases } from '../../../test-data/trainer/courses.js';

/** Presses Next on Step 2 and reports whether Step 3 opened. */
async function advances(page, step2) {
  await step2.next.click();
  return new CourseStep3Page(page, step2.dialog).isOpen(5000);
}

test.describe('Course creation Step 2 (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  for (const field of [
    { name: 'TR-CRS-015 | Verify maximum requirements length', locator: (s) => s.requirements, label: 'Requirements' },
    { name: 'TR-CRS-016 | Verify maximum learning outcomes length', locator: (s) => s.outcomes, label: 'Learning outcomes' },
  ]) {
    test(field.name, async ({ disposableTrainerAPage: page }) => {
      // Text up to 500 characters is accepted; longer text is rejected. Expected to expose the bug candidate at 501.
      for (const { length, text, valid } of longTextCases) {
        await test.step(`${field.label} of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
          const { step2 } = await openEducationalStep2(page, env.baseUrl);
          await step2.chooseRequiredDefaults(page);
          await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
          await field.locator(step2).fill(text);
          expect.soft(await advances(page, step2), `${field.label} of ${length} characters must be ${valid ? 'accepted' : 'rejected'}`).toBe(valid);
        });
      }
    });
  }

  test('TR-CRS-017 | Verify learning topics selection boundaries', async ({ disposableTrainerAPage: page }) => {
    // At least 1 and at most 20 valid topics are accepted. Topics are typed as custom topics (PROVISIONAL control).
    // The 21st is rejected either by not being added or by blocking "التالي".
    for (const { value: count, valid } of learningTopicCountCases) {
      await test.step(`${count} topics ${valid ? 'accepted' : 'rejected'}`, async () => {
        const { step2 } = await openEducationalStep2(page, env.baseUrl);
        await step2.specialty.click();
        await page.getByRole('option', { name: 'تخصص هندسي', exact: true }).click();
        for (let i = 1; i <= count; i++) await addTopic(step2, `Automation topic ${i}`);
        await step2.fillNumbers({ lectures: '1', duration: '5', price: '100' });
        const chips = await step2.dialog.getByRole('button', { name: /✕$/ }).count();
        const advanced = await advances(page, step2);
        if (valid) expect.soft(advanced, `${count} topics must be accepted`).toBe(true);
        else expect.soft(!advanced || chips <= 20, `${count} topics must be rejected`).toBe(true);
      });
    }
  });

  test('TR-CRS-021 | Verify course price validation', async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet rejects a price of 0, but a client note says 0 is shown as free (CONFLICTS A-02,
    // Q-BA-20). The sheet's expectation is asserted: positive integers up to 6 digits are accepted.
    const cases = [['', false], ['0', false], ['-1', false], ['1.5', false], ['999999', true], ['1000000', false]];
    for (const [value, valid] of cases) {
      await test.step(`Price "${value || '(empty)'}" is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const { step2 } = await openEducationalStep2(page, env.baseUrl);
        await step2.chooseRequiredDefaults(page);
        await step2.fillNumbers({ lectures: '1', duration: '5', price: value });
        expect.soft(await advances(page, step2), `Price "${value}" must be ${valid ? 'accepted' : 'rejected'}`).toBe(valid);
      });
    }
  });

  test('TR-CRS-018 | Verify adding custom learning topics', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Creates a course with a custom topic, then checks the topic on the saved course ("ماذا ستتعلم؟" section, verified).
    const topic = `Custom topic ${Date.now() % 100000}`;
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Custom topic course'),
      topics: [topic],
      lectures: [{ title: 'Lecture one' }],
    });
    await openCourse(page, env.baseUrl, title);
    await expect(page.getByText(topic)).toBeVisible({ timeout: 20_000 });
  });
});
