// Status registry for every Trainer test case ID (source: docs/test-cases/trainer/).
//
// Every ID has exactly one status:
//   automated          implemented AND successfully executed. Needs testTitle and executionEvidence.
//   scripted           code written and statically checked, NOT executed (never becomes automated without authorization).
//   ready-to-automate  clear requirements, no unresolved decisions, no external blocker, NOT implemented yet.
//   blocked            needs an unavailable external dependency or action. Needs a BLOCKER code (see BLOCKERS.md).
//   pending-decision   needs business clarification first. Needs a reason.
//
// Fields:
//   createsAccount: true when the case registers a new account (including partial registrations).
//                   Implemented tests must carry the "@creates-account" tag.
//   modifiesStaging: true when the case changes existing staging data (edits, deletes, requests).
//                   Implemented tests must carry the "@modifies-staging" tag.
//   CI pull-request and nightly runs exclude both tags.
//
// scripts/check-coverage.js fails if any ID is missing, has an invalid status, or breaks these rules.

import { BLOCKER, STATUS } from '../constants.js';
import { coursesStatus } from './status/courses.status.js';
import { consultationsStatus } from './status/consultations.status.js';
import { walletStatus } from './status/wallet.status.js';
import { profileStatus } from './status/profile.status.js';
import { chatStatus } from './status/chat.status.js';
import { notificationsStatus } from './status/notifications.status.js';
import { contentRequestsStatus } from './status/contentRequests.status.js';
import { ratingsStatus } from './status/ratings.status.js';
import { dashboardStatus } from './status/dashboard.status.js';
import { bookingsStatus } from './status/bookings.status.js';
import { accessStatus } from './status/access.status.js';
import { edgeStatus } from './status/edge.status.js';

export { BLOCKER, STATUS };

/**
 * @typedef {{ status: 'automated', testTitle: string, createsAccount: boolean, modifiesStaging: boolean }
 *   | { status: 'ready-to-automate', reason: string, createsAccount: boolean, modifiesStaging: boolean }
 *   | { status: 'blocked', code: string, reason: string, createsAccount: boolean, modifiesStaging: boolean }
 *   | { status: 'pending-decision', reason: string, createsAccount: boolean, modifiesStaging: boolean }} StatusEntry
 */

