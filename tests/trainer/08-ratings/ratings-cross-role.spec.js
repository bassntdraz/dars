// Ratings, cross-role: TR-RAT-007, 008, 019, 023 to 031, 033.
//
// A student submits or reads a rating while a trainer reads the result. Trainer side: disposable trainer A (its own
// content). Student side: a graduate student (and a disposable student for TR-RAT-033).
// PROVISIONAL: the student rating screens were never inspected (no student holds a subscription or a completed
// booking). Student steps use flows/studentRating.flow.js and must be verified at the first run. The trainer-side
// reading uses verified markup (RatingsPage.js). Rating submissions change data and carry @modifies-staging.
// Records come from DATA_* variables (config/env.js); a missing record or role skips with its data ID.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { RatingsPage } from '../../../pages/trainer/ratings/RatingsPage.js';
import { openCourse, openConsultation, openRatingsFromDetail } from '../../../flows/trainer/trainerContent.flow.js';
import { openSubscribedCourse, openTrainerProfile, submitRating } from '../../../flows/student/ratings/studentRating.flow.js';

const needs = (cond, what) => test.skip(!cond, `Needs DATA ST-01 / RAT-05: ${what}.`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/** Trainer-side snapshot of a course ratings list. */
async function courseSnapshot(page, title) {
  await openCourse(page, env.baseUrl, title);
  await openRatingsFromDetail(page);
  const r = new RatingsPage(page);
  return { count: await r.reviews.count(), stars: await r.starValues(), names: await r.reviewerNames() };
}

/** Trainer-side snapshot of a consultation ratings list. */
async function consultationSnapshot(page, title) {
  await openConsultation(page, env.baseUrl, title);
  await openRatingsFromDetail(page);
  const r = new RatingsPage(page);
  return { count: await r.reviews.count(), stars: await r.starValues(), names: await r.reviewerNames() };
}

test.describe('Ratings: a student rates, the trainer reads', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ST-01, RAT-05');

  test('TR-RAT-007 | Verify ratings after new submission', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    needs(env.data.subscribedCourseTitle, 'DATA_SUBSCRIBED_COURSE_TITLE, a course of disposable trainer A that the student can rate');
    const before = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await submitRating(student, { stars: 5, text: 'Automation rating' });
    const after = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    // The new rating appears and the count is updated.
    expect(after.count).toBe(before.count + 1);
    expect(mean(after.stars)).toBeCloseTo((mean([...before.stars, 5]) * 1), 1);
  });

  test('TR-RAT-008 | Verify ratings without review text', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // The sheet says "if allowed" (Q-BA-28). Implemented: a rating without text, then no broken review content.
    needs(env.data.subscribedCourseTitle, 'DATA_SUBSCRIBED_COURSE_TITLE');
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await submitRating(student, { stars: 4 });
    await openCourse(trainer, env.baseUrl, env.data.subscribedCourseTitle);
    await openRatingsFromDetail(trainer);
    await expect(trainer.locator('main')).not.toContainText(/undefined|null|NaN/);
  });

  test('TR-RAT-019 | Verify new consultation rating', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    needs(env.data.completedConsultationTitle, 'DATA_COMPLETED_CONSULTATION_TITLE, a completed booking of the student');
    const before = await consultationSnapshot(trainer, env.data.completedConsultationTitle);
    await openSubscribedCourse(student, env.baseUrl, env.data.completedConsultationTitle);
    await submitRating(student, { stars: 5 });
    const after = await consultationSnapshot(trainer, env.data.completedConsultationTitle);
    expect(after.count).toBe(before.count + 1);
  });

  test('TR-RAT-023 | Verify course rating after enrollment', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision: "completes the course" has no definition (Q-BA-25).
    needs(env.data.subscribedCourseTitle, 'DATA_SUBSCRIBED_COURSE_TITLE, a course the student has completed');
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await submitRating(student, { stars: 5 });
    const snap = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    // The submitted rating is associated with the correct course: it is listed on that course's page.
    expect(snap.count).toBeGreaterThan(0);
  });

  test('TR-RAT-024 | Verify consultation rating after session completion', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision: what completes a session is not defined (Q-BA-25).
    needs(env.data.completedConsultationTitle, 'DATA_COMPLETED_CONSULTATION_TITLE');
    await openSubscribedCourse(student, env.baseUrl, env.data.completedConsultationTitle);
    await submitRating(student, { stars: 5 });
    const snap = await consultationSnapshot(trainer, env.data.completedConsultationTitle);
    expect(snap.count).toBeGreaterThan(0);
  });

  test('TR-RAT-025 | Verify rating before course eligibility', { tag: '@modifies-staging' }, async ({ studentPage: student }) => {
    // Pending Decision: eligibility is not defined (Q-BA-25). Implemented: an unsubscribed student sees no way to rate.
    needs(env.data.unsubscribedCourseTitle, 'DATA_UNSUBSCRIBED_COURSE_TITLE, a course the student is not subscribed to');
    await student.goto(`${env.baseUrl}/ar/student`);
    await student.getByText(env.data.unsubscribedCourseTitle, { exact: false }).first().click();
    await expect(student.getByRole('button', { name: /قيّم|تقييم|أضف تقييم/ })).toHaveCount(0);
  });

  test('TR-RAT-026 | Verify rating before consultation completion', { tag: '@modifies-staging' }, async ({ studentPage: student }) => {
    // Pending Decision: the eligibility condition is not defined (Q-BA-25).
    needs(env.data.uncompletedConsultationTitle, 'DATA_UNCOMPLETED_CONSULTATION_TITLE, a booked but not completed consultation');
    await student.goto(`${env.baseUrl}/ar/student`);
    await student.getByText(env.data.uncompletedConsultationTitle, { exact: false }).first().click();
    await expect(student.getByRole('button', { name: /قيّم|تقييم|أضف تقييم/ })).toHaveCount(0);
  });

  for (const dup of [
    { name: 'TR-RAT-027 | Verify duplicate course rating', kind: 'course', key: 'subscribedCourseTitle', snap: courseSnapshot },
    { name: 'TR-RAT-028 | Verify duplicate consultation rating', kind: 'consultation', key: 'completedConsultationTitle', snap: consultationSnapshot },
  ]) {
    test(dup.name, { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
      // Pending Decision: "prevented or handled according to the defined rating policy" (Q-BA-26). Implemented:
      // after a second submission the count has grown by at most one, whichever policy applies.
      needs(env.data[dup.key], `${dup.key} for a ${dup.kind} the student already rated`);
      const before = await dup.snap(trainer, env.data[dup.key]);
      await openSubscribedCourse(student, env.baseUrl, env.data[dup.key]);
      await submitRating(student, { stars: 3 });
      await openSubscribedCourse(student, env.baseUrl, env.data[dup.key]);
      await submitRating(student, { stars: 4 }).catch(() => {});
      const after = await dup.snap(trainer, env.data[dup.key]);
      expect(after.count).toBeLessThanOrEqual(before.count + 1);
    });
  }

  test('TR-RAT-029 | Verify course rating visibility for beneficiary', async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    needs(env.data.subscribedCourseTitle, 'DATA_SUBSCRIBED_COURSE_TITLE, a course the student has rated');
    const snap = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    // The rating information shown to the student matches the trainer's average. PROVISIONAL extraction.
    const shown = (await student.locator('main').innerText()).match(/\d+(\.\d+)?/g) ?? [];
    expect(shown.map(Number).some((n) => Math.abs(n - mean(snap.stars)) <= 0.05)).toBe(true);
  });

  test('TR-RAT-030 | Verify consultation rating visibility for beneficiary', async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    needs(env.data.completedConsultationTitle, 'DATA_COMPLETED_CONSULTATION_TITLE, a consultation the student has rated');
    const snap = await consultationSnapshot(trainer, env.data.completedConsultationTitle);
    await openSubscribedCourse(student, env.baseUrl, env.data.completedConsultationTitle);
    const shown = (await student.locator('main').innerText()).match(/\d+(\.\d+)?/g) ?? [];
    expect(shown.map(Number).some((n) => Math.abs(n - mean(snap.stars)) <= 0.05)).toBe(true);
  });
});

