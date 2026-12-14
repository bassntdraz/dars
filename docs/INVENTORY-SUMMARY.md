# Inventory Summary (Dars / 20Minute, Trainer role)

Written for: the QA lead, as the one page to read first, before `INVENTORY-ASSUMPTIONS.md` and `INVENTORY-OPEN-QUESTIONS.md`.

Scope: the whole project as of 2026-11-09. Documentation review only. No test was run, no staging page was opened, no account was created, and no script, status, expected result, or workflow was changed. Source shorthand matches the other two inventory files.

## 0. Status update after the owner's answers (2026-11-10)

Sections 1 to 9 below describe the first inventory. **This section is current.** Where a number differs, this section wins.

### 0.1 Automation status: every case has a real test

| Item | Count |
|---|---|
| Original Trainer cases | 490 |
| Cases with a real implemented test | **490** |
| of which Scripted (test written, no open rule) | 331 |
| of which Pending Decision (test written, the open rule named) | 154 |
| of which Automated (executed and passed on 2026-11-09) | 5 |
| Placeholder-only, Blocked, or Partially Prepared | **0** |
| Tests found by discovery | 503 tests in 53 files (some cases have more than one test; the setup tests are included) |

Static checks: every JavaScript file in the repository passes `node --check` (0 failures); `playwright test --list` exits 0 and lists all 490 IDs with no "cannot run yet" placeholder; `check-coverage.js` exits 0 with no rule violation. **No Playwright test was executed** (your decision), **no staging data was modified**, and the GitHub workflow change is **not applied**.

### 0.2 What these counts do and do not mean

"Scripted" means the code is written and statically checked. It does **not** mean the test passes. Please read the counts together with these facts:

- **Only 5 tests have ever been executed.** The other 485 have never run, so first-run failures from selectors or timing are expected.
- **239 of the 490 entries rely on provisional selectors or screens** (159 Scripted, 80 Pending): the screens were never opened because the data or role did not exist. By area: Wallet 51, Consultations 44, Courses 27, Content requests 24, Ratings 23, Profile 16, Edge cases 15, Chat 9, Reports 8, Students 7, Service settings 7, Registration 3, Bookings 2, and one each for Dashboard, Performance, and Login. Each is marked PROVISIONAL in its test and in the registry note.
- **284 cases change staging data.** Each is tagged `@modifies-staging`, runs only on a disposable account (the primary and data trainers are never modified), and is excluded from the CI pull-request and nightly runs.
- **81 entries need an admin account and 95 need a student.** They skip at run time, naming the missing account, until those exist.
- **15 entries need approval to cut or delay the network** (Q-AR-02).
- **A test that needs a record skips at run time and names the data ID.** That is a run-time gate, not a placeholder, but a skipped test verifies nothing.

### 0.3 Your answers applied

- **Resolved (5):** Q-TD-01, Q-AR-01, Q-RP-03, Q-PR-01, Q-AR-03.
- **Partly resolved (15):** Q-RP-02, Q-RP-04, Q-RP-06, Q-PR-05, Q-PR-06, Q-TD-02 to Q-TD-09, Q-TD-11, Q-AR-06. Each is tagged in its row.
- **New questions (11):** Q-TD-12, Q-TD-13, Q-TD-14, Q-RP-08, Q-PR-19, Q-PR-20, Q-VR-18, Q-BA-36, Q-PR-21, Q-BA-37, Q-PR-22.
- **Totals now:** 144 assumptions (plus 12 correction rows) and 125 questions. 120 questions are not fully resolved (6 Critical, 52 High, 48 Medium, 14 Low).

### 0.4 Remaining questions that need you

