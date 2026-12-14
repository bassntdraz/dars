# Inventory: Assumptions (Dars / 20Minute, Trainer role)

Written for: the QA lead who needs one list of everything the project currently assumes, so each item can be confirmed or corrected.

Scope: the whole project as of 2026-11-09 (all of `.docs/`, the 490 Trainer cases, the inspection records, and the automation code). Documentation review only. No test was run, no staging page was opened, and no script, status, or expected result was changed.

## How to read this file

**Source shorthand**

| Short form | File |
|---|---|
| `01` … `07` | `.docs/01-project-overview.md` … `.docs/07-decisions-open-questions.md` (for example `07 §B` is section B of the decisions file) |
| `CONFLICTS A-xx / B-xx` | `.docs/test-cases/trainer/CONFLICTS.md`, sections A and B |
| `INSP-CRS / CON / WAL / PRO / CHAT` | `.docs/test-cases/trainer/INSPECTION-courses.md`, `-consultations.md`, `-wallet.md`, `-profile.md`, `-chat.md` |
| `Sheet NN` | `.docs/test-cases/trainer/NN-*.md` (the approved 490-case sheet, one file per module) |
| `Trainer README` | `.docs/test-cases/trainer/README.md` |
| `REQ-DATA` | `.docs/test-cases/trainer/REQUIRED-TEST-DATA.md` |
| `Code: path` | a file in the repository |
| `Session observation` | something seen during the read-only inspection on 2026-11-09 that is **not yet written in any inspection record** (it should be added) |

The `.docs/00`–`07` files tag each fact: **[V]** read directly from a primary source, **[P]** stated in a project document, **[C]** stated in a conversation only, **[M]** missing. Those tags are kept here.

**Status column (my classification, added to the requested columns)**

| Status | Meaning |
|---|---|
| Conflicting | Two or more sources disagree, or a source disagrees with live behavior |
| Unverified | One source only (often only the sheet), or no source at all |
| Observed-live | Seen on staging, but not backed by any requirement document |
| Implicit-code | Built into the automation code or test design without being stated in a document |

Nothing in the assumption table is an approved business rule. Section 1 lists what *is* documented, and how strongly.

---

## 1. Documented rules (not assumptions)

These are the rules that have an explicit source. The strength of the source is stated, because `[C]` means a single conversation only.

| ID | Rule | Source | Strength |
|---|---|---|---|
| CNF-01 | A difference between the app and the validation sheet is a Bug. The expected result is not edited to match the app. | `07 §A.1 #1`; `Trainer README` (Format notes) | Project decision [P]. Written for `Drs_Validation_Rules`; restated for the 490-case sheet in `Trainer README` |
| CNF-02 | Use unique data per run. No automatic cleanup. Staging accounts accumulate. | `07 §A.1 #2–#3` | Project decision [P] |
| CNF-03 | Staging web: `https://designforge-ui.com/DRS/ar/login`. API: `https://twenty.namiprotoflio.com/api`. Admin: `https://twenty.namiprotoflio.com/ar/dashboard`. | `01 §2`; `06 §1` | [P]. Staging web and login verified live; the admin URL and API paths are not verified |
| CNF-04 | A trainer logs in with phone and password, then a new-device check with a 4-digit code (fixed staging code). | `INSP-CRS` ("Login, with new-device verification") | Verified live |
| CNF-05 | Teacher, Assistant, Trainer, and School accounts need admin approval, and the account is fully locked until approved. | `02 §3.2`; `03 §2` | [P] |
| CNF-06 | Country cannot be edited after admin approval; only an admin can change it. | `04 §2` (Tr-03, T-04, and others) | [V] (sheet `Drs_Validation_Rules`, text partly truncated) |
| CNF-07 | Profile photo: JPG or PNG, up to 2 MB, required for a trainer. Full name: 2 to 150 characters. | `04 §2` (Tr-01, Tr-02) | [V] |
| CNF-08 | After publication, a trainer's course or lecture edit, hide, or delete is an admin-reviewed request, not an immediate change. | `03 §3.2` | [P S3] and [C S8]. Contradicted by client note 13 (`07 §B C-09`) |
| CNF-09 | A consultation cannot be added before a schedule is set ("حدد مواعيد الاستشارة أولاً"). | `03 §3.3` | [C S8], and verified live (`INSP-CON`) |
| CNF-10 | A trainer cancellation applies a fine taken from the wallet; unpaid amounts stop the trainer's activity until paid. | `03 §3.3`; `02 §3.7` | [C S8] (single conversation) |
| CNF-11 | Course status tabs are الكل, قيد المراجعة, منشورة, مرفوض, مخفي. | `03 §3.2`; verified live in `INSP-CRS` | [P] and verified live |
| CNF-12 | Automation safety rules: no test execution, no staging writes, and no shared-account credential changes without explicit approval. | Project instructions (conversation) | Instruction, not in any file |

---

## 2. Assumptions

Modules: **1** Registration, **2** Courses, **3** Consultations, **4** Wallet, **5** Profile, **6** Chat, **7** Notifications and content requests, **8** Reviews, **9** Dashboard / students / performance, **10** Bookings / service settings / reports, **11** Access and navigation, **12** Edge cases, **X** Cross-module, **T** Test data and automation architecture.

