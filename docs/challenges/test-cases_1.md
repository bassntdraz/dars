# Challenges — Test Cases (Teacher · Assistant · Student · Cross-role)

Platform-created challenge cases are in `platform-created-challenges.md` (prefix `CH-PC`). Business rules: `business-logic.md` (R1…R14). Open items: `open-questions.md` (OQ-nn).

## 0. Conventions

**Columns:** `ID | Role | Scenario | Preconditions | Steps (with test data) | Expected Result | Priority | Status / Required Data`.
**Status:** `Ready` = can be scripted now · `Pending Decision (OQ-nn)` = scripted with the default stated, confirm first · `Blocked (OQ-nn)` = cannot run until defined/provided; document only.
**Expected-result tags:** `[R#]` business rule, `[SH T-xx]`, `[ASSUMPTION A#]`. "Record" = capture actual UI text/behavior and report; do not hard-assert.
**Priority** (project MVP rules; lower when uncertain): Critical = core flow broken · High = important feature broken, core works · Medium · Low.
**Accounts:** `T1` approved teacher (S1: G1,G2; S2: G3) · `T2` other teacher · `T-REV` teacher under review · `A1` assistant linked to T1 · `ST-G1`,`ST-G1b` students of grade G1 · `ST-G3` student of an uncovered grade · `ST-NEW` fresh student · `ADM` admin. All missing → see `open-questions.md` §G.
**Valid baseline challenge `CH-BASE`:** image 100KB PNG · title `QA تحدي <runId>` · prize `QA جائزة <runId>` · S1 + G1 · duration `2` · type per case · description `وصف تحدي للاختبار الآلي <runId>` (≥10). Questions: 2× True/False, text `QA سؤال 1 <runId>`, correct = صح, mark `1`.
**Unique data per run:** `runId=YYYYMMDD-HHmmss-<4rand>`; title/prize/description include runId. No cleanup (WD).
**Entry points:** Teacher/Student Settings → "اكتشف/استكشف وتحدَّ" [INFERRED, OQ-20].
**Reuse rule:** validation cases are written once under Teacher; assistant parity is a single "rerun" case (AS-006) to avoid duplication.

---

## 1. Teacher — Create: Validation (`CH-TV`)

### 1.1 Positive baselines

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-001 | Teacher | Create "مهمة" challenge with all valid data | T1 logged in; Create form open | Fill `CH-BASE`; type = مهمة; submit | Challenge created; no questions step shown [R6]; success state/redirect; appears in T1 list | Critical | Ready (OQ-03 field UI) |
| CH-TV-002 | Teacher | Create "أسئلة" challenge with 2 valid T/F questions | T1; Create form | Fill `CH-BASE`; type = أسئلة; add 2 questions; submit | Created; questions step shown [R6]; challenge in list | Critical | Ready |
| CH-TV-003 | Teacher | Text with Arabic + English + digits + spaces | T1 | Title `تحدي Math 2026`; prize `جائزة Gold 100` | Both accepted [R2] | Medium | Ready |

### 1.2 Image (T-01)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-010 | Teacher | Image missing | Form otherwise valid | Skip upload; submit | Blocked; required error on image [SH T-01] | High | Ready (text: record) |
| CH-TV-011 | Teacher | Image exactly 2MB | Form valid | Upload 2.00MB PNG | Accepted [SH T-01 max 2MB] | Medium | Ready; file 2,097,152 B |
| CH-TV-012 | Teacher | Image 2.1MB | Form valid | Upload 2.1MB JPG | Rejected with size error; no preview kept | High | Ready |
| CH-TV-013 | Teacher | Non-image file | Form valid | Upload `.pdf` / `.txt` | Rejected | Medium | Ready; OQ-09 |
| CH-TV-014 | Teacher | JPG and PNG accepted | Form valid | Upload `.jpg`, then `.png` | Accepted, preview shown | Medium | Pending Decision (OQ-09) |
| CH-TV-015 | Teacher | Replace/remove uploaded image | Image uploaded | Remove, then submit | Required error returns | Low | Ready |

