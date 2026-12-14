# Guardian — Test Data & Account Requirements

Prepared 2026-11-26. **Nothing below exists yet or is verified** — no credentials, OTP method (beyond WD #5), payment gateway data or catalogue were found in any source. Conventions: unique data per run, no cleanup, run log `output/state/<runId>.json` (WD). Staging web: `https://designforge-ui.com/DRS/ar/login` · Admin: `https://twenty.namiprotoflio.com/ar/dashboard`. Whether the Guardian module exists in the **web** build is unknown (OQ-TD-08).

## 1. Accounts

| Code | Role | Definition | Needed by |
|---|---|---|---|
| GD-0 | Guardian | Registered, **no linked children** (`home-noChild`) | SJ-021, TC-033, SB-090, SY-006/007 |
| GD-1 | Guardian | One accepted child C1; wallet WAL-OK | most cases |
| GD-2 | Guardian | Two children C1 (grade A) and C2 (grade B, different subject set; one of them different stage if possible) | multi-child cases |
| GD-3 | Guardian | Three children (C1..C3) for family-discount 3+ tier | SB-046, E2E-005 |
| GD-X | Guardian | Another guardian with a different child (isolation) | security cases |
| GD-PEND | Guardian | A child link request pending (not accepted) | E2E-012 |
| C1..C3 | Student children | Student accounts with known credentials (ST-C1..ST-C3) | all child-side checks |
| C-UNI | Student | University student with a university subject set | SJ-007 |
| C-ACTIVE / C-EXP / C-NONE | Child states | Active subscription / expired / none (for a given teacher+subject) | SB-025/071/076, SY-014 |
| T-A | Teacher | Approved, subject S1 grade A; ≥1 published+scheduled lecture L1 (priced), chapter CH1 (priced), term and year prices configured; rating known | teacher/subscription cases |
| T-B, T-X | Teachers | T-B teaches S2; T-X teaches only grade B | TC-012 |
| T-FREE | Teacher | Has a free lecture (price 0) | SB-012 |
| T-NEW | Teacher | Content **unapproved** | TC-027, E2E-010 |
| T-V | Teacher | Rating 4.5 with Verified threshold 4.4 | TC-015 |
| ADM | Admin | Access to approvals, term windows, packages, subscriptions | AD cases |

Credentials, phone numbers and the OTP method for every account: **missing** (OQ-TD-01 guardians, OQ-TD-02 children). Packages must be configured in admin (OQ-TD-07, OQ-AD-03); guardian-child link approval is OQ-AD-05; Home section order (packages above children) is OQ-UI-10.

## 2. Catalogue / configuration data
| Item | Detail | Status |
|---|---|---|
| Grades & stages | Grades A and B (school), one university + faculty/subjects | Unknown (OQ-TD-06) |
| Subjects | S1, S2, S-OTHER (another grade), S-NOTEACH (no teachers) | To be created/identified |
| Lecture/chapter/term/year prices | Known numeric values for T-A (e.g., L1=100) so price assertions are exact | Missing (OQ-TD-03) |
| Term windows | Admin-defined current term window | Missing (OQ-AD-02) |
| Packages | Silver/Gold/Diamond/Custom prices; tier mapping 0/20/40%; annual (−30%) vs quarterly | Missing (OQ-AD-03, OQ-SR-12/13) |
| Family discount | 12/15/20% configuration | Unknown (OQ-AD-03) |
| Content approval | All T-A content approved + scheduled | Needs ADM (OQ-AD-01) |

## 3. Payment data
| Item | Detail | Status |
|---|---|---|
| WAL-OK | Guardian wallet balance ≥ highest test price (state exact number in runs log) | Missing (top-up flow uses gateway) |
| WAL-LOW | Wallet balance < price | Missing |
| Card test data | Gateway test cards: success / decline / 3-D secure | Missing (OQ-TD-04) |
| Child wallets | Known balances to assert "unchanged" | Missing |

## 4. Subscription states needed
| State | How to obtain | Status |
|---|---|---|
| Active | Purchase | Possible once data exists |
| Expired | Time control, backdating by admin/DB, or a very short test plan | **No known way** (OQ-TD-05, OQ-AD-07) |
| Consumed (lecture watched) | Child consumes L1 | Possible |
| Pending/rejected/cancelled | Unknown if exist | Blocked |

## 5. Admin setup
Approve T-A content; define term windows; configure packages and discounts; ability to view/modify subscriptions (cancel/expire/refund); approve guardian-child link if admin-approved (PA BR-09.3). All listed in OQ-AD.

## 6. Environment & tooling
Web only (WD); Playwright runs per role with separate browser contexts (guardian, child, teacher, admin) to keep sessions isolated; API shortcuts for setup only if API docs are provided (OQ-API-07).
