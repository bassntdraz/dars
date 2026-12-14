# Challenges — Open Questions, Assumptions, Conflicts, Missing Inputs

Tags as in `business-logic.md`. "Default used" = what the test cases assume until answered; each affected case is marked **Pending Decision** or **Blocked**.

## A. Decide first (blocks the most cases)

| OQ | Question | Default used | Blocks |
|---|---|---|---|
| OQ-01 | How do platform-created challenges differ from teacher/assistant-created ones (creator, audience, owner name, prize, results)? | Only creator differs; students see the same screens | All `CH-PC-*` |
| OQ-02 | Can I get Figma access back (or screenshots/export of Challenges frames for Teacher/Student/Assistant)? Current docs describe frames by name/text only | Text layers only | Every UI case (`CH-TU-*`, `CH-SU-*`) |
| OQ-03 | What are the real Create-challenge fields/steps in the web build? Figma Create frame shows profile-like text layers | SH T-01…T-11 are the contract | `CH-TV-*`, `CH-TF-*` |
| OQ-04 | Does a teacher-created challenge need admin approval before students see it (PA BR-08.1)? Where does admin approve? | **No approval** (visible right after create) — switch if yes | `CH-X-001…`, `CH-TF-014` |
| OQ-05 | What do Teacher List vs List-02 (`ButtonToggel`) and status labels mean? | Tab 1 = active, Tab 2 = ended | `CH-TL-*` |
| OQ-06 | Assistant: can an assistant create/see/manage challenges? Which permission controls it (none of the 5 listed)? | Not allowed | All `CH-AS-*` |
| OQ-07 | Platform-created challenge: what teacher/owner name and image appear on the card? | Unknown, record only | `CH-PC-004` |
| OQ-08 | Platform-created challenge audience: all students or grade/subject mapping? | Same mapping as R3 | `CH-PC-006…008` |

## B. Teacher creation

| OQ | Question | Default used |
|---|---|---|
| OQ-09 | Allowed image formats (SH gives only 2MB)? | JPG/PNG accepted; others rejected |
| OQ-10 | Does the teacher see participants, scores, winner? | Unknown, record only |
| OQ-11 | Duration: decimals allowed (type is double)? Is "6 digits" the digit count of integer part? Leading zeros ignored? | 1.5 accepted; 999999 max; "0066" → 66 |
| OQ-12 | Who delivers the prize (platform vs teacher), and how is it recorded? | Out of scope; record only |
| OQ-13 | Question types available besides True/False (essay frame exists)? Correct-answer UI per type? | T/F only; others recorded |
| OQ-14 | "Required number of questions" — where is the count set? Min/max questions? Any total mark/sum rule (as in lecture quiz T-13)? | No count field; min 1 question; no sum rule |
| OQ-15 | Task-type: how do students submit/complete a task and who grades it? | Not testable |
| OQ-16 | Edit/cancel/delete challenge by teacher, and effect on joined students? | Not available |
| OQ-17 | Same title twice allowed? Spaces-only title/prize/description rejected? | Duplicates allowed; spaces-only rejected |
| OQ-18 | Field error texts (only T-04 has text) | Assert only field-level error visibility; record text |
| OQ-19 | Does creation start the clock immediately (start time = publish)? Any scheduled start? | Starts immediately |
| OQ-20 | Entry point to Challenges for Teacher/Student (Settings group "اكتشف/استكشف وتحدَّ"?) | Settings → "…وتحدَّ" |

## C. Student participation and results

| OQ | Question | Default used |
|---|---|---|
| OQ-21 | Which students see a challenge (grade/subject match only, or all)? | Match only |
| OQ-22 | Is the challenge quiz timed per attempt (Time-Up-Sheet) or only by challenge duration? What happens on time up (auto-submit)? | Recorded only |
| OQ-23 | One attempt only? Can a student leave and resume? | One attempt |
| OQ-24 | How is the winner decided (highest score; tie-break: time? earlier submission?)? What if no participants/all zero? | Highest score; ties recorded |
| OQ-25 | What triggers `Challenges/Failed-Sheet` and what does it say? | Unknown, record |
| OQ-26 | Notification audience: joined only (annotation) or all subscribers (PA)? Also, is there a notification on new challenge? | Joined only; none on creation |
| OQ-27 | Does the winner get a distinct notification/points? Do points/streak/leaderboard/rewards link to challenges? | Unknown, record |
| OQ-28 | Does a joined but unfinished student count as participant on the Ended page? | Recorded only |
| OQ-29 | Can the student answer review (Answers-Review) be opened for challenge quizzes? | Recorded only |
| OQ-30 | Student with grade not covered opens challenge by link — behavior? | Blocked/denied |
| OQ-31 | App closed/offline mid-attempt (PA E-01 not designed) | Recorded only |

