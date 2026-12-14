# Inventory: Open Questions (Dars / 20Minute, Trainer role)

Written for: the QA lead, who will route each question to the right owner and answer the ones that are theirs.

Scope: the whole project as of 2026-11-09. Documentation review only. No test was run, no staging page was opened, and no script, status, or expected result was changed. Source shorthand is the same as in `INVENTORY-ASSUMPTIONS.md` (for example `CONFLICTS A-19`, `INSP-WAL`, `07 §C`, `REQ-DATA`).

## How to read this file

**Priority** (as you defined it)

| Priority | Meaning |
|---|---|
| Critical | Blocks correct implementation, or could cause incorrect business behavior |
| High | Affects several cases or a major workflow |
| Medium | Affects a limited set of cases |
| Low | Clarification that does not prevent implementation |

**Decision Owner:** `You` (the QA lead or project owner), `BA`, `Product`, `Backend`, `Admin`. Where two owners are listed, the first is the one who must decide.

**Needed before** (separates writing from finalizing from running, so nothing is called a blocker when a documented assumption would let the work continue):

| Value | Meaning |
|---|---|
| Writing | The test cannot be written at all without the answer. This is rare. |
| Finalizing | A test can be written with a documented assumption, but the asserted result may be wrong until this is answered |
| Running | The test is written and waits only for data or access before it can run |

Options are listed where the sheet or the evidence supports a small set of answers. No option is recommended unless the evidence supports it. Duplicates were merged: for example the "what happens on unauthorized access" question appears once (Q-RP-05), and the "admin URL" question appears once (Q-RP-01).

## 0. Status after the owner's answers (2026-11-09)

Answers received: (1) disposable accounts approved; (2) some roles available; (3) test data "ready"; (4) no test execution, scripts only; (5) deletion only for disposable accounts. The accounts were then checked by a read-only login, and the records of the data trainer were mapped (details in `REQUIRED-TEST-DATA.md` section 0).

- **Resolved (5):** Q-TD-01, Q-AR-01, Q-RP-03, Q-PR-01, Q-AR-03.
- **Partly resolved (15):** Q-RP-02, Q-RP-04, Q-RP-06, Q-PR-05, Q-PR-06, Q-TD-02, Q-TD-03, Q-TD-04, Q-TD-05, Q-TD-06, Q-TD-07, Q-TD-08, Q-TD-09, Q-TD-11, Q-AR-06. Each is tagged in its row with what is now known and what is still missing.
- **New (11), raised by the new accounts and by the implementation (section I):** Q-TD-12, Q-TD-13, Q-TD-14, Q-RP-08, Q-PR-19, Q-PR-20, Q-VR-18, Q-BA-36, Q-PR-21, Q-BA-37, Q-PR-22.
- Resolved questions are kept in place so no ID disappears. Tags and answers are written in italics inside the question cell.

---