### 2.1 Cross-module (X)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-X-01 | X | The approved 490-case sheet outranks `Drs_Validation_Rules`, Figma, and live behavior when they disagree. | `Trainer README`; all of `CONFLICTS.md`; every bug-candidate note (TR-CRS-019, 020; TR-WAL-036) | `07 §A.1 #1` names `Drs_Validation_Rules` as the source of truth; `Trainer README` says the 490 sheet is approved and unchanged; `04 §0` says the Trainer tab was read only to row Tr-04 | A conflict is reported as a bug when the other source is the correct one, or the reverse | BA states the order of precedence between the 490 sheet, `Drs_Validation_Rules`, Figma, and live behavior | Conflicting |
| ASM-X-02 | X | Every live-versus-sheet difference is an application bug rather than an out-of-date sheet. | `Trainer README` (Format notes); `CONFLICTS` section B; TR-REG-006, 008; TR-CRS-019, 020; TR-WAL-036, 046 | `07 §A.1 #1` (scope: `Drs_Validation_Rules` only) | False bug reports; for example the 5 MB certificate limit versus the live 2 MB (`CONFLICTS B-01`) | BA confirms, per conflict, which side is correct | Unverified |
| ASM-X-03 | X | "Beneficiary" in the sheet means any student-type user (school, university, or graduate) who can subscribe, book, and rate. | TR-RAT-023 to 033; TR-CON-050, 052; TR-CMR-019, 020, 028; TR-PRO-033, 042 | No definition anywhere. `02 §1` lists the role names and their conflicts; `01 §5` says graduates book Coaches | The wrong role is used for cross-role fixtures; tests drive the wrong user | Product states which roles are "beneficiary" for courses and for consultations | Unverified |
| ASM-X-04 | X | Trainer screens exist for every feature in the sheet: Bookings, Students, Reports, Service Settings, and rating views. | TR-BOOK-001 to 012; TR-STU-001 to 007; TR-REP-001 to 008; TR-SET-001 to 007; TR-RAT-001 to 033; TR-PER-001 to 005 | The trainer sidebar has only Home, Courses, Consultations, Schedule, Content requests, Settings, Logout; Settings lists Profile, Wallet, Bank accounts, and static pages (`INSP-PRO`; `INSP-CON` found nine guessed booking URLs blank). `03 §3` describes no Reports or Service Settings screen | Up to 72 cases (Bookings 12, Settings 7, Reports 8, Students 7, Performance 5, Ratings 33) target screens that may not exist | Product confirms each screen exists and gives its route and entry point | Unverified |
| ASM-X-05 | X | The header greeting and account name are consistent across pages (one account, one name). | Every trainer page; TR-DASH-006; TR-PRO-002 | Session observation: the Home, Wallet, Transactions, and Bank accounts pages greet "محمد أحمد"; Settings, Profile, Consultations, Chat, Notifications, and Content requests greet "Test Trainer". Same account, same session | Some pages may render placeholder data; any test that reads the name is unstable | Dev explains which pages are static or placeholder, and which name is the account's | Observed-live |
| ASM-X-06 | X | Staging reference data (options, banks, chat history) is real and stable. | `flows/courses.flow.js` (picks the specialty "تخصص هندسي" and the first topic); TR-CRS-014, 017, 018; TR-WAL-021, 022; TR-CHAT-002, 003 | Session observation and `INSP-CRS`: specialties "تخصص كورس", "مهنية", "تعليميه", "تخصص سابع"; topic "عنصر اول"; banks "بنك الراجحى السعودى1", "QNP", "شركة داش"; six chats all stamped 2026/09/01 3:45 م. `02 §3.8` notes polluted lookup data [P S4] | Tests that depend on an option name break when the data is cleaned; content assertions prove little | Dev confirms whether this is seed data, and whether it will be reset | Observed-live |
| ASM-X-07 | X | Arabic (`/ar`) is the only language under test. | Every locator (Arabic labels); all routes `/ar/...` | `01 §3` and `04` say the app is Arabic only [V S6 R-16]. Live header also shows an "English" button (session observation) | If the default locale changes, nearly every locator fails | Product confirms whether English is in scope and what sets the default language | Conflicting |
| ASM-X-08 | X | Numbers are shown in Latin digits where the tests read them. | TR-WAL-003 (balance parsed with a digit regex); `NotificationsPage.unreadIndicator` | `01 §3`: numerals are mixed Arabic and English and "must be unified" [V S6]. Session observation: the dashboard chart axis shows Arabic-Indic digits while cards show Latin | Numeric assertions fail when the digit set differs | Product states the numeral rule; or the tests normalize digits | Conflicting |
| ASM-X-09 | X | Accessing another trainer's resource, or a restricted page, is handled safely, but the form of that handling (redirect, forbidden page, or not-found) is not defined. | TR-NAV-004; TR-CHAT-020; TR-CRS-058; TR-NOT-012; TR-BOOK-012; TR-STU-007; TR-DASH-006; TR-PER-005; TR-RAT-032; TR-CMR-026; EDGE-053 | No document defines it (`07 §D`: system states are not designed; `04 §5`) | Assertions can only check "content not shown", not the correct result | One product decision, shared by all these cases | Unverified |
| ASM-X-10 | X | Empty, error, and loading states are designed and consistent. | TR-DASH-003, 008; TR-NAV-008; empty-state cases in every module; EDGE-048 | `04 §5` and `07 §D` say these states are not designed (except one). Live shows empty states on several lists (session observation) | "Appropriate empty state" cannot be verified against any approved copy | Product supplies the approved wording or confirms the live wording | Conflicting |
| ASM-X-11 | X | An unknown route under `/ar/trainer/...` shows an "unavailable page" state. | TR-NAV-003 | `INSP-CON`: nine guessed paths returned HTTP 200 with an empty page and no heading. Session observation: seven guessed account paths behaved the same | The expected "unavailable-page state" may not exist | Product defines unknown-route behavior | Observed-live |

### 2.2 Module 1 — Registration and activation (REG)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-REG-01 | 1 | Trainer is a selectable role on the Role-Select screen. | TR-REG-001; `flows/roles/trainer.js`; `flows/registration.flow.js` (`selectRole`) | `02 §1` and `07 §B C-01`: AU-14 lists six roles without Trainer, but the code and a Trainer tab exist. Registration runs on 2026-11-09 selected "مدرب" (`README.md`) | None on staging (works); the documents stay inconsistent | BA confirms AU-14 is out of date | Conflicting |
| ASM-REG-02 | 1 | City is a mandatory Step 1 field. | TR-REG-002, 004 | `CONFLICTS A-04, A-13`: `04 §2` lists only image, name, country, governorate. The live form has a city field | Required-field tests assert the wrong set of fields | BA / validation sheet states whether city is required | Conflicting |
| ASM-REG-03 | 1 | Document limits: certificate 5 MB (sheet); live shows 2 MB, 1 to 5 files; CV accepts DOC and DOCX; video MP4 or MOV, 50 MB, 2 minutes. | TR-REG-005, 006, 007, 008; EDGE-005; `test-data/files/*` | `CONFLICTS B-01 to B-04`; `04 §3` (Figma limits, not the sheet) | Boundary tests use the wrong size; the fixtures follow the live behavior | BA states which limits are correct | Conflicting |
| ASM-REG-04 | 1 | The waiting screen shows "Pending" and, after 24 hours, a Contact Support control. | TR-REG-001, 010, 011 | `02 §3.2` [C S8] (conversation only); `BLOCKERS.md` notes the control was not visible in the captured page text | Three cases test a control that may not exist | Product confirms the control and which timestamp starts the 24 hours | Unverified |
| ASM-REG-05 | 1 | A rejected trainer sees an "Edit data" action that opens the rejected fields, and resubmission returns the account to Pending. | TR-REG-012, 013 | `03 §2` (step 5b) [C S8]; `07 §B C-13` (rejection reason documented for Teacher only in S6) | The rejected-trainer flow cannot be built from the sheet alone | Product / admin confirm the flow and the labels | Conflicting |
| ASM-REG-06 | 1 | A Pending trainer is blocked from all platform features and stays on the waiting screen. | TR-REG-009; TR-NAV-004 | `02 §3.2`; `03 §2` ("fully locked"); no list of routes or features | The set of URLs to probe is unknown | Product lists the restricted features or routes | Unverified |
| ASM-REG-07 | 1 | The registration order is register, then OTP, then role, then profile. | `flows/registration.flow.js`; tests TR-REG-002 to 007 | `03 §1.1` and `07 §B C-05`: code order versus the user's description conflict. The order seen in passing runs (`README.md`) | Low: it works on staging; the document conflict remains | Record the observed order as the reference (W2-080) | Observed-live |
| ASM-REG-08 | 1 | Every registration creates a permanent staging account and that is acceptable at the volume of the suite. | Tests tagged `@creates-account`; `utils/account-log.js` | `07 §A.1 #3` (no cleanup). Volume not stated | Staging fills with accounts; phone-number collisions | Backend / QA lead confirm an acceptable volume and whether nightly runs may create accounts | Unverified |

