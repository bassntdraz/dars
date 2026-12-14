# Required test data and access (consolidated)

Written for: the QA lead who must provide accounts, records, and decisions for the Trainer automation.

Every item here is something the code needs and cannot create by itself. No value is invented: each variable is read from the environment, and each tests skips with a reason that names its item ID (for example "Needs DATA C-03a") when the item is missing. Items are grouped so they can be supplied together.

## 0. Current status after the owner's answers (2026-11-09)

Decisions received: (1) dedicated disposable accounts are approved for scenarios that change staging data; (4) tests are written but **not executed**; (5) account deletion is allowed only for disposable accounts, and never for the shared, primary, or data accounts. Credentials live only in the local `.env` (gitignored) and in the role variables listed in section 8. They are not written in this file.

### 0.1 Accounts: what exists and what is missing

State was observed by a read-only login (every write aborted). Nothing was changed.

| Role key | Env prefix | State observed | Allowed use |
|---|---|---|---|
| Primary trainer | `TRAINER_` | Approved, empty (no courses, consultations, notifications, requests, bank accounts, transactions) | Read-only. Never modified or deleted |
| Data trainer (prepared data) | `DATA_TRAINER_` | Approved, **holds data** (see 0.2) | Read-only. **Forbidden to delete or modify** |
| Second trainer | `SECOND_TRAINER_` | Approved, empty | Cross-trainer isolation checks (read-only) |
| Disposable trainer A | `DISPOSABLE_TRAINER_A_` | Approved, empty | Tests that modify or delete data |
| Disposable trainer B | `DISPOSABLE_TRAINER_B_` | Approved, empty | Tests that modify or delete data |
| Graduate student 1 | `STUDENT_` | Lands on the student home; no subscriptions | Cross-role checks |
| Graduate student 2 | `GRADUATE_STUDENT_2_` | Lands on the student home; no subscriptions | Cross-role checks |
| School student | `SCHOOL_STUDENT_` | **Login failed** with the supplied phone and password ("رقم الهاتف أو كلمة المرور غير صحيحة") | Not usable yet |
| Admin | `ADMIN_` | **Not provided** | Needed |

**Assumption to confirm (Q-TD-12):** which trainer accounts are disposable. The configuration treats only disposable trainers A and B as disposable, and the primary and data trainers as protected.

**Still missing accounts:** the **admin** (URL, login, credentials, permissions); the **school student** (the login likely needs an email, not the phone); a **university student** if one is in scope; trainers in **Pending**, **Rejected**, and **Suspended** states (Pending can be created by registration, the other two need an admin).

### 0.2 Records available on the data trainer (read-only)

| Area | What exists | Observed |
|---|---|---|
| Dashboard | 3 subscribers; 600 ج.م course earnings; 114.07 ج.م consultation earnings; rating 4 from 2 ratings | Header notification badge shows 46 |
| Courses | **One** course, status **Pending** (3 lectures, price 55, 2 h) | No Published, Rejected, or Hidden course |
| Consultations | **Two active**: one with a 4-star rating and one upcoming booking (122 ج.م, 15 minutes), one with no bookings (125 ج.م) | None inactive or hidden |
| Schedule | Saved: duration 15; Saturday to Thursday on with slots; Friday off | |
| Wallet | Balance 5 ج.م; ten transactions of six types: top-up, cancellation fine, admin deduction, consultation payout, cancellation compensation, course earnings | No negative balance |
| Bank accounts | None | |
| Withdrawals | None observed | |
| Bookings | **One upcoming** booking (consultation page, student "بسنت خريجة", 2026-11-30 16:30) | No in-progress, completed, cancelled, or no-show booking |
| Ratings | **One** rating, 4 of 5, on the consultation | No course rating seen |
| Notifications | 46 unread; types seen: new consultation booking, consultation shown, hidden, and deleted | Full list of types not enumerated |
| Content requests | None | |
| Chat | Six conversations (same six on every account) | None empty or closed |

### 0.3 Records still missing (exact list)