/** @type {Record<string, StatusEntry>} */
export const trainerStatus = {
  // ---- Module 1: Registration & Account Activation (14 cases) ----

  'TR-REG-001': {
    status: STATUS.PENDING,
    testTitle: "TR-REG-001 | Verify trainer registration with valid data",
    reason: "Pending Decision: the expected \"Pending status\" wording on the waiting screen is not defined (Q-BA-33). The test (tests/trainer/01-registration-activation/trainer-signup.spec.js) registers a trainer end to end and asserts the redirect to /ar/waiting and the text \"تم تحديث الملف الشخصي بنجاح\". It was executed once on 2026-11-09 and passed; the entry stays Pending Decision because the status assertion is open.",
    createsAccount: true,
    modifiesStaging: false,
  },

  'TR-REG-002': {
    status: STATUS.AUTOMATED,
    testTitle: 'TR-REG-002 | Verify mandatory fields validation in Step 1',
    executionEvidence: '2026-11-09: executed on chromium and passed (5 of 5); 1 staging account (output/state/accounts.jsonl)',
    createsAccount: true,
    modifiesStaging: false,
    reason:
      'Clear: each mandatory field (photo, name, country, governorate, city) tested separately; trainer stays on Step 1. Needs a new registration to Step 1. Note: city is in the sheet and on the live site, but not in the validation docs (gap A-04).',
  },
  'TR-REG-003': {
    status: STATUS.AUTOMATED,
    testTitle: 'TR-REG-003 | Verify mandatory documents validation in Step 2',
    executionEvidence: '2026-11-09: executed on chromium and passed (5 of 5); 1 staging account (output/state/accounts.jsonl)',
    createsAccount: true,
    modifiesStaging: false,
    reason:
      'Clear per the sheet: CV, certificates, and introduction video are each required; submit must be blocked when each is missing. Needs a new registration to Step 2. Note: the docs do not list which documents are required (documentation gap).',
  },
  'TR-REG-004': {
    status: STATUS.AUTOMATED,
    testTitle: 'TR-REG-004 | Verify location dropdown selection',
    executionEvidence: '2026-11-09: executed on chromium and passed (5 of 5); 1 staging account (output/state/accounts.jsonl)',
    createsAccount: true,
    modifiesStaging: false,
    reason:
      'Clear: select country, governorate, and city; the options display and the trainer can proceed. Needs a new registration to Step 1.',
  },
  'TR-REG-005': {
    status: STATUS.AUTOMATED,
    testTitle: 'TR-REG-005 | Verify CV upload with supported formats',
    executionEvidence: '2026-11-09: executed on chromium and passed (5 of 5); 1 staging account (output/state/accounts.jsonl)',
    createsAccount: true,
    modifiesStaging: false,
    reason:
      'Clear: PDF and DOC CV files within the allowed size are accepted. Needs a new registration to Step 2. Fixture ready: test-data/files/cv.doc (real Word 97-2003 file; accepted on staging when uploaded as a CV).',
  },
  'TR-REG-006': {
    status: STATUS.PENDING,
    testTitle: "TR-REG-006 | Verify certificate upload with multiple supported files",
    reason: "Pending Decision: the expected \"maximum of 5MB per file\" conflicts with the live 2 MB certificate limit (CONFLICTS B-01, Q-VR-02). Implemented in registration-documents.spec.js: a PDF, a JPG, and a PNG are each accepted and stay listed; the size part is TR-REG-008.",
    createsAccount: true,
    modifiesStaging: false,
  },

  'TR-REG-007': {
    status: STATUS.AUTOMATED,
    testTitle: 'TR-REG-007 | Verify rejection of unsupported document formats',
    executionEvidence: '2026-11-09: executed on chromium and passed (5 of 5); 1 staging account (output/state/accounts.jsonl)',
    createsAccount: true,
    modifiesStaging: false,
    reason:
      'Clear: unsupported files (CV.jpg, certificate.doc) are rejected and cannot be submitted as valid documents. Needs a new registration to Step 2. Fixtures ready: test-data/files/cv.jpg (real JPEG) and certificate.doc (real Word 97-2003 file); both were rejected on staging in their unsupported slots.',
  },
  'TR-REG-008': {
    status: STATUS.PENDING,
    testTitle: "TR-REG-008 | Verify document size limit",
    reason: "Pending Decision: 5 MB (sheet) versus 2 MB certificates on the live site (CONFLICTS B-01, Q-VR-02). Implemented in registration-documents.spec.js with in-memory files of exactly 5 MB and 5 MB + 1 byte for the CV and the certificate. The sheet result is asserted unchanged, so a mismatch is a bug candidate (not confirmed).",
    createsAccount: true,
    modifiesStaging: false,
  },

  'TR-REG-009': {
    status: STATUS.SCRIPTED,
    testTitle: "TR-REG-009 | Verify trainer remains restricted while account is Pending",
    note: "Registers one new trainer and checks that the home, courses, wallet, and consultations pages all send a Pending trainer back to /ar/waiting. The full list of restricted features is not defined (Q-BA-14), so four routes are tested.",
    createsAccount: true,
    modifiesStaging: false,
  },

  'TR-REG-010': {
    status: STATUS.PENDING,
    testTitle: "TR-REG-010 | Verify Contact Support availability before 24 hours",
    reason: "Pending Decision: the Contact Support control was not visible on the captured waiting-screen text, so its place and wording are unknown (Q-BA-33). The test asserts that the control, when present, is not usable on a new Pending account.",
    createsAccount: true,
    modifiesStaging: false,
  },

  'TR-REG-011': {
    status: STATUS.SCRIPTED,
    testTitle: "TR-REG-011 | Verify Contact Support activation after 24 hours",
    note: "Needs a Pending trainer older than 24 hours (AGED_PENDING_TRAINER_PHONE and _PASSWORD; a test cannot backdate an account, Q-API-03). Logs in on a fresh device and checks the waiting page, an enabled Contact Support control, and no status change. Skips with the variable names when the account is not set.",
    createsAccount: false,
    modifiesStaging: false,
  },

  'TR-REG-012': {
    status: STATUS.SCRIPTED,
    testTitle: "TR-REG-012 | Verify rejected trainer can edit rejected information",
    note: "Needs a rejected trainer account (REJECTED_TRAINER_PHONE and _PASSWORD; an admin must reject one, ADM-01). PROVISIONAL: the rejection screen texts \"تم رفض البيانات\" and \"تعديل البيانات\" come from docs/03 section 2 [C S8] and were not seen live.",
    createsAccount: false,
    modifiesStaging: false,
  },

  'TR-REG-013': {
    status: STATUS.SCRIPTED,
    testTitle: "TR-REG-013 | Verify resubmission after correcting rejected data",
    note: "Needs a rejected trainer account (REJECTED_TRAINER_*), used once per rejection (@modifies-staging). PROVISIONAL: the resubmit control text is not known. Expects the waiting screen afterwards and no access to /ar/trainer.",
    createsAccount: false,
    modifiesStaging: true,
  },

  'TR-REG-014': {
    status: STATUS.SCRIPTED,
    testTitle: "TR-REG-014 | Verify trainer access after admin approval",
    note: "Registers a trainer, then an admin approves it, then the trainer logs in and reaches the home and courses pages (@creates-account, @modifies-staging). PROVISIONAL admin screens at the documented host (env.adminBaseUrl); needs the admin account (ADM-01).",
    createsAccount: true,
    modifiesStaging: true,
  },


  // ---- Module 2: Courses Management (64 cases) ----
  ...coursesStatus,

  // ---- Module 3: Consultations (72 cases) ----
  ...consultationsStatus,

  // ---- Module 4: Wallet & Financial (79 cases) ----
  ...walletStatus,

  // ---- Module 5: Profile & Account (44 cases) ----
  ...profileStatus,

  // ---- Module 6: Chat & Communication (20 cases) ----
  ...chatStatus,

  // ---- Module 7: Notifications and content requests (16 + 28 cases) ----
  ...notificationsStatus,
  ...contentRequestsStatus,

  // ---- Module 8: Reviews and ratings (33 cases) ----
  ...ratingsStatus,

  // ---- Module 9: Dashboard, students, performance (20 cases) ----
  ...dashboardStatus,

  // ---- Module 10: Bookings, service settings, reports (27 cases) ----
  ...bookingsStatus,

  // ---- Module 11: Login, session, navigation (17 cases) ----
  ...accessStatus,

  // ---- Module 12: Missing edge cases (56 cases) ----
  ...edgeStatus,
};
