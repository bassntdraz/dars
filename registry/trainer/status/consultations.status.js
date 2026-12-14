// Module 3 — Consultations (TR-CON-001 … TR-CON-072). Source: docs/test-cases/trainer/03-consultations.md
//
// EVERY case has an implemented test in tests/trainer/03-consultations/ (no placeholder remains):
//   consultations-access.spec.js     TR-CON-014, 016 (unchanged)
//   consultations-create.spec.js     TR-CON-001 to 013, 015
//   consultations-schedule.spec.js   TR-CON-017 to 029
//   consultations-lifecycle.spec.js  TR-CON-030 to 043
//   consultations-bookings.spec.js   TR-CON-044 to 063
//   consultations-cross-role.spec.js TR-CON-064 to 072
// Statuses: scripted = the test is written with its steps and assertions and statically checked, NOT executed; pending = the
// test is written, but the sheet leaves a business rule open, named in the reason with its inventory question (the open
// assertion is marked BA CONFIRMATION NEEDED in the test). Blocked is not used: nothing here is impossible to write.
// Verified selectors: the schedule page, the add and edit dialogs, the list and detail pages, the bookings and reviews pages
// (read-only inspection of the data trainer, 2026-11-09). PROVISIONAL: every admin screen (no admin account, Q-RP-01), every
// student screen (Q-API-04: payment not designed), and the results of "حفظ", "إضافة", "حفظ التعديلات", the hide, republish and
// delete controls, and the booking cancellation and session dialogs (never pressed during inspection).
// A test whose role or data is missing skips at runtime and names the reason (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const impl = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: false, modifiesStaging,
});
const pend = (testTitle, reason, modifiesStaging = true) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: false, modifiesStaging,
});

const A = 'Runs on disposable trainer A, which builds its own schedule and consultation (@modifies-staging). ';
const ADM = 'Needs an admin (ADM-01, Q-RP-01); PROVISIONAL admin screens. ';
const STU = 'Needs a student (ST-01); PROVISIONAL student screens, payment assumed absent (Q-API-04). ';
const REJECT = 'Rejection is detected by behavior (nothing is added), because no message text is known. ';
const CLOCK = 'Depends on the clock: server time cannot be controlled (Q-API-03), so it reads data gates and skips without them. ';

