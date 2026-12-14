// Module 2 — Courses Management (TR-CRS-001 … TR-CRS-064). Source: docs/test-cases/trainer/02-courses.md
//
// Updated after READ-ONLY inspection of staging with an approved trainer (see docs/test-cases/trainer/INSPECTION-courses.md).
//
// Classification rule (same as every module):
//   - Pending Decision when an unresolved business rule affects the expected result, even if the case
//     also needs a dependency. The conflict ID (A-xx) refers to docs/test-cases/trainer/CONFLICTS.md.
//   - Scripted when complete code and verified locators exist (written and statically checked, NOT executed).
//   - Partially Prepared when page objects exist for part of the flow but the case cannot be fully scripted.
//   - Otherwise Blocked, with the primary dependency as the code.
//
// UPDATE (2026-11-10): every case now has an implemented test in tests/trainer/02-courses/ (specs courses-step1-validation,
// courses-step2-validation, courses-step1-extra, courses-step2-extra, courses-submission, courses-lectures,
// courses-lifecycle). Disposable trainers create and change data; the primary and data trainers are read-only. Entries
// below with impl() are Scripted (not executed); with pend() they are Pending Decision with the test written.
//
// Original inspection note: what inspection could reach without modifying data: My Courses (empty list) and Add Course Step 1.
// Step 2 (المميزات) and Step 3 (رفع المحاضرة) open only after Step 1 passes, which needs a cover image and an
// intro video upload. Uploads were not allowed, so those steps are UNMAPPED-UI.
import { STATUS } from '../../constants.js';

const flags = { createsAccount: false };

const blocked = (code, reason) => ({ status: STATUS.BLOCKED, code, reason, ...flags, modifiesStaging: true });
const pending = (reason) => ({ status: STATUS.PENDING, reason, ...flags, modifiesStaging: true });
const partial = (reason) => ({ status: STATUS.PARTIAL, reason, ...flags, modifiesStaging: true });
/** Code and locators complete; checked statically; not executed. These tests save nothing and upload nothing. */
const scripted = (testTitle, note) => ({
  status: STATUS.SCRIPTED,
  testTitle,
  note,
  ...flags,
  modifiesStaging: false,
});

/** Implemented test (real steps and assertions), statically checked, NOT executed. Needs data or roles at run time. */
const impl = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED, testTitle, note, ...flags, modifiesStaging,
});
/** Implemented test whose expected result depends on an open business rule (named in the reason). */
const pend = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING, testTitle, reason, ...flags, modifiesStaging,
});

const STEP2_UNMAPPED =
  'Step 2 (المميزات) is not mapped: it opens only after Step 1 passes, which needs a cover image and intro video upload (not allowed during inspection). ';
const STEP3_UNMAPPED =
  'The lecture step (Step 3) and the final submit are not mapped: they are reachable only after Step 1 and Step 2 pass, which needs uploads (not allowed during inspection). ';