### 1.3 Title (T-02, 5–200)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-020 | Teacher | Title empty | Form valid | Clear title; submit | Required error | High | Ready |
| CH-TV-021 | Teacher | Title 4 chars | Form valid | `abcd` | Rejected (min 5) | High | Ready |
| CH-TV-022 | Teacher | Title 5 chars | Form valid | `abcde` | Accepted | Medium | Ready |
| CH-TV-023 | Teacher | Title 200 chars | Form valid | 200×`a` | Accepted | Medium | Ready |
| CH-TV-024 | Teacher | Title 201 chars | Form valid | 201×`a` | Input blocked at 200 or error | Medium | Ready |
| CH-TV-025 | Teacher | Title spaces only | Form valid | 6 spaces | Rejected | Medium | Pending Decision (OQ-17, A6) |
| CH-TV-026 | Teacher | Title with disallowed symbols | Form valid | `تحدي @#$%^` | Rejected/stripped per [R2] | Medium | Pending Decision (OQ-17) |

### 1.4 Prize (T-03, 5–1000)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-030 | Teacher | Prize empty | Form valid | Clear prize; submit | Required error | High | Ready |
| CH-TV-031 | Teacher | Prize 4 chars | Form valid | `abcd` | Rejected | Medium | Ready |
| CH-TV-032 | Teacher | Prize 5 chars | Form valid | `abcde` | Accepted | Medium | Ready |
| CH-TV-033 | Teacher | Prize 1000 chars | Form valid | 1000×`a` | Accepted | Medium | Ready |
| CH-TV-034 | Teacher | Prize 1001 chars | Form valid | 1001×`a` | Blocked/error | Medium | Ready |
| CH-TV-035 | Teacher | Prize spaces only / symbols | Form valid | 6 spaces; `@@@@@` | Rejected | Low | Pending Decision (OQ-17) |

### 1.5 Grade & Subject (T-04)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-040 | Teacher | No subject/grade selected | Form valid | Leave mapping empty; submit | Error "برجاء اختيار مادة وصف واحد على الأقل." | High | Ready |
| CH-TV-041 | Teacher | Subject selected without any grade | Form valid | Pick S1 only | Error as above or blocked | High | Ready |
| CH-TV-042 | Teacher | One subject, one grade | Form valid | S1 + G1 | Accepted | High | Ready |
| CH-TV-043 | Teacher | One subject, several grades | Form valid | S1 + G1,G2 | Accepted; both grades stored | Medium | Ready |
| CH-TV-044 | Teacher | Two subjects with different grades | Form valid | S1:G1,G2; S2:G3 | Mapping kept independently per subject [SH T-04] | High | Ready |
| CH-TV-045 | Teacher | "All Grades" on S1 only | Form valid | Select All Grades under S1 | S1 gets all its grades; S2 NOT selected [SH T-04] | High | Ready |
| CH-TV-046 | Teacher | Options limited to teacher's own subjects/grades | T1 | Open picker | Only T1 subjects; grades per subject | Medium | Pending Decision (OQ-21) |
| CH-TV-047 | Teacher | Deselect then resubmit | S1+G1 chosen | Deselect all; submit | Error returns | Low | Ready |

### 1.6 Duration (T-05, ≥1, max 6 digits)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-050 | Teacher | Duration empty | Form valid | Clear; submit | Required error | High | Ready |
| CH-TV-051 | Teacher | Duration 0 | Form valid | `0` | Rejected (min 1) | High | Ready |
| CH-TV-052 | Teacher | Duration 0.5 | Form valid | `0.5` | Rejected (<1) | Medium | Ready |
| CH-TV-053 | Teacher | Duration 1 | Form valid | `1` | Accepted | Medium | Ready |
| CH-TV-054 | Teacher | Duration decimal 1.5 | Form valid | `1.5` | Accepted (type double) | Medium | Pending Decision (OQ-11) |
| CH-TV-055 | Teacher | Duration 999999 | Form valid | `999999` | Accepted | Low | Pending Decision (OQ-11) |
| CH-TV-056 | Teacher | Duration 1000000 (7 digits) | Form valid | `1000000` | Rejected/blocked | Medium | Pending Decision (OQ-11) |
| CH-TV-057 | Teacher | Negative / letters / symbols | Form valid | `-5`; `abc`; `1e3` | Rejected | Medium | Ready |
| CH-TV-058 | Teacher | Leading zeros | Form valid | `0066` | Normalised to 66 | Low | Pending Decision (OQ-11) |