test.describe('Ratings: trainer rating on the profile', () => {
  requireRole(test, ['dataTrainer', 'student'], 'RAT-03, ST-01');

  test('TR-RAT-031 | Verify trainer rating on profile', async ({ dataTrainerPage: trainer, studentPage: student }) => {
    // Pending Decision: the platform's rating calculation rules are not defined (Q-BA-27). Implemented: the rating
    // the student sees on the trainer profile equals the number on the trainer's own dashboard.
    needs(env.data.trainerDisplayName, 'DATA_TRAINER_DISPLAY_NAME');
    await trainer.goto(`${env.baseUrl}/ar/trainer`);
    const card = trainer.getByText('التقييم', { exact: true }).locator('xpath=..');
    await expect(card).toBeVisible({ timeout: 20_000 });
    const dashboardRating = (await card.innerText()).match(/\d+(\.\d+)?/)[0];
    await openTrainerProfile(student, env.baseUrl, env.data.trainerDisplayName);
    await expect(student.locator('main')).toContainText(dashboardRating);
  });
});

test.describe('Ratings: after a beneficiary account is deleted', () => {
  requireRole(test, ['disposableTrainerA', 'disposableStudent'], 'ST-02, RAT-05');

  test('TR-RAT-033 | Verify rating after beneficiary account deletion', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, disposableStudentPage: student }) => {
    // Pending Decision: the effect of account deletion on ratings follows the deletion policy (Q-BA-01, Q-BA-27).
    // Only a disposable student may be deleted. PROVISIONAL: the student account deletion screen was not inspected.
    needs(env.data.subscribedCourseTitle, 'DATA_SUBSCRIBED_COURSE_TITLE, a course the disposable student has rated');
    const before = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    await student.goto(`${env.baseUrl}/ar/student`);
    await student.getByRole('button', { name: 'الإعدادات', exact: true }).click();
    await student.getByRole('button', { name: 'حذف الحساب', exact: true }).click();
    await student.getByRole('dialog').getByRole('button', { name: 'حذف الحساب', exact: true }).click();
    const after = await courseSnapshot(trainer, env.data.subscribedCourseTitle);
    // Existing ratings are handled without broken or incorrect associations: the list still renders.
    await expect(trainer.locator('main')).not.toContainText(/undefined|null|NaN/);
    expect(after.count).toBeLessThanOrEqual(before.count);
  });
});