## A. Business / BA decisions

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-BA-01 | 5 | When a trainer confirms "حذف الحساب", does the deletion take effect at once, or is it scheduled for 30 days with an immediate logout? Options: (a) immediate; (b) 30-day scheduled; (c) 30-day scheduled with the account unusable at once. | Decides the expected result of the whole deletion group and how destructive tests may be designed | TR-PRO-028, 029, 030 to 039, 041 to 044; TR-RAT-033; EDGE-032, 033 | `CONFLICTS A-19`; the live dialog says scheduled for 30 days and logout now (`INSP-PRO`); `03 §3.6` and `07 §D` say no deletion path exists | BA | Critical | Finalizing |
| Q-BA-02 | 5, 4 | What happens on deletion to (i) a positive balance, (ii) a negative balance, (iii) a pending withdrawal, (iv) upcoming paid bookings, (v) subscriptions? Give the outcome for each item. | Financial correctness; the sheet says only "defined financial deletion policy" | TR-PRO-030, 031, 032, 033, 037, 042, 044; TR-WAL-034 | `CONFLICTS A-12`; no policy document | BA | Critical | Finalizing |
| Q-BA-03 | 5 | After a trainer is deleted, do published courses stay available to existing subscribers, and are they hidden from new students? | Content access and revenue | TR-PRO-034, 035, 036, 041; TR-CRS-052, 053 | `CONFLICTS A-12`; no policy | BA, Product | High | Finalizing |
| Q-BA-04 | 4, 10 | What is the commission? Options: (a) 2.5% fixed; (b) configured per service by the admin (course and consultation separately); (c) other. | Every earnings expectation depends on it | TR-WAL-009 to 013, 077; TR-SET-002, 003; TR-DASH-002 | `CONFLICTS A-11`; `07 §B C-10`; `03 §3.4` [C S8]; `05 §E` (placeholder amounts do not add up) | BA, Admin | High | Finalizing |
| Q-BA-05 | 4 | How is "the last week of the month" defined for withdrawals? Options: (a) the last 7 calendar days; (b) the last calendar week; (c) an admin setting. Which timezone applies? | Period logic and any date-dependent run | TR-WAL-037, 038; EDGE-030 | `CONFLICTS A-09`; the live dialog opened on 2026-11-09 (`INSP-WAL`) | BA | High | Finalizing |
| Q-BA-06 | 4 | What is the default minimum withdrawal, who edits it, and is it shown to the trainer? | Boundary expectation for the amount field | TR-WAL-041, 076 | `CONFLICTS A-10`; the form shows no minimum (`INSP-WAL`) | BA, Admin | High | Finalizing |
| Q-BA-07 | 4 | Are withdrawal amounts whole numbers only, or may they have up to two decimals? | The sheet and the live form disagree | TR-WAL-040, 044, 045, 046; EDGE-026 | Sheet: integer if configured; live input `step=0.01` (`INSP-WAL`); TR-WAL-046 is Pending Decision | BA | High | Finalizing |
| Q-BA-08 | 3, 4 | What are the cancellation fine amounts and time windows, and does an early cancellation cost less than a late one? | Fine calculation and suspension | TR-CON-053 to 056; TR-WAL-060, 068; TR-SET-004 | `03 §3.3` ("fine value [M]"); `05 §E` | BA, Admin | High | Finalizing |
| Q-BA-09 | 3, 5, 9 | What is the refund policy for trainer cancellation, no-show, violation, and account deletion? Who receives what, and when? | Financial correctness for students and trainers | TR-CON-052, 053, 057, 058, 059, 071, 072; TR-PRO-033, 042; TR-STU-006 | `07 §C #4` (open); `03 §3.3` ("refund policy [M]") | BA | Critical | Finalizing |
| Q-BA-10 | 3 | When does a booking enter the no-show flow, who is flagged, who decides, and what outcomes are possible? | Three cases assert an undefined flow | TR-CON-057, 058, 071; TR-REP-005 | `CONFLICTS A-16` | BA | High | Finalizing |
| Q-BA-11 | 3 | What does a violation report do after submission: effect on the booking, visibility to the trainer, and possible admin outcomes? | Session and money outcomes | TR-CON-059, 060, 061, 072; TR-REP-006 | `03 §3.3` lists "report"; no outcome rules | BA | High | Finalizing |
| Q-BA-12 | 3 | What is the early-start lead time, who sets it, and how does it relate to the live-join lead time? | Start-window expectations | TR-CON-047, 048, 049 | `CONFLICTS A-14`; `01 §5` | BA, Admin | Medium | Finalizing |
| Q-BA-13 | 4, 5, 11 | What triggers a suspension, which activities stop, and can a suspended trainer still log in? | Core account rule that spans several modules | TR-AUTH-004; TR-WAL-061 to 064; TR-PRO-022 to 025; TR-CON-056 | `CONFLICTS A-15`; `03 §3.3` ("تم إيقاف نشاطك"); `02 §3.8` | BA | High | Finalizing |
| Q-BA-14 | 1 | Which features and routes are blocked for a trainer whose account is Pending? | Defines the restricted set to probe | TR-REG-009; TR-NAV-004 | `02 §3.2`; `03 §2` ("fully locked"); no list | BA, Product | Medium | Finalizing |
| Q-BA-15 | 3, 7 | Does hiding a consultation take effect at once, or after admin approval? What happens to its existing bookings? | Hide and republish are asserted asymmetrically | TR-CON-036, 037, 041, 042, 043; TR-CMR-012, 013 | Sheet only ("according to the applicable workflow") | BA | High | Finalizing |
| Q-BA-16 | 2, 7 | Who can see a hidden course or consultation, and what status does a beneficiary see after republish? | The audience rule behind the hide and republish cases | TR-CMR-019, 021; TR-CRS-050 to 055, 064 | Sheet only ("applicable content rules", "published status") | BA | High | Finalizing |
| Q-BA-17 | 2, 7 | Can a trainer request deletion of a published course, lecture, or consultation? If yes, from where? | The sheet says "if the option is available" | TR-CMR-008, 010, 027; TR-CRS-043, 056, 057 | `CONFLICTS §C`; TR-CMR-008 is Pending Decision | BA | Medium | Finalizing |
| Q-BA-18 | 2 | Can a trainer edit or delete a Pending or Rejected course or lecture directly? Options: (a) directly (sheet); (b) always an admin request (`03 §3.2`); (c) Rejected directly, Pending as a request. | Six cases contradict the documented workflow | TR-CRS-029, 030, 038, 039, 040, 041 | `CONFLICTS A-03` | BA | High | Finalizing |
| Q-BA-19 | 2 | What is the "declared lecture count"? May a course have fewer lectures, and how is an increase requested and approved? | Five cases assert an undefined policy | TR-CRS-024, 025, 046, 047, 048; EDGE-016 | `CONFLICTS A-07`; `04 §3` ("1/16" counter unexplained) | BA | High | Finalizing |
| Q-BA-20 | 2, 3 | Is a price of 0 invalid, or valid and shown as "free"? Does the answer differ for courses and consultations? | Boundary for price | TR-CRS-021; TR-CON-010 | `CONFLICTS A-02`; `04 §4` (client note 16) | BA | High | Finalizing |
| Q-BA-21 | 2 | Is the course specialty required? | Required-field behavior | TR-CRS-014 | `CONFLICTS A-01`; `INSP-CRS` (pre-selected) | BA | Medium | Finalizing |
| Q-BA-22 | 2, 3, 7 | Which updates need admin approval and which do not (the rule versus client note 13)? | Decides every publishing flow | TR-CRS-045 to 055; TR-CMR-006 to 014; TR-CON-035 | `07 §B C-09`; `02 §3.3` | BA | High | Finalizing |
| Q-BA-23 | 6 | What closes a conversation, who may reopen it, and is reopening allowed at any time? | Five cases assert an undefined rule | TR-CHAT-015 to 019; EDGE-035 | `CONFLICTS A-17`; `03 §3.5` ([M]) | BA | High | Finalizing |
| Q-BA-24 | 6 | Who may start a conversation, and what do the tabs "المعلمين", "المساعدين", "المجموعات" mean? | Defines the participant model | TR-CHAT-001 to 004, 011 to 014 | `03 §3.5` ([M]); live tabs (`INSP-CHAT`) | Product | Medium | Finalizing |
| Q-BA-25 | 8 | When is a beneficiary eligible to rate: after what course progress or attendance, and what ends a consultation? | Eligibility cannot be set up without it | TR-RAT-023 to 026 | `07 §C #5` (attendance threshold open) | BA | High | Finalizing |
| Q-BA-26 | 8 | What happens on a duplicate rating? Options: (a) blocked; (b) replaces the old one; (c) both kept. | Sheet says "per the defined policy" | TR-RAT-027, 028 | `CONFLICTS A-18` | BA | Medium | Finalizing |
| Q-BA-27 | 8, 9 | How is a rating calculated: rounding, which ratings count in the trainer profile, and the effect of deleted accounts? | All average and count assertions | TR-RAT-003, 004, 015, 016, 031, 033; TR-PER-003; TR-DASH-002 | `02 §3.8` (a 4.4 threshold "verified" for teachers) | BA | High | Finalizing |
| Q-BA-28 | 8, 9 | Is review text optional, and which reviewer details may a trainer see? | Privacy and the empty-text display | TR-RAT-005, 008; TR-STU-002 | Sheet only ("if allowed", "privacy rules") | BA | Medium | Finalizing |
| Q-BA-29 | 7 | Which events create notifications, what are the types and wording, where does each lead, and what marks one as read? | The notification cases cannot be checked against a catalogue | TR-NOT-004 to 016; TR-CMR-025; EDGE-038, 039, 040 | `05 §E` and `07 §D` ("notifications not designed") | Product | High | Finalizing |
| Q-BA-30 | 9 | What is the exact definition of each dashboard and performance metric (what counts as a subscriber, course, consultation, booking, and earning; which date range)? | Counts cannot be checked without definitions | TR-DASH-002, 007; TR-PER-001 to 004; EDGE-047 | `CONFLICTS §C` ("applicable counting rules") | BA | High | Finalizing |
| Q-BA-31 | 9 | Which subscriber details may the trainer see, and which subscription states are shown? | Privacy and display | TR-STU-002, 003, 006 | Sheet only | BA | Medium | Finalizing |
| Q-BA-32 | X | Which student roles (school, university, graduate) are "beneficiaries" for courses, for consultations, and for ratings? | Decides the cross-role fixtures | TR-RAT-*; TR-CON-050, 052, 064 to 070; TR-CMR-019, 020, 028 | `02 §1`; `01 §5` | Product | High | Running |
| Q-BA-33 | 1 | What is the approved "Pending" wording, and where does the Contact Support control appear after 24 hours? | Waiting-screen copy | TR-REG-001, 010, 011 | `02 §3.2` [C S8]; `BLOCKERS.md` (control not visible) | Product | Low | Finalizing |
| Q-BA-34 | 1, 2, 3, 7 | Is a rejection reason mandatory for the admin? What does the trainer see when none is given? | Reason display cases | TR-CMR-018; TR-CRS-028, 049; TR-CON-032; TR-REG-012 | `07 §A.1 #6` ("reason optional"); `07 §B C-13` | BA, Admin | Medium | Finalizing |
| Q-BA-35 | 4 | What does "processed" mean when the admin approves a withdrawal (a bank transfer, or only a status)? When is the wallet debited? | Balance expectations after approval | TR-WAL-051, 067, 074, 079 | Sheet only | BA, Admin | Medium | Finalizing |