### 2.3 Module 2 — Courses (CRS)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-CRS-01 | 2 | Field limits come from the sheet and are enforced by the app: title 2 to 150; description 5 to 500; lecture title 2 to 100; requirements and outcomes 500; topics 1 to 20; price up to 6 digits positive integer; duration 5 and above; cover JPG/JPEG/PNG up to 2 MB. | TR-CRS-005, 008, 010, 015, 016, 017, 020, 021, 031; `test-data/trainer/courses.js` | Sheet 02 only. `04 §3` says text limits are "not visible" in Figma and "do not assume". `INSP-CRS`: no `maxlength`; a 1-character title and a 151-character title are not flagged client-side | Tests encode limits no second source confirms; the app may enforce them only on the server | BA supplies the full Trainer limits; Dev confirms where each is enforced | Unverified |
| ASM-CRS-02 | 2 | Validation runs at each "Next" on the client and again at the final submit. | TR-CRS-019, 020 (assert advance or stay on Step 2) | `INSP-CRS`: Step 2 blocks empty or negative values; Step 3 shows no inline errors | The scripted tests judge the wrong layer | Dev states which rules run where | Observed-live |
| ASM-CRS-03 | 2 | Pressing "Next" in the wizard creates no server record (no draft). | `flows/courses.flow.js` (`openEducationalStep2`); TR-CRS-019, 020 (no-write safety) | `INSP-CRS` Addendum: no write was logged | If drafts are saved, the tests silently create records on staging | Dev confirms the draft policy (see TR-CRS-060) | Observed-live |
| ASM-CRS-04 | 2 | Educational and Professional courses use different creation forms. | TR-CRS-002, 003 | Sheet 02; `INSP-CRS`: Step 1 is identical for both and shows no type indicator | The "correct form is displayed" assertion cannot tell them apart | Product describes how the forms differ | Conflicting |
| ASM-CRS-05 | 2 | Specialty is required (sheet) or optional (Figma). | TR-CRS-014 | `CONFLICTS A-01`; `03 §3.2`; `INSP-CRS` (the first option is pre-selected) | Wrong required-field behavior is asserted | BA decides | Conflicting |
| ASM-CRS-06 | 2 | A price of 0 is invalid (sheet) or valid and shown as "free" (client note 16). | TR-CRS-021; TR-CON-010 | `CONFLICTS A-02`; `04 §4` | Wrong boundary expectation for price | BA decides | Conflicting |
| ASM-CRS-07 | 2 | The declared lecture count is a cap: fewer lectures are allowed, and raising it needs admin approval. | TR-CRS-024, 025, 046, 047, 048; EDGE-016 | `CONFLICTS A-07` (not defined in any document); `04 §3` ("1/16" counter unexplained) | Five cases assert an undefined policy | BA defines the policy | Unverified |
| ASM-CRS-08 | 2 | Pending and Rejected courses and lectures can be edited and deleted directly, without an admin request. | TR-CRS-029, 030, 038, 039, 040, 041 | `CONFLICTS A-03`; `03 §3.2` says all changes are admin requests; `07 §B C-09` | Six cases contradict the documented workflow | BA decides per status | Conflicting |
| ASM-CRS-09 | 2 | A lecture video can be supplied as a "Bunny ID". | TR-CRS-032, 034, 035 | `CONFLICTS A-08`. `INSP-CRS` Addendum 2: the live field is "رابط فيديو Bunny" (a URL, placeholder `https://`) | The tests would enter IDs into a URL field | Dev / Product: ID or URL, with valid and invalid examples | Conflicting |
| ASM-CRS-10 | 2 | Video limits are fixed (MP4/MOV, 50 MB, 2 minutes) for TR-CRS-007 and admin-configured for TR-CRS-033; lecture upload accepts mp4, mov, and avi. | TR-CRS-007, 033; TR-REG-001 | `CONFLICTS A-06`; `INSP-CRS` Step 3 accept list | Two cases contradict each other | BA decides | Conflicting |
| ASM-CRS-11 | 2 | Each lecture upload has its own status, and "Retry" retries only the failed lecture. | TR-CRS-044, 061; EDGE-014, 015 | `05 §E` [C S8]; `04 §3` ("فشل التحميل!") | No UI observed; per-lecture status cannot be asserted | Product shows the screen and states | Unverified |
| ASM-CRS-12 | 2 | Status tabs map to Pending, Published, Rejected, and Hidden. | `pages/trainer/courses/MyCoursesPage.js`; TR-CRS-026 to 028, 051 | Verified live (`INSP-CRS`). `03 §3.2` also lists draft and uploading states that have no tab | Draft and failed courses may be invisible to tests | Product confirms where drafts and failed items appear | Observed-live |
| ASM-CRS-13 | 2 | A course with subscribers cannot be deleted, and hiding keeps subscribers' access. | TR-CRS-052, 056 | `02 §3.3` [P S3 note 11] says it was "not observed in trainer screens [M]" (`07 §B C-12`) | Two cases rely on an unobserved rule | BA confirms | Conflicting |

