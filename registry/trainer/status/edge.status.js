// Module 12 — Missing edge cases (EDGE-001 … EDGE-056). Source: docs/test-cases/trainer/12-missing-edge-cases.md
//
// The EDGE rows give only a scenario and an expected result (no preconditions or steps). Each test records the
// precondition the implementer chose from the module context (Q-AR-07). Expected results are the sheet's, unchanged.
// Every case has an implemented test in tests/trainer/12-edge/. Cases that cut or slow the network on staging need approval
// (Q-AR-02) and are Pending Decision with the full test written. Cases that change data use disposable trainer A.
import { STATUS } from '../../constants.js';

const impl = (testTitle, note, { creates = false, modifies = false } = {}) => ({
  status: STATUS.SCRIPTED, testTitle, note, createsAccount: creates, modifiesStaging: modifies,
});
const pend = (testTitle, reason, { creates = false, modifies = false } = {}) => ({
  status: STATUS.PENDING, testTitle, reason, createsAccount: creates, modifiesStaging: modifies,
});

const REG = { creates: true };
const NET = 'Network interruption or delay on staging needs approval (Q-AR-02). ';

export const edgeStatus = {
  // ---- Registration ----
  'EDGE-001': impl('EDGE-001 | Refresh page while completing profile data', 'New trainer at Step 1; the name is typed, then the page is reloaded. The form\'s save behavior is undefined (Q-PR-09), so the data may be kept or cleanly reset, never corrupted.', REG),
  'EDGE-002': impl('EDGE-002 | Navigate Back/Forward during profile completion', 'Step 1 to Step 2, then Back and Forward: exactly one step is shown, and Step 1 keeps the typed name.', REG),
  'EDGE-003': impl('EDGE-003 | Upload corrupted, empty, or unsupported file with a valid extension', 'In-memory empty, corrupted, and text files named .pdf are uploaded as a CV and must not be listed.', REG),
  'EDGE-004': impl('EDGE-004 | Upload a file whose actual content type differs from its extension', 'A real PNG is uploaded under a .pdf name and must be rejected. Server-side content checking is not confirmed (Q-API-11).', REG),
  'EDGE-005': pend('EDGE-005 | Upload the same certificate/file more than once', 'Pending Decision: "duplicate handling follows the platform rules" without stating them (Q-VR-02). The test asserts only that no identical entry is listed twice.', REG),
  'EDGE-006': pend('EDGE-006 | Interrupt file upload or lose connection during upload', 'Pending Decision: ' + NET + 'The connection is cut during the video upload, and no incomplete file may be treated as uploaded.', REG),
  'EDGE-007': impl('EDGE-007 | Change country/governorate repeatedly before submission', 'The governorate is switched three times; the city chosen for the old governorate must not be retained.', REG),
  'EDGE-008': pend('EDGE-008 | Submit profile after changing data while an earlier submission is still processing', 'Pending Decision: ' + NET + 'The final submit is delayed and pressed twice; at most one write request may leave the browser.', REG),

  // ---- Notifications ----
  'EDGE-038': impl('EDGE-038 | Open the same notification repeatedly', 'Disposable trainer A needs an unread notification (N-02). Opens it three times; at most one unread notification is consumed. @modifies-staging.', { modifies: true }),
  'EDGE-039': impl('EDGE-039 | Receive a new notification while viewing the notification list', 'PROVISIONAL student booking steps. Needs a bookable consultation of disposable trainer A (DATA_BOOKABLE_CONSULTATION_TITLE) and a student. @modifies-staging.', { modifies: true }),
  'EDGE-040': impl('EDGE-040 | Open a notification whose linked item has been deleted or hidden', 'Needs a "تم حذف" or "تم إخفاء" notification on disposable trainer A (N-04). No error page may appear. @modifies-staging.', { modifies: true }),

  // ---- Content requests ----
  'EDGE-041': pend('EDGE-041 | Submit multiple requests for the same content before receiving a decision', 'Pending Decision: the request conflict rules are not defined (Q-BA-22). PROVISIONAL change screens; needs a published course on disposable trainer A (C-03a). @modifies-staging.', { modifies: true }),
  'EDGE-042': impl('EDGE-042 | Open a request after its related course/lecture/consultation changes status', 'Needs a request whose content changed status (C-08). Read-only. PROVISIONAL detail view.'),
  'EDGE-043': pend('EDGE-043 | Refresh the page while submitting a content request', 'Pending Decision: ' + NET + 'PROVISIONAL change screens; needs a published course on disposable trainer A (C-03a). @modifies-staging.', { modifies: true }),

  // ---- Ratings, students, dashboard ----
  'EDGE-044': impl('EDGE-044 | Open ratings while new ratings are added or existing data changes', 'PROVISIONAL student rating screens (RAT-05). The trainer\'s count equals the listed reviews after a refresh. @modifies-staging.', { modifies: true }),
  'EDGE-045': impl('EDGE-045 | Open a student record after subscription status changes', 'PROVISIONAL: no Students screen was found (Q-PR-04); skips with that reason. Read-only.'),
  'EDGE-046': impl('EDGE-046 | Search/filter students, then navigate between pages or refresh', 'PROVISIONAL: no Students screen was found (Q-PR-04); skips with that reason. Read-only.'),
  'EDGE-047': pend('EDGE-047 | Compare dashboard totals with the corresponding visible lists', 'Pending Decision: each metric\'s definition is not given (Q-BA-30). The test compares course earnings with the wallet and the rating count with the listed reviews. Read-only.'),
  'EDGE-048': pend('EDGE-048 | Open dashboard while some data is loading or unavailable', 'Pending Decision: loading and error states are not designed (Q-PR-13); ' + NET + 'Earnings and rating requests are blocked; the dashboard must stay usable. Read-only.'),

  // ---- Website general ----
  'EDGE-049': impl('EDGE-049 | Open the same account in multiple browser tabs and perform conflicting actions', 'Two tabs save different schedule durations on disposable trainer A; after a refresh both tabs show the same value. @modifies-staging.', { modifies: true }),
  'EDGE-050': impl('EDGE-050 | Use browser Back/Forward after submitting an action', 'After a schedule save on disposable trainer A, Back and Forward send no new write request. @modifies-staging.', { modifies: true }),
  'EDGE-051': pend('EDGE-051 | Lose internet connection during navigation or form submission', 'Pending Decision: ' + NET + 'The schedule is saved offline on disposable trainer A and must not be stored. @modifies-staging.', { modifies: true }),
  'EDGE-052': pend('EDGE-052 | Restore internet connection after a failed action', 'Pending Decision: ' + NET + 'A failed schedule save is retried once online and must save once. @modifies-staging.', { modifies: true }),
  'EDGE-053': impl('EDGE-053 | Open protected pages directly using copied URLs', 'Read-only: three copied URLs redirect an anonymous browser to the login page, and the second trainer does not see the data trainer\'s consultation. The handling itself is undefined (Q-RP-05).'),
  'EDGE-054': impl('EDGE-054 | Use browser refresh on a nested page', 'Read-only: /consulting/<id>/reviews reloads in place with no redirect loop.'),
  'EDGE-055': impl('EDGE-055 | Open pages with long text, special characters, or Arabic/English mixed content', 'Read-only: the data trainer\'s long Arabic course and consultation pages show no horizontal overflow and keep their actions.'),
  'EDGE-056': pend('EDGE-056 | Use browser zoom or a smaller viewport', 'Pending Decision: viewport and zoom thresholds are not given (Q-AR-04). The test uses 390 x 844 and 720 x 450 and checks the Courses page has no horizontal scroll. Read-only.'),

  // ---- Courses (disposable trainer A) ----
  'EDGE-009': impl('EDGE-009 | Submit the same course multiple times using repeated clicks', 'The final "إضافة الكورس" is pressed three times; exactly one course with that title must exist. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-010': pend('EDGE-010 | Refresh or leave the page while creating/editing a course', 'Pending Decision: the draft-saving behavior is not defined (Q-PR-09). The wizard is reloaded at Step 3; no course may be created and no success state shown. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-011': impl('EDGE-011 | Upload files with identical names but different content', 'Step 1 only (nothing is submitted): a cover and an attachment share one name but hold different images; both entries must be listed.'),
  'EDGE-012': impl('EDGE-012 | Remove or replace an uploaded file before submitting', 'Step 1 only (nothing is submitted): a replaced cover leaves only the new file listed.'),
  'EDGE-013': impl('EDGE-013 | Submit a course after its data becomes outdated due to another action', 'A course is deleted in one tab and edited in another; the deleted course must not return. PROVISIONAL edit and delete confirmations. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-014': impl('EDGE-014 | Add lectures rapidly or submit multiple lecture uploads', 'A course with three lectures is created; the counter shows 3 and each lecture appears once. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-015': pend('EDGE-015 | Delete or edit a lecture while another lecture is being uploaded', 'Pending Decision: ' + NET + 'A third lecture is added slowly while the first is deleted; the final list must be accurate. PROVISIONAL lecture controls. @modifies-staging.', { modifies: true }),
  'EDGE-016': pend('EDGE-016 | Reach the declared lecture limit, then attempt another upload', 'Pending Decision: the declared-lecture-count policy (A-07, Q-BA-19). Declared 1, added 1, then another lecture is attempted and must be prevented. PROVISIONAL add-lecture form. @modifies-staging.', { modifies: true }),
  'EDGE-017': impl('EDGE-017 | Open a course/lecture details page after its status changes', 'PROVISIONAL admin screens; needs the admin account (ADM-01). The admin approves while the detail page is open; the status shown must change. @modifies-staging.', { modifies: true }),

  // ---- Consultations (disposable trainer A) ----
  'EDGE-018': impl('EDGE-018 | Submit consultation or schedule changes through repeated clicks', 'The consultation "إضافة" and the schedule "حفظ" are each pressed three times; exactly one consultation is added and the schedule is stored once. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-019': impl('EDGE-019 | Change shared schedule while multiple consultations already exist', 'Two consultations exist, the schedule is changed, and both consultations remain unchanged. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-020': pend('EDGE-020 | Create overlapping slots across different days or consultations', 'Pending Decision: overlap rules are not defined (Q-VR-13). Two overlapping slots are saved on one day; at most one may be stored. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-021': impl('EDGE-021 | Remove a schedule slot that has an existing booking', 'PROVISIONAL admin and student steps; needs the admin and a student (ADM-01, ST-01). The booking must still be listed after the slot is removed (the booking rules are open, Q-BA-10). @modifies-staging.', { modifies: true }),
  'EDGE-022': impl('EDGE-022 | Open an old booking link after the consultation is hidden or changed', 'PROVISIONAL admin and student steps (ADM-01, ST-01). The bookings URL still lists the booking after the consultation is hidden. @modifies-staging.', { modifies: true }),
  'EDGE-023': pend('EDGE-023 | Start or end a session with delayed page response', 'Pending Decision: ' + NET + 'The booking must also be inside the start window (Q-BA-12, Q-API-03). Start is pressed twice with delayed responses; the booking must be in one state only. Needs ADM-01 and ST-01. @modifies-staging.', { modifies: true }),
  'EDGE-024': impl('EDGE-024 | Refresh or reopen the session page after the session ends', 'Needs ADM-01, ST-01, and a booking inside the start window (Q-BA-12). PROVISIONAL student end control. After the session ends and the page reloads, the booking is under "مكتمل" with no start button. @modifies-staging.', { modifies: true }),

  // ---- Wallet ----
  'EDGE-025': impl('EDGE-025 | Submit withdrawal while wallet balance changes in another browser session', 'Needs a FUNDED disposable trainer A (W-01). A stale withdraw dialog must not close after another tab withdrew the whole balance. @modifies-staging.', { modifies: true }),
  'EDGE-026': pend('EDGE-026 | Submit withdrawal with decimal values or very small amounts', 'Pending Decision: decimals and the minimum are not defined (Q-BA-06, Q-BA-07). A sub-cent amount must never be accepted. Needs W-01. @modifies-staging.', { modifies: true }),
  'EDGE-027': pend('EDGE-027 | Double-click withdrawal or top-up submission', 'Pending Decision: a top-up starts a payment with no test mode (Q-API-04), so only the withdrawal is pressed twice; at most one request may be created. Needs W-01. @modifies-staging.', { modifies: true }),
  'EDGE-028': impl('EDGE-028 | Refresh or revisit the wallet after a transaction', 'Read-only on the data trainer: balance, transaction ids, and uniqueness are unchanged after two reloads.'),
  'EDGE-029': impl('EDGE-029 | Update or delete a bank account used by a pending withdrawal', 'Needs a pending withdrawal on disposable trainer A (DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE=true, W-01). PROVISIONAL account edit controls. Pending request rows must not change. @modifies-staging.', { modifies: true }),
  'EDGE-030': pend('EDGE-030 | Open withdrawal page before and after the allowed withdrawal period', 'Pending Decision: the "last week" definition and timezone (Q-BA-05); a test cannot move the server date (Q-API-03). Today\'s availability must match the last 7 days of the month. Needs W-01. @modifies-staging.', { modifies: true }),

  // ---- Profile ----
  'EDGE-031': impl('EDGE-031 | Change profile information while another profile page is open', 'Two profile tabs on disposable trainer A; after a name change and a refresh both show the new name; the original is restored. @modifies-staging.', { modifies: true }),
  'EDGE-032': pend('EDGE-032 | Attempt account deletion more than once or refresh during deletion', 'Pending Decision: the live confirmation schedules deletion for 30 days (A-19, Q-BA-01). IRREVERSIBLE: runs only with ALLOW_DISPOSABLE_ACCOUNT_DELETION=true and consumes disposable trainer B. @modifies-staging.', { modifies: true }),
  'EDGE-033': pend('EDGE-033 | Access a previously opened protected page after account deletion', 'Pending Decision: A-19 (Q-BA-01). IRREVERSIBLE: runs only with ALLOW_DISPOSABLE_ACCOUNT_DELETION=true and consumes disposable trainer A. @modifies-staging.', { modifies: true }),

  // ---- Chat ----
  'EDGE-034': pend('EDGE-034 | Send a message repeatedly due to delayed response', 'Pending Decision: ' + NET + 'Chat shows the same demo conversations on every account (Q-PR-19). Send is pressed twice with delayed responses; at most one message may appear. @modifies-staging.', { modifies: true }),
  'EDGE-035': pend('EDGE-035 | Send a message while conversation status changes', 'Pending Decision: what closes a conversation is not defined (Q-BA-23); needs a closed conversation (CH-01). A message typed into a closed conversation must not be delivered. @modifies-staging.', { modifies: true }),
  'EDGE-036': impl('EDGE-036 | Open the same conversation in multiple tabs and send messages from both', 'Two tabs on one conversation each send a message; after a reload both tabs show both messages once, in order. Disposable trainer A. @modifies-staging.', { modifies: true }),
  'EDGE-037': pend('EDGE-037 | Open a conversation after its related booking/course becomes unavailable', 'Pending Decision: access rules after an item disappears are not defined (Q-BA-23, Q-BA-24), and no conversation is tied to an item (Q-PR-19). Every conversation must still open cleanly.'),
};