| ID | Explanation | Answer options |
|---|---|---|
| Q-RP-01 | Admin access. The docs place the admin on a separate host, `twenty.namiprotoflio.com`. 81 entries wait on it. | (a) provide URL, login method, credentials, permissions; (b) it exists but cannot be shared; (c) none exists |
| Q-RP-08 | The school student's login failed with the phone and password. Is a university student available? | (a) provide email and password; (b) the credentials are right and the account is blocked; (c) not needed |
| Q-TD-12 | Which trainers are disposable. The configuration treats only disposable trainers A and B as disposable. | (a) only A and B; (b) all four trainers listed; (c) other |
| Q-TD-13, Q-TD-14 | Records missing from the data trainer (Published, Hidden, and Rejected course; bank account and withdrawals; negative balance; completed, cancelled, and no-show bookings; reports; subscribers list; course ratings; a subscribed student). | per item: (a) it exists on an account (name it); (b) tests may create it on a disposable account; (c) unavailable |
| Q-RP-04 | Trainers in Pending (older than 24 hours), Rejected, and Suspended states. | (a) provide them; (b) an admin will create them; (c) skip those cases |
| Q-AR-02 | May the 15 edge and concurrency cases cut or delay the network on staging, when they are run later? | yes / no |
| Q-AR-07 | The edge cases have no steps. I chose the preconditions and wrote them in each test. | confirm / give your own |
| Q-AR-06 | Provisional selectors count as "Scripted" until first run (239 entries). | accept / ask for a different status for them |
| Q-AR-05, Q-TD-10, Q-PR-17, Q-PR-18 | Keep near-duplicate cases separate; account volume per run; add cases for features not in the sheet. | defaults: keep separate; ask before each run; no new cases |

### 0.5 Questions assigned to other teams

Do not answer these yourself. First owner: **BA 50, Product 24, Backend 16, Admin 7**. The Critical ones are BA: Q-BA-01 (deletion timing), Q-BA-02 (financial effects of deletion), Q-BA-09 (refund policy); Backend: Q-API-02 (a way to create test data). The High and Finalizing questions in section 5 below are mostly BA and Product.

### 0.6 Missing accounts and data

- **Accounts:** the admin; the school student login; a university student if in scope; trainers in Pending-over-24-hours, Rejected, and Suspended states; a disposable student (needed to delete a rating author).
- **Records:** see `REQUIRED-TEST-DATA.md` sections 0.3 and 9. The data trainer has a Pending course, two consultations, a schedule, one booking, one rating, ten transactions, and 46 notifications; everything else must be created or named.
- **Mechanisms:** a payment test mode (a funded disposable trainer), time control for the 24-hour and last-week cases, and an admin for approvals.

---

## 1. Totals

| Item | Count |
|---|---|
| Original Trainer test cases reviewed | 490 (Modules 1 to 12) |
| Documented rules (have an explicit source) | 12 (`INVENTORY-ASSUMPTIONS.md` §1) |
| **Assumptions identified** | **131** |
| **Open questions identified** | **114** |

### 1.1 Documented rules versus assumptions

"Documented" means the rule is written in a source. It does not mean the BA has approved it. Only 5 of the 12 rules (CNF-04, 06, 07, 09, 11) are backed by a directly read source or live verification; the others are reported in project documents or one conversation (`[P]`, `[C]`).

| Assumption status | Count | Meaning |
|---|---|---|
| Conflicting | 25 | Sources disagree with each other or with live behavior |
| Unverified | 65 | One source only (often only the sheet), or none |
| Observed-live | 32 | Seen on staging, but no requirement document backs it |
| Implicit-code | 9 | Built into the automation without a stated basis |
| **Total** | **131** | |

Where they sit: Cross-module 11; Registration 8; Courses 13; Consultations 14; Wallet 15; Profile 8; Chat 7; Notifications and requests 8; Reviews 8; Dashboard, students, performance 7; Bookings, settings, reports 5; Access and navigation 9; Edge cases 6; Test data and architecture 12.

### 1.2 Open questions by priority and by owner

| Priority | Count | Question IDs (Critical only) |
|---|---|---|
| Critical | 7 | Q-BA-01, Q-BA-02, Q-BA-09, Q-RP-01, Q-RP-02, Q-API-02, Q-TD-01 |
| High | 50 | |
| Medium | 44 | |
| Low | 13 | |
| **Total** | **114** | |

| Owner | As first (deciding) owner | Listed as owner anywhere |
|---|---|---|
| BA | 47 | 48 |
| Product | 22 | 27 |
| Backend | 15 | 23 |
| You (QA lead / project owner) | 23 | 25 |
| Admin | 7 | 14 |