### 2.4 Module 3 — Consultations (CON)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-CON-01 | 3 | A saved schedule is required before "Add consultation". | TR-CON-014; TR-CON-001 | `03 §3.3` [C S8]; verified live: "أضف استشارة" opens a gate dialog (`INSP-CON`) | TR-CON-001 ("form is displayed") is unreachable without a schedule | BA confirms TR-CON-001 assumes a schedule exists | Observed-live |
| ASM-CON-02 | 3 | The trainer account used for read-only tests has no saved schedule. | `tests/trainer/03-consultations/consultations-access.spec.js` (TR-CON-014 skips when a schedule exists) | Gate seen on 2026-11-09 | The test skips instead of verifying | Keep the account untouched (see ASM-T-01) | Implicit-code |
| ASM-CON-03 | 3 | The schedule is shared by all of the trainer's consultations. | TR-CON-026, 027, 028; EDGE-019 | `03 §3.3` [C S8]; live schedule page is separate from the consultation list | Cross-consultation tests assume shared state | Product confirms | Unverified |
| ASM-CON-04 | 3 | Duration minimum is 5 minutes; the maximum comes from "the live provider". | TR-CON-017, 018 | Live input has `min=5 max=240` (`INSP-CON`); sheet refers to a provider limit; `06 §5` ("live provider" is [M]) | The boundary "provider maximum + 1" is unknown | BA / Backend give the limit and where it comes from | Conflicting |
| ASM-CON-05 | 3 | Schedule validation messages appear only after "Save". | TR-CON-017 to 025 | `INSP-CON`: no inline message for a short slot or a bad duration (inferred, because Save was not pressed) | The tests need Save, which writes the schedule | Dev confirms | Observed-live |
| ASM-CON-06 | 3 | Field limits from the sheet only: title 2 to 150; description 5 to 500; experience 1 to 100; price up to 6 digits; expertise 1 to 6. | TR-CON-003 to 013 | Sheet 03 only. The form was never reached. `04 §3`: limits "not visible" in Figma | Boundary tests encode unconfirmed limits | BA supplies the limits | Unverified |
| ASM-CON-07 | 3 | New consultations enter an admin-review status; admin approves or rejects; edits to a published consultation need approval. | TR-CON-030 to 035 | `02 §3.7` [C S8]; `03 §3.2` lists courses and lectures only | The review workflow for consultations is not in the business logic | BA / admin confirm | Unverified |
| ASM-CON-08 | 3 | Hiding a consultation does not need admin approval, but republishing does. | TR-CON-036, 041, 042; TR-CMR-012, 013 | Sheet only; "according to the applicable workflow" in TR-CON-036 | Hide and republish are asserted asymmetrically | BA decides | Unverified |
| ASM-CON-09 | 3 | The early-start lead time is admin-configured and differs from the live-join lead time. | TR-CON-047, 048, 049 | `CONFLICTS A-14`; `01 §5` | Value and owner unknown | BA / admin | Unverified |
| ASM-CON-10 | 3 | Cancellation fines and windows are admin-configured; the fine applies even with insufficient balance and suspends activity. | TR-CON-053 to 056 | `CONFLICTS A-15`; `03 §3.3` (fine value is [M]) | Fine expectations cannot be computed | BA / admin | Unverified |
| ASM-CON-11 | 3 | No-show outcomes are decided by an admin and the case is sent automatically. | TR-CON-057, 058, 071; TR-REP-005 | `CONFLICTS A-16`; no document | Cases 057, 058, 071 assert an undocumented flow | BA | Unverified |
| ASM-CON-12 | 3 | The beneficiary ends the session; a violation report ends it at once; reasons are 5 to 500 characters. | TR-CON-050, 059, 060 to 063 | `03 §3.3` lists actions (start, join, cancel, report); `04 §3` says whether the reason is required is "not visible" | Session flow and reason rules are guesses | Product / BA | Unverified |
| ASM-CON-13 | 3 | The trainer has a Bookings page with Upcoming, Current, Completed, and Cancelled views. | TR-CON-044, 045 | None found: `INSP-CON` found nine blank paths and no sidebar item | The cases target a screen that may not exist | Product gives the route | Unverified |
| ASM-CON-14 | 3 | A hidden consultation keeps its existing bookings valid. | TR-CON-037, 039 | Sheet only; `03` states this only for course subscribers | The consultation rule is assumed by analogy | BA | Unverified |

### 2.5 Module 4 — Wallet and financial (WAL)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-WAL-01 | 4 | The commission is configured by the admin; the value is 2.5% (one conversation) or unknown. | TR-WAL-009 to 013, 077; TR-SET-002, 003 | `CONFLICTS A-11`; `07 §B C-10`; `03 §3.4` [C S8]; `05 §E` ("355 versus 455 after 2.5%" placeholder numbers disagree) | Earnings expectations cannot be computed | BA / admin | Conflicting |
| ASM-WAL-02 | 4 | Withdrawals are allowed only in the last week of the month. | TR-WAL-037, 038; EDGE-030 | `CONFLICTS A-09`; `03 §7` (limits [M]). Live: the withdraw dialog opened on 2026-11-09, which is outside that window (`INSP-WAL`) | Period logic and the "last week" definition are guesses | BA | Unverified |
| ASM-WAL-03 | 4 | The admin sets a minimum withdrawal, and amounts are whole numbers. | TR-WAL-041, 046; EDGE-026 | `CONFLICTS A-10`. Live input has `step=0.01` (decimals allowed) | A wrong rule hides a real bug or invents one | BA | Conflicting |
| ASM-WAL-04 | 4 | Selecting Withdraw with no bank account redirects to Settings, Bank Accounts. | TR-WAL-036 | `CONFLICTS B-05`: live opens the amount dialog | Bug candidate is unconfirmed; the expectation comes from the sheet only | BA confirms against the source requirement | Conflicting |
| ASM-WAL-05 | 4 | IBAN rules: 15 to 34 characters, a valid country code, valid check digits, spaces removed before saving. | TR-WAL-024 to 029 | Sheet only. `04 §3`: IBAN format and length are "not visible" in Figma. `INSP-WAL`: no inline validation on blur | Six cases assert unknown rules | BA / Backend | Unverified |
| ASM-WAL-06 | 4 | Account holder: 1 to 100 characters, Arabic or English letters, digits, and spaces only. | TR-WAL-019, 020 | Sheet only. Live accepts 101 characters and symbols on blur (`INSP-WAL`) | Rejection rules are unknown until submit | BA | Unverified |
| ASM-WAL-07 | 4 | A withdrawal request does not reduce the balance until it is approved, and a rejected request gives no refund. | TR-WAL-048, 050, 051, 052, 066, 067 | Sheet only | Balance assertions rely on an unconfirmed ledger model | BA | Unverified |
| ASM-WAL-08 | 4 | A negative balance is allowed after a fine, and then only top-up remains available. | TR-WAL-060 to 064; TR-PRO-023, 024; TR-CON-056 | `CONFLICTS A-15`; `03 §3.3` [C S8] ("تم إيقاف نشاطك"). Which activities stop is not stated | "All activities restricted" cannot be defined | BA | Unverified |
| ASM-WAL-09 | 4 | A working payment flow exists on staging for top-ups and for student payments. | TR-WAL-009, 010, 014 to 016, 056 to 059 | `06 §5` and `01 §3`: the payment gateway is "not designed" [V S6] | Nine cases cannot be set up | Backend states how payments can be created or simulated | Conflicting |
| ASM-WAL-10 | 4 | Earnings are credited only after confirmed payment, and callbacks are idempotent. | TR-WAL-014, 015, 016, 058 | Sheet only; `06 §7` (webhooks undocumented) | Duplicate-credit tests have no trigger | Backend | Unverified |
| ASM-WAL-11 | 4 | The wallet and bank accounts are reached from Settings, and "عرض الكل" opens the transactions page. | `pages/trainer/wallet/WalletPage.js`; TR-WAL-001, 017 | Verified live (`INSP-WAL`); the wallet is not in the sidebar | Low: stable unless navigation changes | None | Observed-live |
| ASM-WAL-12 | 4 | A top-up amount is a whole number of at least 1. | TR-WAL-055, 056 | Live input `min=1 step=1`; the sheet states no limit | Top-up boundaries may differ from the UI | BA | Observed-live |
| ASM-WAL-13 | 4 | The empty-transactions state is the message "لقد وصلت إلى نهاية المعاملات.". | TR-WAL-006; `tests/.../wallet-access.spec.js` (TR-WAL-072) | Seen on an empty list (`INSP-WAL`). It reads like an end-of-list message, not an empty state | The empty-state assertion may check the wrong text | Product confirms the intended copy | Observed-live |
| ASM-WAL-14 | 4 | Transaction rows show type, sign, date, and status in date order. | TR-WAL-004, 005 | `05 §E` ("نقاط قد تُنسى"); no row has ever been observed | Row-level assertions are guesses | Show a populated account | Unverified |
| ASM-WAL-15 | 4 | The displayed balance equals the sum of completed transactions (pending items excluded). | TR-WAL-002, 008, 065 | Sheet only | The reconciliation formula is undefined | BA | Unverified |