### 1.7 Type (T-06)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-060 | Teacher | Type not selected | Form valid | Skip type; submit | Required error | High | Ready |
| CH-TV-061 | Teacher | "مهمة" hides questions step | Form open | Select مهمة | No questions step/section [R6] | High | Ready |
| CH-TV-062 | Teacher | "أسئلة" shows questions step | Form open | Select أسئلة; continue | Questions step appears [R6] | High | Ready |
| CH-TV-063 | Teacher | Switch أسئلة → مهمة after adding questions | 2 questions added | Switch type; submit | Questions dropped/not saved; challenge is task | Medium | Pending Decision (OQ-14) |

### 1.8 Description (T-11, 10–2000)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-070 | Teacher | Description empty | Form valid | Clear; submit | Required error | High | Ready |
| CH-TV-071 | Teacher | 9 chars | Form valid | 9×`a` | Rejected | Medium | Ready |
| CH-TV-072 | Teacher | 10 chars | Form valid | 10×`a` | Accepted | Medium | Ready |
| CH-TV-073 | Teacher | 2000 chars | Form valid | 2000×`a` | Accepted | Medium | Ready |
| CH-TV-074 | Teacher | 2001 chars | Form valid | 2001×`a` | Blocked/error | Medium | Ready |
| CH-TV-075 | Teacher | Spaces only | Form valid | 12 spaces | Rejected | Low | Pending Decision (OQ-17) |

### 1.9 Questions (T-07…T-10, type = أسئلة)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TV-080 | Teacher | Default question type | Questions step, add question | Open Add Question | Type = True/False preselected [SH T-07] | Medium | Ready |
| CH-TV-081 | Teacher | Question text empty | Add question | Leave empty; save | Required error; question not added [SH T-08] | High | Ready |
| CH-TV-082 | Teacher | Question text spaces only | Add question | 5 spaces | Rejected [SH T-08] | High | Ready |
| CH-TV-083 | Teacher | Text 1 char | Add question | `س` + valid rest | Accepted | Medium | Ready |
| CH-TV-084 | Teacher | Text 200 chars | Add question | 200×`a` | Accepted | Medium | Ready |
| CH-TV-085 | Teacher | Text 201 chars | Add question | 201×`a` | Blocked/error | Medium | Ready |
| CH-TV-086 | Teacher | Correct answer not chosen | Add question | Leave unselected; save | Required error [SH T-09] | High | Ready |
| CH-TV-087 | Teacher | Correct answer = صح / خطأ | Add question | Choose each | Saved correctly, shown on review | High | Ready |
| CH-TV-088 | Teacher | Mark empty | Add question | Clear mark; save | Required error | High | Ready |
| CH-TV-089 | Teacher | Mark 0 | Add question | `0` | Rejected (>0) [SH T-10] | High | Ready |
| CH-TV-090 | Teacher | Mark negative | Add question | `-1` | Rejected | Medium | Ready |
| CH-TV-091 | Teacher | Mark 0.01 | Add question | `0.01` | Accepted | Medium | Ready |
| CH-TV-092 | Teacher | Mark 99999.99 | Add question | `99999.99` | Accepted | Low | Ready |
| CH-TV-093 | Teacher | Mark 100000 (6 int digits) | Add question | `100000` | Rejected | Low | Ready |
| CH-TV-094 | Teacher | Mark 3 decimals | Add question | `1.234` | Rejected/limited to 2 decimals | Low | Ready |
| CH-TV-095 | Teacher | Mark letters | Add question | `abc` | Rejected | Low | Ready |
| CH-TV-096 | Teacher | Finish with zero questions | Type أسئلة, no questions | Submit | Blocked [R6] | Critical | Ready |
| CH-TV-097 | Teacher | Finish with an incomplete question | Question draft with errors | Submit | Blocked until no validation errors [R6] | High | Ready |
| CH-TV-098 | Teacher | Add several questions, then edit & delete one | 3 questions | Edit Q2 text; delete Q3 | Q2 updated; Q3 gone; count updated | Medium | Pending Decision (OQ-14) |
| CH-TV-099 | Teacher | Required number of questions | — | Look for count field / rule | Record where "required number" comes from | Medium | Blocked (OQ-14, C-03) |

---