| ID | Missing record | Needed by |
|---|---|---|
| C-03a, C-04, C-08 | A **Published** course, with a published lecture, and a Pending edit request on it | TR-CMR-006 to 010, 015 to 019, 022, 027, 028; TR-RAT-001 to 012; TR-CRS-042 to 057 |
| C-06 | A **Hidden** course with a subscriber | TR-CMR-014, 020, 023; TR-CRS-051 to 055 |
| C-07 | A **Hidden** consultation | TR-CMR-013; TR-CON-041 to 043 |
| C-02, C-03 | Content requests in Pending, Approved, and Rejected states, with an admin decision | TR-CMR-003 to 005, 024, 025 |
| — | A **Rejected** course, lecture, and consultation | TR-CRS-028 to 030, 040, 041; TR-CON-032 to 034 |
| W-01 | A saved **bank account** and withdrawals in Pending, Approved, and Rejected states | TR-WAL-031 to 034, 047 to 053, 066, 067 |
| W-02 | A wallet with a **negative balance** | TR-WAL-060 to 064; TR-PRO-023, 024 |
| B-01 | Bookings that are **in progress, completed, cancelled, and no-show**, with known times | TR-CON-047 to 063; TR-BOOK-004 to 009 |
| R-01 | **Reports** (no-show and violation) | TR-REP-001 to 008 |
| S-01 | A **subscribers list** and the screen that shows it (3 subscribers are counted on the dashboard) | TR-STU-001 to 007 |
| CH-01 | A **closed** and an **empty** conversation, and another trainer's conversation ID | TR-CHAT-004, 015 to 020 |
| N-03 | Notifications linked to a **course**, a **wallet** event, and a **chat** message | TR-NOT-008, 010, 011 |
| RAT-02 | **Course** ratings, ineligible beneficiaries, and a rating by an account that is later deleted | TR-RAT-001 to 012, 023 to 028, 033 |
| ST-01 | A student **subscribed to a course** and a student with a **booking** (the two graduate accounts hold none) | TR-CMR-020, 028; TR-STU-*; TR-RAT-023 |

Anything that needs an admin decision stays out of reach until the admin account (ADM-01) is provided. A published course, for example, needs an admin approval.

---

## 1. Accounts and roles