### 2.6 Module 5 — Profile and account (PRO)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-PRO-01 | 5 | Change Password is reached from Settings. | TR-PRO-013 | Live: it is reached from the profile page (`INSP-PRO`). The path difference is documented in the registry | None if the test follows the live path | BA confirms the entry point | Conflicting |
| ASM-PRO-02 | 5 | Invalid password input is rejected on submit; live disables "Save" while fields are empty. | TR-PRO-014 to 016 | `INSP-PRO` | A disabled button may stand in for server validation | Dev confirms the rules | Observed-live |
| ASM-PRO-03 | 5 | The approved trainer's password must never change, because every authenticated test logs in with it. | TR-PRO-017 to 019 (kept blocked); `auth/setup/trainer-existing.setup.js`; `.env` | Design decision in the project | A password change would lock all authenticated tests out | None; keep rule | Implicit-code |
| ASM-PRO-04 | 5 | Account deletion is immediate (sheet), or scheduled for 30 days with immediate logout (live), or has no path (documents). | TR-PRO-028 to 039; EDGE-032, 033 | `CONFLICTS A-19`; `03 §3.6` and `07 §D` say "no path exists" | Three conflicting versions; 12 or more cases depend on it | BA decides | Conflicting |
| ASM-PRO-05 | 5 | An account status is visible on the profile or settings. | TR-PRO-021 | `INSP-PRO`: no status is shown for an approved trainer | The case has no place to read the status | Product says where status appears | Unverified |
| ASM-PRO-06 | 5 | Profile name, email, and phone have defined length and character rules. | TR-PRO-004, 005, 006 | `04 §2` gives only the name limit for registration; `INSP-PRO`: blur shows no messages | Boundary expectations are unknown | BA | Unverified |
| ASM-PRO-07 | 5 | The profile photo accepts only JPG or PNG up to 2 MB, and a failed upload keeps the old image. | TR-PRO-007 to 010 | `04 §2`; live photo input is `accept="image/*"` (broader) | The format rule may differ from the control | BA / Dev | Conflicting |
| ASM-PRO-08 | 5 | An admin suspends a trainer, and suspension limits activities except top-up. | TR-PRO-022 to 025; TR-AUTH-004 | `02 §3.7`, `§3.8`; no list of limited activities | Restricted set and login behavior are unknown | BA | Unverified |

### 2.7 Module 6 — Chat (CHAT)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-CHAT-01 | 6 | Conversations can be closed and reopened by the trainer at any time. | TR-CHAT-015 to 019; EDGE-035 | `CONFLICTS A-17`; `03 §3.5` ([M]); `04 §3` message "المحادثة مغلقة" | Five cases assert an undefined rule | BA | Unverified |
| ASM-CHAT-02 | 6 | The list shows the participant and latest message, ordered by newest. | TR-CHAT-002, 005, 012 | Live list seen (`INSP-CHAT`); ordering rule not stated | Ordering cannot be asserted | Product | Observed-live |
| ASM-CHAT-03 | 6 | Conversations are with students, and the tabs المعلمين, المساعدين, المجموعات mean participant types. | TR-CHAT-001, 011 to 014 | Live tabs (`INSP-CHAT`); `03 §3.5`: who starts a chat is [M] | "Student message" cannot be asserted | Product | Observed-live |
| ASM-CHAT-04 | 6 | An empty or spaces-only message is blocked by a disabled "إرسال" button. | TR-CHAT-007, 008 | `INSP-CHAT` | The button state may stand in for the sheet's "not sent" | Dev | Observed-live |
| ASM-CHAT-05 | 6 | Conversation IDs (`c1` to `c6`) are the keys, and another trainer's ID is denied. | TR-CHAT-020; EDGE-053 | `INSP-CHAT` (IDs seen); no ownership rule | Ownership test needs a second trainer's ID | Backend / Product | Unverified |
| ASM-CHAT-06 | 6 | Chat supports Arabic, English, and special characters, plus attachments, block, and mute. | TR-CHAT-009, 010 | Live buttons (`INSP-CHAT`); sheet has no cases for attach, block, or mute | Limits and behavior unknown | Product | Observed-live |
| ASM-CHAT-07 | 6 | Opening a conversation does not write a read-state to the server. | TR-CHAT-003 (read-only test) | `INSP-CHAT`: the guard recorded no writes | The test would modify data if it did | Dev | Observed-live |

### 2.8 Module 7 — Notifications and content requests (NOT, CMR)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-NOT-01 | 7 | Notifications are generated for course, consultation or booking, wallet, chat, and request-decision events, and each links to its item. | TR-NOT-004 to 016; TR-CMR-025 | `05 §E` and `07 §D` say notifications are "not designed". The page exists live and is empty | The whole notification catalogue is unknown | Product supplies the event list | Unverified |
| ASM-NOT-02 | 7 | Opening a notification marks it read (a server write), and the header bell shows a numeric unread count. | TR-NOT-004 to 007; `NotificationsPage.unreadIndicator` | None; the code reads digits from the bell's text | Count tests read the wrong element | Show an account with a notification | Implicit-code |
| ASM-NOT-03 | 7 | Notification rows are list items with a title and a date. | `NotificationsPage.items` (`main li`) | None | All row-level assertions may select nothing | Show a populated page | Implicit-code |
| ASM-CMR-01 | 7 | Request types are edit, hide, delete, and republish for courses, lectures, and consultations, with statuses Pending, Approved, Rejected. | TR-CMR-004 to 014 | `03 §3.2`; sheet 07; the live page exists and is empty | Request labels and states are guesses | Product shows a populated page | Unverified |
| ASM-CMR-02 | 7 | A rejection reason is always shown to the trainer. | TR-CMR-018; TR-CRS-028, 049; TR-CON-032; TR-REG-012 | `07 §A.1 #6` and `04 §4`: the reason in the admin modal is **optional**; `07 §B C-13` | Tests must supply a reason; behavior without one is unknown | BA | Conflicting |
| ASM-CMR-03 | 7 | The "طلبات إدارة المحتوى" page lists requests, and a row opens a detail view. | `ContentRequestsPage`; TR-CMR-003, 005 | Page seen live and empty (`Session observation`; Module 7 mapping) | Detail view and statuses are guesses | Show a populated page | Observed-live |
| ASM-CMR-04 | 7 | Published course and consultation pages offer actions labelled "تعديل", "إخفاء", "حذف", and "إعادة نشر". | `flows/contentChange.flow.js` | None; labels are guesses | All nine request-creation cases (TR-CMR-006 to 014) would fail | Show the screens | Implicit-code |
| ASM-CMR-05 | 7 | Multiple pending requests on the same content are blocked or handled by "request conflict rules". | TR-CRS-063; EDGE-041 | Sheet only; the rules are not defined | The expected result cannot be written | BA | Unverified |

