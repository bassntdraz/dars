# Open questions — Guardian module (new, from this review)

Date: 2026-11-26. The module's own 71 questions are in `guardian-open-questions.md` and are not repeated here. This file lists only what the review found that is NOT in that file, plus the top of that file that must be decided first, so nothing is asked twice.

## A. New questions (not in the module's question list)

| ID | Question | Why it matters | Blocks |
|---|---|---|---|
| RQ-01 | Which existing guardian account should be the "GD-1" for these tests: the books guardian (…4124, four children all in grade 3), or a new one with one child? | The docs assume one child; the existing guardian has four, which changes every "one child" expectation | GRD-SJ-001…015, GRD-TC-001…014 |
| RQ-02 | Can a grade-2 child be linked to the books guardian, or should a new guardian be created for GD-2? | The grade-difference cases need two different grades under one guardian | GRD-SJ-005, GRD-TC-011, GRD-SY-010–014 |
| RQ-03 | Does a subscription bought by a guardian for a child also make the child eligible for that teacher's challenges? | The QA lead stated that subscribing to a teacher in a subject is what makes teacher challenges visible. Guardian-bought subscriptions may do the same. This ties the two modules together | GRD-SY-020/021, GRD-E2E-001 |
| RQ-04 | The subjects file points to `.docs/test-cases/books/…`, which does not exist. Which path is correct? | Broken reference | Documentation only |
| RQ-05 | The index tally (Ready 31 / Pending 88 / Blocked 61) differs from a row count (33 / 86 / 64). Which is right? | Planning figures | Documentation only |
| RQ-06 | Teacher cases use `T1` and `T3` as precondition codes, but they are screen codes. Confirm they mean `T-A` (the teacher account). | Ambiguous test data | GRD-TC-003/004/013/014/018/022 |
| RQ-07 | Which card on Teachers/Details is the "Verified" badge threshold source: the admin setting, or a fixed 4.4? | Verified cases depend on it (GRD-TC-015) | GRD-TC-015 |

## B. Decide first (from the module's list, marked ★ there)

These block the most cases. Answering them changes the expected results of about 40 cases.

| ID | Topic |
|---|---|
| OQ-BL-01 | Are subjects, teachers and custom package scoped to the selected child? |
| OQ-BL-02 | Does the selected child act on all pages, or per page? Does the subscriptions page combine all children? |
| OQ-BL-05 | Owner and payer of a purchase for a child; is the child shown at checkout? |
| OQ-BL-06 | What does the child get, and where does it appear in the child's app? |
| OQ-BL-13 | Teacher listing restrictions by child grade and subject |
| OQ-SR-01 | Session-Type-Modal: 2 options or 4? |
| OQ-SR-09 | Repurchase, overlap and sibling rules |
| OQ-SR-10 | Subscription status model and labels |
| OQ-SR-12 | Custom-package tier table and base prices |
| OQ-UI-04 | Subscriptions page toggle labels and content |
| OQ-UI-12 | Figma access or screenshots for UI assertions |
| OQ-API-01 | API documentation |
| OQ-TD-01 / 02 / 03 | Guardian, child and teacher accounts and prices |

## C. Already answered (not to be asked again)

- Students see teacher content only after admin approval and subscription (confirmed 2026-11-22).
- Platform-created content is visible to students without subscription, targeted to the whole country (2026-11-19).
- Each wallet purchase needs explicit approval for that account (2026-11-19).
