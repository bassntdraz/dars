# Automation plan — Guardian module (on hold until the decisions in required-actions-from-me.md A are answered)

Date: 2026-11-26. Written for: the QA lead and the automation owner. Plan only. Nothing has been started.

## 1. What already exists and can be reused

| Need | Existing piece | Status |
|---|---|---|
| Guardian session | `bookGuardianPage` (role `bookGuardian`, saved session `auth/.auth/bookGuardian.json`) | Exists; the guardian has four children, all grade 3 |
| Child session (linked to the guardian) | `bookStudentPage` (student 944, grade 3, linked) | Exists |
| Second child session | `chStudentBPage` (…8109, id 943, grade 3) | Exists; id 943 is one of the books guardian's four children (earlier check). Confirm the link before using it as a child case |
| Teacher session (T-A candidate) | `bookTeacherPage` (`ali`, Mathematics, grades 1–3; Chemistry, grade 3) | Exists; no priced lecture/chapter/term/year set yet |
| Login per role | `auth/setup/role.setup.js` | Reused |
| Fixtures | `roleFixture` in `fixtures/roles.fixtures.js` | Reused; add one fixture per new guardian/child |
| Skip when an account is missing | `requireRole(test, role, ids)` | Reused |
| App API with the role's token | `apiClient(page, baseUrl, landing)` in `flows/books.flow.js` | Reused (landing `parent` for guardian) |
| Guardian-side selected child | Seen as `?student_id=<id>` on `/ar/parent/store/<book>` and `parent/books?student_id=` | Reused pattern from Module 3 (books) |

## 2. What must be written (new flows, no existing helper)

| File | Purpose |
|---|---|
| `flows/guardian.flow.js` | Open Subjects, open a subject, open Teachers list and a teacher's details, open the Session-Type-Modal, open Custom-Package, select/deselect subjects, read the counter (n / 5) and totals |
| `flows/guardianSubscriptions.flow.js` | Read the subscriptions page and its cards; switch the selected child; read the child's own subscriptions (read-only) |
| `flows/guardianPayment.flow.js` | Open checkout, choose the payment method, read the summary; confirm payment only when approved (money) |

## 3. Conventions to keep (learned in the Books and Challenges work)

- **The verdict comes from the body `code`** (and from the API), not the HTTP status: validation failures return 200.
- **Never buy twice.** Each purchase case first reads the subscriptions list and skips if the item already exists for that child.
- **Money is gated.** Any case that pays is marked as spending; it runs only after the account and amount are approved in writing for that run.
- **Confirmation dialogs.** Final actions may open a second confirm dialog; the action is complete only after the dialog's own button is pressed.
- **Answer controls may be radios** (role `radio`), not buttons.
- **One test per role,** written out explicitly (Playwright rejects computed fixture names).
- **Run with `--no-deps`** after the role setup has saved the sessions.
- **Passwords only in the local `.env`;** runs log only IDs, names and amounts.
- **Regex edits with the Edit tool,** then `node --check` before running.

## 4. Execution order (matches the index's own order, with money last)

1. **Read-only, existing accounts (no spending):** the Ready cases listed in `readiness-report.md` section 3 (subjects, teachers, custom-package read-only, child read-only).
2. **Data first:** GRD-SJ-005, GRD-TC-005/007/011/015/020, GRD-SB-045/046 — run after RQ-01/02 and B-6/B-10 are answered.
3. **Plan options and pricing (read-only):** GRD-SB-001–006, 030–041 (after OQ-SR-01/12/13).
4. **Purchases (spend — approval per run):** GRD-SB-010, 015, 017, 031–033, 043, 053; then child side GRD-SY-001–007, GRD-SY-020–026.
5. **Multi-child and sync:** GRD-SJ-005, GRD-TC-011, GRD-SY-010–014, 030–031, FL-09/10 (GRD-E2E-004).
6. **Failure paths:** insufficient wallet and card decline (after OQ-SR-18/19 and the card data).
7. **Time-dependent last:** expiry, renewal, consumed (after OQ-AD-07).

## 5. Risks

| Risk | Mitigation |
|---|---|
| Expected results depend on open questions (about 88 Pending) | Run the read-only cases first; record the actual text when a question is open; do not assert it |
| Money spent by mistake | Purchases only after the approval for that run; the first purchase is a wallet payment of the lowest priced item |
| The guardian's four children all in grade 3 make grade-difference cases meaningless | Provide the second-grade child (RQ-02) before running them |
| Subscriptions created during tests affect challenge visibility (RQ-03) | Log every purchase in the run log so it can be traced |
| Staging instability (DNS errors seen earlier) | Rerun once; report as an environment issue |
| Admin must approve content before a purchase | Check the approval first; report "blocked by approval" rather than failing |