---

## B. Product requirements

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-PR-01 | 3, 10 | **[RESOLVED]** Does the trainer have a Bookings page? Give its route, entry point, and tabs. *Answered by observation: bookings are not a global page. They are inside each consultation at `/ar/trainer/consulting/<id>/bookings`, with the tabs قادمة, حالية, مكتمل, ملغي and a date picker.* | Fourteen cases target it | TR-CON-044, 045; TR-BOOK-001 to 012 | None found: no sidebar item; nine blank paths (`INSP-CON`) | Product | High | Running |
| Q-PR-02 | 10 | Does a trainer-facing Service Settings screen exist? Which values are shown and which are editable? | Seven cases target it | TR-SET-001 to 007 | Not in sidebar or Settings (`INSP-PRO`) | Product | High | Running |
| Q-PR-03 | 10 | Where do trainers see Reports (no-show and violation)? | Eight cases target it | TR-REP-001 to 008 | No page found | Product | High | Running |
| Q-PR-04 | 9 | Where is the Students (Subscribers) section? | Seven cases target it | TR-STU-001 to 007; TR-DASH-004 | Not in the sidebar or Settings | Product | High | Running |
| Q-PR-05 | 8 | **[PARTLY RESOLVED]** Where does a trainer see course and consultation ratings (which screens)? *Partly answered by observation: consultation ratings are at `/ar/trainer/consulting/<id>/reviews`. Course ratings were not seen (the only course is Pending).* | 22 cases target it | TR-RAT-001 to 022 | The dashboard shows one rating card only (session observation) | Product | High | Running |
| Q-PR-06 | 2, 3, 7 | **[PARTLY RESOLVED]** What are the screens and routes for a published item (course, lecture, consultation): edit, hide, delete, republish, and details? *Partly answered by observation: a consultation detail page has "تعديل" (dialog "تعديل الاستشارة", save "حفظ التعديلات") and "إخفاء"; a course detail page has "تعديل الكورس" and "حذف الكورس" (shown for a Pending course). Published and hidden item screens are not yet seen.* | The content-change cases need them | TR-CMR-006 to 015; TR-CRS-042 to 057; TR-CON-033 to 043 | No published item exists on the inspected account | Product | High | Running |
| Q-PR-07 | 2 | How do the Educational and Professional creation forms differ? | The type cases cannot be told apart | TR-CRS-002, 003 | `INSP-CRS` (identical Step 1) | Product | Medium | Finalizing |
| Q-PR-08 | 2 | Does the Bunny field take an ID or a URL? Give a valid and an invalid example. | Wrong input type | TR-CRS-032, 034, 035 | `INSP-CRS` Addendum 2 (field is a URL) | Product, Backend | Medium | Finalizing |
| Q-PR-09 | 2, 12 | Are wizard drafts saved, discarded, or restored on refresh or back? | Resolves several "save behavior" results | TR-CRS-059, 060; EDGE-001, 002, 010 | `CONFLICTS §C` (TR-CRS-060 pending) | Product | Medium | Finalizing |
| Q-PR-10 | 5 | Where is the trainer's account status shown? | The status case has no place to read | TR-PRO-021 | `INSP-PRO` (none shown for an approved trainer) | Product | Medium | Finalizing |
| Q-PR-11 | X | Why does the header greeting show "محمد أحمد" on some pages and "Test Trainer" on others for the same account? Are some pages still placeholders? | May reveal pages that show mock data | All trainer pages; TR-DASH-006; TR-PRO-002 | Session observation (not yet in an inspection record) | Backend, Product | Medium | Finalizing |
| Q-PR-12 | X | Is English in scope, what sets the language, and which digit set should be shown? | Every locator and numeric assertion | All; TR-WAL-003 | `01 §3`; live "English" button; mixed numerals (session observation) | Product | Medium | Finalizing |
| Q-PR-13 | X, 11 | What are the approved loading, error, and unavailable-page designs? | Several cases check "appropriate" states | TR-NAV-003, 008; TR-DASH-003, 008; EDGE-048, 051, 054 | `04 §5`; `07 §D`; unknown routes return an empty page (`INSP-CON`) | Product | High | Finalizing |
| Q-PR-14 | X | Is the live copy "لقد وصلت إلى نهاية المعاملات." the approved empty state for transactions, and is the live wording used for the other empty states? | Empty-state assertions | TR-WAL-006; TR-NOT-003; TR-CMR-002; TR-RAT-009, 020; TR-BOOK-011; TR-REP-007 | `INSP-WAL`; live empty states | Product | Low | Finalizing |
| Q-PR-15 | X | Will the placeholder staging data (specialties, topics, banks, chats) be cleaned or kept? | Tests pick "first option" values | TR-CRS-014, 017, 018; TR-WAL-021, 022; TR-CHAT-002, 003 | `INSP-CRS`; `02 §3.8` | Backend | Medium | Running |
| Q-PR-16 | 2 | What does the "1/16" counter in the lecture step mean? | Lecture-limit cases | TR-CRS-025, 044 | `04 §3` | Product | Low | Finalizing |
| Q-PR-17 | 6, 7, 2 | Should the features seen live but absent from the sheet get test cases? Chat attach, block, and mute; "mark all read" and "delete all" for notifications; course and consultation search and filters; the earnings year selector. | Coverage gaps | none (no case exists) | Live controls (`INSP-CHAT`, Module 7 mapping, `INSP-CON`) | You, Product | Low | Writing |
| Q-PR-18 | X | Is any trainer feature in the documents missing from the sheet? See the gap list in `INVENTORY-SUMMARY.md` §3. | Coverage | none | `INVENTORY-SUMMARY.md` | You | Medium | Writing |

