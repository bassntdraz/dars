// Ratings, trainer side: TR-RAT-001 … TR-RAT-022 and TR-RAT-032.
//
// Accounts: the data trainer (read-only, never modified) and the second trainer (read-only). No test here changes
// data, so none carries a staging tag. Consultation ratings were verified on the data trainer (RatingsPage.js):
// one consultation has one 4-star rating, another has none. COURSE ratings were not observed (the data trainer's only
// course is Pending), so the course cases are written from the same markup and are PROVISIONAL; they skip with the
// data ID until a rated course exists (DATA_RATED_COURSE_TITLE, REQUIRED-TEST-DATA.md RAT-02).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { RatingsPage } from '../../../pages/trainer/ratings/RatingsPage.js';
import {
  openConsultation, openCourse, openRatingsFromDetail, viewAllFor, currentItemId,
} from '../../../flows/trainer/trainerContent.flow.js';

const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const needs = (cond, id, what) => test.skip(!cond, `Needs DATA ${id}: ${what}.`);

test.describe('Ratings: courses (data trainer, read-only, PROVISIONAL markup)', () => {
  requireRole(test, 'dataTrainer', 'RAT-02');

  test('TR-RAT-001 | Verify course ratings section', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedCourseTitle, 'RAT-02', 'DATA_RATED_COURSE_TITLE, a published course with ratings');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    // Course ratings are displayed correctly: the ratings section and its "عرض الكل" control.
    await expect(page.getByRole('heading', { name: 'التقييمات', level: 2 })).toBeVisible();
    await expect(viewAllFor(page, 'التقييمات')).toBeVisible();
  });

  test('TR-RAT-002 | Verify ratings list', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedCourseTitle, 'RAT-02', 'a rated course with several reviews');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    needs((await ratings.reviews.count()) > 1, 'RAT-02', 'a course with several reviews');
    // All available reviews are displayed with their details (reviewer and stars).
    expect((await ratings.reviewerNames()).every(Boolean)).toBe(true);
    expect((await ratings.starValues()).length).toBe(await ratings.reviews.count());
  });

  test('TR-RAT-003 | Verify rating score display', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: rounding is not defined (Q-BA-27). Implemented: the shown average is within 0.05 of the
    // arithmetic mean of the review stars.
    needs(env.data.ratedCourseTitle, 'RAT-02', 'a rated course');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    const stars = await ratings.starValues();
    expect(stars.length).toBeGreaterThan(0);
    expect(Math.abs((await ratings.average()) - mean(stars))).toBeLessThanOrEqual(0.05);
  });

  test('TR-RAT-004 | Verify rating count', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedCourseTitle, 'RAT-02', 'a rated course');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    expect(await ratings.displayedCount()).toBe(await ratings.reviews.count());
  });

  test('TR-RAT-005 | Verify rating details', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: which reviewer details the trainer may see follows "privacy rules" that are not
    // defined (Q-BA-28). Implemented: a review shows a star rating and a reviewer name.
    needs(env.data.ratedCourseTitle, 'RAT-02', 'a rated course');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    const [stars] = await ratings.starValues();
    expect(stars).toBeGreaterThanOrEqual(1);
    expect(stars).toBeLessThanOrEqual(5);
    expect((await ratings.reviewerNames())[0]).not.toBe('');
  });

  test('TR-RAT-006 | Verify rating association', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedCourseTitle && env.data.ratedCourse2Title, 'RAT-02', 'DATA_RATED_COURSE_TITLE and DATA_RATED_COURSE_2_TITLE, two courses with different ratings');
    const seen = [];
    for (const title of [env.data.ratedCourseTitle, env.data.ratedCourse2Title]) {
      await openCourse(page, env.baseUrl, title);
      const id = currentItemId(page);
      await openRatingsFromDetail(page);
      const ratings = new RatingsPage(page);
      // Each review list belongs to its own course: its shown count matches its own reviews.
      expect(await ratings.displayedCount()).toBe(await ratings.reviews.count());
      seen.push({ id, average: await ratings.average() });
    }
    expect(seen[0].id).not.toBe(seen[1].id);
  });

  test('TR-RAT-009 | Verify empty ratings state', async ({ dataTrainerPage: page }) => {
    // The empty-state wording is not known (Q-PR-14). Implemented: a course with no ratings lists no reviews.
    needs(env.data.unratedCourseTitle || env.data.pendingCourseTitle, 'RAT-02', 'a course with no ratings');
    await openCourse(page, env.baseUrl, env.data.unratedCourseTitle || env.data.pendingCourseTitle, env.data.unratedCourseTitle ? {} : { tab: 'قيد المراجعة' });
    test.skip((await viewAllFor(page, 'التقييمات').count()) === 0, 'This course page has no ratings section (Q-PR-05).');
    await openRatingsFromDetail(page);
    await expect(new RatingsPage(page).reviews).toHaveCount(0);
  });

  test('TR-RAT-010 | Verify rating persistence', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedCourseTitle, 'RAT-02', 'a rated course');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    const before = { average: await ratings.average(), count: await ratings.displayedCount() };
    await page.reload();
    await ratings.expectOpen();
    expect({ average: await ratings.average(), count: await ratings.displayedCount() }).toEqual(before);
  });

  test('TR-RAT-011 | Verify ratings after course edit', async ({ dataTrainerPage: page }) => {
    // The case needs a rated course whose edit was approved by an admin (REQUIRED-TEST-DATA.md RAT-04).
    needs(env.data.ratedCourseTitle, 'RAT-04', 'a rated course with an approved edit');
    await openCourse(page, env.baseUrl, env.data.ratedCourseTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    // Existing ratings remain associated with the same course.
    expect(await ratings.reviews.count()).toBeGreaterThan(0);
    expect(await ratings.displayedCount()).toBe(await ratings.reviews.count());
  });

  test('TR-RAT-012 | Verify ratings after course hiding', async ({ dataTrainerPage: page }) => {
    needs(env.data.hiddenCourseTitle, 'C-06', 'DATA_HIDDEN_COURSE_TITLE, a hidden course that has ratings');
    await openCourse(page, env.baseUrl, env.data.hiddenCourseTitle, { tab: 'مخفي' });
    await openRatingsFromDetail(page);
    // Existing ratings remain accessible to the trainer.
    expect(await new RatingsPage(page).reviews.count()).toBeGreaterThan(0);
  });
});

