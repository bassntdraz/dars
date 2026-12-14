# Challenges (تحديات) — test pack notes

Written for: the tester who runs the cases and the QA lead who decides the open points. Companion file: `Challenges_Test_Cases.csv` (same columns as the workbook of the test-case skill).
Prepared 2026-12-02. Passwords are not written here.

## 1. Sources used

| Source | Used for | Reliability |
|---|---|---|
| Live staging, 2026-11-19 to 2026-12-02 (teacher, assistant, students) | What the screens and APIs do | High for what was observed; noted per case |
| QA lead answers in the work session (2026-11-19 to 2026-11-29) | Business rules (visibility, approval, subscription, platform challenges, one attempt, prize, leaderboard) | High (decisions) |
| `.docs/challenges/` (business-logic, test-cases, open-questions, platform-created-challenges) | Scope only. Several expectations there are outdated (see section 4) | Low for expected results |

## 2. Requirements (traceability ids used in the CSV)

| ID | Requirement |
|---|---|
| REQ-01 | Teacher creates a challenge (image, title, prize, subject and grade, duration, type, description; questions for type 'أسئلة') |
| REQ-02 | Lengths and image: title 5–200, prize 5–1000, description 10–2000 characters; image required (up to 2MB) |
| REQ-03 | At least one subject with at least one grade; grades are chosen per subject |
| REQ-04 | Duration in hours, minimum 1 |
| REQ-05 | Type 'أسئلة' (questions) or 'مهمة' (task); a task has no questions |
| REQ-06 | Question: text, correct answer, mark above 0 (up to 2 decimals) |
| REQ-07 | A teacher challenge is shown to students only after admin approval (status 'verified') |
| REQ-08 | A teacher challenge is shown only to students subscribed to that teacher in that subject, in the challenge's grade |
| REQ-09 | A student joins from the details page; a joined challenge stays in 'تحدياتي' |
| REQ-10 | One attempt; answers are locked after finishing, with a confirmation dialog |
| REQ-11 | After finishing, the result (score) and the correct answers are shown; score = sum of marks of correct answers |
| REQ-12 | The challenge ends after its duration; no new join; it moves to 'المنتهية'; joined students are notified |
| REQ-13 | First place (highest score) is the winner; leaderboard 'لوحة الأوائل' |
| REQ-14 | A platform (admin) challenge is visible to every student in the country, with no subscription needed |
| REQ-15 | An assistant linked to the teacher sees the teacher's challenges and grades task submissions |
| REQ-16 | After approval the teacher cannot edit, delete or assign an assistant; the admin can |
| REQ-17 | The prize is text only, given outside the app |
| REQ-18 | Multiple-choice questions can be created with one correct answer |

## 3. Accounts and data (no passwords)

| Role | Account | Notes |
|---|---|---|
| Teacher | ali (teacher id 552), phone +20 111111111111 (password in the local .env only) | Teaches Mathematics (115) in grades 1–3; Chemistry in grade 3 |
| Assistant | Bassant Assistant, phone +20 159159159 (password in the local .env only) | Linked to ali (teacher 552) |
| Student A | …1539 (student id 944), grade 3 | Subscribed to ali in mathematics (approved challenges 107 and 110 were visible to it on 2026-11-22) |
| Student B | …8109 (id 943), grade 3 | Not subscribed to ali in mathematics at the start of the challenge work |
| Student C | …3226, grade 3 | Subscribed to ali in mathematics for the joins on 2026-11-29 |
| Student D | …6487, grade 2 | Subscribed to ali in mathematics for the joins on 2026-11-29 |
| Student E | …9256, grade 2 | Subscribed to ali in mathematics for the joins on 2026-11-29 |
| Student F | …1699, grade 3 | |

The guardian's children created on 2026-11-26 (ids 1074, 1075, 1076, phones …8404575, …6653, …8270) are a separate set used for the Guardian module. Do not use them in the challenge cases.
| Admin | Not automated | Approval and platform challenges are done manually by the QA lead |

Subscription state changes during a run (for example, purchases). Check it before each student case, and record it in the run.

