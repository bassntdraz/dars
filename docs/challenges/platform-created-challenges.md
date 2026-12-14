# Challenges — Platform-Created Challenges (manual checkpoints + Student-side tests)

Rule: Claude Code **never** performs platform-side actions. At each `MA-xx` checkpoint it stops, prints the instruction below, and waits for the user to reply `done <challenge title or id>`. Only the **Student** role is automated here.
Whole file depends on **OQ-01** (what "platform-created" means) and **OQ-32** (how the user creates them). Everything is **Pending Decision** until those are answered. Conventions, accounts and priorities: see `test-cases.md` §0. Accounts needed: ST-G1, ST-G1b, ST-G3 (missing, `open-questions.md` §G).

## 1. Manual action checklist (what the user must do, and when)

| MA | Manual action required from the user | When (Claude stops before…) | Parameters to give | Needed by |
|---|---|---|---|---|
| MA-01 | Create a platform challenge, type **questions**, targeted to grade G1 / subject S1 (or "all students" if that's what the platform offers), duration **1h** (SH minimum), ≥2 questions with known correct answers, title `QA-PLAT <runId>`, with prize text | CH-PC-001 | title, grade/subject, duration, question answers | 001–005, 010–013 |
| MA-02 | Create a platform challenge, type **task**, grade G1, duration 1h, title `QA-PLAT-TASK <runId>` | CH-PC-014 | same | 014 |
| MA-03 | Create a platform challenge targeted at a **different grade only** (not G1) | CH-PC-006 | grade G3 | 006 |
| MA-04 | **End the challenge early** (or confirm it ended by waiting ≥1h), and tell Claude the exact end time | CH-PC-010 | challenge id | 010–013, 015 |
| MA-05 | If the platform allows: declare/trigger the **winner** or confirm the winner name Claude should expect | CH-PC-011 | expected winner | 011, 012 |
| MA-06 | **Cancel/unpublish/delete** a platform challenge that has a joined student | CH-PC-016 | challenge id | 016 |
| MA-07 | Create **two** active platform challenges at once (G1) to check list handling | CH-PC-007 | titles | 007 |
| MA-08 | Reply with the challenge **owner/teacher name and image** shown for platform challenges (if known) | CH-PC-004 | – | 004 |

Time note: MA-01 → MA-04 can be 1h+ apart; Claude should run non-time-dependent cases (001–008) first, then ask for MA-04.

## 2. Test cases (`CH-PC`) — Role: Student

| ID | Role | Scenario | Preconditions | Steps | Expected Result | Priority | Status / Data |
|---|---|---|---|---|---|---|---|
| CH-PC-001 | Student | **[MA-01]** New platform challenge visible in list | MA-01 done; ST-G1 | Open Challenges list | Card present with title `QA-PLAT <runId>` [R8] | Critical | Pending Decision (OQ-01/32) |
| CH-PC-002 | Student | Card/details content equals what the user created | CH-PC-001 | Open card; compare to MA-01 parameters | Title, description, prize, subject identical | High | Pending Decision |
| CH-PC-003 | Student | Join platform challenge | CH-PC-001 | Open Join page → join | State → Joined; stays in list | Critical | Pending Decision |
| CH-PC-004 | Student | Owner name/image on platform challenge | CH-PC-001; MA-08 answer | Read card/details | Matches user-provided name; or record what is shown | Medium | Pending Decision (OQ-07) |
| CH-PC-005 | Student | Participate and see result | CH-PC-003 | Answer all, submit | Result screen; score = sum of marks of correct answers | Critical | Pending Decision (OQ-02/22) |
| CH-PC-006 | Student | **[MA-03]** Targeting: other-grade platform challenge hidden | MA-03 done; ST-G1 | Open list | Not shown to G1 (A2) | High | Pending Decision (OQ-08) |
| CH-PC-007 | Student | **[MA-07]** Two platform challenges at once | MA-07 done | Open list | Both listed; each opens its own details | Medium | Pending Decision |
| CH-PC-008 | Student | Platform challenge visible to second student too | ST-G1b | Open list | Visible; independent joined state | High | Pending Decision |
| CH-PC-009 | Student | Not-joined student cannot attempt | ST-G1b not joined | Open attempt URL | Denied | High | Pending Decision |
| CH-PC-010 | Student | **[MA-04]** Ended platform challenge leaves the list | MA-04 done; joined student | Open list | Not listed [R8, BR-10.1] | Critical | Pending Decision (OQ-33) |
| CH-PC-011 | Student | **[MA-05]** End notification + Ended page + winner | Joined student; MA-04/05 done | Notifications → "انتهى التحدي" → tap | Ended page shows first place; matches expected winner [R10] | Critical | Pending Decision (OQ-24) |
| CH-PC-012 | Student | Only first place gets the prize | ≥2 participants | View Ended page | Prize shown for first only | High | Pending Decision (OQ-12) |
| CH-PC-013 | Student | Non-joined student gets no end notification | ST-G1b not joined | Notifications | None (A5) | High | Pending Decision (OQ-26) |
| CH-PC-014 | Student | **[MA-02]** Task-type platform challenge | MA-02 done | Open details; look for participation control | Task description visible; participation per OQ-15 recorded | High | Blocked (OQ-15) |
| CH-PC-015 | Student | Join/attempt after end blocked | MA-04 done | Try join/attempt via old link | Blocked [R5] | Critical | Pending Decision (OQ-33) |
| CH-PC-016 | Student | **[MA-06]** Platform cancels/deletes a challenge with joined student | MA-06 done | Open list, details, notifications | Record: removal, notification, score handling | High | Blocked (OQ-16/33) |
| CH-PC-017 | Student | Platform challenge vs teacher challenge parity | CH-PC-001 + a teacher CH | Compare UI of both | Same screens/states; differences recorded as findings | Medium | Pending Decision (OQ-01) |
| CH-PC-018 | Student | Rewards/leaderboard effect of winning | Winner account | Open Rewards/Leaderboard | Record points/rank change | Low | Blocked (OQ-27) |
| CH-PC-019 | Student | Notification for new platform challenge | Before MA-01 completes | Check notifications after creation | Record presence | Low | Blocked (OQ-26) |

**Total platform-created cases: 19.**

## 3. Execution protocol for Claude Code

1. Run `CH-PC-*` only after the user confirms OQ-01 and OQ-32 (or explicitly says "characterise, don't assert").
2. Before each case that has an `[MA-xx]` tag, post: *"Manual action required: MA-xx — <text from §1>. Reply `done <title/id>` when finished."* Do not proceed until answered.
3. Record the platform challenge id/title and end time in `output/state/<runId>.json`.
4. If the user says an action cannot be done (e.g., no early-end), mark dependent cases **Blocked (OQ-33)** and continue.
5. Never create, edit, end or delete a platform challenge without explicit authorization in the current message.
