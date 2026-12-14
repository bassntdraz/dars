// Module 10 — Bookings (TR-BOOK-001 … 012), Service Settings (TR-SET-001 … 007), Reports (TR-REP-001 … 008).
// Source: docs/test-cases/trainer/10-bookings-service-settings-reports.md
//
// Every case has an implemented test in tests/trainer/10-bookings/. Verified on the data trainer: the bookings list of a
// consultation (tabs, rows, badge, time, date, id, buttons). PROVISIONAL: the cancellation dialog; the whole Service
// Settings screen (none found, Q-PR-02); the whole Reports screen (none found, Q-PR-03). A test whose screen, data, or
// role is missing skips at runtime and names the reason (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const impl = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: false, modifiesStaging,
});
const pend = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: false, modifiesStaging,
});

const BOOK = 'Verified on the data trainer (one upcoming booking). Read-only. ';
const NODATA = 'No booking in this status exists yet (B-01), so it skips until one does. ';
const SET = 'PROVISIONAL: no Service Settings screen was found (Q-PR-02); the test tries likely routes and skips with that reason. ';
const REP = 'PROVISIONAL: no Reports screen was found (Q-PR-03) and no report exists (R-01); the test skips with that reason. Read-only. ';

export const bookingsStatus = {
  // ---- Bookings ----
  'TR-BOOK-001': impl('TR-BOOK-001 | Verify bookings section and list', BOOK + 'Bookings are per consultation, at /consulting/<id>/bookings (no global page).'),
  'TR-BOOK-002': impl('TR-BOOK-002 | Verify booking details', BOOK + 'Beneficiary, time, date, status badge, and booking id; the consultation is the page it belongs to.'),
  'TR-BOOK-003': impl('TR-BOOK-003 | Verify booking status categories', BOOK + 'Each tab (قادمة, حالية, مكتمل, ملغي) lists rows whose badge matches. Only "قادمة" has data today.'),
  'TR-BOOK-004': impl('TR-BOOK-004 | Verify upcoming bookings', BOOK + 'Each upcoming booking date is today or later (the observed booking is 2026-11-30).'),
  'TR-BOOK-005': impl('TR-BOOK-005 | Verify completed and past bookings', NODATA + 'Tab "مكتمل".'),
  'TR-BOOK-006': impl('TR-BOOK-006 | Verify cancelled bookings', NODATA + 'Tab "ملغي".'),
  'TR-BOOK-007': pend('TR-BOOK-007 | Verify booking schedule and timezone', 'Pending Decision: the website\'s "configured timezone rules" are not defined (Q-BA-36). The test compares the booking row time ("04:30 مساءً") with the time quoted by the booking notification (16:30). Read-only.'),
  'TR-BOOK-008': impl('TR-BOOK-008 | Verify booking after cancellation', 'Needs an upcoming booking on disposable trainer A (B-01). PROVISIONAL cancellation dialog. The booking must then be listed under "ملغي" (@modifies-staging).', true),
  'TR-BOOK-009': impl('TR-BOOK-009 | Verify booking after session completion', NODATA + 'A completed booking shows "مكتمل" and no start button.'),
  'TR-BOOK-010': impl('TR-BOOK-010 | Verify booking search and filters', 'The date-filter button "تاريخ الحجز" is verified; the calendar day control is PROVISIONAL. Read-only.'),
  'TR-BOOK-011': impl('TR-BOOK-011 | Verify booking empty state and pagination', BOOK + 'A consultation with no bookings lists none; the empty-state wording is not known (Q-PR-14). Pagination is checked only if a "next" control exists.'),
  'TR-BOOK-012': impl('TR-BOOK-012 | Verify booking data isolation', 'Read-only: the second trainer opens the data trainer\'s bookings URL and must not see its beneficiary. The unauthorized handling is undefined (Q-RP-05).'),

  // ---- Service settings ----
  'TR-SET-001': impl('TR-SET-001 | Verify service settings access', SET + 'Read-only.'),
  'TR-SET-002': pend('TR-SET-002 | Verify course commission display', 'Pending Decision: the commission value is an admin configuration (Q-BA-04); comparing it needs the admin account (ADM-01). The test checks a percentage is shown. ' + SET),
  'TR-SET-003': pend('TR-SET-003 | Verify consultation commission display', 'Pending Decision: same as TR-SET-002 (Q-BA-04). ' + SET),
  'TR-SET-004': pend('TR-SET-004 | Verify consultation fines and penalties display', 'Pending Decision: fine amounts and windows are not defined (Q-BA-08). ' + SET),
  'TR-SET-005': impl('TR-SET-005 | Verify settings persistence', SET + 'Needs an editable setting (SET-01). Disposable trainer A (@modifies-staging).', true),
  'TR-SET-006': pend('TR-SET-006 | Verify settings validation', 'Pending Decision: the approved validation rules are not defined (Q-VR-01). The test checks a negative number is not saved. ' + SET + 'Disposable trainer A (@modifies-staging).', true),
  'TR-SET-007': impl('TR-SET-007 | Verify settings authorization', SET + 'No enabled input may sit next to a commission or fine label. Read-only.'),

  // ---- Reports ----
  'TR-REP-001': impl('TR-REP-001 | Verify reports section access', REP),
  'TR-REP-002': impl('TR-REP-002 | Verify report details', REP),
  'TR-REP-003': impl('TR-REP-003 | Verify report status', REP),
  'TR-REP-004': impl('TR-REP-004 | Verify report association', REP + 'Each report must quote a booking number.'),
  'TR-REP-005': pend('TR-REP-005 | Verify no-show report display', 'Pending Decision: the no-show flow and its decision details are not defined (Q-BA-10). ' + REP),
  'TR-REP-006': pend('TR-REP-006 | Verify violation report display', 'Pending Decision: the violation outcome and status set are not defined (Q-BA-11). ' + REP),
  'TR-REP-007': impl('TR-REP-007 | Verify report search and empty state', REP + 'The empty-state wording is not known (Q-PR-14).'),
  'TR-REP-008': impl('TR-REP-008 | Verify report data persistence', REP),
};