export const consultationsStatus = {
  // ---- A. Consultation creation and field validations ----
  'TR-CON-001': impl('TR-CON-001 | Verify accessing Add Consultation', 'Read-only, data trainer (it has a saved schedule): "أضف استشارة" opens the dialog with title, expertise, years, price, description, and "إضافة" (all verified). The helper refuses to save a schedule on this account.'),
  'TR-CON-002': impl('TR-CON-002 | Verify required title validation', A + REJECT + 'Empty title.', true),
  'TR-CON-003': impl('TR-CON-003 | Verify title length boundaries', A + REJECT + '1, 2, 150, and 151 characters. The live title field has no maxlength.', true),
  'TR-CON-004': impl('TR-CON-004 | Verify trimming leading and trailing spaces', A + 'The saved title is read back from the edit dialog.', true),
  'TR-CON-005': impl('TR-CON-005 | Verify required expertise selection', A + REJECT + 'No expertise selected.', true),
  'TR-CON-006': impl('TR-CON-006 | Verify expertise selection boundaries', A + '1 and 6 areas are accepted; with all 7 selected, the saved consultation must list at most 6 (seven options exist).', true),
  'TR-CON-007': impl('TR-CON-007 | Verify preventing duplicate expertise selections', 'Read-only, data trainer: the same option clicked twice is never listed twice in the expertise button.'),
  'TR-CON-008': impl('TR-CON-008 | Verify rejecting invalid expertise values', A + 'PROVISIONAL: the request body was never captured; the test rewrites any expertise-like JSON field to a non-existent id and skips if none is found. Request interception on staging needs approval (Q-AR-02).', true),
  'TR-CON-009': pend('TR-CON-009 | Verify experience years validation', 'Pending Decision (Q-VR-18): the live field accepts a minimum of 0, and the sheet accepts only integers 1 to 100. The test keeps the sheet\'s expectation (empty, 0, -1, 1.5, 101 rejected; 1 and 100 accepted). ' + A + REJECT),
  'TR-CON-010': pend('TR-CON-010 | Verify consultation price validation', 'Pending Decision (Q-BA-20, CONFLICTS A-02): a price of 0 is invalid in the sheet and "free" in a client note; the live field has min 1. The test keeps the sheet\'s expectation (empty, 0, -1, 1.5, 1000000 rejected; 999999 accepted). ' + A + REJECT),
  'TR-CON-011': impl('TR-CON-011 | Verify required description validation', A + REJECT + 'Empty description.', true),
  'TR-CON-012': pend('TR-CON-012 | Verify description length boundaries', 'Pending Decision (Q-VR-18): the live field clamps at 1000 characters, and the sheet accepts only 5 to 500. The test keeps the sheet\'s expectation (4 and 501 rejected; 5 and 500 accepted). ' + A + REJECT),
  'TR-CON-013': impl('TR-CON-013 | Verify trimming spaces before validating length', A + 'A 4-character description with spaces around it is rejected; a valid one is saved without the spaces (read back from the edit dialog).', true),
  'TR-CON-014': scripted014(),
  'TR-CON-015': impl('TR-CON-015 | Verify successful consultation creation', A + 'The new card shows the submitted price and years. PROVISIONAL result of "إضافة".', true),

  // ---- B. Consultation schedule management ----
  'TR-CON-016': scripted016(),
  'TR-CON-017': pend('TR-CON-017 | Verify minimum consultation duration', 'Pending Decision (Q-VR-14): "5 minutes is accepted if supported by the live provider" is conditional. The input says min 5. Rejection is detected by state: a baseline schedule (41 minutes) must stay saved after a save with 4; a save with 5 must persist. ' + A),
  'TR-CON-018': pend('TR-CON-018 | Verify maximum duration based on live provider', 'Pending Decision (Q-VR-14): the provider limit is unknown; the input\'s max attribute (240 observed) stands in for it. A duration of max + 1 must leave the baseline saved. ' + A),
  'TR-CON-019': impl('TR-CON-019 | Verify requiring at least one available day', A + 'A save with no day leaves the baseline day enabled and its duration unchanged (state check).', true),
  'TR-CON-020': impl('TR-CON-020 | Verify requiring at least one time slot', A + 'A day enabled with no slot is not saved (state check).', true),
  'TR-CON-021': impl('TR-CON-021 | Verify preventing slots shorter than consultation duration', A + 'Duration 30, slot 20 minutes: the baseline stays saved.', true),
  'TR-CON-022': impl('TR-CON-022 | Verify accepting slots equal to consultation duration', A + 'Duration 30, slot 30 minutes: saved.', true),
  'TR-CON-023': impl('TR-CON-023 | Verify accepting slots longer than consultation duration', A + 'Duration 30, slot 60 minutes: saved.', true),
  'TR-CON-024': impl('TR-CON-024 | Verify preventing overlapping time slots', A + '10:00 to 11:00 and 10:30 to 11:30: the baseline stays saved.', true),
  'TR-CON-025': impl('TR-CON-025 | Verify accepting non-overlapping time slots', A + '10:00 to 11:00 and 11:00 to 12:00: saved.', true),
  'TR-CON-026': impl('TR-CON-026 | Verify schedule is shared across trainer consultations', A + STU + 'Two consultations show the same availability after the shared schedule changes.', true),
  'TR-CON-027': impl('TR-CON-027 | Verify booked slots are unavailable across all consultations', A + STU + 'A booked time is not offered on the other consultation.', true),
  'TR-CON-028': impl('TR-CON-028 | Verify changing schedule does not affect confirmed bookings', A + STU + 'After the booked day is removed, the booking list is unchanged.', true),
  'TR-CON-029': impl('TR-CON-029 | Verify schedule persistence after refresh', A + 'The saved schedule reads back identically after a reload.', true),

  // ---- C. Consultation lifecycle and admin review ----
  'TR-CON-030': pend('TR-CON-030 | Verify newly created consultation status', 'Pending Decision (Q-ADM-01): the initial review status and where it is shown are not defined. The test checks that the detail page shows a review status. ' + A),
  'TR-CON-031': impl('TR-CON-031 | Verify consultation availability after admin approval', A + ADM + STU, true),
  'TR-CON-032': impl('TR-CON-032 | Verify rejected consultation behavior', A + ADM + 'The detail page shows "مرفوض" and the rejection reason.', true),
  'TR-CON-033': impl('TR-CON-033 | Verify editing a rejected consultation', A + ADM + 'The edit is saved without creating a content request.', true),
  'TR-CON-034': impl('TR-CON-034 | Verify deleting a rejected consultation', A + ADM + 'PROVISIONAL delete control (the detail page showed only "تعديل" and "إخفاء").', true),
  'TR-CON-035': impl('TR-CON-035 | Verify requesting modification of an active consultation', A + ADM + 'The published title stays and a content request appears.', true),
  'TR-CON-036': pend('TR-CON-036 | Verify hiding a consultation without upcoming bookings', 'Pending Decision (Q-BA-15): "Hidden according to the applicable workflow" does not say whether hiding needs approval. The test expects it in the "غير نشطة" list. ' + A + ADM),
  'TR-CON-037': pend('TR-CON-037 | Verify hiding a consultation with upcoming bookings', 'Pending Decision (Q-BA-15). The consultation can be hidden while the booking remains. ' + A + ADM + STU),
  'TR-CON-038': impl('TR-CON-038 | Verify preventing new bookings for a hidden consultation', A + ADM + STU, true),
  'TR-CON-039': impl('TR-CON-039 | Verify existing bookings remain available after hiding', A + ADM + STU + 'The booking row is unchanged for the trainer and visible to the student.', true),
  'TR-CON-040': impl('TR-CON-040 | Verify preventing deletion with upcoming bookings', A + ADM + STU + 'PROVISIONAL delete control.', true),
  'TR-CON-041': impl('TR-CON-041 | Verify requesting republishing of a hidden consultation', A + ADM + 'PROVISIONAL republish control; a request appears and the consultation stays hidden.', true),
  'TR-CON-042': impl('TR-CON-042 | Verify republishing after admin approval', A + ADM, true),
  'TR-CON-043': impl('TR-CON-043 | Verify hidden consultation remains hidden before approval', A + ADM + STU, true),

  // ---- D. Consultation bookings and sessions ----
  'TR-CON-044': impl('TR-CON-044 | Verify displaying consultation bookings', 'Read-only, data trainer (verified): each tab lists rows whose badge matches. Bookings are per consultation (/consulting/<id>/bookings).'),
  'TR-CON-045': impl('TR-CON-045 | Verify opening booking details', 'Read-only, data trainer (verified): student, date, time, status, and id on the bookings page, and the same id on the consultation page.'),
  'TR-CON-046': impl('TR-CON-046 | Verify preventing booking an already reserved slot', A + ADM + STU, true),
  'TR-CON-047': pend('TR-CON-047 | Verify starting a session before its scheduled time', 'Pending Decision (Q-BA-12): the start lead time is admin-configured. Needs DATA_START_LEAD_MINUTES; a session starts only inside the window. ' + A + ADM + STU + CLOCK),
  'TR-CON-048': impl('TR-CON-048 | Verify starting a session at its scheduled time', A + ADM + STU + CLOCK + 'Skips unless the booking is within 5 minutes of the current time.', true),
  'TR-CON-049': pend('TR-CON-049 | Verify preventing session start outside the allowed time', 'Pending Decision (Q-BA-12): needs DATA_START_LEAD_MINUTES. A booking farther away than the lead time cannot be started. ' + A + ADM + STU + CLOCK),
  'TR-CON-050': impl('TR-CON-050 | Verify beneficiary-controlled session ending', A + ADM + STU + CLOCK + 'The student ends the session and the booking moves to "مكتمل".', true),
  'TR-CON-051': pend('TR-CON-051 | Verify booking status after session duration elapses', 'Pending Decision: "the appropriate Ended/Expired state according to the defined flow" names no state (CONFLICTS section C, Q-API-05). The test checks that no booking whose time has passed is still listed as upcoming. Read-only, data trainer.', false),
  'TR-CON-052': impl('TR-CON-052 | Verify preventing beneficiary cancellation after session starts', A + ADM + STU + CLOCK + 'The student has no cancel control during the session.', true),
  'TR-CON-053': impl('TR-CON-053 | Verify trainer cancellation before session', A + ADM + STU + 'PROVISIONAL cancel dialog. The booking moves to "ملغي" and a "غرامة إلغاء استشارة" transaction (a verified type) with a negative amount appears.', true),
  'TR-CON-054': pend('TR-CON-054 | Verify applying dynamic cancellation fines', 'Pending Decision (Q-BA-08): fines and windows are admin-configured. Needs DATA_FINE_FAR_AMOUNT and DATA_FINE_NEAR_AMOUNT and two bookings in different windows. ' + A + ADM + STU),
  'TR-CON-055': impl('TR-CON-055 | Verify applying fine when wallet balance is insufficient', A + ADM + STU + 'Needs a zero balance on the disposable trainer; the balance must become negative.', true),
  'TR-CON-056': pend('TR-CON-056 | Verify suspending trainer activities after negative wallet balance', 'Pending Decision (Q-BA-13): which activities stop is not defined. The test checks "أضف استشارة" does not open the form and the wallet top-up control is still offered. ' + A + ADM + STU),
  'TR-CON-057': pend('TR-CON-057 | Verify handling trainer absence', 'Pending Decision (Q-BA-10): the no-show flow is not defined. A no-show report exists for the booking and no wallet transaction finalizes it. PROVISIONAL reports screen (Q-PR-03). ' + CLOCK),
  'TR-CON-058': pend('TR-CON-058 | Verify handling beneficiary absence', 'Pending Decision (Q-BA-10): same as TR-CON-057 for a beneficiary absence. PROVISIONAL reports screen (Q-PR-03). ' + CLOCK),
  'TR-CON-059': impl('TR-CON-059 | Verify submitting a violation report during a session', A + ADM + STU + CLOCK + 'PROVISIONAL report dialog. The booking leaves "حالية".', true),
  'TR-CON-060': pend('TR-CON-060 | Verify required violation report reason', 'Pending Decision (Q-VR-11): whether the reason is required and its range. Empty, 4, and 501 characters must leave the session active; 5 characters ends it; the 500-character boundary needs a second active session and is not covered. ' + A + ADM + STU + CLOCK),
  'TR-CON-061': pend('TR-CON-061 | Verify trimming violation report reason', 'Pending Decision (Q-VR-11). The saved text has no known screen, so the request body is captured and must carry the reason without outer spaces (client-side trimming only). ' + A + ADM + STU + CLOCK),
  'TR-CON-062': pend('TR-CON-062 | Verify cancellation reason validation', 'Pending Decision (Q-VR-11). Empty, 4, and 501 characters leave the booking upcoming; 5 and 500 characters each cancel one of two bookings. PROVISIONAL cancel dialog. ' + A + ADM + STU),
  'TR-CON-063': pend('TR-CON-063 | Verify trimming cancellation reason', 'Pending Decision (Q-VR-11). The request body is captured and must carry the reason without outer spaces. PROVISIONAL cancel dialog. ' + A + ADM + STU),

  // ---- E. Cross-role verification ----
  'TR-CON-064': impl('TR-CON-064 | Verify student can book an approved consultation', A + ADM + STU + 'The booking appears for the trainer and for the student.', true),
  'TR-CON-065': impl('TR-CON-065 | Verify student cannot book a Pending consultation', A + STU + 'Expected to expose a gap if a new consultation is visible before approval (initial status, Q-ADM-01).', true),
  'TR-CON-066': impl('TR-CON-066 | Verify student cannot book a Rejected consultation', A + ADM + STU, true),
  'TR-CON-067': impl('TR-CON-067 | Verify student cannot book a Hidden consultation', A + ADM + STU, true),
  'TR-CON-068': impl('TR-CON-068 | Verify booking synchronization between trainer and student', A + ADM + STU + CLOCK + 'The student sees the same booking id and time.', true),
  'TR-CON-069': impl('TR-CON-069 | Verify cancellation status synchronization', A + ADM + STU + 'PROVISIONAL cancel dialog; the student sees a cancelled status.', true),
  'TR-CON-070': impl('TR-CON-070 | Verify session completion synchronization', A + ADM + STU + CLOCK + 'Both parties see a completed status.', true),
  'TR-CON-071': pend('TR-CON-071 | Verify admin decision after a no-show report', 'Pending Decision (Q-BA-10): outcomes and financial effects are not defined. Needs DATA_NOSHOW_BOOKING_ID (a no-show awaiting a decision); the clock cannot be controlled (Q-API-03). PROVISIONAL admin report screen (Q-ADM-05).'),
  'TR-CON-072': pend('TR-CON-072 | Verify admin decision after a violation report', 'Pending Decision (Q-BA-11): outcomes and financial effects are not defined. Needs DATA_VIOLATION_BOOKING_ID; PROVISIONAL admin report screen (Q-ADM-05).'),
};

// The two entries below are unchanged from the earlier registry (read-only tests in consultations-access.spec.js).
function scripted014() {
  return {
    status: STATUS.SCRIPTED,
    testTitle: 'TR-CON-014 | Verify preventing creation without a configured schedule',
    note: 'Read-only. Add consultation opens the dialog "حدد مواعيد الاستشارة أولاً" with "أضف مواعيد الآن", which leads to the schedule page (all verified). Precondition: the trainer has no saved schedule; if one is saved, the form opens and the test fails.',
    createsAccount: false,
    modifiesStaging: false,
  };
}

function scripted016() {
  return {
    status: STATUS.SCRIPTED,
    testTitle: 'TR-CON-016 | Verify accessing consultation schedule settings',
    note: 'Read-only. The sidebar item "مواعيد الاستشارات" opens /ar/trainer/consulting-appointments showing the duration field, seven day switches, and Save (all verified).',
    createsAccount: false,
    modifiesStaging: false,
  };
}