## D. Platform-created challenges

| OQ | Question |
|---|---|
| OQ-32 | What platform action creates a challenge (admin page, script, DB)? Fields available? (user performs it; I need the field list to write instructions) |
| OQ-33 | Can the user end a challenge early, set winner, cancel or unpublish it manually? Needed for ended-state tests (min duration is 1 hour per SH) |
| OQ-34 | Is any platform challenge pre-existing on staging? Names/ids to use |

## E. Assumptions register

| A# | Assumption | Cases |
|---|---|---|
| A1 | No admin approval step for challenges (OQ-04) | X-001… |
| A2 | Student sees only grade/subject-matching challenges (OQ-21) | STL-007, X-003 |
| A3 | Single attempt per student (OQ-23) | STP-xx |
| A4 | Winner = highest score (OQ-24) | STE-xx |
| A5 | Notifications go to joined students only (OQ-26) | STN-xx |
| A6 | Spaces-only invalid for title/prize/description (OQ-17) | TV-xxx |
| A7 | Duration clock starts at publish (OQ-19) | X-004 |

## F. Conflicts register

| ID | Conflict | Sources | Handling |
|---|---|---|---|
| C-01 | Create frame text layers vs SH fields | FG vs SH | SH wins (WD #1); app difference = Bug |
| C-02 | Notification audience: "كل المشتركين" vs "joined students" | PA vs FG annotation | A5; assert via both an unjoined and joined student |
| C-03 | SH T-06 "required number of questions" without a field | SH | OQ-14 |
| C-04 | `Student/Challenges/List-02` has delete-account block | EF | Ignore frame |
| C-05 | SH T-04: assistant limited to selected subjects/grades vs no assistant challenge permission | SH vs EF | OQ-06 |

## G. Missing accounts, data, permissions, dependencies

| Item | Needed for | Status |
|---|---|---|
| T1: approved Teacher with subject S1 (grades G1, G2) and subject S2 (grade G3) | All teacher cases | **Missing** — credentials/OTP method not in any source |
| T2: second approved Teacher | Isolation cases | Missing |
| T-REV: Teacher in Review-Under | CH-TF-013 | Missing |
| A1: approved Assistant linked to T1 (+ A0 without link) | CH-AS-* | Missing; linking flow itself undefined (EF #4) |
| ST-G1, ST-G2 (grade G1 students), ST-G3 (grade not covered), ST-NEW (fresh) | Student cases | Missing |
| Subject/grade catalogue on staging | Mapping cases | Unknown |
| Test images: 1.9MB, exactly 2MB, 2.1MB JPG/PNG; non-image (PDF/TXT) | Image cases | Create locally |
| Admin account (if OQ-04 = yes) | Approval cases | Missing |
| **Platform manual actions by the user** | `CH-PC-*` | See `platform-created-challenges.md` |
| Time dependency | Duration ≥ 1 hour per SH → ended-state tests need waiting, scheduling, or manual end (OQ-33) | Decide |
| Cross-run data | Unique data per run, no cleanup (WD #2/#3); log to `output/state/<runId>.json` | Convention |

## H. Questions Claude Code must ask the user before/while testing

1. Before any teacher test: credentials + OTP method for T1/T2/ST-*/A1 (OQ in G).
2. Before `CH-X-*`: OQ-04 (approval) and whether an admin account is available.
3. Before ended-state tests: choose one — wait 1h+, or user ends challenge manually (OQ-33).
4. Before each `CH-PC-*`: stop and say the exact `MA-xx` instruction; wait for the user to confirm "done" with the challenge title/ID.
5. When an actual app behavior contradicts SH: log as Bug, do not edit expected results (WD #1).
6. When a field error text is unknown: capture the text and report it; do not fail the case on text alone.