## 2. Teacher — Functionality (`CH-TF`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TF-001 | Teacher | Created challenge appears in teacher list | CH-TV-002 done | Open challenges list | New challenge card with title, subject, description | Critical | Ready |
| CH-TF-002 | Teacher | Details of own challenge | CH-TF-001 | Tap card | Details show title, image, description, subject(s)/grade(s), prize, duration | High | Pending Decision (OQ-02) |
| CH-TF-003 | Teacher | List toggle (List vs List-02) | T1 with active + ended challenges | Switch toggle | Each state lists only matching challenges | High | Pending Decision (OQ-05) |
| CH-TF-004 | Teacher | Empty list | T-new without challenges | Open list | Empty state | Low | Blocked (no frame, OQ-05) |
| CH-TF-005 | Teacher | Cancel creation midway | Partially filled form | Back/close | No challenge created; confirm dialog if any | Medium | Pending Decision |
| CH-TF-006 | Teacher | Double-submit protection | Valid form | Click submit twice quickly | Exactly one challenge | High | Ready |
| CH-TF-007 | Teacher | Duplicate title | Challenge with title X exists | Create another with title X | Allowed (default) | Low | Pending Decision (OQ-17) |
| CH-TF-008 | Teacher | Edit challenge | Challenge exists | Look for edit | Record whether exists | Medium | Blocked (OQ-16) |
| CH-TF-009 | Teacher | Cancel/delete challenge with joined students | Student joined | Look for delete | Record behavior and student impact | High | Blocked (OQ-16) |
| CH-TF-010 | Teacher | See participants/winner | Challenge ended with participants | Open details | Record what teacher sees | Medium | Pending Decision (OQ-10) |
| CH-TF-011 | Teacher | Challenge after duration ends | Created with duration 1 | Wait 1h or manual end | Moves to ended state; no new joins | High | Pending Decision (OQ-33) |
| CH-TF-012 | Teacher | Teacher isolation | T1 challenge exists | T2 opens list/direct URL | T2 cannot see/manage T1 challenge | High | Ready (T2 missing) |
| CH-TF-013 | Teacher | Teacher under review | T-REV | Try to open Create | Blocked [PA T-03] | High | Ready (T-REV missing) |
| CH-TF-014 | Teacher | Admin approval required? | CH created | ADM checks pending queue; student checks list | If OQ-04 = yes: hidden until approved | High | Pending Decision (OQ-04) |
| CH-TF-015 | Teacher | Persisted data equals input | Challenge created | Reopen details | All values equal what was entered | High | Ready |
| CH-TF-016 | Teacher | Non-teacher cannot reach Create | ST-G1 | Open Create route/API | Denied/redirect | High | Ready (route unknown) |
| CH-TF-017 | Teacher | Session expired during creation | Form open | Expire session; submit | Redirect to login; no data corruption | Low | Ready |

## 3. Teacher — UI (`CH-TU`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-TU-001 | Teacher | Create form elements | T1 | Open Create | Image upload, title, prize, subject/grade, duration, type, description, submit visible; labels in Arabic RTL | Medium | Pending Decision (OQ-02/03) |
| CH-TU-002 | Teacher | Submit enabled/disabled state | Form open | Empty vs valid | Behavior recorded (disabled or error on tap) | Low | Pending Decision |
| CH-TU-003 | Teacher | Counters / max-length hints | Form open | Type near limits | Record counters/limits | Low | Pending Decision |
| CH-TU-004 | Teacher | List card content | ≥1 challenge | Open list | Each card shows title, description, subject, name | Medium | Ready |
| CH-TU-005 | Teacher | Details layout | Challenge | Open details | Header with back; content blocks; no student-only controls (no Join) | Medium | Pending Decision (OQ-02) |
| CH-TU-006 | Teacher | Questions step UI | Type أسئلة | Open step | Add-question control; type default T/F; list of added questions with count | Medium | Pending Decision |
| CH-TU-007 | Teacher | Error message styling/position | Trigger CH-TV-020 | Observe | Error adjacent to field, in Arabic | Low | Ready |
| CH-TU-008 | Teacher | Duration shown with unit (hours) | Details | Open | Unit/time-left display recorded | Low | Pending Decision |

---

## 4. Assistant (`CH-AS`) — no screens or rules exist [OQ-06]