---

## C. Validation rules

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-VR-01 | 2, 3, 4 | Please confirm or correct each sheet limit, and supply the complete Trainer tab of `Drs_Validation_Rules`: course title 2 to 150, description 5 to 500, lecture title 2 to 100, requirements and outcomes 500, topics 1 to 20, lecture count positive integer, duration 5 and above, price up to 6 digits; consultation title 2 to 150, description 5 to 500, experience 1 to 100, price up to 6 digits, expertise 1 to 6; account holder 1 to 100; reasons 5 to 500. | These limits have no second source | TR-CRS-008, 010, 015 to 021, 031; TR-CON-003 to 013; TR-WAL-019; TR-CON-060, 062 | `04 §0` (Trainer tab read to Tr-04 only); `04 §3` ("not visible") | BA | High | Finalizing |
| Q-VR-02 | 1 | Which certificate size is correct, 5 MB (sheet) or 2 MB (live)? How many files? | Boundary values for registration | TR-REG-006, 008; EDGE-005 | `CONFLICTS B-01` | BA | High | Finalizing |
| Q-VR-03 | 1 | Which CV formats and size apply (DOCX)? | Supported-format set | TR-REG-005, 007 | `CONFLICTS B-02` | BA | Medium | Finalizing |
| Q-VR-04 | 1, 2 | Which video rules apply: MP4 or MOV, 50 MB, 2 minutes; the lecture upload (mp4, mov, avi); or admin-configured limits? | Two cases contradict each other | TR-REG-001; TR-CRS-007, 033 | `CONFLICTS A-06, B-03`; `INSP-CRS` | BA | High | Finalizing |
| Q-VR-05 | 2, 6 | What are the file types and size limits for course attachments, lecture attachments, and chat attachments? | Invalid-attachment cases | TR-CRS-013, 036; TR-CHAT-* | Sheet silent; live accept lists (`INSP-CRS`) | BA | Medium | Finalizing |
| Q-VR-06 | 4 | What are the IBAN rules: length 15 to 34, country code, check digits, and space normalization? | Six IBAN cases | TR-WAL-024 to 029 | `04 §3` ("not visible"); no inline validation seen (`INSP-WAL`) | BA, Backend | High | Finalizing |
| Q-VR-07 | 4 | What are the account-holder rules: length and allowed characters? | Two cases | TR-WAL-019, 020 | Sheet only; live keeps 101 characters and symbols on blur | BA | Medium | Finalizing |
| Q-VR-08 | 4 | What are the top-up limits (minimum, maximum, whole numbers)? | Amount boundaries | TR-WAL-055, 056 | Live `min=1 step=1`; sheet silent | BA | Medium | Finalizing |
| Q-VR-09 | 5 | What are the password-change rules: length, new password different from the current one, confirmation? | Password cases | TR-PRO-014 to 017 | `04 §3` ("not confirmed"); `05 §E` | BA | Medium | Finalizing |
| Q-VR-10 | 5 | What limits and character rules apply to profile name, email, and phone, and does phone change need a code? | Profile validation cases | TR-PRO-004, 005, 006 | `04 §2`, `§3` | BA | Medium | Finalizing |
| Q-VR-11 | 3 | Are the cancellation and violation reasons required, and what are the minimum and maximum lengths? | Reason cases | TR-CON-060 to 063 | `04 §3` ("required? not visible") | BA | Medium | Finalizing |
| Q-VR-12 | 2, 3 | Which fields are trimmed, and where (client or server)? | Trimming cases | TR-CRS-009; TR-CON-004, 013, 061, 063 | Sheet only | BA | Low | Finalizing |
| Q-VR-13 | 3 | What are the schedule rules: "to" before "from", overlap across days, slot versus duration, and the maximum slots per day? | Slot cases | TR-CON-021 to 025; EDGE-020 | `05 §E` lists "to before from" as a negative case | BA | Medium | Finalizing |
| Q-VR-14 | 3 | What is the maximum consultation duration, where does it come from, and is 240 correct? | Boundary "provider maximum + 1" | TR-CON-017, 018 | Live `max=240` (`INSP-CON`); sheet says "live provider" | BA, Backend | Medium | Finalizing |
| Q-VR-15 | 11 | What are the phone and login validation rules for a trainer (7 to 15 digits, the Egyptian format)? | Login field cases | TR-AUTH-002, 003 | `04 §1` (AU-01) | BA | Low | Finalizing |
| Q-VR-16 | 1 | What are the verification-code length, expiry, and resend limits (AU-10 contradicts itself)? | Device-check and registration cases | TR-AUTH-001; TR-REG-* | `04 §1` (AU-10 to 13); `07 §C #1` | Backend | Low | Running |
| Q-VR-17 | 2 | Is there a maximum number of custom learning topics, and what are the rules for them? | Two cases | TR-CRS-017, 018 | `INSP-CRS` (the add control was not understood) | BA | Medium | Finalizing |