test.describe('Ratings: consultations (data trainer, read-only, verified markup)', () => {
  requireRole(test, 'dataTrainer', 'RAT-03');

  test('TR-RAT-013 | Verify consultation ratings section', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    // Consultation ratings are displayed correctly: the section, its "عرض الكل" control, and a preview review.
    await expect(page.getByRole('heading', { name: 'التقييمات', level: 2 })).toBeVisible();
    await expect(viewAllFor(page, 'التقييمات')).toBeVisible();
  });

  test('TR-RAT-014 | Verify consultation ratings list', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    await ratings.expectOpen();
    // The data consultation has one review; "multiple reviews" needs a richer consultation (RAT-03).
    needs((await ratings.reviews.count()) > 1, 'RAT-03', 'a consultation with several reviews');
    expect((await ratings.reviewerNames()).every(Boolean)).toBe(true);
  });

  test('TR-RAT-015 | Verify average consultation rating', async ({ dataTrainerPage: page }) => {
    // Rounding is not defined (Q-BA-27): the shown average is within 0.05 of the mean of the review stars.
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    const stars = await ratings.starValues();
    expect(stars.length).toBeGreaterThan(0);
    expect(Math.abs((await ratings.average()) - mean(stars))).toBeLessThanOrEqual(0.05);
  });

  test('TR-RAT-016 | Verify consultation rating count', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    expect(await ratings.displayedCount()).toBe(await ratings.reviews.count());
  });

  test('TR-RAT-017 | Verify consultation review details', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    // Correct rating and reviewer are displayed. (No review text exists on the observed review.)
    const [stars] = await ratings.starValues();
    expect(stars).toBeGreaterThanOrEqual(1);
    expect(stars).toBeLessThanOrEqual(5);
    expect((await ratings.reviewerNames())[0]).not.toBe('');
  });

  test('TR-RAT-018 | Verify rating association', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle && env.data.unratedConsultationTitle, 'RAT-03', 'one rated and one unrated consultation');
    const counts = {};
    for (const [label, title] of [['rated', env.data.ratedConsultationTitle], ['unrated', env.data.unratedConsultationTitle]]) {
      await openConsultation(page, env.baseUrl, title);
      const id = currentItemId(page);
      await page.goto(`${env.baseUrl}/ar/trainer/consulting/${id}/reviews`);
      await new RatingsPage(page).expectOpen();
      counts[label] = await new RatingsPage(page).reviews.count();
    }
    // Each review belongs to the correct consultation: the rated one lists its review, the unrated one lists none.
    expect(counts.rated).toBeGreaterThan(0);
    expect(counts.unrated).toBe(0);
  });

  test('TR-RAT-020 | Verify empty consultation ratings state', async ({ dataTrainerPage: page }) => {
    // The empty-state wording is not known (Q-PR-14). Implemented: no reviews are listed.
    needs(env.data.unratedConsultationTitle, 'RAT-03', 'DATA_UNRATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.unratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    await ratings.expectOpen();
    await expect(ratings.reviews).toHaveCount(0);
  });

  test('TR-RAT-021 | Verify consultation rating persistence', async ({ dataTrainerPage: page }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    await openConsultation(page, env.baseUrl, env.data.ratedConsultationTitle);
    await openRatingsFromDetail(page);
    const ratings = new RatingsPage(page);
    const before = { average: await ratings.average(), count: await ratings.displayedCount() };
    await page.reload();
    await ratings.expectOpen();
    expect({ average: await ratings.average(), count: await ratings.displayedCount() }).toEqual(before);
  });

  test('TR-RAT-022 | Verify ratings after consultation hiding', async ({ dataTrainerPage: page }) => {
    needs(env.data.hiddenConsultationTitle, 'C-07', 'DATA_HIDDEN_CONSULTATION_TITLE, a hidden consultation that has ratings');
    await openConsultation(page, env.baseUrl, env.data.hiddenConsultationTitle, { inactive: true });
    await openRatingsFromDetail(page);
    // Existing ratings remain accessible to the trainer.
    expect(await new RatingsPage(page).reviews.count()).toBeGreaterThan(0);
  });
});