All cases are documented only; run after OQ-06 is answered. Default = assistant cannot create challenges.

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-AS-001 | Assistant | Challenges entry visibility | A1 linked to T1 | Log in; look for challenges entry | Record present/absent | High | Blocked (OQ-06) |
| CH-AS-002 | Assistant | Create without permission | A1 no challenge permission | Open Create route/API | Denied [default] | High | Blocked (OQ-06) |
| CH-AS-003 | Assistant | Create with permission | A1 with permission (name TBD) | Create `CH-BASE` | Created; owner = T1 [ASSUMPTION] | High | Blocked (OQ-06) |
| CH-AS-004 | Assistant | Scope limited to assigned subjects/grades | A1 assigned S1:G1 | Open mapping picker | Only S1:G1 selectable [SH T-04 note] | High | Blocked (OQ-06) |
| CH-AS-005 | Assistant | View teacher's challenges | T1 has challenges | A1 opens list | Record visibility | Medium | Blocked (OQ-06) |
| CH-AS-006 | Assistant | Validation parity | CH-AS-003 allowed | Re-run CH-TV-001…099 as A1 | Same results as Teacher | Medium | Blocked (OQ-06) |
| CH-AS-007 | Assistant | Unlinked assistant | A0 not linked | Open challenges | Denied | Medium | Blocked (OQ-06) |
| CH-AS-008 | Assistant | Teacher sees assistant-created challenge | CH-AS-003 | T1 opens list | Visible with owner info | Medium | Blocked (OQ-06) |
| CH-AS-009 | Assistant | Student sees assistant-created challenge | CH-AS-003 | ST-G1 opens list | Visible; teacher name per OQ-07 | High | Blocked (OQ-06) |
| CH-AS-010 | Assistant | Permission revoked mid-session | CH-AS-003 | T1 removes permission; A1 submits create | Denied | Medium | Blocked (OQ-06) |

---

## 5. Student — List (`CH-STL`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-STL-001 | Student | Open Challenges list | ST-G1; CH from T1 (G1) active | Settings → challenges | List loads; new challenge visible [R8] | Critical | Ready |
| CH-STL-002 | Student | Card content | CH-STL-001 | Read card | Title, description, subject, teacher name equal what T1 entered | High | Ready |
| CH-STL-003 | Student | Joined challenge stays in list | ST-G1 joined | Reopen list | Joined challenge still listed [R8] | High | Ready |
| CH-STL-004 | Student | Ended challenge removed | CH ended | Reopen list | Not listed [R8, PA BR-10.1] | Critical | Pending Decision (OQ-33) |
| CH-STL-005 | Student | Empty state | ST-NEW with no matching challenge | Open list | Empty state | Low | Blocked (no frame) |
| CH-STL-006 | Student | Other-grade challenge hidden | CH for G1 only; ST-G3 | Open list | Not shown [A2] | High | Pending Decision (OQ-21) |
| CH-STL-007 | Student | Subject mapping hidden/shown | CH S2:G3; ST-G1 | Open list | Not shown for G1 [A2] | High | Pending Decision (OQ-21) |
| CH-STL-008 | Student | Tap not-joined card → Join page | CH active | Tap card | Join state page (BR-10.3) | Critical | Ready |
| CH-STL-009 | Student | Tap joined card → Joined page | Joined | Tap card | Joined state page | High | Ready |
| CH-STL-010 | Student | List ordering | ≥3 challenges | Compare | Record order (newest first?) | Low | Pending Decision |
| CH-STL-011 | Student | Unauthenticated access | Logged out | Open list URL | Redirect to login | High | Ready |
| CH-STL-012 | Student | List UI | List shown | Inspect | Header + back; cards RTL; image, title, description, subject, name | Medium | Pending Decision (OQ-02) |