| Group | Count |
|---|---|
| Business / BA decisions (Q-BA) | 35 |
| Product requirements (Q-PR) | 18 |
| Validation rules (Q-VR) | 17 |
| Role permissions and access (Q-RP) | 7 |
| Backend and API behavior (Q-API) | 12 |
| Admin workflows (Q-ADM) | 7 |
| Test data and accounts (Q-TD) | 11 |
| Automation architecture (Q-AR) | 7 |

| Needed before | Count | Meaning |
|---|---|---|
| Writing | 5 | The test cannot be written at all (rare) |
| Finalizing | 66 | The test can be written with a documented assumption, but the asserted result may be wrong |
| Running | 43 | The test is written and waits only for data or access |

---

## 2. Most critical cross-module conflicts

Each item lists the cases it affects. Details and sources are in the assumption IDs.

| # | Conflict | Affected | Source IDs |
|---|---|---|---|
| 1 | **Account deletion has three versions.** The sheet says it completes at once; the live confirmation says it is scheduled for 30 days with an immediate logout; the documents say no deletion path exists. | About 19 cases: TR-PRO-028 to 039, 041 to 044; TR-RAT-033; EDGE-032, 033 | `ASM-PRO-04`; `CONFLICTS A-19`; `Q-BA-01`, `Q-BA-02`, `Q-BA-03` |
| 2 | **Which source wins** when the 490 sheet, `Drs_Validation_Rules`, Figma, and live behavior disagree. Every mismatch is currently treated as a bug. | All of `CONFLICTS` (19 conflicts in section A and 5 in section B) | `ASM-X-01`, `ASM-X-02` |
| 3 | **The admin lives on a separate host** (`twenty.namiprotoflio.com`), but the automation assumes `BASE_URL/ar/admin`. | 55 classified cases today (47 blocked on admin approval plus 8 Module 7 tests), and more in Modules 8 to 12 | `ASM-T-02`; `Q-RP-01` |
| 4 | **Many sheet features may have no trainer screen**: Bookings, Service Settings, Reports, Students, Performance, and rating views were not found in the sidebar or Settings. | Up to 72 cases | `ASM-X-04`; `Q-PR-01` to `Q-PR-05` |
| 5 | **Money rules are undefined or contradicted**: commission (2.5% or configured), refund policy, fines, withdrawal period and minimum, decimals, and a payment gateway described as "not designed". | Most of Module 4 (79 cases) and parts of Modules 3 and 5 | `ASM-WAL-01`, `-02`, `-03`, `-09`; `Q-BA-04` to `Q-BA-09`, `Q-API-04` |
| 6 | **Approval workflow versus direct edit.** The documents say all changes after publication are admin requests; the sheet lets Pending and Rejected items be edited and deleted directly, and a client note says not every update needs approval. | TR-CRS-029, 030, 038 to 041, 045 to 055; TR-CMR-006 to 014 | `ASM-CRS-08`; `CONFLICTS A-03`; `Q-BA-18`, `Q-BA-22` |
| 7 | **Declared lecture count** is a cap in the sheet and undefined in every document. | TR-CRS-024, 025, 046, 047, 048; EDGE-016 | `ASM-CRS-07`; `Q-BA-19` |
| 8 | **File and video limits differ** between sheet, Figma, and live (certificate 5 MB versus 2 MB; DOCX; video 50 MB and 2 minutes versus admin-configured; lecture video types). | TR-REG-001, 005 to 008; TR-CRS-007, 033; EDGE-005 | `ASM-REG-03`, `ASM-CRS-10`; `Q-VR-02` to `Q-VR-05` |
| 9 | **The notification design does not exist** in the documents ("not designed"), yet 16 cases expect types, navigation, and read states. | TR-NOT-001 to 016; TR-CMR-025; EDGE-038 to 040 | `ASM-NOT-01`; `Q-BA-29` |
| 10 | **Unauthorized and unavailable access has no defined handling**, but eleven cases assert it. | TR-NAV-003, 004; TR-CHAT-020; TR-CRS-058; TR-NOT-012; TR-BOOK-012; TR-STU-007; TR-DASH-006; TR-PER-005; TR-RAT-032; TR-CMR-026; EDGE-053 | `ASM-X-09`, `ASM-X-11`; `Q-RP-05`, `Q-PR-13` |
| 11 | **Live-site oddities that may be placeholders**: two different names in the header greeting for the same account; mixed digit sets; an "English" toggle on an Arabic-only product; placeholder dropdown options and demo chats. | Every page-level assertion | `ASM-X-05`, `-06`, `-07`, `-08`; `Q-PR-11`, `Q-PR-12`, `Q-PR-15` |