### 2.9 Module 8 — Reviews and ratings (RAT)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-RAT-01 | 8 | Ratings are visible to the trainer inside course details and consultation details. | TR-RAT-001, 013 | None. The dashboard shows a rating card ("التقييم 0 (0 تقييم)", session observation); no detail screen has been seen | 22 cases target an unknown screen | Product gives the screens | Unverified |
| ASM-RAT-02 | 8 | A beneficiary can rate a course after enrollment or completion, and a consultation after the session completes. | TR-RAT-023 to 026 | `07 §C #5`: the attendance threshold is open | Eligibility cannot be set up | BA defines eligibility | Unverified |
| ASM-RAT-03 | 8 | A duplicate rating is prevented or handled "according to policy". | TR-RAT-027, 028 | `CONFLICTS A-18` (no policy) | The expected result is undefined | BA | Unverified |
| ASM-RAT-04 | 8 | The average is the arithmetic mean and the count is the number of ratings; rounding is not defined. | TR-RAT-003, 004, 015, 016, 031; TR-PER-003 | `02 §3.8` and `CONFLICTS A-18` note only a 4.4 "verified" threshold for teachers | Rounding and weighting differences fail the assertions | BA | Unverified |
| ASM-RAT-05 | 8 | The reviewer information the trainer sees follows privacy rules. | TR-RAT-005 | Sheet only; the rules are not defined | The fields to assert are unknown | BA | Unverified |
| ASM-RAT-06 | 8 | Ratings persist after a course edit, after hiding, and after the beneficiary's account is deleted. | TR-RAT-011, 012, 022, 033 | Sheet only; account deletion policy is open (A-19) | Persistence assertions follow an undefined policy | BA | Unverified |
| ASM-RAT-07 | 8 | Review text is optional ("if allowed"). | TR-RAT-008 | `CONFLICTS §C` | The precondition may not be creatable | BA | Unverified |
| ASM-RAT-08 | 8 | The trainer's profile rating combines course and consultation ratings under the platform's rules. | TR-RAT-031 | Sheet only | The rule is unknown | BA | Unverified |

### 2.10 Module 9 — Dashboard, students, performance (DASH, STU, PER)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-DASH-01 | 9 | The dashboard shows subscribers, course earnings, consultation earnings, rating, and a yearly earnings chart. | TR-DASH-001, 002 | Live (session observation). The sheet says statistics follow "counting rules" that are not defined | Cannot assert totals | BA defines each metric | Observed-live |
| ASM-DASH-02 | 9 | Dashboard shortcuts open course and consultation creation. | TR-DASH-004 | Live shortcuts "إضافة كورس" and "إضافة استشارة" | The sheet says "each shortcut"; others may exist | Product lists the shortcuts | Observed-live |
| ASM-DASH-03 | 9 | Dashboard figures update immediately after status changes (no caching). | TR-DASH-005, 007; TR-PER-004 | Sheet only | Stale-data cases | Backend | Unverified |
| ASM-DASH-04 | 9 | A Students (or Subscribers) section exists, with search and pagination. | TR-STU-001 to 007 | Not in the sidebar or Settings (`INSP-PRO`) | Seven cases target a missing screen | Product | Unverified |
| ASM-DASH-05 | 9 | Subscription states (cancelled, refunded, course hidden) are shown to the trainer. | TR-STU-006 | Sheet only | States unknown | BA | Unverified |
| ASM-DASH-06 | 9 | "Performance" is the dashboard summary and has no separate screen. | TR-PER-001 to 005 | No performance page found | Cases may target the dashboard cards | Product | Unverified |
| ASM-DASH-07 | 9 | Loading and error states exist and can be triggered. | TR-DASH-008; TR-NAV-008; EDGE-048 | `04 §5` (not designed) | The states cannot be forced | Backend / Product | Unverified |

### 2.11 Module 10 — Bookings, service settings, reports (BOOK, SET, REP)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-BOOK-01 | 10 | A Bookings list exists with tabs or filters, search, pagination, and an empty state. | TR-BOOK-001 to 012; TR-CON-044, 045 | No page found (`INSP-CON`) | 12 cases target a missing screen | Product | Unverified |
| ASM-BOOK-02 | 10 | Booking times follow a configured website timezone. | TR-BOOK-007 | No timezone rule in any document | The expected offset is unknown | BA | Unverified |
| ASM-SET-01 | 10 | A trainer-facing Service Settings area shows commissions and fines, and has editable fields. | TR-SET-001 to 007 | No such page in the sidebar or Settings; `03` has none | Seven cases target a screen that may not exist | Product | Unverified |
| ASM-SET-02 | 10 | The commission and fines are shown read-only to the trainer. | TR-SET-002, 003, 004 | `05 §E` ("commission 2.5% in transaction details") [C S8] | Where they are displayed is unknown | Product | Unverified |
| ASM-REP-01 | 10 | Reports (no-show and violation) are visible to the trainer with status and decision. | TR-REP-001 to 008 | No reports page found; reports are submitted in sessions (`03 §3.3`) | Eight cases target a missing screen | Product | Unverified |

### 2.12 Module 11 — Website access and navigation (AUTH, NAV)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-AUTH-01 | 11 | A trainer logs in with phone and password; email login is not used. | TR-AUTH-001 to 003 | Live (`INSP-CRS`). `04 §1` AU-01 and AU-02 mark both phone and email "required"; the choice is [M] | Login cases may need an email path | BA | Observed-live |
| ASM-AUTH-02 | 11 | Wrong credentials show the generic message "رقم الهاتف او كلمه المرور غير صحيحه". | TR-AUTH-002 | `04 §1`, `§5` [V S1]; not seen live | Message assertion fails | Show one failed login | Unverified |
| ASM-AUTH-03 | 11 | Empty fields show "أدخل رقم الموبايل" and "اكتب كلمة المرور". | TR-AUTH-003 | `04 §1` [V S1]; not seen live | Message assertion fails | Show the empty-field login | Unverified |
| ASM-AUTH-04 | 11 | A suspended account's login behavior is "configured" (blocked, restricted, or allowed). | TR-AUTH-004 | Sheet only | Expected result is undefined | BA | Unverified |
| ASM-AUTH-05 | 11 | Session expiry can be reproduced on demand and leads to the login page. | TR-AUTH-008, 009; TR-PRO-020 | `06 §4`: the auth scheme and token lifetime are [M] | The cases have no trigger | Backend | Unverified |
| ASM-AUTH-06 | 11 | Logout is the sidebar button "تسجيل الخروج" and invalidates the session on the server. | TR-AUTH-005, 006, 009 | Button seen live; server invalidation unknown | Back-navigation tests may still see data from the cache | Dev | Observed-live |
| ASM-NAV-01 | 11 | The main navigation is the sidebar plus the header buttons (messages and notifications). | TR-NAV-001 | Verified live (`INSP-CRS`) | Low | None | Observed-live |
| ASM-NAV-02 | 11 | Direct URLs under `/ar/trainer/` are valid routes (`consulting`, `consulting-appointments`, `content-management-requests`, `wallet`, `wallet/transactions`, `bank-accounts`, `profile`, `settings`, `messages`, `notifications`). | TR-NAV-002 | Seen live across inspections; not collected in one record | Route list is stale if the app changes | Add a route table to the inspection records | Observed-live |
| ASM-NAV-03 | 11 | "Navigation links" are anchors. | TR-NAV-006 | The sidebar items are buttons, not links (`INSP-CRS`); only Settings has anchors | The case's "clicks available links" has few targets | Product | Observed-live |