---

## D. Role permissions and access

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-RP-01 | X | Please provide the admin access: the admin URL (is it `twenty.namiprotoflio.com/ar/dashboard`?), the login method, credentials, and the exact permissions of the account. | Every admin-driven case: 55 classified cases today and more to come | TR-CMR-016 to 023, 027; TR-WAL-050 to 053, 066 to 068, 073 to 079; TR-PRO-022 to 025, 043; TR-CON-031 to 035, 041, 042, 054, 071, 072; TR-CRS-027, 028, 037, 042, 043, 049, 051, 055; TR-REG-012 to 014 | `01 §2`; `06 §1`; the current admin flow assumes `BASE_URL/ar/admin` (`ASM-T-02`) | You | Critical | Running |
| Q-RP-02 | X | **[PARTLY RESOLVED]** Please provide a student account: which student type (school, university, or graduate), the credentials, the login method (code or email), and the subscriptions or bookings it holds. *Partly answered: two graduate students work (neither holds a subscription or booking); the school student login failed; no university student.* | All student-side and cross-role cases: 41 classified cases are blocked on SECOND-ACCOUNT | TR-CON-027 to 070; TR-CHAT-011 to 014; TR-CMR-020, 028; TR-WAL-009, 010; TR-RAT-023 to 033 | `02 §3.1` (institutional students log in without a code) | You | Critical | Running |
| Q-RP-03 | X | **[RESOLVED]** Please provide a second approved trainer account with its own data. *Answered: a second approved trainer account is provided (approved, empty).* | Ownership and isolation cases | TR-CMR-026; TR-CHAT-020; TR-CRS-058; TR-RAT-032; TR-BOOK-012; TR-STU-007; TR-DASH-006; TR-PER-005 | None | You | High | Running |
| Q-RP-04 | 1, 5, 11 | **[PARTLY RESOLVED]** How can trainer accounts in the other states be created: Pending (self-registration), Rejected (admin), Suspended (admin), Deleted? *Partly answered: disposable trainers cover the deleted state. Pending can be created by registration. Rejected and Suspended still need an admin.* | State-based cases | TR-REG-009, 012 to 014; TR-AUTH-004; TR-PRO-022; TR-PRO-028 | None | You, Admin | High | Running |
| Q-RP-05 | X | What must happen when a trainer opens another trainer's resource, or a page the account may not use, by URL: redirect, forbidden page, or not-found? | One shared decision for eleven cases | TR-NAV-004; TR-CHAT-020; TR-CRS-058; TR-NOT-012; TR-BOOK-012; TR-STU-007; TR-DASH-006; TR-PER-005; TR-RAT-032; TR-CMR-026; EDGE-053 | No document defines it (`07 §D`) | Product | High | Finalizing |
| Q-RP-06 | X | **[PARTLY RESOLVED]** After login, which page does each role land on (student, admin, second trainer)? *Partly answered: trainers land on `/ar/trainer`, graduate students on `/ar/student`. The admin landing page is still unknown.* | The role setup checks only "not on the login page" | Role setup; cross-role cases | None | Product, You | Medium | Running |
| Q-RP-07 | 5 | Who may suspend, restore, or delete a trainer: the admin only, or also the trainer (deletion)? | Role boundaries | TR-PRO-022 to 025, 028; TR-AUTH-004 | `02 §3.8` | Product | Medium | Finalizing |

---