---

## 3. Cross-reference and gap analysis

### 3.1 Test cases with missing or ambiguous expected results

Counted from the sheet text (a measurement, not a judgment):

- **81 of 490 rows** refer to a rule or configuration in their expected result ("according to", "applicable", "defined", "configured", "confirmed", "if allowed"). Many name a real dependency ("admin-configured"), so this is an upper bound on ambiguity, not a count of defects. By prefix: TR-CON 23, TR-WAL 11, TR-PRO 10, EDGE 9, TR-CRS 6, TR-CMR 5, TR-RAT 5, TR-SET 4, TR-PER 2, TR-AUTH 2, and one each in TR-CHAT, TR-DASH, TR-STU, TR-BOOK.
- **Conditional expected results** (the result depends on a condition the sheet does not settle): TR-CON-017, TR-CHAT-018, TR-CMR-008, TR-RAT-008, and TR-WAL-046 ("if configured as an integer").
- **Counting rules not defined:** TR-DASH-002 and TR-DASH-007 name "counting rules"; TR-PER-001 to 005 and TR-STU-005 depend on them (`CONFLICTS §C`).
- **56 EDGE rows have no Given, steps, or data**, only a scenario and an expected result. Nine of them also use the rule-referencing wording above, and EDGE-001, 002, and 010 refer to an unconfirmed "save behavior".
- **50 cases are already registered as Pending Decision** (`REQ-DATA §5` lists them with the decision each needs).
- Expected results that cannot be verified as written are also listed in `CONFLICTS §C`.

### 3.2 Requirements and live features with no test case in the 490

I found the following in the documents or on the live site. None has a case in the sheet. They are listed so you can decide whether to add them (`Q-PR-17`, `Q-PR-18`). Nothing was added.

| # | Item | Source |
|---|---|---|
| 1 | Forgot password and reset password for the trainer (code by SMS or WhatsApp, new password, confirmation) | `04 §1` (AU-15 to AU-18). `TR-AUTH` covers login and session only |
| 2 | Contact Us form (subject 5 to 150, message 10 to 1000); live Settings link "تواصل معنا" | `04 §1` (AU-18, AU-19); `INSP-PRO` |
| 3 | FAQ, Privacy Policy, and Terms pages | `INSP-PRO` (Settings links) |
| 4 | Change phone number with a code | `04 §3`; live profile "تعديل" next to the phone |
| 5 | Change address | `04 §3` (message "تم تغيير عنوانك بنجاح"); live address "تعديل" |
| 6 | Profile documents: view or replace the CV, add a certificate, intro video | Live profile page (`INSP-PRO`) |
| 7 | Change password where the new password equals the current one | `05 §E` (negative cases) |
| 8 | Schedule where "to" is before "from" | `05 §E` (negative cases) |
| 9 | Banner on the lecture screen: video upload and edit only from the website | `03 §3.2`; `04 §3` |
| 10 | Inactive-account banner or popup "مميزات التطبيق" | `02 §3.7` [C S8] |
| 11 | Sending a message while the conversation is closed (message "لا يمكنك ارسال اي رسالة حاليا لان المحادثة مغلقة") | `04 §3`. Only reopen cases exist |
| 12 | Chat: block, mute, attach image, attach file | Live conversation page (`INSP-CHAT`) |
| 13 | Notifications: "تحديد الكل كمقروء" and "حذف الكل" | Live notifications page (Module 7 mapping) |
| 14 | Course list search, type filter, and status tabs; consultation Active and Inactive filters and search | Live pages (`INSP-CRS`, `INSP-CON`) |
| 15 | Dashboard year selector and the yearly earnings chart | Live dashboard (session observation) |
| 16 | Transaction display: type, sign (+ or -), date order, and the 2.5% commission shown in a transaction | `05 §E` ("نقاط قد تُنسى"); `03 §3.4` |
| 17 | Deleting a lecture in the middle of the order: numbering and total duration; republishing a course that lost content; editing a course that is under review | `05 §E` (edge cases) |
| 18 | Language and night-mode toggles | Live header (session observation) |