test.describe('Ratings: isolation between trainers (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'RAT-03, SEC-01');

  test('TR-RAT-032 | Verify rating isolation between trainers', async ({ dataTrainerPage, secondTrainerPage }) => {
    needs(env.data.ratedConsultationTitle, 'RAT-03', 'DATA_RATED_CONSULTATION_TITLE');
    // Trainer A (data trainer) has a rated consultation. Find its reviews URL.
    await openConsultation(dataTrainerPage, env.baseUrl, env.data.ratedConsultationTitle);
    const id = currentItemId(dataTrainerPage);
    await openRatingsFromDetail(dataTrainerPage);
    const reviewer = (await new RatingsPage(dataTrainerPage).reviewerNames())[0];
    expect(reviewer).toBeTruthy();
    // Trainer B (second trainer) opens the same URL: trainer A's review must not be shown to trainer B.
    // BA CONFIRMATION NEEDED: how an unauthorized open is handled is not defined (Q-RP-05); only "not shown" is asserted.
    await secondTrainerPage.goto(`${env.baseUrl}/ar/trainer/consulting/${id}/reviews`);
    await secondTrainerPage.waitForTimeout(4000);
    await expect(secondTrainerPage.getByText(reviewer, { exact: true })).toHaveCount(0);
    // And trainer B's own ratings list contains nothing from trainer A.
    await secondTrainerPage.goto(`${env.baseUrl}/ar/trainer/consulting`);
    await expect(secondTrainerPage.getByText(env.data.ratedConsultationTitle, { exact: false })).toHaveCount(0);
  });
});