### 2.13 Module 12 — Edge cases (EDGE)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-EDGE-01 | 12 | The 56 EDGE rows can be implemented as written, with no preconditions or steps. | EDGE-001 to 056 | Sheet 12 has only ID, module, scenario, and expected result. `05 §F` says not to create Trainer cases without approval | The steps are chosen by the implementer | BA confirms the preconditions | Unverified |
| ASM-EDGE-02 | 12 | Network interruption, concurrency, and duplicate-click tests are allowed on staging. | EDGE-006, 008, 023, 025, 027, 034, 036, 043, 049, 051, 052 | No approval recorded | These cannot be run safely | You / Backend approve | Implicit-code |
| ASM-EDGE-03 | 12 | A form "save behavior" (autosave or discard) exists and is defined. | EDGE-001, 002, 010; TR-CRS-059, 060 | `CONFLICTS §C`: "confirmed draft-saving behavior" is not confirmed | Expected results cannot be written | BA | Unverified |
| ASM-EDGE-04 | 12 | Several EDGE rows duplicate TR rows and must still be reported independently. | EDGE-009 and TR-CRS-062; EDGE-027 and TR-WAL-054; others | `CONFLICTS §C` (near-duplicates; nothing merged) | None if reported separately | None; keep | Unverified |
| ASM-EDGE-05 | 12 | "Readable" and "usable" at small sizes or zoom have measurable thresholds. | EDGE-055, 056 | Sheet only | Thresholds are invented at test time | Product gives viewport and zoom values | Unverified |
| ASM-EDGE-06 | 12 | File validation checks content, not just the extension, and rejects corrupted or empty files. | EDGE-003, 004 | Live: files with wrong extensions were rejected in registration (`README.md`); content check not tested | A content-only check may not exist | Backend | Unverified |

### 2.14 Test data and automation architecture (T)

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-T-01 | T | The approved trainer account is empty and stays empty: no courses, consultations, schedule, notifications, requests, bank accounts, or transactions. | TR-CON-014; TR-WAL-003, 036; TR-NOT-003; TR-CMR-002; TR-CHAT (six seeded chats exist) | `INSP-*` records | Tests skip or fail when the state changes | Name an owner of this account and forbid edits | Observed-live |
| ASM-T-02 | T | Admin tools live under the staging domain at `/ar/admin` with the same login. | `flows/adminDecision.flow.js` (`${baseUrl}/ar/admin`); `auth/setup/role.setup.js` | **Contradicted** by `01 §2` and `06 §1, §3`: admin is a separate host (`twenty.namiprotoflio.com/ar/dashboard`) with pages such as `/ar/courses/pending` | Every admin-driven case would fail: 55 classified cases today (47 blocked on ADMIN-APPROVAL plus 8 Module 7 tests), and more in Modules 8 to 12 | Confirm the admin URL, login, and pages; add an `ADMIN_BASE_URL` | Conflicting |
| ASM-T-03 | T | Admin, second trainer, and student log in with the same phone, password, and device-code flow and the same code works. | `auth/setup/role.setup.js` | None. `02 §3.1`: institutional students log in by email with no code | Role setup fails | Confirm each role's login | Unverified |
| ASM-T-04 | T | The student home is `/ar` and shows subscribed courses and lectures by title. | `tests/trainer/07-notifications-content/content-requests.spec.js` (TR-CMR-020, 028) | None | Student-side assertions fail | Student screen list | Implicit-code |
| ASM-T-05 | T | A record's title uniquely identifies it and appears as text on its list page. | `config/env.js` (`env.data`); `flows/contentChange.flow.js` | None | Wrong or ambiguous record found | Supply titles and confirm uniqueness | Implicit-code |
| ASM-T-06 | T | Provisional selectors are close enough to the real markup: `main li` rows, bell digits, status words, content-change button labels. | Notifications and content-request pages and tests | None | First execution fails for selector reasons | Verify against a populated account | Implicit-code |
| ASM-T-07 | T | Time-based cases (24 hours, lead time, last week of the month) can be set up by data backdating or a staging time control. | TR-REG-010, 011; TR-CON-047 to 049, 051; TR-WAL-037; `REQ-DATA §6` | Playwright's clock changes browser time only, not the server's | These cases cannot run | Backend states whether data can be backdated | Unverified |
| ASM-T-08 | T | Reusing a saved session avoids repeated device verification, and one worker avoids code-request limits. | `playwright.config.js` (workers 1; setup project) | `INSP-CRS`; `04 §1` AU-12, AU-13 (60 s resend, lock after 5 wrong codes per phone) | OTP limits are hit during larger runs | Confirm limits per phone | Observed-live |
| ASM-T-09 | T | The fixed staging code works for any phone. | `.env` (`OTP_CODE`); setup files | `07 §A.1 #5`: length is read from the UI (4, 5, or 6) | Login fails if the code policy changes | Backend confirms | Observed-live |
| ASM-T-10 | T | The fixture files stand for valid and invalid files: `cv.doc`, `cv.jpg`, `certificate.doc`, a 2.2 MB MP4, and a PNG photo. | `test-data/files/*`; TR-REG-005, 007; wizard flows | Accepted or rejected on staging during registration runs (`README.md`) | A file-rule change breaks many tests | None | Observed-live |
| ASM-T-11 | T | "Scripted" means the code exists and passes syntax and discovery checks only. None of the 65 scripted tests has been run, and "verified locators" mean seen in an inspection script. | Registry (`registry/trainer/status/*.status.js`) | `README.md`; `check-coverage.js` | First execution can fail for reasons the checks cannot find | Authorize a first run on a disposable account | Observed-live |
| ASM-T-12 | T | CI runs only account-free tests on pull requests and nightly, and excludes `@creates-account` and `@modifies-staging`. | `.github/workflows/playwright.yml`; `README.md` | Workflow file. It still names `TRAINER_EMAIL` while the code uses `TRAINER_PHONE` (change pending your decision) | Authenticated tests never run in CI | Decide the workflow change and the secrets | Observed-live |

### 2.15 Added after the new accounts (2026-11-09)

Source of every row below: a read-only login with the new accounts and a read-only map of the data trainer (every write aborted). Credentials are not recorded in this file. The earlier tables are unchanged; section 2.16 lists which of their rows are now confirmed or corrected.