### 3.3 Cases that depend on undocumented workflows

These cases assert a workflow that no document describes. The question that unlocks each group is shown.

| Workflow | Cases | Questions |
|---|---|---|
| Account deletion and its financial effects | TR-PRO-028 to 039, 041 to 044 | Q-BA-01, 02, 03 |
| No-show, violation, session end, and the fine and refund rules | TR-CON-047 to 063, 071, 072; TR-REP-005, 006 | Q-BA-08 to 12, Q-ADM-05 |
| Withdrawal period, minimum, approval, and processing | TR-WAL-035 to 054, 067 to 071, 073 to 076 | Q-BA-05, 06, 07, 35, Q-ADM-04 |
| Commission and earnings | TR-WAL-009 to 016, 077; TR-SET-002, 003 | Q-BA-04, Q-API-04 |
| Suspension and negative balance | TR-WAL-060 to 064; TR-PRO-022 to 025; TR-AUTH-004; TR-CON-056 | Q-BA-13, Q-ADM-06 |
| Hide, republish, delete, and edit requests | TR-CON-036 to 043; TR-CMR-006 to 023, 027; TR-CRS-042 to 057 | Q-BA-15 to 18, 22 |
| Chat closing and reopening | TR-CHAT-015 to 019 | Q-BA-23 |
| Notifications | TR-NOT-004 to 016; TR-CMR-025 | Q-BA-29 |
| Ratings (eligibility, duplicates, calculation, privacy) | TR-RAT-001 to 033 | Q-BA-25 to 28, Q-PR-05 |
| Bookings, reports, service settings, students, performance | TR-BOOK-*, TR-REP-*, TR-SET-*, TR-STU-*, TR-PER-* | Q-PR-01 to 04, Q-BA-30, 31 |
| Draft saving and "save behavior" | TR-CRS-059, 060; EDGE-001, 002, 010 | Q-PR-09 |

### 3.4 Missing API capabilities and setup mechanisms

None of these exists today, and `06` confirms there is no API documentation (`06 §6`):

- API documentation or a collection, and the login scheme and token lifetime (`Q-API-01`).
- A way to create test data on staging: courses, consultations, schedules, bookings, ratings, transactions, notifications, reports, chats, and subscribers (`Q-API-02`).
- Time control: backdating an account or a booking, and setting the "last week of the month" (`Q-API-03`).
- A payment test mode and a way to simulate a successful payment, a failed payment, and a repeated callback (`Q-API-04`).
- A live-session provider that a test can start and end (`Q-API-05`).
- A way to expire a session on demand (`Q-API-06`).
- Role logins and a staging reset or cleanup path (`07 §A.1 #3` says there is no cleanup).

### 3.5 Cases that need a specific role, state, record, or access

Counts below are from the registry for Modules 1 to 7 (293 + 44 = 337 classified IDs). Modules 8 to 12 (153 IDs) are not yet classified, and most of them need the same dependencies (a student, an admin, prepared records).

| Dependency | Registry blocker code | Cases (Modules 1 to 7) |
|---|---|---|
| Admin action or admin configuration | ADMIN-APPROVAL | 47 blocked, plus 8 implemented Module 7 tests |
| Student or second account | SECOND-ACCOUNT | 41 |
| Screen reachable only by a save, submit, or upload | UNMAPPED-UI | 45 |
| Payment | PAYMENT | 16 |
| Time-based condition | TIME-BASED | 8 |
| Network or concurrency control | NETWORK-CONTROL | 7 |
| Destructive action | DESTRUCTIVE | 5 |
| External video provider | EXTERNAL-VIDEO | 2 |
| **Total blocked** | | **171** |

Account states needed: Pending (self-registration), Rejected, Suspended, and Deleted trainers; a trainer with and without a schedule; wallets that are zero, positive, and negative; and bookings in every status (`Q-RP-04`, `Q-TD-03`, `Q-TD-04`).