## 6. Student — Join (`CH-STJ`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-STJ-001 | Student | Join details content | CH active | Open Join page | Image, title, subject, teacher, description, prize, duration/time left visible; Join CTA | High | Pending Decision (OQ-02) |
| CH-STJ-002 | Student | Join successfully | ST-G1 | Tap join | State → Joined; challenge in list as joined | Critical | Ready |
| CH-STJ-003 | Student | Join twice | Joined | Re-open | No second join CTA; Joined state [R9] | High | Ready |
| CH-STJ-004 | Student | Join after end | CH ended or end during page open | Tap join | Blocked; "no new participation" [R5] | Critical | Pending Decision (OQ-33) |
| CH-STJ-005 | Student | Join challenge not eligible by grade (direct link) | ST-G3 | Open challenge URL | Denied | High | Pending Decision (OQ-30) |
| CH-STJ-006 | Student | Failed sheet | Trigger unknown | Record trigger and text | Sheet shows title/message and a button | Medium | Blocked (OQ-25) |
| CH-STJ-007 | Student | Join with network loss | CH active | Go offline; join | Error, remains Not joined, retry works | Medium | Ready |
| CH-STJ-008 | Student | Join persists across sessions | Joined | Logout/login | Still Joined | High | Ready |
| CH-STJ-009 | Student | Two students join same challenge | ST-G1, ST-G1b | Both join | Both Joined; independent state | High | Ready |

## 7. Student — Participation & Results (`CH-STP`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-STP-001 | Student | Start questions challenge | Joined; type أسئلة | Tap start | First question shown with number and text | Critical | Pending Decision (OQ-02) |
| CH-STP-002 | Student | Answer True/False and move on | Q shown | Pick answer; next | Selection kept; next question | Critical | Ready |
| CH-STP-003 | Student | Skip question "تخطي السؤال" | Q shown | Tap skip | Moves on; question unanswered | Medium | Pending Decision |
| CH-STP-004 | Student | Essay question | Challenge includes essay | Type answer; next | Accepted; marked manual | Medium | Blocked (OQ-13) |
| CH-STP-005 | Student | Submit and see result | All answered | Submit | Result screen with percentage and counts | Critical | Ready |
| CH-STP-006 | Student | Score equals sum of marks of correct answers | Known correct answers | Answer 1 right, 1 wrong | Score = mark of the right one | Critical | Ready |
| CH-STP-007 | Student | Time-up sheet | Timer expires mid-attempt | Wait | Time-Up sheet; attempt closed; auto-submit? | High | Blocked (OQ-22) |
| CH-STP-008 | Student | Retake after finishing | Finished | Re-open challenge | Not allowed (A3) | High | Pending Decision (OQ-23) |
| CH-STP-009 | Student | Leave mid-attempt and return | Mid attempt | Close/relaunch | Record resume/lose | Medium | Blocked (OQ-31) |
| CH-STP-010 | Student | Answers review | Result shown | Open review | Shows answers + explanation ("لماذا؟") | Medium | Pending Decision (OQ-29) |
| CH-STP-011 | Student | Attempt after challenge ended | Joined; challenge ended | Open | Cannot start/submit | Critical | Pending Decision (OQ-33) |
| CH-STP-012 | Student | Task-type participation | Joined; type مهمة | Look for submit control | Record; no screen designed | High | Blocked (OQ-15) |
| CH-STP-013 | Student | Not-joined student cannot attempt | Not joined | Open attempt URL | Denied | High | Ready (URL unknown) |
| CH-STP-014 | Student | Unanswered final submit | 1 of 2 answered | Submit | Result computed or warn; record | Medium | Pending Decision |
| CH-STP-015 | Student | Participation UI | Question page | Inspect | Question number, text, answer options, skip, header; RTL | Low | Pending Decision (OQ-02) |