## E. Backend and API behavior

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-API-01 | T | Is there API documentation (OpenAPI or a Postman collection), and what are the login scheme and token lifetime? | Allows data setup and session tests without the UI | TR-AUTH-005 to 009; TR-PRO-020; all setup | `06 §2`, `§4`, `§6` ("no documentation [M]") | Backend | High | Running |
| Q-API-02 | T | How can test data be created on staging: an API, an admin tool, or a database script? Needed: courses, lectures, consultations, schedules, bookings, ratings, transactions, notifications, reports, chats, subscribers. | The 171 blocked cases in the registry, plus every data-gated test, wait on prepared data | See `REQ-DATA §2` | `REQ-DATA`; `06 §6` | Backend | Critical | Running |
| Q-API-03 | T | Can time be controlled on staging (backdate an account or a booking, move a booking time, set the "last week of the month")? | Time-based cases | TR-REG-010, 011; TR-CON-047 to 049, 051, 057, 058; TR-WAL-037, 038 | Playwright controls browser time only; server time needs data changes | Backend | High | Running |
| Q-API-04 | 4 | Is there a payment test mode, and can a payment, a failure, and a repeated callback be simulated? | Money-in cases | TR-WAL-009, 010, 014, 015, 016, 043, 044, 047, 048, 056 to 059, 062 to 064 | `06 §5`; `01 §3` (gateway "not designed") | Backend | High | Running |
| Q-API-05 | 3 | Which live-session provider is used, what are its limits, and can a session be started and ended in a test? | Session and duration cases | TR-CON-017, 018, 047 to 052, 059 to 061, 070; EDGE-023, 024 | `06 §5` ([M]) | Backend | High | Running |
| Q-API-06 | 11 | How does a session expire (lifetime, refresh), and how can a test expire one on demand? | Expiry cases | TR-AUTH-008, 009; TR-PRO-020 | `06 §4` ([M]) | Backend | Medium | Running |
| Q-API-07 | 4, 2, 12 | Does the server protect against duplicate submissions and payment callbacks (idempotency)? | Duplicate cases | TR-WAL-014, 054, 058, 070, 071; TR-CRS-062; EDGE-009, 018, 027, 043 | `06 §7` | Backend | Medium | Finalizing |
| Q-API-08 | 6, 7 | Does opening a notification or a conversation mark it as read on the server? | Read-state and "no write" assumptions | TR-NOT-005 to 007; TR-CHAT-003 | `INSP-CHAT` (no write seen on open) | Backend | Low | Finalizing |
| Q-API-09 | 2 | Does the wizard create a draft record on any step? | Our no-write safety assumption | TR-CRS-019, 020, 060 | `INSP-CRS` Addendum (no write seen) | Backend | Medium | Finalizing |
| Q-API-10 | 2 | How does the app validate a Bunny reference, and what does the provider return for a bad one? | Two cases | TR-CRS-034, 035 | `06 §5` ([M]) | Backend | Medium | Running |
| Q-API-11 | 12 | Does file validation check content, or only the extension? | File-edge cases | EDGE-003, 004 | `README.md` (extension checks seen) | Backend | Low | Finalizing |
| Q-API-12 | T | What are the rate limits on login and codes: the 60-second resend and the 5-attempt lock per phone? | Repeated automated logins | Setup; TR-AUTH-001 to 003 | `04 §1` (AU-12, AU-13) | Backend | Low | Running |

---

## F. Admin workflows

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-ADM-01 | 3 | Where does the admin review consultations, and what statuses are used? | Consultation lifecycle cases | TR-CON-030 to 035, 041, 042 | `03 §3.2` lists courses and lectures only | Admin, Product | High | Running |
| Q-ADM-02 | 7 | How does the admin approve or reject a content request: the page, the controls, the reason field, and the resulting statuses? | Nine content-request cases | TR-CMR-016 to 023, 027 | `02 §3.8`; `06 §3` (`/ar/courses/pending` naming) | Admin | High | Running |
| Q-ADM-03 | 4, 10 | Where does the admin set the commission, the minimum withdrawal, the fines, the lead times, and the rating threshold on staging, and may tests change them? | Configuration cases | TR-WAL-011 to 013, 041, 076, 077; TR-SET-002 to 004; TR-CON-047 to 049, 054 | `02 §3.8` | Admin | High | Running |
| Q-ADM-04 | 4 | How does the admin review a withdrawal (approve, reject), and what bank detail does the admin see? | Withdrawal cases | TR-WAL-050 to 053, 066 to 068, 073 to 075, 079 | `02 §3.8` (withdrawal review exists) | Admin | High | Running |
| Q-ADM-05 | 3, 10 | How does the admin handle no-show and violation reports, and what outcomes are available? | Report cases | TR-CON-057, 058, 071, 072; TR-REP-005, 006 | `CONFLICTS A-16` | Admin | High | Running |
| Q-ADM-06 | 5, 11 | How does the admin suspend and restore a trainer, and delete a trainer? | State cases | TR-PRO-022 to 025, 043; TR-AUTH-004 | None | Admin | High | Running |
| Q-ADM-07 | 4, 5 | What does the admin see of a trainer's finances and deletion status? | Admin visibility cases | TR-WAL-078, 079; TR-PRO-043, 044 | None | Admin | Medium | Running |

---