### 3.6 Questions that affect several modules

| Question | Modules |
|---|---|
| Q-BA-01, 02, 03 (deletion) | 5, 4, 8, 12 |
| Q-BA-09 (refunds) | 3, 5, 9 |
| Q-BA-13 (suspension) | 3, 4, 5, 11 |
| Q-BA-22 (approval matrix) | 2, 3, 7 |
| Q-BA-27, 30 (calculation and counting rules) | 8, 9 |
| Q-BA-32 (who is a beneficiary) | 3, 5, 7, 8 |
| Q-RP-01, 02, 03 (admin, student, second trainer) | all |
| Q-RP-05 (unauthorized access) | 2, 6, 7, 8, 9, 10, 11, 12 |
| Q-PR-12, 13 (language and states) | all |
| Q-API-02, 03, 04 (setup, time, payments) | all |
| Q-TD-01 (disposable account policy) | all |

### 3.7 Duplicates and overlaps consolidated

Nothing was removed from the sheet. In the inventory, these were merged without losing their related IDs:

- "What happens on unauthorized access" appears once (`Q-RP-05`) and links the eleven cases above.
- "Admin URL, login, and permissions" appears once (`Q-RP-01`), instead of once per module.
- The three deletion topics (timing, financial effects, content effects) are three linked questions (`Q-BA-01`, `-02`, `-03`) instead of one per case.
- Near-duplicate cases stay independent: TR-CON-038 and TR-CON-067; TR-CON-044 and TR-BOOK-003; EDGE rows and their TR twins (EDGE-009 and TR-CRS-062; EDGE-027 and TR-WAL-054). `CONFLICTS §C` records that nothing was merged, and `Q-AR-05` asks whether it should stay that way.
- The documents' own open questions (`07 §C`, 17 items) were folded in where they touch the Trainer: OTP length (`Q-VR-16`), Trainer in Role-Select (`ASM-REG-01`), approval matrix (`Q-BA-22`), refund policy (`Q-BA-09`), attendance threshold (`Q-BA-25`), fine value (`Q-BA-08`), lecture upload location and the Bunny field (`Q-PR-08`, `ASM-CRS-09`), and how to get a code in the test environment (`Q-VR-16`, `Q-API-12`). The rest concern other roles or product-level topics and are outside the Trainer sheet: package pricing, the meaning of "20 minutes" in the name, P2P limits, guardian linking, assistant permissions, live recording, role change after registration, and a child linked to two guardians. They were not re-asked here.

---

## 4. Missing test data and access requirements

The full list is already in `.docs/test-cases/trainer/REQUIRED-TEST-DATA.md`. This review adds the following.

| Need | Question |
|---|---|
| Admin access: **URL**, login method, credentials, and permissions (the automation currently assumes the wrong host) | Q-RP-01 |
| A student account with its type, login method, subscriptions, and bookings | Q-RP-02 |
| A second approved trainer | Q-RP-03 |
| Accounts in Pending, Rejected, Suspended, and Deleted states | Q-RP-04 |
| Landing pages after login for each role | Q-RP-06 |
| A disposable-account policy for staging-changing tests | Q-TD-01 |
| Prepared content, wallet, booking, chat, rating, report, subscriber, and notification data | Q-TD-02 to Q-TD-09 |
| A data-setup mechanism, time control, a payment test mode, and a live-session provider | Q-API-02 to Q-API-05 |
| A statement of who owns the shared approved trainer and whether its data may change | Q-TD-11 |

Also unrecorded: four observations made during inspection that are not yet written in any inspection record: the two different greeting names for one account, the mixed digit sets, the blank pages for unknown routes under `/ar/trainer/`, and the dashboard's earnings chart and year selector. They are described in `ASM-X-05`, `-08`, `-11`, and `ASM-DASH-01`.

---

## 5. Questions that must be resolved before finalizing automation

Automation can be written and reviewed without these, but a test may assert the wrong result until they are answered. "Finalizing" is not a blocker for writing code.

**Critical (7):** Q-BA-01, Q-BA-02, Q-BA-09 (deletion and refunds: could cause incorrect financial behavior); Q-RP-01, Q-RP-02 (admin and student access: almost every remaining cross-role case); Q-API-02 (data setup: most cases cannot run without it); Q-TD-01 (where staging-changing tests may run).