| ID | Module | Assumption | Where It Appears | Evidence/Source | Impact if Wrong | Validation Needed | Status |
|---|---|---|---|---|---|---|---|
| ASM-CON-15 | 3 | "أضف استشارة" opens a dialog with a title, an expertise multi-select button ("مجالات خبرتك", a popover with a search box and seven option buttons), years of experience, price, and a description ("about", clamps at 1000 characters), with "إضافة" and "إغلاق". | TR-CON-001 to 013, 015 | Live, data trainer (session observation; `INSP-CON` could not reach it) | The sheet's description limit (5 to 500), experience (1 to 100), and title (2 to 150) differ from the live fields (1000; min 0; no title limit) | BA decides the limits (Q-VR-18) | Observed-live |
| ASM-CON-16 | 3 | Up to six expertise areas can be selected (sheet). | TR-CON-006 | Live: an existing consultation shows six of the seven options selected; the maximum was not tested | The 6 and 7 boundary is unconfirmed | Show the limit in the form | Unverified |
| ASM-CON-17 | 3 | Bookings and ratings of a consultation are reached from its detail page ("عرض الكل" buttons) at `/consulting/<id>/bookings` and `/consulting/<id>/reviews`. | TR-CON-044, 045; TR-BOOK-*; TR-RAT-013 to 022 | Live, data trainer | Tests that look for a global Bookings page find none | None | Observed-live |
| ASM-CRS-14 | 2 | A Pending course shows "تعديل الكورس" and "حذف الكورس". The edit wizard ("تعديل كورس") has two steps (المعلومات الأساسية, المميزات) and no lecture step. | TR-CRS-029, 030, 038, 039, 045 | Live, data trainer. Relevant to `CONFLICTS A-03` | Direct edit and delete of a Pending item is available in the UI, which is evidence for one side of A-03 but does not confirm the rule | BA decides A-03 | Observed-live |
| ASM-CRS-15 | 2 | A course detail page has the tabs "عن الكورس" and "المحتوى", and shows duration, lecture count, and price. | TR-CRS-026, 042 to 057 | Live, data trainer | Lecture-level tests need the "المحتوى" tab, which was not opened | None | Observed-live |
| ASM-WAL-16 | 4 | A transaction is a list item with a button `aria-label="فتح تفاصيل المعاملة <id>"`, a signed amount, a date, a type, and an id. Six types exist: شحن رصيد, غرامة إلغاء استشارة, خصم رصيد من الإدارة, مستحقات استشارة, تعويض إلغاء استشارة, أرباح كورس. | TR-WAL-004, 005, 007 | Live, data trainer | Row assertions can use these locators; the transaction detail screen was not opened | None | Observed-live |
| ASM-NOT-04 | 7 | A notification is a card with a title, a text, and a date. An unread card has a "تحديد كمقروء" button, and every card has a delete button. A card has no link. | TR-NOT-002 to 016 | Live, data trainer (46 unread) | Tests that "click to read" or "click to navigate" assume behavior that was not seen | Product states the intended behavior (Q-PR-20) | Observed-live |
| ASM-NOT-05 | 7 | The header bell shows the unread count as a number. | TR-NOT-004, 007 | Live: the badge reads 46 | None | None | Observed-live |
| ASM-CHAT-08 | 6 | Chat shows real conversations. | TR-CHAT-001 to 020 | Contradicted: the same six conversations (all dated 2026/09/01) appear on four different accounts | The chat cases may test static demo data | Backend / Product (Q-PR-19) | Conflicting |
| ASM-AUTH-07 | 11 | A failed login shows "رقم الهاتف أو كلمة المرور غير صحيحة". | TR-AUTH-002 | Live. `04 §1, §5` spell it "رقم الهاتف او كلمه المرور غير صحيحه" | The message assertion should follow the live wording or the sheet | Product confirms the approved wording | Observed-live |
| ASM-T-13 | T | Only disposable trainers A and B may be modified or deleted; the primary, data, and second trainers are protected. | `config/env.js` (`DISPOSABLE_ROLES`); `fixtures/roles.fixtures.js` | The owner said "never delete shared or primary accounts" but did not say which of the four listed trainers are disposable | A protected account could be changed, or a disposable one left unused | Confirm (Q-TD-12) | Unverified |
| ASM-T-14 | T | The school student logs in with the supplied phone and password. | `auth/setup/role.setup.js` | Contradicted: the live login failed with that phone and password. Institutional students log in by email (`02 §3.1`) | Role setup fails for this account | Provide the login (Q-RP-08) | Conflicting |
| ASM-T-15 | T | The two graduate students hold subscriptions or bookings. | Cross-role cases | Both land on the student home with no subscription ("لم تشترك في أي مادة بعد"). The booking on the data trainer was made by a different account ("بسنت خريجة") | Student-side cases have no data | Q-TD-14 | Observed-live |

### 2.16 Earlier assumptions now confirmed or corrected

| Earlier ID | Update | Evidence |
|---|---|---|
| ASM-X-04 | **Partly corrected.** Bookings and ratings exist, inside each consultation. Service Settings, Reports, and a Students screen are still not found; the data trainer's sidebar is identical to the others | ASM-CON-17; data trainer sidebar |
| ASM-CON-13 | **Corrected.** There is no global Bookings page; bookings are per consultation (tabs قادمة, حالية, مكتمل, ملغي and a date picker) | ASM-CON-17 |
| ASM-RAT-01 | **Partly confirmed.** Consultation ratings are at `/consulting/<id>/reviews` (average 4.0, a star icon with `aria-label="4 / 5"`, reviewer name). Course ratings were not seen | Live, data trainer |
| ASM-NOT-02, ASM-NOT-03 | **Corrected.** Notification rows are cards, not list items, and reading uses a button, not a click on the row | ASM-NOT-04 |
| ASM-CHAT-02, ASM-CHAT-03 | **Doubtful.** The chat list is identical on every account | ASM-CHAT-08 |
| ASM-WAL-13 | **Corrected.** "لقد وصلت إلى نهاية المعاملات." is shown below existing transactions too, so it is an end-of-list message, not an empty state. The real empty-state wording is not known | Live, data trainer (ten rows plus the same text) |
| ASM-CON-06 | **Partly corrected.** Live limits: description clamps at 1000, experience from 0, price from 1, no title limit; no inline validation message on blur | ASM-CON-15 |
| ASM-AUTH-02 | **Updated.** The live message is "رقم الهاتف أو كلمة المرور غير صحيحة" | ASM-AUTH-07 |
| ASM-T-01 | **Updated.** The primary, second, and both disposable trainers are empty; the data trainer holds data | `REQ-DATA §0` |
| ASM-T-02 | **Unchanged and still open.** No admin account was provided | Q-RP-01 |
| ASM-T-11 | **Unchanged.** No test has been run, by the owner's decision | Owner's answer 4 |
| ASM-X-05 | **Still unexplained.** The data trainer greets itself by name ("المدرب بسنت"); the three empty trainers greet "Test Trainer"; the primary trainer showed two different names on different pages | Live |
