// Module 11 — Login and Session (TR-AUTH-001 … 009), Website Navigation (TR-NAV-001 … 008).
// Source: docs/test-cases/trainer/11-website-access-navigation.md
//
// Every case has an implemented test in tests/trainer/11-access/. The login tests use a fresh browser context on
// disposable trainer B, so no shared session is touched. Verified: the login form, the wrong-password message, the device
// check, the sidebar items and their routes, and the ten page headings. PROVISIONAL: what the logout button does after
// the click, and the login messages for empty fields (from 04 §1, not seen live). None of these cases changes data.
import { STATUS } from '../../constants.js';

const impl = (testTitle, note) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: false, modifiesStaging: false,
});
const pend = (testTitle, reason) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: false, modifiesStaging: false,
});

const FRESH = 'Fresh browser context on disposable trainer B (a logout never touches a shared session). ';

export const accessStatus = {
  // ---- Login and session ----
  'TR-AUTH-001': impl('TR-AUTH-001 | Verify trainer login', FRESH + 'Phone, password, and the device check lead to /ar/trainer (verified sequence).'),
  'TR-AUTH-002': impl('TR-AUTH-002 | Verify invalid credentials', 'Verified: a wrong login shows "رقم الهاتف أو كلمة المرور غير صحيحة" and stays on /ar/login. Uses a phone with no account, so no real account is locked.'),
  'TR-AUTH-003': impl('TR-AUTH-003 | Verify required login fields', 'The messages "أدخل رقم الموبايل" and "اكتب كلمة المرور" come from 04 §1 and were not seen live; a different wording is a finding.'),
  'TR-AUTH-004': pend('TR-AUTH-004 | Verify suspended account login', 'Pending Decision: "the configured suspended-account behavior" is not defined (Q-BA-13). Needs a trainer an admin suspended (SUSPENDED_TRAINER_*). The test accepts either a non-home page or a suspension message.'),
  'TR-AUTH-005': impl('TR-AUTH-005 | Verify logout', FRESH + 'PROVISIONAL: the sidebar button exists; its result after the click was not observed.'),
  'TR-AUTH-006': impl('TR-AUTH-006 | Verify protected page after logout', FRESH + 'After logout, /ar/trainer/wallet must redirect to the login page.'),
  'TR-AUTH-007': impl('TR-AUTH-007 | Verify session persistence after refresh', FRESH),
  'TR-AUTH-008': impl('TR-AUTH-008 | Verify session expiration', FRESH + 'Expiry is simulated by clearing cookies and storage (the server lifetime is unknown, Q-API-06).'),
  'TR-AUTH-009': impl('TR-AUTH-009 | Verify browser back after logout', FRESH + 'After logout and Back, the trainer sidebar must not be shown.'),

  // ---- Navigation ----
  'TR-NAV-001': impl('TR-NAV-001 | Verify main navigation', 'Verified: the six sidebar buttons open /courses, /consulting, /consulting-appointments, /content-management-requests, /settings, and the home page. Read-only.'),
  'TR-NAV-002': impl('TR-NAV-002 | Verify direct page access', 'Verified: ten routes and their H1 headings, plus the messages list. Read-only.'),
  'TR-NAV-003': pend('TR-NAV-003 | Verify unavailable page access', 'Pending Decision: the unavailable-page design is not defined (Q-PR-13). Inspection saw HTTP 200 and an empty page for unknown routes, so the test is expected to expose a gap. Read-only.'),
  'TR-NAV-004': pend('TR-NAV-004 | Verify unauthorized page access', 'Pending Decision: the restricted-page handling is not defined (Q-RP-05). The test asserts the student dashboard is not shown to a trainer. Read-only.'),
  'TR-NAV-005': impl('TR-NAV-005 | Verify navigation after refresh', 'Read-only: four routes keep their URL and heading after a reload.'),
  'TR-NAV-006': impl('TR-NAV-006 | Verify navigation links', 'Verified: the seven Settings links and their routes. The sidebar items are buttons, not links. Read-only.'),
  'TR-NAV-007': impl('TR-NAV-007 | Verify browser back and forward', 'Read-only: Back and Forward keep the session.'),
  'TR-NAV-008': pend('TR-NAV-008 | Verify page loading and error handling', 'Pending Decision: loading and error states are not designed (Q-PR-13); request blocking on staging needs approval (Q-AR-02). The test blocks the API and checks the frame stays usable. Read-only.'),
};