**High and Finalizing (26):** Q-BA-03, 04, 05, 06, 07, 08, 10, 11, 13, 15, 16, 18, 19, 20, 22, 23, 25, 27, 29, 30; Q-PR-13; Q-VR-01, 02, 04, 06; Q-RP-05.

These 26 plus the 7 critical questions are the set I would resolve first. They decide the asserted result of the largest groups of cases.

## 6. Questions that can stay open while scripts are written

- **All 43 "Running" questions.** The tests are written with data gates (a missing record or account skips the test with the ID of the missing item) and run when the data or access arrives. This includes the High "Running" group: Q-BA-32, Q-PR-01 to 06, Q-RP-03, Q-RP-04, Q-API-01, 03, 04, 05, Q-ADM-01 to 06, Q-TD-02 to 04, Q-AR-01.
- **The 13 Low questions:** Q-BA-33, Q-PR-14, 16, 17, Q-VR-12, 15, 16, Q-API-08, 11, 12, Q-TD-10, Q-AR-04, 05.
- **The 29 Medium "Finalizing" questions**, because each affects only a few cases and the current assumption is documented.
- **The 5 "Writing" questions** (Q-PR-17, Q-PR-18, Q-AR-05, 06, 07) are about scope and ordering, not about any single test.

Two cautions:
1. Until Q-RP-01 and Q-PR-06 are answered, the admin and content-change flows use unverified selectors and an assumed admin URL, so those tests are very likely to need correction at first run (`ASM-T-02`, `-04`, `-06`).
2. Questions marked "Running" still gate the first useful run. They do not gate writing.

## 7. Who can answer what

| Owner | What they decide | Questions |
|---|---|---|
| **You** (25 involved) | Accounts, data, and policies about your own environment | Q-PR-17, 18; Q-RP-01 to 04, 06; Q-TD-01 to 11; Q-AR-01 to 07 (Q-AR-04 is shared with Product) |
| BA (48 involved) | Business rules, limits, and policies | Q-BA-01 to 35 and most of Q-VR |
| Product (27 involved) | Screens, routes, copy, language, states | Q-PR-01 to 18 and several Q-BA |
| Backend (23 involved) | Setup, time, payments, sessions, idempotency | Q-API-01 to 12 and some Q-VR and Q-PR |
| Admin (14 involved) | Admin screens and configuration | Q-ADM-01 to 07 and some Q-BA |

A practical order, based on how much each answer unlocks: first the answers only you can give (Q-TD-01, Q-RP-01, Q-RP-02, Q-RP-03, and the data lists), then the financial and deletion policy block (Q-BA-01, 02, 09), then the screen-existence questions (Q-PR-01 to 06), then the setup mechanism (Q-API-02 to 04).

## 8. Limits of this review

- **Sources not in the repository:** the Google Sheets `Drs_Validation_Rules` and `med test cases`, the Figma files, and the PDFs (`S1` to `S9`) were not re-read. This review relies on `.docs/00` to `07`, which report them. Where those files mark something `[M]` or "truncated", it is treated as unknown here.
- **`05-test-cases.md`** holds product-level scenarios (W2, T, E, sprint checklists). Only its Trainer notes (section E) and the rules in sections 0 and F were used.
- **`BLOCKERS.md`** is generated from the registry and was not re-read in full; its counts were taken from the registry.
- **The `.docs` files are largely in Arabic.** Quotes are kept in Arabic where they matter for a locator or a message.
- **Staging was not accessed.** Live observations come from earlier inspection records and the session observations listed in section 4.
- **No answer was guessed.** Where the evidence supports only a few options, the options are listed and none is recommended.

## 9. Files

| File | Content |
|---|---|
| `.docs/INVENTORY-ASSUMPTIONS.md` | 12 documented rules and 131 assumptions with source, impact, and the validation needed |
| `.docs/INVENTORY-OPEN-QUESTIONS.md` | 114 questions by group, each with owner, priority, and "needed before" |
| `.docs/INVENTORY-SUMMARY.md` | This file |

Existing documentation, scripts, statuses, and expected results were preserved unchanged.
