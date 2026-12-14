# Challenges — Business Logic (20Minute / DRS)

Prepared 2026-11-19. Tags: **[CONFIRMED]** stated in a source · **[INFERRED]** deduced from frame names/flow · **[CONFLICT]** sources disagree · **[GAP]** not defined anywhere · **[ASSUMPTION]** my default, replace when answered.
Source codes: `SH` validation sheet *Drs_Validation_Rules* · `FG` Figma `s4UTkyR47NbvYolHwZN6Ia` · `PA` 20MinuteProductAnalysis.pdf · `QH` QA Sprint Handoff · `EF` established_findings · `WD` web_automation_decisions.

## 1. Evidence limits (read first)

| Layer | Status |
|---|---|
| `SH` Teacher *Challenges* T-01…T-11 | Read in full. **Only Teacher creation has rules.** No Student or Assistant challenge rows exist |
| `PA` BR-10.1…10.5, T-13, S14 | Read |
| `FG` client annotations 09–12 (Student) | Read (text) |
| `FG` challenge screens | **Not visually inspected.** Figma access was lost during this task ("no edit access"). Only frame names and text layers were read. Screens are described from names + text layers; see `open-questions.md` OQ-02 |
| Assistant challenge screens/rules | **None exist** in `FG` or `SH` |
| Platform-created vs teacher/assistant-created difference | **Not documented anywhere** (OQ-01) |
| Backend/API, admin screens for challenges | No documentation |

## 2. Module summary

A challenge is a time-boxed competition. A teacher creates it (title, image, prize, target subject/grades, duration, type, description, and questions when type = "أسئلة"). Students see it in a Challenges list, join it, take part, and when the time ends it disappears from the list, joined students are notified, and the **first place only** gets the prize. [CONFIRMED PA BR-10.1/10.2, FG annotations]

Core MVP flow: `Teacher creates challenge → Student sees it → Student joins → Student participates (answers/submits) → Duration ends → Result/winner shown + notification`.

## 3. Confirmed rules

| # | Rule | Source |
|---|---|---|
| R1 | Challenge fields: image (required, ≤2MB), title (5–200), prize (5–1000), grade+subject mapping (≥1), duration in hours (≥1, max 6 digits), type, description (10–2000) | SH T-01…T-06, T-11 |
| R2 | Title/prize/description charset: Arabic/English letters, numbers, spaces | SH T-02/03/11 |
| R3 | Grade/Subject: one or more subjects; each subject has its own grades; "All Grades" applies to that subject only; empty → "برجاء اختيار مادة وصف واحد على الأقل." | SH T-04 |
| R4 | Assistant permissions are limited to the selected subjects and grades | SH T-04 note |
| R5 | Duration = time the challenge stays available; after it ends the challenge ends and **no new participation can start** | SH T-05 |
| R6 | Type "مهمة" (task): only basic data + task description, **no questions step**. Type "أسئلة": questions step; creation cannot finish until all required data is complete, the required number of questions is added and there are no validation errors | SH T-06 |
| R7 | Question: type (True/False is default), text (1–200, no empty/spaces-only), correct answer (required, matches type), mark (decimal, >0, max 5 integer digits + 2 decimals, e.g. 99999.99) | SH T-07…T-10 |
| R8 | Challenges list shows all challenges: new ones and ones the student joined. After the time ends the challenge is removed from the list and a notification reaches joined students | FG Annotation-09 |
| R9 | Details page has three states: not joined / joined / ended | PA BR-10.3, FG Annotation-10/11 |
| R10 | After end, notification reaches joined students; tapping it opens the Ended page with the winner; only first place gets the prize | FG Annotation-12, PA BR-10.2, T-13 |
| R11 | All content goes through admin review before publication (general rule; **applicability to challenges not stated**) | PA BR-08.1 |
| R12 | Teacher in Review-Under state is blocked from the app and cannot create content | PA T-03 |
| R13 | Quiz timer exists for exams; an exam opens only if "open" | PA BR-10.4 |
| R14 | Essay questions are graded manually by the teacher | PA BR-10.5 [INFERRED] |

## 4. Screen inventory (names from FG; content = text layers only)

