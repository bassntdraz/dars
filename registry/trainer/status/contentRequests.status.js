// Content-management requests (TR-CMR-001 … TR-CMR-028). Source: docs/test-cases/trainer/07-notifications-content-requests.md, Part 2.
//
// Every case has an implemented test in tests/trainer/07-notifications-content/content-requests.spec.js.
//   scripted  written, with its setup and assertions, statically checked. Not executed. Some tests depend on
//             UI screens that were not inspected (no published or hidden content, and no admin or student account
//             exists yet). Those are marked PROVISIONAL in the note.
//   pending   written, but the sheet leaves a business rule open. The open rule is named in the reason.
// Runtime gates name their DATA IDs (see docs/test-cases/trainer/REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const implemented = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED,
  testTitle,
  note,
  createsAccount: false,
  modifiesStaging,
});
const pendingImplemented = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING,
  testTitle,
  reason,
  createsAccount: false,
  modifiesStaging,
});

const PROVISIONAL_CONTENT =
  'PROVISIONAL: the published-content change screen was not inspected (no published content on this account). ';
const PROVISIONAL_ADMIN = 'PROVISIONAL: the admin screen was not inspected (no admin account yet). ';

export const contentRequestsStatus = {
  'TR-CMR-001': implemented('TR-CMR-001 | Verify content requests page access', 'Read-only. Sidebar "طلبات إدارة المحتوى" opens /ar/trainer/content-management-requests with H1 (verified).'),
  'TR-CMR-002': implemented('TR-CMR-002 | Verify empty requests state', 'Read-only. "لا توجد طلبات حتى الآن" is verified on this account. Skips when requests exist (DATA C-05).'),
  'TR-CMR-003': implemented('TR-CMR-003 | Verify requests list', 'Needs DATA C-01. Row structure PROVISIONAL (no request exists yet).'),
  'TR-CMR-004': implemented('TR-CMR-004 | Verify request status display', 'Needs DATA C-02. Status words are PROVISIONAL (not observed).'),
  'TR-CMR-005': implemented('TR-CMR-005 | Verify request details', 'Needs DATA C-01. The detail view is PROVISIONAL.'),
  'TR-CMR-006': implemented('TR-CMR-006 | Verify published course edit request', PROVISIONAL_CONTENT + 'Needs DATA C-03a (DATA_PUBLISHED_COURSE_TITLE). Submits an edit request: staging change (@modifies-staging).', true),
  'TR-CMR-007': implemented('TR-CMR-007 | Verify published course hide request', PROVISIONAL_CONTENT + 'Needs DATA C-03a. Submits a hide request (@modifies-staging).', true),
  'TR-CMR-008': pendingImplemented(
    'TR-CMR-008 | Verify published course deletion request',
    'Pending Decision: the sheet says "if the option is available", but the delete-request option is not defined in the source or observed. The test skips when the option is absent. BA must confirm that the option exists. ' + PROVISIONAL_CONTENT + 'Needs DATA C-03a (@modifies-staging).',
    true,
  ),
  'TR-CMR-009': implemented('TR-CMR-009 | Verify published lecture edit request', PROVISIONAL_CONTENT + 'Needs DATA C-04 (DATA_PUBLISHED_LECTURE_TITLE). Lecture edit request (@modifies-staging).', true),
  'TR-CMR-010': implemented('TR-CMR-010 | Verify published lecture deletion request', PROVISIONAL_CONTENT + 'Needs DATA C-04. Lecture deletion request (@modifies-staging).', true),
  'TR-CMR-011': implemented('TR-CMR-011 | Verify consultation edit request', PROVISIONAL_CONTENT + 'Needs DATA C-05b (DATA_PUBLISHED_CONSULTATION_TITLE). Consultation edit request (@modifies-staging).', true),
  'TR-CMR-012': implemented('TR-CMR-012 | Verify consultation hide request', PROVISIONAL_CONTENT + 'Needs DATA C-05b. Consultation hide request (@modifies-staging).', true),
  'TR-CMR-013': implemented('TR-CMR-013 | Verify consultation republish request', PROVISIONAL_CONTENT + 'Needs DATA C-07 (DATA_HIDDEN_CONSULTATION_TITLE). Republish request (@modifies-staging).', true),
  'TR-CMR-014': implemented('TR-CMR-014 | Verify course republish request', PROVISIONAL_CONTENT + 'Needs DATA C-06 (DATA_HIDDEN_COURSE_TITLE). Republish request (@modifies-staging).', true),
  'TR-CMR-015': implemented('TR-CMR-015 | Verify pending request impact', PROVISIONAL_CONTENT + 'Needs DATA C-08. Read-only: reloads the published course and checks it still shows its title.'),
  'TR-CMR-016': implemented('TR-CMR-016 | Verify approved edit request', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08. Admin approves; staging change (@modifies-staging). The expected changed values come from the request, which the test data does not define.', true),
  'TR-CMR-017': implemented('TR-CMR-017 | Verify rejected edit request', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08. Admin rejects with a test-defined reason (@modifies-staging).', true),
  'TR-CMR-018': implemented('TR-CMR-018 | Verify rejection reason display', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08. Rejects with a test-defined reason, then checks the trainer sees it (@modifies-staging).', true),
  'TR-CMR-019': pendingImplemented(
    'TR-CMR-019 | Verify approved hide request',
    'Pending Decision: the sheet says content is hidden "according to the applicable content rules", which are not defined in the source. The test implements the admin approval and the trainer-side hidden check. The student-side audience check needs the BA\'s rule. ' + PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08 (@modifies-staging).',
    true,
  ),
  'TR-CMR-020': implemented('TR-CMR-020 | Verify hidden course availability for existing subscribers', 'Needs STU-01 (a student with a subscription) and DATA C-06. Read-only for the student. PROVISIONAL: the student course screen was not inspected.'),
  'TR-CMR-021': pendingImplemented(
    'TR-CMR-021 | Verify approved republish request',
    'Pending Decision: the sheet says content becomes available "according to its published status" without defining the status a beneficiary sees. The test implements the approval and the trainer-side check. ' + PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-06 (@modifies-staging).',
    true,
  ),
  'TR-CMR-022': implemented('TR-CMR-022 | Verify rejected hide request', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08. Admin rejects a hide request (@modifies-staging).', true),
  'TR-CMR-023': implemented('TR-CMR-023 | Verify rejected republish request', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-06. Admin rejects a republish request (@modifies-staging).', true),
  'TR-CMR-024': implemented('TR-CMR-024 | Verify request status persistence', 'Needs DATA C-03. Read-only: reloads and compares the first row.'),
  'TR-CMR-025': implemented('TR-CMR-025 | Verify request notification', 'Needs DATA C-03. Read-only: lists the decision notification without opening it. Notification row match PROVISIONAL.'),
  'TR-CMR-026': implemented('TR-CMR-026 | Verify request ownership', 'Needs SEC-01 (a second approved trainer) and OTH-01 (a title from the first trainer). Read-only.'),
  'TR-CMR-027': implemented('TR-CMR-027 | Verify related content after deletion approval', PROVISIONAL_ADMIN + 'Needs ADM-01 and DATA C-08. Admin approves a deletion (@modifies-staging).', true),
  'TR-CMR-028': implemented('TR-CMR-028 | Verify student impact after approved lecture changes', 'Needs STU-01 and DATA C-04. Read-only for the student. PROVISIONAL: the student lecture view was not inspected.'),
};
