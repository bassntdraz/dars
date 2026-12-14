# Test-case review — Guardian module (180 cases)

Date: 2026-11-26. Written for: the QA lead. Scope: `guardian-subjects.md` (28), `guardian-teachers.md` (35), `guardian-subscriptions.md` (66), `guardian-child-subscription-sync.md` (39), `guardian-end-to-end-flows.md` (12). Checked by script and by reading every row.

## 1. Structure: sound

- IDs are unique; the prefixes match their files; the counts match the index.
- Every case cited in the flows exists, and every question cited exists.
- Each case has a status (Ready, Pending Decision, or Blocked) and a priority.

## 2. Problems to fix before running

### 2.1 Wrong or ambiguous labels (correctness of the test data)

| Where | Problem | Fix |
|---|---|---|
| GRD-TC-003, 004, 013 | Precondition `T1` is a screen code (Teachers/List), not an account. The data file defines only `T-A` | Read as `T-A` (RQ-06) |
| GRD-TC-014, 018, 022 | Precondition `T3` is a screen code (Teachers/Details), not an account | Read as `T-A` (RQ-06) |
| GRD-SJ-005 | Expects two children with different grades, but the existing guardian's four children are all grade 3 | Provide the second-grade child (RQ-02) |
| GRD-SB-045 | Needs GD-3 (three children); not provided | Provide GD-3 (B-6) |
| GRD-SJ-001, GRD-TC-001 | Preconditions list `C1`, but these are read-only cases that do not need a child | Keep `C1` only if the child switch is checked |

### 2.2 "Ready" cases that spend money

| ID | Why it spends | Action |
|---|---|---|
| GRD-SB-053 | Pays from a wallet and checks the new balance | Run only after approval (C-11 in required-actions) |
| GRD-SB-057 | Taps "confirm" twice; one purchase is made | Run only after approval; use the lowest-priced item |

Other "Ready" cases are read-only, or stop before payment (for example GRD-SB-042, which opens checkout but does not pay).

### 2.3 "Ready" cases that are really blocked by a question

The status says Ready, but the expected result depends on an open question:

| ID | Depends on | Note |
|---|---|---|
| GRD-SB-002 | OQ-SR-01 | "Exactly as in B1", but B1 itself conflicts (2 vs 4 options) |
| GRD-SB-035 | OQ-SR-12 | The initial-state values come from the mock; "checkout disabled" is an assumption |
| GRD-TC-022 | OQ-SR-01 | The expected modal type is listed as "per OQ-SR-01" |
| GRD-SB-013 | Teacher module | Belongs to the teacher module, not this one; move it |

Recommendation: re-label these as "Pending Decision" until the question is answered, or move them to the owning module.

### 2.4 Duplicates (the same check written more than once)

| Check | Cases |
|---|---|
| Unauthenticated redirect to login | GRD-SJ-024, GRD-TC-031, GRD-SB-098 |
| Closing checkout without paying creates nothing | GRD-TC-024, GRD-SB-056 |
| Guardian purchase appears on the child's account | GRD-SY-020, GRD-E2E-001 (step 5) |
| Child wallet unchanged after a guardian purchase | GRD-SY-063, GRD-SY-024 (overlap) |

Recommendation: keep one case per check (the unauthenticated check can be one parametrised test across the three URLs).

### 2.5 Expected results that conflict with the design

| ID | Conflict |
|---|---|
| GRD-SB-037 | "Saved amount must be 0 with 1 subject; mock shows 120": the test expects the correct value, but the design shows 120. This is a real defect candidate, correctly marked as Pending |
| GRD-SB-005 | Expects one currency (EGP), but the design shows both "ر.س" and "ج.م" (OQ-SR-13). Fine as Pending; keep it there |
| GRD-SB-006 | Expects the Home price to equal the Packages page price; the design shows 120 and 299/499. Fine as Pending |

### 2.6 Cases that cannot run as written (data or permission)

| Reason | IDs |
|---|---|
| Needs an admin action (term window, approval, time control) | GRD-SB-016, GRD-SB-075, GRD-E2E-008, GRD-SY-042, GRD-SY-043 |
| Needs the API docs (cannot assert a status code) | GRD-SB-061, GRD-SB-094, GRD-SJ-025, GRD-SB-093, GRD-SY-070 |
| Needs a route the docs do not know | GRD-SJ-028, GRD-TC-032 |
| Needs a network/timing condition | GRD-SB-058, GRD-SJ-022/023, GRD-TC-034 |

### 2.7 Coverage gaps (found while reading)

- **Existing-guardian data.** No case uses the four-child guardian that actually exists in staging (books guardian). Add one case that reads the children list and checks the count.
- **Challenge visibility.** No case checks that a guardian-bought subscription makes the child eligible for the teacher's challenges (RQ-03). Add one cross-module case.
- **Child's guardian identity.** No case checks how the child sees who paid (GRD-SY-022 is "Blocked"); add a read-only check when the design exists.
- **Concurrent purchase.** No case for two guardians buying the same item for different children at the same moment.

## 3. Summary

| Area | Result |
|---|---|
| Structure and IDs | Sound |
| Test data labels | Fix 3 teacher cases and the child/grade data (section 2.1) |
| Money-spending cases marked Ready | 2 (GRD-SB-053, 057): require approval per run |
| Status vs open questions | 4 "Ready" cases depend on open questions (section 2.3) |
| Duplicates | 4 groups (section 2.4) |
| Expected results in conflict with the design | 3 (section 2.5), all correctly Pending |
| Coverage gaps | 4 (section 2.7) |
