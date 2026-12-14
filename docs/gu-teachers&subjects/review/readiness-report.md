# Pre-automation review — Guardian (Subjects · Teachers · Subscriptions · Child sync)

Date: 2026-11-26. Scope: the 8 files in `.docs/gu-teachers&subjects/` (180 cases, 71 open questions). No test was executed, no staging data changed, no existing script or test data modified.
Written for: the QA lead, before automation starts.

## 1. Is the module ready for automation?

**Not yet — but the documentation itself is sound.** The gap is the facts and the data, not the writing.

What is in good shape (verified by script):
- All 71 open questions are defined, and every one is cited somewhere. Nothing is orphaned.
- Every case ID cited in the flows and index exists. No duplicate case IDs.
- Case counts match the index: subjects 28, teachers 35, subscriptions 66, child sync 39, end-to-end 12 (total 180).

What blocks automation:
1. **The UI is unverified.** Figma was not viewable, and the expected texts come from layer names. Only the Subjects list was ever seen.
2. **No API documentation** exists, so no backend-side assertion is possible yet.
3. **Most expected results are still open.** 88 cases are "Pending Decision" and 61 are "Blocked", so only about a third can run as written.
4. **Test accounts and data do not match the design.** The docs assume a guardian with one child (GD-1) and another with children of different grades (GD-2). The existing books guardian has four children, all in grade 3, so the grade-difference cases have no data yet.
5. **Some "Ready" cases spend money.** GRD-SB-053 and GRD-SB-057 pay from a wallet.

## 2. Confirmed facts from the live app (relevant to this module)

- A student's subscription to a teacher in a subject is what makes that teacher's content visible to the student (stated by the QA lead, 2026-11-22). I observed the approval half directly: every teacher challenge was `is_verified: pending` until approved, and students did not see them.
- The guardian-child link exists in staging. The books guardian (…4124) has children 943 and 944 (grade 3), and student …1539 (944) is linked. These two can be used for child-side checks now.
- Teacher content is `pending` until the admin approves it. A purchase on pending content cannot happen, so the admin approval step is a real dependency (GRD-TC-027, GRD-E2E-010).

## 3. What can start now (no spending, existing accounts)

33 cases are marked Ready. Of those, the following can run now with the existing accounts and no payment:

| Group | Cases | Account needed |
|---|---|---|
| Subjects, navigation | GRD-SJ-001, 004, 010, 014, 015, 024 | Books guardian |
| Teachers, navigation and filters | GRD-TC-001, 002, 005, 006, 007, 009, 013, 014, 020, 022, 024, 031 | Books guardian; teacher T-A = books teacher `ali` (Mathematics) |
| Plan options and custom package | GRD-SB-002, 035, 040, 041, 042, 050, 056, 098 | Books guardian (checkout opened, not paid) |
| Child side (read-only) | GRD-SY-024, 033, 063 | Books student (944) |

Caution: some of these still need data that is not there yet. GRD-TC-005 needs two subjects with teachers, GRD-TC-007 needs rated teachers, GRD-TC-020 needs reviews. Those are listed in the automation plan as "data first".

## 4. Blockers that must be resolved

| # | Blocker | Blocks |
|---|---|---|
| B-1 | Confirm the Session-Type-Modal option list: 2 options (App page) or 4 (QA page) — OQ-SR-01 | GRD-TC-022/023, GRD-SB-001/002 |
| B-2 | Confirm the package price list and currency: 120 vs 299/499, and "ر.س" vs "ج.م" — OQ-SR-13 | GRD-SB-005/006/030/031–034 |
| B-3 | Confirm the custom-package tier table (the 1-subject card shows a saving of 120 while the stated first tier is 0%) — OQ-SR-12 | GRD-SB-036–043 |
| B-4 | Confirm guardian scoping: whether the subject and teacher lists, and the subscriptions page, follow the selected child — OQ-BL-01, OQ-BL-02, OQ-BL-13 | Every list and child-switch case |
| B-5 | Confirm who owns and pays for a purchase made for a child — OQ-BL-05 | GRD-SB-052, GRD-SY-*, GRD-E2E-001/004 |
| B-6 | Provide a guardian with children of two different grades (GD-2), and a guardian with three children (GD-3) | GRD-SJ-005, GRD-TC-011, GRD-SB-045/046, GRD-SY-010–014 |
| B-7 | Provide approved teacher T-A with priced lecture, chapter, term and year options, and admin-set term windows | All purchase cases |
| B-8 | Decide how payments are funded and which account may spend (money) | GRD-SB-010–020, 053, 057 |
| B-9 | Provide the API documentation or accept characterisation-only checks — OQ-API-01 | All backend assertions |
| B-10 | Restore Figma access or send exported screenshots — OQ-UI-12 | All UI text assertions |

## 5. Recommended execution order

1. Resolve B-1 to B-4 (they change the expected results of about 40 cases).
2. Set up accounts and data (B-6, B-7).
3. Run the 33 Ready cases in section 3 (read-only first, no spending).
4. Run the subscription cases after B-5 and B-8 are decided (spending needs approval each time).
5. Run the child-side cases, then the end-to-end flows.
6. Time-dependent cases (expiry, renewal) last, after the admin gives a way to force expiry (OQ-AD-07).