Existing challenges on staging (do not change or delete them): 92, 94 and 107 (ten true/false questions, grades 2 and 3), 96 (the QA lead's own data), 97–106 (earlier tests), 108 'QA-PLAT' (platform challenge), 110 (task, grades 2 and 3). Challenge 107 and 110 are approved.

## 4. Outdated expectations in the old folder (do not use)

- Entry point: the challenges are in the sidebar 'التحديات', not in Settings.
- The create form is one page, not two steps. The grade is picked per subject.
- The type 'أسئلة' is the default. The 'correct answer' defaults to 'صح'.
- Multiple-choice questions exist (defect, see BUG-CH-01).
- Students see teacher challenges only after admin approval and subscription. The old notes said 'no approval'.
- The 'required number of questions' has no field; there is no minimum count.

## 5. Bugs and observations found so far

| ID | Summary | Priority | Status |
|---|---|---|---|
| BUG-CH-01 | A multiple-choice question with one correct answer was rejected earlier (422 'يجب تحديد إجابة صحيحة واحدة فقط لكل سؤال'). On 2026-12-02 ten multiple-choice questions were created (challenge 121). The single-question case must be re-run to confirm | Critical | Not reproduced with 10 questions; to confirm |
| BUG-CH-02 | Choosing an image bigger than 2MB shows no size message on the form (TC-CH-013). The server-side size check is not tested yet | Medium | Open |
| BUG-CH-03 | The description field stores 2001 characters; the limit of 2000 is not enforced on the field (TC-CH-011). Server-side behaviour not tested yet | Medium | Open |
| OBS-CH-01 | Challenge 96: duration 1 hour, but it ends about 78 minutes after creation | High | To verify |
| OBS-CH-02 | Challenge tabs and rules: the teacher's list shows 'الحالية / السابقة' with no pending label | Medium | To verify |
| OBS-CH-03 | Multiple-choice question form text says 'يمكنك اختيار أكثر من إجابة' but the server allows only one correct answer | Medium | Part of BUG-CH-01 |

## 6. Open points (the test cases use the stated default)

| # | Question | Default used in the cases | Affects |
|---|---|---|---|
| Q-A | Duration with decimals (1.5) | Recorded, not asserted | TC-CH-020 |
| Q-B | Symbols in the title | Recorded, not asserted | TC-CH-030 |
| Q-C | Leaving mid-attempt | **Decided (QA lead):** the student has not joined yet (no score, can join again) | TC-CH-086 |
| Q-D | Finishing with unanswered questions | Recorded, not asserted | TC-CH-087 |
| Q-E | Tie for first place | **Decided (QA lead):** the student who finished first ranks first | TC-CH-092 |
| Q-F | Who gets the end notification | **Decided (QA lead):** joined students only | TC-CH-094 |
| Q-G | Assistant creating challenges | Not allowed | TC-CH-112 |
| Q-H | Task submission and grading flow (where the assistant grades) | Not verified yet | TC-CH-111, 121, 122 |
| Q-I | Ended challenge with no participants | Recorded | TC-CH-093 |
| Q-J | Duration clock after approval (challenge 96) | To verify | TC-CH-073 |

## 7. Coverage and counts

- Cases: 81 (see the CSV). Requirements covered: REQ-01 to REQ-18 (each requirement has at least one case).
- Status when written: all 'Not run' except the cases marked 'Known defect', 'Blocked', 'Manual admin step' and 'Pending decision'.
- Cases that need a one-hour wait or an ended challenge: TC-CH-041, 072, 073 (partly), 091–096.
- Cases that need a second teacher or a second assistant: TC-CH-113, 132.
- Cases that need a manual admin step: TC-CH-050, 051, 140.

## 8. Notes for the tester

1. Run the core flow (TC-CH-140) with a new challenge, not an existing one, so the results are clean.
2. Record the actual text of every error message, even when the case says 'Pending decision'.
3. Do not change an expected result to match what the app does. Log a bug instead.
4. Never buy a subscription or top up a wallet without the QA lead's approval for that run.