export const coursesStatus = {
  // ---- A. Course creation and field validations ----
  'TR-CRS-001': impl("TR-CRS-001 | Verify creating a course with valid data", "Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). Success is judged by the course appearing in the list.", true),
  'TR-CRS-002': pend("TR-CRS-002 | Verify selecting educational course type", "Pending Decision: the Educational and Professional forms are identical in the DOM with no type indicator, so \"the Educational form is displayed\" is asserted as \"the Step 1 form opens\" (Q-PR-07). Primary trainer, read-only.", false),
  'TR-CRS-003': pend("TR-CRS-003 | Verify selecting professional course type", "Pending Decision: same as TR-CRS-002 for Professional (Q-PR-07). Primary trainer, read-only.", false),
  'TR-CRS-004': scripted('TR-CRS-004 | Verify mandatory cover image validation', 'Fills valid title and description, clicks next with no cover, expects the cover-required message and that Step 1 stays active. No upload, nothing saved.'),
  'TR-CRS-005': impl("TR-CRS-005 | Verify cover image format and size validation", "Disposable trainer A. Client-side only (no draft is created). Five files via setInputFiles: JPG, JPEG, PNG accepted; PDF and 2 MB + 1 byte rejected. Accepted = name shown and the cover message cleared (verified for the PNG).", false),
  'TR-CRS-006': scripted('TR-CRS-006 | Verify mandatory introduction video validation', 'Fills valid title and description, clicks next with no video, expects the video-required message and that Step 1 stays active. No upload, nothing saved.'),
  'TR-CRS-007': pend("TR-CRS-007 | Verify introduction video format, size and duration", "Pending Decision: the sheet fixes MP4/MOV, 50 MB, 2 minutes; TR-CRS-033 says admin-configured and Figma reads \"5MP\" (CONFLICTS A-06, Q-VR-04). Disposable trainer A. Client-side only (no draft is created). The 2:01 row needs DATA_VIDEO_OVER_2_MINUTES_PATH (a real MP4 over two minutes).", false),
  'TR-CRS-008': scripted('TR-CRS-008 | Verify course title boundary validation', 'Data-driven over 1, 2, 150, and 151 characters; each row uses a fresh dialog and checks aria-invalid on the title. Inspection saw a 1-character and a 151-character title NOT flagged at Step 1, so the invalid rows are expected to fail until the app rejects them (at Step 1 or later); the script still asserts the sheet\'s expected result.'),
  'TR-CRS-009': impl("TR-CRS-009 | Verify trimming leading and trailing spaces", "Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). The saved title is read from the edit form of the saved course (verified field).", true),
  'TR-CRS-010': scripted('TR-CRS-010 | Verify course description boundary validation', 'Data-driven over 4, 5, 500, and 501 characters; each row uses a fresh dialog and checks aria-invalid on the description. Inspection saw a 4-character and a 501-character description NOT flagged at Step 1, so the invalid rows are expected to fail until the app rejects them (at Step 1 or later); the script still asserts the sheet\'s expected result.'),
  'TR-CRS-011': scripted('TR-CRS-011 | Verify required description validation', 'Empty description with a valid title: expects the description flagged (aria-invalid), the title not flagged, and Step 1 still active. Nothing saved.'),
  'TR-CRS-012': impl("TR-CRS-012 | Verify adding optional course attachments", "Disposable trainer A. Client-side only (no draft is created). Step 2 is reached with and without an attachment (PDF and PNG).", false),
  'TR-CRS-013': pend("TR-CRS-013 | Verify invalid course attachment rejection", "Pending Decision: supported attachment formats and the size limit are not defined (Q-VR-05). The test rejects an executable and an archive; the oversized row needs the limit. Disposable trainer A. Client-side only (no draft is created). ", false),
  'TR-CRS-014': pend("TR-CRS-014 | Verify specialty selection validation", "Pending Decision: the sheet says specialty is required, Figma says optional, and the live field is pre-selected (CONFLICTS A-01, Q-BA-21). The test sets an invalid value on the hidden native select and expects the wizard not to advance. Disposable trainer A. Client-side only (no draft is created). ", false),
  'TR-CRS-015': impl("TR-CRS-015 | Verify maximum requirements length", "Disposable trainer A. Client-side only (no draft is created). Rows 500 (accepted) and 501 (rejected). Expected to expose the bug candidate: a 501-character text advanced in one run and the field has no maxlength.", false),
  'TR-CRS-016': impl("TR-CRS-016 | Verify maximum learning outcomes length", "Disposable trainer A. Client-side only (no draft is created). Same rows as TR-CRS-015 on the outcomes field.", false),
  'TR-CRS-017': impl("TR-CRS-017 | Verify learning topics selection boundaries", "Disposable trainer A. Client-side only (no draft is created). Rows 0, 1, 20, 21 topics. PROVISIONAL: custom topics are typed into the verified combobox \"ماذا سنتعلم\" and confirmed with Enter.", false),
  'TR-CRS-018': impl("TR-CRS-018 | Verify adding custom learning topics", "Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). The custom topic is checked on the saved course detail. PROVISIONAL: confirming a topic with Enter.", true),
  'TR-CRS-019': scripted('TR-CRS-019 | Verify lecture count required and positive integer validation', 'Data-driven over empty, 0, -1, 1.5, and 3 (courses.js lectureCountCases). Each row uses a fresh wizard with the existing fixtures, advances to Step 2, then clicks Next once. Observed 2026-11-09: empty is rejected with "أدخل عدد المحاضرات."; 0, -1, and 1.5 ADVANCE, which contradicts the sheet (application bug candidate). The sheet expectation is unchanged; the test is expected to fail on those rows until fixed.'),
  'TR-CRS-020': scripted('TR-CRS-020 | Verify total duration boundary validation', 'Data-driven over 4, 5, 6, -1, and 5.5 (courses.js totalDurationCases). Observed 2026-11-09: -1 is rejected with "أدخل مدة صحيحة أكبر من صفر بالدقائق."; 5 and 6 advance; 4 and 5.5 ADVANCE, which contradicts the sheet (application bug candidate). The sheet expectation is unchanged; the test is expected to fail on those rows until fixed.'),
  'TR-CRS-021': pend("TR-CRS-021 | Verify course price validation", "Pending Decision: the sheet rejects price 0 but a client note says 0 is shown as free (CONFLICTS A-02, Q-BA-20). The sheet's rows are asserted: empty, 0, -1, 1.5, 1000000 rejected; 999999 accepted. Disposable trainer A. Client-side only (no draft is created). ", false),

  // ---- B. Course submission and admin review ----
  'TR-CRS-022': impl("TR-CRS-022 | Verify submitting a course with at least one lecture", "Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). The listed course must carry the verified badge \"قيد المراجعة\".", true),
  'TR-CRS-023': impl("TR-CRS-023 | Verify preventing submission without lectures", "Disposable trainer A. The final submit is attempted with no lecture; the wizard must stay open and no course may be listed.", true),
  'TR-CRS-024': pend("TR-CRS-024 | Verify submitting fewer lectures than declared count", "Pending Decision: the declared-count policy is not defined (CONFLICTS A-07, Q-BA-19). Declared 3, one lecture added; the saved course shows \"1/3\" in the verified lectures heading (a course with this shape exists on the data trainer). Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). ", true),
  'TR-CRS-025': pend("TR-CRS-025 | Verify preventing lectures exceeding declared count", "Pending Decision: CONFLICTS A-07 (Q-BA-19). Declared 3, three lectures added, a fourth must not be addable. PROVISIONAL: the add-lecture control inside the wizard. Disposable trainer A. Nothing is submitted.", false),
  'TR-CRS-026': impl("TR-CRS-026 | Verify course visibility while Pending", "Data trainer (read-only): the Pending course shows the verified badge \"قيد المراجعة\"; a student must not find it. Needs a student (ST-01). PROVISIONAL student screens (never inspected). ", false),
  'TR-CRS-027': impl("TR-CRS-027 | Verify course publication after admin approval", "Disposable trainer A. Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. PROVISIONAL student screens (never inspected). Creates a course through the verified wizard (final submit not yet observed). @modifies-staging.", true),
  'TR-CRS-028': impl("TR-CRS-028 | Verify rejected course behavior", "Disposable trainer A. Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. Creates a course through the verified wizard (final submit not yet observed). The rejection reason is looked for on the course page (PROVISIONAL location).", true),
  'TR-CRS-029': pend("TR-CRS-029 | Verify editing a rejected course", "Pending Decision: the sheet lets the trainer edit a Rejected course with no admin request; the documents say all course changes are admin requests (CONFLICTS A-03, Q-BA-18). The sheet is asserted: the edit saves and no request appears. Needs a Rejected course (DATA_REJECTED_COURSE_TITLE, which an admin must reject). Disposable trainer A. Uses the verified edit wizard.", true),
  'TR-CRS-030': pend("TR-CRS-030 | Verify deleting a rejected course", "Pending Decision: CONFLICTS A-03 (Q-BA-18). Needs DATA_REJECTED_COURSE_TITLE. PROVISIONAL: the delete confirmation dialog. Disposable trainer A. ", true),

  // ---- C. Course lectures management ----
  'TR-CRS-031': impl("TR-CRS-031 | Verify lecture title boundary validation", "Disposable trainer A. Rows 1, 2, 100, 101 characters, each a fresh wizard with a valid video and the final submit (valid rows create a course; invalid rows must leave the wizard open).", true),
  'TR-CRS-032': impl("TR-CRS-032 | Verify mandatory lecture video validation", "Disposable trainer A. A title alone, and the Bunny mode with an empty field, must both be rejected at the final submit.", true),
  'TR-CRS-033': pend("TR-CRS-033 | Verify uploading lecture video", "Pending Decision: \"according to admin-configured limits\" has no limits defined and TR-CRS-007 fixes them (CONFLICTS A-06, Q-VR-04). A valid MP4 must be accepted (name shown). Disposable trainer A. Client-side only (no draft is created). ", false),
  'TR-CRS-034': impl("TR-CRS-034 | Verify adding lecture using Bunny ID", "Disposable trainer A. Needs DATA_VALID_BUNNY_URL, a real Bunny Stream playback URL, and provider access (Q-API-10, EXTERNAL-VIDEO dependency). The live field takes a URL, not an ID (CONFLICTS A-08, Q-PR-08).", true),
  'TR-CRS-035': impl("TR-CRS-035 | Verify invalid Bunny ID handling", "Disposable trainer A. An obviously invalid URL is submitted; the wizard must stay open and no course may be listed.", true),
  'TR-CRS-036': impl("TR-CRS-036 | Verify adding optional lecture attachments", "Disposable trainer A. Two courses, one lecture with a PDF attachment and one without; both must be created.", true),
  'TR-CRS-037': impl("TR-CRS-037 | Verify newly added lecture review status", "Disposable trainer A. Needs a Published course (C-03a, DATA_PUBLISHED_COURSE_TITLE). Uses the verified \"إضافة محاضرة جديدة\" button; PROVISIONAL: its form. The new lecture must show \"قيد المراجعة\" while the course stays Published.", true),
  'TR-CRS-038': pend("TR-CRS-038 | Verify editing a Pending lecture", "Pending Decision: the sheet lets the trainer edit a Pending lecture directly; the documents say lecture changes are admin requests (CONFLICTS A-03, Q-BA-18). Verified lecture row and \"تعديل <title>\" menu button; PROVISIONAL: the menu item and edit form. Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). ", true),
  'TR-CRS-039': pend("TR-CRS-039 | Verify deleting a Pending lecture", "Pending Decision: CONFLICTS A-03 (Q-BA-18). PROVISIONAL: the lecture delete menu item and confirmation. Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). ", true),
  'TR-CRS-040': pend("TR-CRS-040 | Verify editing a Rejected lecture", "Pending Decision: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture (DATA_REJECTED_LECTURE_COURSE_TITLE and DATA_REJECTED_LECTURE_TITLE, an admin rejection). Disposable trainer A. ", true),
  'TR-CRS-041': pend("TR-CRS-041 | Verify deleting a Rejected lecture", "Pending Decision: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture (admin). Disposable trainer A. ", true),
  'TR-CRS-042': impl("TR-CRS-042 | Verify editing a Published lecture", "Disposable trainer A. Needs a Published course with a published lecture (C-04). The lecture must stay unchanged and a content request must exist. PROVISIONAL: menu item and edit form.", true),
  'TR-CRS-043': impl("TR-CRS-043 | Verify deleting a Published lecture", "Disposable trainer A. Needs C-04. The lecture must remain and a request must exist. PROVISIONAL: menu item and confirmation.", true),
  'TR-CRS-044': impl("TR-CRS-044 | Verify independent lecture upload status", "Disposable trainer A. Request interception: running it on staging needs approval (Q-AR-02). PROVISIONAL: which request carries a lecture and the failed-state wording. Three lectures, the second one's upload is aborted.", true),

  // ---- D. Published course management ----
  'TR-CRS-045': impl("TR-CRS-045 | Verify requesting modification of a Published course", "Disposable trainer A. Needs a Published course (C-03a). Uses the verified edit wizard; the published page text must be unchanged and a request must exist.", true),
  'TR-CRS-046': pend("TR-CRS-046 | Verify increasing declared lecture count", "Pending Decision: the declared-count policy is not defined (CONFLICTS A-07, Q-BA-19). Raises the count by two through the verified lectureCount field; the request must exist and the live count must not change. Needs C-03a. Disposable trainer A. ", true),
  'TR-CRS-047': pend("TR-CRS-047 | Verify adding additional lectures after count approval", "Pending Decision: CONFLICTS A-07 (Q-BA-19). Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. Disposable trainer A. Needs C-03a.", true),
  'TR-CRS-048': pend("TR-CRS-048 | Verify preventing additional lectures before count approval", "Pending Decision: CONFLICTS A-07 (Q-BA-19). A count increase is pending; adding beyond the approved count must be blocked. Needs C-03a. PROVISIONAL: the add-lecture form. Disposable trainer A. ", true),
  'TR-CRS-049': impl("TR-CRS-049 | Verify admin rejection of published course modification", "Disposable trainer A. Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. Needs C-03a. The original text must be unchanged and the reason must appear on the requests page.", true),
  'TR-CRS-050': impl("TR-CRS-050 | Verify requesting to hide a Published course", "Disposable trainer A. Needs C-03a. PROVISIONAL: the hide button on a published course (it exists on a consultation).", true),
  'TR-CRS-051': impl("TR-CRS-051 | Verify course visibility after admin approves hiding", "Disposable trainer A. Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. PROVISIONAL student screens (never inspected). Needs C-03a.", true),
  'TR-CRS-052': impl("TR-CRS-052 | Verify existing subscribers retain access to hidden course", "Read-only. Needs a Hidden course the student is subscribed to (C-06, ST-01). PROVISIONAL student screens (never inspected). ", false),
  'TR-CRS-053': impl("TR-CRS-053 | Verify new students cannot subscribe to hidden course", "Read-only. Needs a Hidden course (C-06) and the second graduate student. PROVISIONAL student screens (never inspected). ", false),
  'TR-CRS-054': impl("TR-CRS-054 | Verify requesting to republish a Hidden course", "Disposable trainer A. Needs a Hidden course (C-06). PROVISIONAL: the republish button.", true),
  'TR-CRS-055': impl("TR-CRS-055 | Verify course visibility after republishing approval", "Disposable trainer A. Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. PROVISIONAL student screens (never inspected). Needs C-06.", true),
  'TR-CRS-056': impl("TR-CRS-056 | Verify preventing deletion of a course with subscribers", "Disposable trainer A. Needs a course with a subscribed student (ST-01, DATA_COURSE_WITH_SUBSCRIBERS_TITLE). PROVISIONAL: the delete confirmation. The course must still be listed.", true),
  'TR-CRS-057': pend("TR-CRS-057 | Verify deleting a course without subscribers", "Pending Decision: \"according to its current status and deletion permissions\" does not say which statuses may be deleted (Q-BA-17). Implemented with a Pending course. Disposable trainer A. Creates a course through the verified wizard (final submit not yet observed). PROVISIONAL: the delete confirmation.", true),

  // ---- E. Cross-role and edge cases ----
  'TR-CRS-058': impl("TR-CRS-058 | Verify trainer cannot access another trainer's course management", "Read-only. The second trainer opens the data trainer's Pending course URL: the title and the edit and delete buttons must not appear. The unauthorized handling is undefined (Q-RP-05).", false),
  'TR-CRS-059': impl("TR-CRS-059 | Verify course data persistence when navigating between steps", "Disposable trainer A. Client-side only (no draft is created). Step 1 and Step 2 values must survive \"السابق\" then \"التالي\" (verified buttons).", false),
  'TR-CRS-060': pend("TR-CRS-060 | Verify handling browser refresh during course creation", "Pending Decision: \"the confirmed draft-saving behavior\" is not confirmed (Q-PR-09). The test checks the page loads and that no course is created by accident. Disposable trainer A. Client-side only (no draft is created). ", false),
  'TR-CRS-061': impl("TR-CRS-061 | Verify retrying a failed lecture upload", "Disposable trainer A. Request interception: needs approval (Q-AR-02). PROVISIONAL: the retry control (\"حاول مرة أخرى\" in the Figma messages). Only the failed lecture is retried.", true),
  'TR-CRS-062': impl("TR-CRS-062 | Verify preventing duplicate course submission", "Disposable trainer A. The final submit is double-clicked; exactly one course with the title must exist.", true),
  'TR-CRS-063': pend("TR-CRS-063 | Verify handling multiple pending content requests", "Pending Decision: \"request conflict rules\" are not defined (Q-BA-22). An edit request, then a hide request, on one published course: the requests page must hold at most one entry for it. Needs C-03a. PROVISIONAL: the hide button. Disposable trainer A. ", true),
  'TR-CRS-064': pend("TR-CRS-064 | Verify existing course data after admin-approved modification", "Pending Decision: \"the defined subscriber visibility rules\" are not defined (Q-BA-16). Needs the admin account (ADM-01, Q-RP-01); the admin steps are PROVISIONAL. PROVISIONAL student screens (never inspected). Needs a course with a subscribed student (ST-01).", true),
};