## 8. Student — Ended, Winner, Notifications, Rewards (`CH-STE`, `CH-STN`, `CH-STR`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-STE-001 | Student | Ended page shows winner | Ended with ≥1 participant | Open from notification | Winner (first place) displayed [R10] | Critical | Pending Decision (OQ-33) |
| CH-STE-002 | Student | Only first place gets prize | ≥2 participants | View Ended page | Prize attached to first only [R10] | High | Pending Decision (OQ-12) |
| CH-STE-003 | Student | Ended details content | Ended | Inspect | Title, image, prize, results; no Join CTA | Medium | Pending Decision (OQ-02) |
| CH-STE-004 | Student | Tie for first | Equal scores | End | Record tie handling | Medium | Blocked (OQ-24) |
| CH-STE-005 | Student | No participants | Ended, nobody joined | Open Ended page | Record | Low | Blocked (OQ-24) |
| CH-STN-001 | Student | End notification to joined student | Joined; challenge ended | Open notifications | "انتهى التحدي" item present [R8, R10] | Critical | Pending Decision (OQ-33) |
| CH-STN-002 | Student | Tap notification → Ended page | CH-STN-001 | Tap | Ended page of that challenge | High | Pending Decision |
| CH-STN-003 | Student | Non-joined student gets no end notification | ST-G1b not joined | Open notifications | None [A5] | High | Pending Decision (OQ-26, C-02) |
| CH-STN-004 | Student | New-challenge notification | ST-G1 | After create, check | Record presence | Low | Blocked (OQ-26) |
| CH-STN-005 | Student | Notification unread → read | CH-STN-001 | Open | Badge/unread state updates | Low | Pending Decision |
| CH-STR-001 | Student | Rewards/points after participation or win | Participated | Open Rewards | Record points change | Medium | Blocked (OQ-27) |
| CH-STR-002 | Student | Leaderboard reflects challenge results | Participated | Open leaderboard | Record relation | Low | Blocked (OQ-27) |
| CH-STR-003 | Student | Challenge-Streak card | Several joined days | Open home/rewards | Record behavior | Low | Blocked (OQ-27) |

---

## 9. Cross-role workflows (`CH-X`)

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-X-001 | Teacher → Student | Core flow (questions type) | T1, ST-G1 | T1 creates (CH-TV-002, G1, duration 1) → ST-G1 list → join → answer all → submit | Challenge visible; join works; result shown; score correct | Critical | Pending Decision (OQ-04/33) |
| CH-X-002 | Teacher → Student | Task-type flow | T1, ST-G1 | T1 creates مهمة → ST-G1 opens | Task description visible on student page; participation recorded per OQ-15 | High | Blocked (OQ-15) |
| CH-X-003 | Teacher → Student | Targeting positive/negative | T1; ST-G1, ST-G3 | T1 creates S1:G1 | ST-G1 sees; ST-G3 does not | High | Pending Decision (OQ-21) |
| CH-X-004 | Teacher → Student | Duration expiry | CH duration 1 | Before end: visible; after end: removed + notification | Matches R5/R8/R10 | Critical | Pending Decision (OQ-33) |
| CH-X-005 | Teacher → Admin → Student | Approval gate | OQ-04 = yes | T1 creates; ST checks; ADM approves; ST checks | Hidden then visible | High | Blocked (OQ-04) |
| CH-X-006 | Assistant → Teacher → Student | Assistant-created challenge | A1 allowed | A1 creates; T1 and ST-G1 check | Both see it | High | Blocked (OQ-06) |
| CH-X-007 | Student × 2 | Ranking of two students | ST-G1, ST-G1b joined | ST-G1 scores higher | First = ST-G1; only first has prize | High | Pending Decision (OQ-24) |
| CH-X-008 | Student | Join in last seconds | Time left < 1 min | Join; challenge ends mid-attempt | Defined end behavior recorded | Medium | Blocked (OQ-22) |
| CH-X-009 | Teacher → Student | Edit/delete after joins | Student joined | T1 edits/deletes | Impact recorded | High | Blocked (OQ-16) |
| CH-X-010 | Teacher → Student | Data fidelity | CH created | Compare teacher input vs student card/details/Ended | Title, prize, image, description identical | High | Ready |
| CH-X-011 | Teacher | Teacher sees results | Participants exist | T1 opens details after end | Record results/winner visibility | Medium | Pending Decision (OQ-10) |
| CH-X-012 | Student | Permission boundary | ST-G1 | Call create-challenge API/route | 401/403 | High | Ready (endpoint unknown) |
| CH-X-013 | Cross | Time display | Any challenge | Compare times shown to T1 and ST | Same instants; 12-hour format if shown | Low | Pending Decision |

## 10. Counts

| Section | Cases |
|---|---|
| Teacher validation | 69 |
| Teacher functionality | 17 |
| Teacher UI | 8 |
| Assistant | 10 |
| Student (list/join/participate/results/notify/rewards) | 12+9+15+13 = 49 |
| Cross-role | 13 |
| **Total (excl. platform-created)** | **166** |

(Counts verified by script: 166 here + 19 platform-created = 185; Critical 24 · High 72 · Medium 61 · Low 28; no duplicate IDs; all rows 8 columns.)