| ID | Role | State the account must be in | Used by | Environment variables | Status |
|---|---|---|---|---|---|
| ACC-T1 | Approved trainer | Approved, logged in, device trusted or OTP known | All authenticated trainer tests | `TRAINER_PHONE`, `TRAINER_PASSWORD`, `OTP_CODE` | **Set** (existing account) |
| ADM-01 | Admin (still missing) | Can approve and reject trainer content requests, withdrawals, and suspensions | TR-CMR-016 to 019, 021 to 023, 027; TR-WAL-050 to 053, 066 to 068, 073 to 079; TR-PRO-022 to 025, 043; TR-CON-031 to 035, 041, 042, 054, 071, 072 | `ADMIN_PHONE`, `ADMIN_PASSWORD` | **Missing** |
| SEC-01 | Second approved trainer | Approved, with its own requests (not owning the first trainer's content) | TR-CMR-026; TR-CHAT-020 | `SECOND_TRAINER_PHONE`, `SECOND_TRAINER_PASSWORD` | **Missing** |
| STU-01 | Student | Has a subscription to a course, a booking with the trainer, and conversations | TR-CMR-020, 028; TR-NOT-*; TR-CHAT-011 to 014; TR-CON-064 to 070; TR-WAL-009/010 | `STUDENT_PHONE`, `STUDENT_PASSWORD` | **Missing** |

Role logins use the same phone and password sequence as the trainer. The role landing pages were not inspected, so the role setup only checks that the login completes.

## 2. Data records the trainer account must contain

These are existing records, referenced by title. Set each as an environment variable (see `config/env.js`, `env.data`).

| ID | Record | Variable | Needed by |
|---|---|---|---|
| C-01 | At least one content request | (none: presence) | TR-CMR-003, 005 |
| C-02 | Requests in Pending, Approved, and Rejected states | (none: presence) | TR-CMR-004 |
| C-03 | A request with an admin decision | (none: presence) | TR-CMR-024, 025 |
| C-03a | A published course owned by the trainer | `DATA_PUBLISHED_COURSE_TITLE` | TR-CMR-006, 007, 008 |
| C-04 | A published lecture in a published course | `DATA_PUBLISHED_LECTURE_TITLE` | TR-CMR-009, 010, 028 |
| C-05 | (empty account) | — | TR-CMR-002 (current account satisfies it) |
| C-05b | A published consultation owned by the trainer | `DATA_PUBLISHED_CONSULTATION_TITLE` | TR-CMR-011, 012 |
| C-06 | A hidden course with an existing subscriber | `DATA_HIDDEN_COURSE_TITLE` | TR-CMR-014, 020, 023 |
| C-07 | A hidden consultation owned by the trainer | `DATA_HIDDEN_CONSULTATION_TITLE` | TR-CMR-013 |
| C-08 | A published course with a pending edit request (and a pending hide request for TR-CMR-019/022) | `DATA_PUBLISHED_COURSE_TITLE` (same course) | TR-CMR-015, 016, 017, 018, 019, 022, 027 |
| OTH-01 | A request title owned by the first trainer | `DATA_OTHER_TRAINER_REQUEST_TITLE` | TR-CMR-026 |
| N-01 | At least one notification on the trainer account | (none: presence) | TR-NOT-002, 006, 013, 014, 015, 016 |
| N-02 | At least one unread notification | (none: presence) | TR-NOT-004, 005, 007 |
| N-03a | A notification linked to a course | (none: presence) | TR-NOT-008 |
| N-03b | A consultation or booking notification | (none: presence) | TR-NOT-009 |
| N-03c | A wallet notification | (none: presence) | TR-NOT-010 |
| N-03d | A new-message notification | (none: presence) | TR-NOT-011 |
| N-04 | A notification linked to an item the trainer cannot access | (none: presence) | TR-NOT-012 |
| N-05 | An account with no notifications | (current account satisfies it) | TR-NOT-003 |

**Important:** the current trainer account has **no** courses, consultations, notifications, or requests. Every record above must be created first (by a trainer or an admin workflow outside these tests). The tests never create records just to satisfy a precondition, because that would change staging data outside the case being tested.

## 3. Policy decision needed before staging-changing tests run

Some cases submit requests or make admin decisions on staging (tagged `@modifies-staging`). They change data on the shared account or on records that other tests use.

**Decision received (2026-11-09): option 1.** Disposable trainer accounts A and B are the only accounts that staging-changing tests may modify or delete. The primary trainer and the data trainer are never modified or deleted. The original question and options are kept below for the record.

Original question: **Which account and records may the staging-changing tests modify?**

Options:
1. A disposable trainer account and its own courses, consultations, and requests, created for the test run. (Recommended.)
2. The shared approved trainer, with the changes reverted after each test. (Not recommended: no revert flow exists.)
3. Do not run `@modifies-staging` tests on staging. They stay implemented and are run only once a disposable account exists.

The CI workflow already excludes `@modifies-staging` on pull requests and nightly runs.

## 4. Admin permissions required (ADM-01)

- Approve and reject trainer content requests (edit, hide, delete, republish) with a reason.
- Approve and reject trainer withdrawal requests (Module 4).
- Suspend and restore a trainer (Module 5, TR-PRO-022 to 025).
- View trainer financial details (TR-WAL-078).

The admin dashboard was **not inspected** (no admin account). `flows/adminDecision.flow.js` is therefore provisional. Send the admin's URL or a short screen list and the flow can be verified read-only.

## 5. Business decisions (Pending Decision)

These cases are implemented or structured, but the sheet leaves a rule open. Each needs a written answer from the BA. The expected results are not changed in the meantime.

| ID | Decision needed |
|---|---|
| TR-CHAT-015 … 019 | Which action closes a chat, who may reopen it, and whether reopening is allowed at any time (CONFLICTS A-17). |
| TR-CMR-008 | Does a delete-request option exist for a published course? The sheet says "if the option is available". |
| TR-CMR-019 | Which audience rule applies to a hidden course (the "applicable content rules"). |
| TR-CMR-021 | Which published status a beneficiary sees after a republish is approved. |
| TR-CON-018 | Where does the maximum consultation duration come from ("the live provider")? The page uses 240. |
| TR-CON-036 | Does Hide take effect immediately, or after admin approval? |
| TR-CRS-007, 033 | Video limits: fixed (50 MB, 2 minutes) or admin-configured? |
| TR-CRS-013 | Allowed formats and size for course attachments. |
| TR-CRS-014 | Is specialty required (sheet) or optional (Figma, conflict A-01)? |
| TR-CRS-021 | Is a price of 0 valid? Sheet rejects it; the client note says it shows as free (A-02). |
| TR-CRS-024, 025, 046, 047, 048 | The declared lecture-count policy (conflict A-07). |
| TR-CRS-029, 030, 038 to 041 | Can a Rejected or Pending course or lecture be edited or deleted without admin approval (conflict A-03)? |
| TR-CRS-057 | Which statuses allow deletion? |
| TR-CRS-060 | The draft-saving behaviour. |
| TR-CRS-063 | The request conflict rules. |
| TR-CRS-064 | The subscriber visibility rules. |
| TR-NOT-012 | The safe handling of an unavailable notification item (message, redirect, or not-found). |
| TR-NOT-014 | The notification types and how each is shown. |
| TR-NOT-016 | Which fields of a notification must match which record. |
| TR-PRO-028, 029 | **Deletion timing (conflict A-19).** Immediate, or scheduled for 30 days as the live confirmation says? |
| TR-PRO-030 to 035, 037, 041, 042 | The financial and booking policy on deletion (balance, bookings, refunds, courses, pending withdrawals). |
| TR-REG-001 | Expected "Pending status" wording on the waiting screen. |
| TR-REG-006, 008 | Certificate size: 5 MB (sheet) or 2 MB (live, conflict B-01). |
| TR-REG-009 | Which features are restricted before admin approval. |
| TR-REG-010 | Whether Contact Support is shown on the waiting screen (not seen on the captured page). |
| TR-WAL-046 | Withdrawal amounts: integer-only (sheet) or two decimals (live form, step 0.01). |

## 6. Carry-over blockers from Modules 1 to 6

These cases need the items above, or a dependency outside the trainer UI. The current list is generated in `.docs/test-cases/trainer/BLOCKERS.md`. The main requirements are:

- **Second account and bookings (SECOND-ACCOUNT, STU-01):** student bookings, consultation bookings, and sessions, for TR-CON-027 to 070 and TR-CHAT-004, 012 to 014, 020.
- **Payments (PAYMENT):** a payment-gateway test mode, or a way to create paid bookings and top-ups, for TR-WAL-009 to 016, 043, 044, 047, 048, 056 to 059, 062 to 064.
- **Admin decisions (ADMIN-APPROVAL):** ADM-01 (see section 4).
- **Time-based conditions (TIME-BASED):** either an account with aged data, or a controllable clock. Needed for TR-CON-047 to 049, 051, 057, 058, and TR-WAL-037.
- **Bunny video (EXTERNAL-VIDEO):** a valid Bunny video ID and the rule for invalid IDs, for TR-CRS-034, 035.
- **Network control (NETWORK-CONTROL):** approval to intercept or delay requests on staging, for TR-CON-008, TR-WAL-054, 069 to 071.
- **Destructive actions (DESTRUCTIVE):** only on a disposable account (section 3). TR-PRO-028, 036, 038, 039, 044.
- **Unmapped screens (UNMAPPED-UI):** screens reached only by a save, submit, or upload. TR-CON-001 to 015, TR-WAL-030 to 034, TR-PRO-003, 007 to 011, TR-CRS-001 and the Step 3 cases. Authorize a disposable save or upload to map them.

## 7. Items the test code still needs from the team

- Confirmation of the role landing URLs (student, admin) after login.
- Admin dashboard screen list (for `flows/adminDecision.flow.js`).
- Notification row markup and unread badge markup (when a notification exists).
- Content request row and detail markup (when a request exists).
- The published course and consultation edit, hide, delete, and republish screens (when published content exists).

## 8. Environment variables summary

| Variable | Purpose | Set? |
|---|---|---|
| `BASE_URL` | Staging URL | Yes |
| `OTP_CODE` | Device verification code | Yes |
| `REGISTER_PASSWORD` | Password for new registrations | Yes |
| `TRAINER_PHONE`, `TRAINER_PASSWORD` | Approved trainer | Yes |
| `ADMIN_PHONE`, `ADMIN_PASSWORD` | Admin (ADM-01) | No |
| `SECOND_TRAINER_PHONE`, `SECOND_TRAINER_PASSWORD` | SEC-01 | No |
| `STUDENT_PHONE`, `STUDENT_PASSWORD` | STU-01 | No |
| `DATA_PUBLISHED_COURSE_TITLE` | C-03a, C-08 | No |
| `DATA_PUBLISHED_LECTURE_TITLE` | C-04 | No |
| `DATA_PUBLISHED_CONSULTATION_TITLE` | C-05b | No |
| `DATA_HIDDEN_COURSE_TITLE` | C-06 | No |
| `DATA_HIDDEN_CONSULTATION_TITLE` | C-07 | No |
| `DATA_OTHER_TRAINER_REQUEST_TITLE` | OTH-01 | No |

Values are never committed. Put them in the local `.env` (gitignored) or in CI secrets.

## 9. Variables and data IDs added by the implementation (2026-11-10)

Every variable is optional: a missing one skips the test that needs it and names the variable. Real values go in the local `.env` or in CI secrets; they are never committed. (Names are also listed in `.env.example` where marked.)

### 9.1 Accounts

| Variable prefix | Role | Notes |
|---|---|---|
| `AGED_PENDING_TRAINER_` (`PHONE`, `PASSWORD`) | A Pending trainer older than 24 hours | TR-REG-011 |
| `REJECTED_TRAINER_` | A trainer an admin rejected | TR-REG-012, 013; used once per rejection |
| `SUSPENDED_TRAINER_` | A trainer an admin suspended | TR-AUTH-004 |
| `DISPOSABLE_STUDENT_` | A student that tests may delete | TR-RAT-033 |
| `ADMIN_BASE_URL` | Admin host | Default `https://twenty.namiprotoflio.com`, documented but not verified |

### 9.2 Switches and records read by the test data files

| Variable | Meaning | Used by |
|---|---|---|
| `ALLOW_DISPOSABLE_ACCOUNT_DELETION` | `true` lets deletion tests consume a disposable account (irreversible; one scenario per account) | TR-PRO-028 to 039, 044; EDGE-032, 033 |
| `TEMP_PASSWORD_FOR_TESTS` | The temporary password the password tests use before restoring the original | TR-PRO-015 to 019 |
| `DISPOSABLE_TRAINER_A_DISPLAY_NAME`, `STUDENT_DISPLAY_NAME` | Display names shown in headers | Profile and chat cross-role cases |
| `DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE` | `true` when disposable trainer A has a pending withdrawal | TR-WAL-034, 049; EDGE-029 |
| `DATA_DELETED_TRAINER_PHONE`, `_BOOKED_TITLE`, `_TRANSACTIONS`, `_BOOKINGS` | A deleted trainer and the records it had | TR-PRO-041 to 044 |
| `DATA_PAYABLE_COURSE_TITLE`, `DATA_PAYABLE_CONSULTATION_TITLE`, `DATA_PAYABLE_COURSE_PRICE`, `DATA_PAYABLE_CONSULTATION_PRICE` | Items a student can pay for, and their prices | TR-WAL-009 to 016 |
| `DATA_MIN_WITHDRAWAL` | The configured minimum withdrawal | TR-WAL-041 |
| `DATA_REJECTED_COURSE_TITLE`, `DATA_REJECTED_LECTURE_COURSE_TITLE`, `DATA_REJECTED_LECTURE_TITLE` | Rejected course and lecture of a disposable trainer | TR-CRS-029, 030, 040, 041 |
| `DATA_COURSE_WITH_SUBSCRIBERS_TITLE` | A course with a subscriber | TR-CRS-052, 056 |
| `DATA_VALID_BUNNY_URL`, `DATA_VIDEO_OVER_2_MINUTES_PATH` | A real Bunny playback URL; an MP4 longer than 2 minutes | TR-CRS-034, 007 |
| `DATA_START_LEAD_MINUTES`, `DATA_FINE_FAR_AMOUNT`, `DATA_FINE_NEAR_AMOUNT`, `DATA_NOSHOW_BOOKING_ID`, `DATA_VIOLATION_BOOKING_ID` | Start window, fine amounts, and report records | TR-CON-047, 049, 054, 071, 072 |
| `DATA_BOOKABLE_CONSULTATION_TITLE` | A published consultation of a disposable trainer that a student can book | EDGE-039 |

### 9.3 Data IDs used in skip reasons

| ID | Meaning |
|---|---|
| W-01 | A funded disposable trainer (a balance needs a payment or an admin credit) |
| W-02 | A wallet with a negative balance |
| W-04 | A run on a date inside or outside the last week of the month |
| W-05 | Items a student can pay for (the payable course and consultation) |
| W-06 | The configured minimum withdrawal |
| CH-01 | A closed conversation and an empty one |
| T-01 | A booking inside the session start window |
| R-01 | No-show and violation reports |
| S-01 | A subscribers list and its screen |
| SET-01 | An editable service setting for the trainer |
| RAT-02 to RAT-05 | Rated courses, rated consultations, an approved edit, and a student able to rate |
| ST-01, ST-02 | A student with a subscription or booking; a disposable student |