## G. Test data and account requirements

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-TD-01 | T | **[RESOLVED]** Which account and records may the staging-changing tests modify? Options: (a) a disposable trainer account created for the run; (b) the shared approved trainer, with changes reverted afterwards; (c) do not run `@modifies-staging` tests on staging. *Answered: option (a). Disposable trainer accounts A and B may be modified and deleted; the primary, data, and shared accounts never are.* | Gates every test that submits or changes data | All `@modifies-staging` cases (Modules 7 and later) | `REQ-DATA §3` | You | Critical | Running |
| Q-TD-02 | 2, 3, 7 | **[PARTLY RESOLVED]** Please prepare content: a published course, a hidden course with a subscriber, a published lecture, a published and a hidden consultation, requests in each state, and a pending edit request. Give the titles. *Partly answered: the data trainer has one Pending course and two active consultations. No Published, Hidden, or Rejected item exists (see `REQ-DATA §0.3`).* | Content-request and course cases | TR-CMR-003 to 028; TR-CRS-026 to 064 | `REQ-DATA §2` | You | High | Running |
| Q-TD-03 | 4 | **[PARTLY RESOLVED]** Please prepare wallet data: balances (zero, positive, negative), transactions of each type, saved bank accounts, and withdrawals in each state. *Partly answered: the data trainer has a 5 ج.م balance and ten transactions of six types. No bank account, withdrawal, or negative balance exists.* | Wallet cases | TR-WAL-002 to 008, 031 to 034, 043 to 053, 060 to 068 | `INSP-WAL` (zero balance, no bank account, no transactions) | You, Backend | High | Running |
| Q-TD-04 | 3, 10 | **[PARTLY RESOLVED]** Please prepare bookings: confirmed upcoming, in progress, completed, cancelled, and no-show, with known times. *Partly answered: one upcoming booking exists. No in-progress, completed, cancelled, or no-show booking.* | Booking and session cases | TR-CON-027 to 063; TR-BOOK-001 to 012; TR-REP-* | None | You, Backend | High | Running |
| Q-TD-05 | 6 | **[PARTLY RESOLVED]** Please prepare chat data: a closed conversation, an old closed one, an empty one, and another trainer's conversation ID. *Partly answered: all accounts show the same six chats. None is empty or closed. See Q-PR-19.* | Chat cases | TR-CHAT-004, 015 to 020 | `INSP-CHAT` (six conversations, none empty or closed) | You | Medium | Running |
| Q-TD-06 | 8 | **[PARTLY RESOLVED]** Please prepare ratings: rated and unrated courses and consultations with known values, and eligible and ineligible beneficiaries. *Partly answered: one 4-star rating exists on a consultation. No course rating, and no ineligible-beneficiary data.* | Rating cases | TR-RAT-001 to 033 | Rating card shows 0 | You | Medium | Running |
| Q-TD-07 | 10 | **[PARTLY RESOLVED]** Please prepare no-show and violation reports. *Not yet available: no reports exist and no reports screen was found.* | Report cases | TR-REP-001 to 008 | None | You, Backend | Medium | Running |
| Q-TD-08 | 9 | **[PARTLY RESOLVED]** Please prepare subscribers: several pages, one student in several courses, and cancelled or refunded subscriptions. *Partly answered: the dashboard counts 3 subscribers, but no subscribers screen was found.* | Student cases | TR-STU-001 to 007 | Dashboard shows 0 subscribers | You | Medium | Running |
| Q-TD-09 | 7 | **[PARTLY RESOLVED]** Please prepare notifications for each type, read and unread, one with an inaccessible item. *Partly answered: the data trainer has 46 unread notifications (new booking, consultation shown, hidden, deleted seen). Course, wallet, and chat notifications were not confirmed.* | Notification cases | TR-NOT-002 to 016 | Page is empty | You, Backend | Medium | Running |
| Q-TD-10 | 1 | How many staging accounts may the suite create per run, and may nightly runs create accounts? | Registration volume | TR-REG-*; `@creates-account` tests | `07 §A.1 #3`; workflow excludes them | You | Low | Running |
| Q-TD-11 | T | **[PARTLY RESOLVED]** Who else uses the shared approved trainer, and may anyone change its data (schedule, notifications, bank accounts)? *Partly answered: the primary, data, and shared accounts must never be modified or deleted.* | Several tests assume an empty account | TR-CON-014; TR-WAL-003, 036; TR-NOT-003; TR-CMR-002 | `ASM-T-01` | You | Medium | Running |

---

## H. Automation architecture and technical dependencies

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-AR-01 | T | **[RESOLVED]** When and where may the first execution of the implemented tests happen (which account, which scope)? *Answered: tests are written only and are not executed for now.* | 65 Scripted tests have never run; selectors may need correction | All Scripted cases | `README.md`; `ASM-T-11` | You | High | Running |
| Q-AR-02 | 12 | May tests interrupt the network, intercept requests, or send concurrent actions on staging? | Edge and concurrency cases | EDGE-006, 008, 023, 025, 027, 034, 036, 043, 049, 051, 052; TR-WAL-054, 069, 070, 071; TR-CRS-044, 061; TR-CON-008 | No approval recorded | You, Backend | Medium | Running |
| Q-AR-03 | T | **[RESOLVED]** Apply the pending CI workflow change (`TRAINER_EMAIL` to `TRAINER_PHONE`) and add the secrets? Which scopes run on which account? *Answered: keep the workflow change pending; it is not applied.* | Authenticated tests never run in CI | Workflow | `ASM-T-12`; pending your decision | You | Medium | Running |
| Q-AR-04 | 12 | Which browsers, viewport sizes, and zoom levels count for the layout cases? | Thresholds are otherwise invented | EDGE-055, 056 | Sheet only | Product, You | Low | Finalizing |
| Q-AR-05 | X | Should near-duplicate cases stay reported independently (TR-CON-038 and 067; TR-CON-044 and TR-BOOK-003; EDGE rows and their TR twins)? | Report counts and coverage | See `CONFLICTS §C`; `ASM-EDGE-04` | The sheet asks that nothing be merged yet | You | Low | Writing |
| Q-AR-06 | X | **[PARTLY RESOLVED]** 261 cases in Modules 1 to 6 still have a skipped placeholder, and 153 cases in Modules 8 to 12 have none. In what order should they be implemented, and may tests with provisional selectors count as "Scripted"? *Partly answered: implement all 490 cases; missing data or access must not produce placeholder-only tests. The order and the use of provisional selectors are not stated.* | Defines the remaining work and the meaning of the Scripted status | See `INVENTORY-SUMMARY.md` | `README.md`; registry | You | High | Writing |
| Q-AR-07 | 12 | The EDGE rows give no preconditions or steps. May the implementer define them from the module context and record them? | 56 cases | EDGE-001 to 056 | Sheet 12; `05 §F` | You, BA | Medium | Writing |