| Role | Frame | Node | Notes |
|---|---|---|---|
| Teacher | `Teacher/Challenges/List`, `List-02` | `1340:62687`, `1340:62547` | Header + `ButtonToggel` (two states/tabs, labels unread) + cards (title, description, subject, name) |
| Teacher | `Challenges/Details`, `Details-02` | `1340:62786`, `1340:62295` | Title, subject, name, description, location blocks, rating blocks (copy of other templates? [GAP]) |
| Teacher | `Challenges/Create` | `1340:62367` | Text layers read: "Full Name Label", "Front ID Upload Text" only → looks like a reused profile form; does **not** visibly contain the SH fields [CONFLICT OQ-03] |
| Student | `Challenges/List` (+`List-02` misnamed, contains "delete account" block per EF) | `1889:62231`, `1889:62271` | |
| Student | `Challenges/Join` / `Joined` / `Ended` | `1889:62974` / `63005` / `63036` | The three BR-10.3 states |
| Student | `Challenges/Failed-Sheet` | `2412:123497` | Title + Message sheet; trigger undefined [GAP] |
| Student | `Quiz/Question` (+02/03/04), `Question-Essay`, `Time-Up-Sheet`, `Result-Success`, `Score-Card(+02)`, `Answers-Review` | `1889:62555…`, `2402:121287`, `2412:123434`, `1889:62431`, `1889:63514`, `2412:123753` | Participation/result screens. Link to challenges is **[INFERRED]** (no "Challenges/Quiz" frame) |
| Student | `Leaderboard/Students`, `Leaderboard/Teachers` | `1889:62038`, `1889:61891` | Relation to challenges undefined |
| Student | `Rewards/Overview`, `Card/Challenge-Streak`, `Referral-Modal` | `1866:60416`, `1866:60050`, `1889:63951` | Points list ("+55 نقطة …"); streak card; link to challenge wins undefined |
| Student | `Notifications/List` (has "انتهى التحدي" item), `Empty` | `1889:62685`, `1889:62732` | End-of-challenge notification confirmed present |
| Assistant | — | — | **No challenge frame** |

## 5. Statuses

| Status | Visible to | Source |
|---|---|---|
| Not joined (new) | Student | BR-10.3 |
| Joined (in progress) | Student | BR-10.3 |
| Ended | Student (via notification/Ended page); removed from list | BR-10.1/10.3 |
| Teacher-side labels (e.g., under review / active / ended), Teacher List vs List-02 toggle meaning | Teacher | **[GAP]** OQ-05 |
| Admin approval state | Teacher/Admin | **[GAP]** OQ-04 |

## 6. Roles and permissions

| Capability | Teacher | Assistant | Student | Admin / Platform |
|---|---|---|---|---|
| Create challenge | Yes (R1, R6) | **Unknown** — none of the 5 assistant permissions (إضافة دروس · رفع كتب PDF · رصد الحضور · التواصل مع أولياء الأمور · الاطلاع على الأرباح) covers challenges | No | Yes ("platform-created", mechanism unknown) |
| View own challenges / details | Yes | Unknown | — | — |
| Edit / cancel / delete | **[GAP]** no frame | [GAP] | No | Unknown |
| See challenge list | Own list | Unknown | Yes (R8) | — |
| Join / participate | No | No | Yes | — |
| See result / winner | Unknown | Unknown | Yes (R10) | — |
| Receive end notification | Unknown | Unknown | Joined students (R8/R10) — **[CONFLICT]** PA says "كل المشتركين" | — |

## 7. Platform-created vs teacher/assistant-created challenges

**No source defines the difference [GAP — OQ-01].** What is known: the user states some challenges are created and managed directly through the platform and that the user performs those actions manually on request. Working model used in the test suite (**[ASSUMPTION]**, all affected cases flagged):

| Aspect | Teacher/Assistant-created | Platform-created |
|---|---|---|
| Creator | Teacher (or assistant if allowed) via app Create flow | Admin/platform operator, performed manually by the user |
| Owner name shown on card | Teacher name | Unknown (platform name? blank?) [OQ-07] |
| Automation scope | Create in UI (Teacher role) | **Never automated.** Test only the student-side result after a manual checkpoint (`MA-xx`) |
| Target audience | Subject/grade mapping (R3) | Unknown (all students? mapping?) [OQ-08] |
| Admin review | Maybe (R11) | Not applicable [ASSUMPTION] |
| Prize/winner | Prize text by teacher; who delivers prize unknown [OQ-12] | Same unknown |

Test design consequence: every platform-created case lives in `platform-created-challenges.md`, starts with a **Manual action required from the user** line, and only the Student role is automated.

## 8. Role interactions

1. Teacher creates → challenge targets students by subject/grade (R3) → Student list shows it (R8).
2. Student joins → joined state changes list/detail for that student only (R9).
3. Duration end (R5) → removal from list + notification (R8, R10) → Ended page with winner.
4. Assistant scope (R4) limits what an assistant could create/see; challenge-specific behaviour undefined.
5. Teacher-side visibility of participants/results: undefined [OQ-10].

## 9. Edge cases noted by the product analysis

E-01 closing the app during a timed exam: **not designed**. Other undefined: connectivity loss while joining/answering, tie for first place, no participants, teacher/student account changes mid-challenge, time zone/12-hour display (SH uses 12-hour AM/PM for time inputs elsewhere).

## 10. Design observations (Bug/Gap candidates)

1. `Teacher/Challenges/Create` text layers do not show the SH-required fields (image, title, prize, grade/subject, duration, type, description) — verify in the web build.
2. No Assistant challenge UI or rule rows although SH T-04 mentions assistants.
3. No edit/cancel/delete for teacher challenges.
4. Task-type challenge has **no student submission screen**; the quiz frames cover only questions.
5. `Student/Challenges/List-02` contains a "delete account" block (EF).
6. "Required number of questions" (SH T-06) has no corresponding field in SH.
7. Notification audience wording differs between PA ("كل المشتركين") and annotation ("joined").
