// Module 9 — Dashboard (TR-DASH-001 … 008), Students (TR-STU-001 … 007), Performance (TR-PER-001 … 005).
// Source: docs/test-cases/trainer/09-dashboard-students-performance.md
//
// Every case has an implemented test in tests/trainer/09-dashboard/. Verified on the data trainer: the dashboard cards,
// shortcuts, and year selector; the wallet transaction rows; the courses count text; the consultation booking badge.
// PROVISIONAL: the Students screen (none was found, Q-PR-04). A test whose data, role, or screen is missing skips at
// runtime and names the reason (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const impl = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: false, modifiesStaging,
});
const pend = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: false, modifiesStaging,
});

const STU = 'PROVISIONAL: no Students screen was found (Q-PR-04); the test opens a guessed route and skips with that reason. Read-only. ';

export const dashboardStatus = {
  // ---- Dashboard ----
  'TR-DASH-001': impl('TR-DASH-001 | Verify dashboard access and layout', 'Verified on the data trainer: sections "نظرة عامة", "إجراءات سريعة", "الأرباح", four stat cards, and the year selector. Read-only.'),
  'TR-DASH-002': pend('TR-DASH-002 | Verify dashboard statistics', 'Pending Decision: the counting rules are not defined (Q-BA-30). The test asserts valid numbers and that the course earnings equal the sum of the "أرباح كورس" transactions (600 = 3 x 200 on the data trainer). Observed: consultation earnings 114.07 against payouts 110 and a compensation of 4, which no rule explains. Read-only.'),
  'TR-DASH-003': impl('TR-DASH-003 | Verify dashboard empty state', 'Verified on the empty primary trainer: every statistic is 0 and the rating shows 0 ratings. The approved wording is not defined (Q-PR-14). Read-only.'),
  'TR-DASH-004': impl('TR-DASH-004 | Verify dashboard navigation', 'The two shortcut buttons are verified; the stat cards are not links. The test accepts a creation dialog or the section page, because the destination was not clicked during inspection. Read-only (opens a dialog).'),
  'TR-DASH-005': impl('TR-DASH-005 | Verify dashboard data persistence', 'Read-only: the four statistics are unchanged after a reload.'),
  'TR-DASH-006': impl('TR-DASH-006 | Verify dashboard data isolation', 'Read-only: the second trainer (empty) shows zeros while the data trainer shows its own numbers.'),
  'TR-DASH-007': pend('TR-DASH-007 | Verify dashboard after status changes', 'Pending Decision: counting rules (Q-BA-30). Needs an upcoming booking on disposable trainer A (B-01); the trainer cancels it (PROVISIONAL cancellation dialog), then the dashboard is compared with the wallet. @modifies-staging.', true),
  'TR-DASH-008': pend('TR-DASH-008 | Verify dashboard loading and error states', 'Pending Decision: loading and error states are not designed (Q-PR-13). The test slows, then blocks, the API; network interception on staging needs approval (Q-AR-02). Read-only.'),

  // ---- Students ----
  'TR-STU-001': impl('TR-STU-001 | Verify students section and list', STU + 'The dashboard counts 3 subscribers on the data trainer.'),
  'TR-STU-002': impl('TR-STU-002 | Verify subscriber details and course association', STU),
  'TR-STU-003': impl('TR-STU-003 | Verify multiple course subscriptions', STU + 'Needs a student subscribed to several courses (S-01).'),
  'TR-STU-004': impl('TR-STU-004 | Verify subscriber search and empty results', STU + 'The empty-state wording is not known (Q-PR-14).'),
  'TR-STU-005': impl('TR-STU-005 | Verify subscriber pagination', STU + 'Needs a list that spans several pages (S-01); the page size is not defined.'),
  'TR-STU-006': impl('TR-STU-006 | Verify subscriber data after status changes', STU + 'Needs a cancelled or refunded subscription (S-01).'),
  'TR-STU-007': impl('TR-STU-007 | Verify subscriber data isolation', STU + 'The second trainer must not see the data trainer\'s subscribers.'),

  // ---- Performance ----
  'TR-PER-001': impl('TR-PER-001 | Verify course and consultation counts consistency', 'Verified markup. The dashboard shows no course or consultation count, so the test compares the Courses count text ("عدد الكورسات المعروضة") with the cards, and checks the consultation cards. Read-only.'),
  'TR-PER-002': impl('TR-PER-002 | Verify students and bookings counts consistency', 'Verified markup: the "حجوزات جديدة N" badge on a consultation equals the upcoming bookings listed for it. The students side needs the Students screen (Q-PR-04). Read-only.'),
  'TR-PER-003': pend('TR-PER-003 | Verify ratings summary consistency', 'Pending Decision: the rating calculation is not defined (Q-BA-27). The test sums reviews across the trainer\'s consultations and compares them with the dashboard count and rating. Expected to expose a gap on the data trainer: the dashboard counts 2 ratings, one consultation review is visible. Read-only.'),
  'TR-PER-004': impl('TR-PER-004 | Verify performance data after updates', 'PROVISIONAL student rating screens. Needs a course of disposable trainer A that the student can rate (ST-01). The dashboard rating count grows by one (@modifies-staging).', true),
  'TR-PER-005': impl('TR-PER-005 | Verify performance data isolation', 'Read-only: the data trainer sees its own wallet and dashboard data, and the second trainer sees none of those transactions.'),
};