---

## I. New questions raised by the new accounts (2026-11-09)

| ID | Module | Question | Why It Matters | Related Test Case IDs | Current Evidence | Decision Owner | Priority | Needed before |
|---|---|---|---|---|---|---|---|---|
| Q-TD-12 | T | Which trainer accounts are disposable (may be modified and deleted)? Options: (a) only disposable A and B, as configured; (b) all four trainer accounts you listed, including the primary; (c) other. | Deletion and edit tests must never touch a protected account | All `@modifies-staging` cases; TR-PRO-028 to 039; TR-CON-*; TR-CRS-* | Configuration treats the primary, data, and second trainers as protected | You | High | Running |
| Q-TD-13 | T | Is there an account that already holds a Published course (with a published lecture), a Hidden course, a Rejected course, and a Hidden consultation, or must an admin create them? Options: (a) account X holds them (name it); (b) an admin will publish content on a disposable trainer; (c) none exists. | The data trainer has only a Pending course, so these states are not reachable | TR-CMR-006 to 023, 027, 028; TR-RAT-001 to 012; TR-CRS-042 to 057; TR-CON-032 to 043 | `REQ-DATA §0.3` | You, Admin | High | Running |
| Q-TD-14 | T | For each missing record in `REQ-DATA §0.3` (bank account and withdrawals, negative balance, non-upcoming bookings, reports, subscribers list, course ratings, subscribed student): is it (a) on an existing account (name the account), (b) something the tests may create on a disposable account, or (c) unavailable? | Replaces eleven separate data questions with one answer per item | TR-WAL-031 to 034, 047 to 053, 060 to 067; TR-CON-047 to 063; TR-BOOK-*; TR-REP-*; TR-STU-*; TR-RAT-* | `REQ-DATA §0.3` | You | High | Running |
| Q-RP-08 | T | The school student login with the phone and password failed. How does this account log in (an email and password)? Is a university student account available? Options: (a) provide the email and password; (b) the phone and password are correct and the account is blocked (say so); (c) no school or university student is needed. | Institutional students log in by email without a code (`02 §3.1`) | Cross-role cases that use a school or university student | Live login error: "رقم الهاتف أو كلمة المرور غير صحيحة" | You | High | Running |
| Q-PR-19 | 6 | Chat shows the same six conversations (all dated 2026/09/01) on every account, trainer and student alike. Is chat connected to real data, or is it a static demo? | Chat cases may test mock data | TR-CHAT-001 to 020; EDGE-034 to 037 | Session observation on four accounts | Backend, Product | Medium | Finalizing |
| Q-PR-20 | 7 | Notifications are read with a "تحديد كمقروء" button on each card; a card has no link. Should clicking a notification open its item, and which notification types have a destination? | The navigation cases assume a click opens the item | TR-NOT-005 to 011, 016 | Live markup of the data trainer (46 unread) | Product | Medium | Finalizing |
| Q-VR-18 | 3 | The live consultation form accepts a description of up to 1000 characters (the field clamps at 1000), years of experience from 0, and a price from 1, with no title limit; the sheet says description 5 to 500, experience 1 to 100, title 2 to 150. Which limits are correct? | Boundary cases contradict the live fields | TR-CON-003, 009, 010, 012 | Live Add and Edit Consultation dialogs (read-only) | BA | High | Finalizing |
| Q-BA-36 | 10 | Which timezone do booking times and notification times use (the sheet says "the website's configured timezone rules")? Options: (a) Cairo time for every user; (b) the viewer's device timezone; (c) an admin setting. | Booking schedule cases compare displayed times with notification times | TR-BOOK-007; TR-CON-047 to 049; TR-NOT-009 | Live: a booking shows "04:30 مساءً" while its notification says 16:30 (the same hour, two formats) | BA | Medium | Finalizing |
| Q-PR-21 | 4 | The sheet expects each transaction to show a status (with the amount, type, and date), but a live transaction row shows an amount, a date, a type, and an id only. Does a transaction status exist, and where is it shown? | TR-WAL-004 asserts a status | TR-WAL-004, 005 | Live rows of the data trainer (`INSP-WAL`, session map) | Product | Medium | Finalizing |
| Q-BA-37 | 4 | When is "سحب رصيد" available? The form opens with a zero balance and no bank account. Which conditions make a trainer eligible: a positive balance, a saved bank account, the withdrawal period, no pending request? | The withdrawal availability cases need one definition | TR-WAL-035, 036, 037, 038, 049 | Live: the dialog opens with a zero balance and no bank account (`CONFLICTS B-05`) | BA | Medium | Finalizing |
| Q-PR-22 | 6 | The chat list preview shows a conversation's first message, not the latest one (for example c1 previews the incoming message while the thread ends with a reply). Is the preview meant to show the latest message? | TR-CHAT-002 and 005 expect the latest message | TR-CHAT-002, 005, 012 | Live chat markup, read-only probe | Product | Low | Finalizing |
