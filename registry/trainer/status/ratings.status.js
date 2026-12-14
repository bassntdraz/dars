// Module 8 — Reviews and Ratings (TR-RAT-001 … TR-RAT-033). Source: docs/test-cases/trainer/08-reviews-ratings.md
//
// Every case has an implemented test: ratings-trainer.spec.js (trainer side) and ratings-cross-role.spec.js
// (a student acts, a trainer reads). Verified on the data trainer: consultation ratings (average, count, review
// cards, star labels). PROVISIONAL: course ratings (none exist) and every student-side screen (never inspected).
// A test whose data or role is missing skips at runtime and names the data ID (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const impl = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: false, modifiesStaging,
});
const pend = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: false, modifiesStaging,
});

const COURSE = 'PROVISIONAL: course ratings were not observed (the data trainer has only a Pending course). Needs DATA RAT-02. ';
const CONS = 'Verified on the data trainer (a consultation with one 4-star rating). ';
const XROLE = 'PROVISIONAL student screens (never inspected). Needs a student with the record (ST-01, RAT-05). ';

export const ratingsStatus = {
  'TR-RAT-001': impl('TR-RAT-001 | Verify course ratings section', COURSE + 'Read-only.'),
  'TR-RAT-002': impl('TR-RAT-002 | Verify ratings list', COURSE + 'Needs a course with several reviews. Read-only.'),
  'TR-RAT-003': impl('TR-RAT-003 | Verify rating score display', COURSE + 'Rounding is not defined (Q-BA-27): the shown average is within 0.05 of the mean. Read-only.'),
  'TR-RAT-004': impl('TR-RAT-004 | Verify rating count', COURSE + 'Read-only.'),
  'TR-RAT-005': pend('TR-RAT-005 | Verify rating details', 'Pending Decision: the reviewer details the trainer may see follow "privacy rules" that are not defined (Q-BA-28). The test asserts a star rating and a reviewer name. ' + COURSE),
  'TR-RAT-006': impl('TR-RAT-006 | Verify rating association', COURSE + 'Needs two rated courses (DATA_RATED_COURSE_2_TITLE). Read-only.'),
  'TR-RAT-007': impl('TR-RAT-007 | Verify ratings after new submission', XROLE + 'A student submits a 5-star rating, then the trainer reads the new count (@modifies-staging).', true),
  'TR-RAT-008': pend('TR-RAT-008 | Verify ratings without review text', 'Pending Decision: the sheet says "if allowed" (Q-BA-28). The test submits a rating with no text and checks no broken content appears. ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-009': impl('TR-RAT-009 | Verify empty ratings state', COURSE + 'The empty-state wording is not known (Q-PR-14): no reviews are listed. Uses the Pending course when no unrated course is named. Read-only.'),
  'TR-RAT-010': impl('TR-RAT-010 | Verify rating persistence', COURSE + 'Read-only: average and count are unchanged after a reload.'),
  'TR-RAT-011': impl('TR-RAT-011 | Verify ratings after course edit', COURSE + 'Needs a rated course with an approved edit (RAT-04). Read-only.'),
  'TR-RAT-012': impl('TR-RAT-012 | Verify ratings after course hiding', COURSE + 'Needs a hidden rated course (C-06). Read-only.'),
  'TR-RAT-013': impl('TR-RAT-013 | Verify consultation ratings section', CONS + 'The detail page shows the "التقييمات" section with "عرض الكل". Read-only.'),
  'TR-RAT-014': impl('TR-RAT-014 | Verify consultation ratings list', CONS + 'The data consultation has one review, so the "several reviews" precondition skips until a richer consultation exists (RAT-03). Read-only.'),
  'TR-RAT-015': impl('TR-RAT-015 | Verify average consultation rating', CONS + 'Shown average 4.0 equals the mean of the review stars (within 0.05). Read-only.'),
  'TR-RAT-016': impl('TR-RAT-016 | Verify consultation rating count', CONS + 'The count "(1)" equals the listed reviews. Read-only.'),
  'TR-RAT-017': impl('TR-RAT-017 | Verify consultation review details', CONS + 'Star rating (aria-label "4 / 5") and reviewer name; no review text exists on the observed review. Read-only.'),
  'TR-RAT-018': impl('TR-RAT-018 | Verify rating association', CONS + 'Compares one rated and one unrated consultation. Read-only.'),
  'TR-RAT-019': impl('TR-RAT-019 | Verify new consultation rating', XROLE + 'Needs a completed booking of the student (@modifies-staging).', true),
  'TR-RAT-020': impl('TR-RAT-020 | Verify empty consultation ratings state', CONS + 'The unrated consultation lists no reviews; the empty-state wording is not known (Q-PR-14). Read-only.'),
  'TR-RAT-021': impl('TR-RAT-021 | Verify consultation rating persistence', CONS + 'Read-only: average and count are unchanged after a reload.'),
  'TR-RAT-022': impl('TR-RAT-022 | Verify ratings after consultation hiding', 'Needs a hidden consultation that has ratings (C-07). Read-only; opens it from the "غير نشطة" list.'),
  'TR-RAT-023': pend('TR-RAT-023 | Verify course rating after enrollment', 'Pending Decision: what "completes the course" means is not defined (Q-BA-25). ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-024': pend('TR-RAT-024 | Verify consultation rating after session completion', 'Pending Decision: what completes a session is not defined (Q-BA-25). ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-025': pend('TR-RAT-025 | Verify rating before course eligibility', 'Pending Decision: eligibility is not defined (Q-BA-25). The test checks that an unsubscribed student has no rate control. ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-026': pend('TR-RAT-026 | Verify rating before consultation completion', 'Pending Decision: the eligibility condition is not defined (Q-BA-25). ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-027': pend('TR-RAT-027 | Verify duplicate course rating', 'Pending Decision: the duplicate-rating policy is not defined (Q-BA-26). The test checks that the count grows by at most one after two submissions. ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-028': pend('TR-RAT-028 | Verify duplicate consultation rating', 'Pending Decision: the duplicate-rating policy is not defined (Q-BA-26). ' + XROLE + '@modifies-staging.', true),
  'TR-RAT-029': impl('TR-RAT-029 | Verify course rating visibility for beneficiary', XROLE + 'Read-only.'),
  'TR-RAT-030': impl('TR-RAT-030 | Verify consultation rating visibility for beneficiary', XROLE + 'Read-only.'),
  'TR-RAT-031': pend('TR-RAT-031 | Verify trainer rating on profile', 'Pending Decision: the platform rating calculation rules are not defined (Q-BA-27). The test compares the student-visible profile rating with the trainer dashboard number (4 from 2 ratings was observed). PROVISIONAL student screens. Read-only.'),
  'TR-RAT-032': impl('TR-RAT-032 | Verify rating isolation between trainers', 'Read-only. The second trainer opens the data trainer\'s reviews URL and must not see its reviewer; the unauthorized handling itself is undefined (Q-RP-05).'),
  'TR-RAT-033': pend('TR-RAT-033 | Verify rating after beneficiary account deletion', 'Pending Decision: the effect of deletion on ratings follows the undefined deletion policy (Q-BA-01, Q-BA-27). Needs a DISPOSABLE student (none exists: Q-TD-12). PROVISIONAL student deletion screen. @modifies-staging.', true),
};
