# Guardian — End-to-End Flows

Prepared 2026-11-26. Flows chain the cases in `guardian-subjects.md` (GRD-SJ), `guardian-teachers.md` (GRD-TC), `guardian-subscriptions.md` (GRD-SB) and `guardian-child-subscription-sync.md` (GRD-SY). Each flow lists preconditions, steps, expected results, postconditions and the case IDs covered. E2E cases (`GRD-E2E`) at the end are the only new cases here and exist for multi-account chains not covered individually. Status as before: Ready / Pending Decision / Blocked. Evidence is limited (no Figma access, no API docs) — every unconfirmed step is flagged with its OQ.

Accounts: `GD-0/1/2/3` guardians, `C1..C3` children with child accounts `ST-C1..ST-C3`, teacher `T-A`, admin `ADM`, wallets `WAL-OK/WAL-LOW` (see `guardian-test-data-requirements.md`).

## FL-01 Login and access the child
| | |
|---|---|
| Preconditions | GD-1 exists, linked to C1 (link accepted) |
| Steps | 1. Open login → enter phone/password 2. New device → OTP (WD #5: "1" repeated, length from UI) 3. Land on Home |
| Expected | Home dashboard (not `home-noChild`); child chip shows C1; stat cards are C1's [SH GR-03, PA BR-09.1] |
| Postcondition | Guardian session active |
| Covers | GRD-SJ-001, GRD-SJ-021 (GD-0 variant), GRD-SB-090 |

## FL-02 Browse subjects → subject details
| | |
|---|---|
| Preconditions | FL-01 |
| Steps | Home → "المواد › عرض الكل" → tap subject S1 → Subject Details |
| Expected | List scoped to child (OQ-BL-01); details open with `Subject-Select` card |
| Covers | GRD-SJ-001…013, 015, 018 |

## FL-03 Browse teachers of a subject → teacher details
| | |
|---|---|
| Steps | From Subject Details continue (Teachers/Select) or Home → "معلمون مناسبون لك" → pick T-A → Teachers/Details |
| Expected | Only teachers of S1 and the child's grade (OQ-BL-13); details show stats, intro, schedule, priced options |
| Covers | GRD-SJ-013, 017; GRD-TC-001…014, 018, 029, 030 |

## FL-04 View plans
| | |
|---|---|
| Steps | Teachers/Details → CTA → Session-Type-Modal; separately Home packages → Packages / Custom-Package |
| Expected | Options per OQ-SR-01 (2 vs 4); package tiers per OQ-SR-13/14 |
| Covers | GRD-TC-022, 023; GRD-SB-001…006, 030, 035 |

## FL-05 Purchase each supported type (success)
| Type | Path | Expected | Cases |
|---|---|---|---|
| Single lecture | modal → حصة فردية → wallet | Debit P, success | GRD-SB-010, 011, 012 |
| Chapter | – | **No UI**; record | GRD-SB-014 |
| Multiple lectures | – | Not confirmed | GRD-SB-020 |
| Term | modal → خطة الفصل الدراسي | Debit, term coverage | GRD-SB-015, 016 |
| Year | modal → اشتراك سنوي | Debit, annual coverage | GRD-SB-017, 018 |
| Monthly | only QA-page variant | Blocked | GRD-SB-019 |
| Packages | silver/gold/diamond | Per tier | GRD-SB-031…034 |
| Custom | 1–5 subjects | Tiered price | GRD-SB-036…043 |
Postcondition: wallet debited once; subscription created (owner per OQ-BL-05).

## FL-06 Payment success and failure
Success: GRD-SB-010, 053, 059. Failure/guard rails: GRD-SB-054 (insufficient → top-up → back), 055 (declined), 056 (dismiss), 057 (double tap), 058 (network), 060, 061.

## FL-07 View the purchased subscription (guardian)
After FL-05: Subscriptions tab → toggle → card with title/subtitle/progress. Covers GRD-SY-001…007, 040, 041.

## FL-08 Verify in the child's account
Log in as ST-C1 → subscriptions/My courses → open purchased content. Covers GRD-SY-020…026, 063. Teacher/admin follow-ups: GRD-SY-071, 072, GRD-SB-095, 096.

## FL-09 Multiple children
GD-2: switch C1/C2 via Select-Modal; confirm lists, subscriptions page and Home stats follow the selected child. Covers GRD-SJ-005, 008, 009; GRD-TC-011; GRD-SY-010…014, 030, 031.

## FL-10 Different subscription types for different children
GD-2: buy lecture for C1 and year for C2 (and a package for C3 with GD-3); verify each child's account shows only its own and the guardian page shows both with correct child association. Covers GRD-SB-072; GRD-SY-012, 013, 014 → E2E GRD-E2E-004, 005.

## FL-11 Existing and expired subscriptions
Buy same item again (GRD-SB-071), overlapping items (073, 074), expiry boundary (075), renew (076, 077), consumed (078), cancel (080). Cross-side: GRD-SY-041…044.

## FL-12 Invalid or unavailable options
No child (GRD-SB-090), child not selected (091), unavailable option (092), unlinked child by API (093), quantities 0/6 (094), custom > 5 (039), subject not for grade (044), unapproved teacher (GRD-TC-027), unscheduled lecture (028).

## FL-13 Child lifecycle events
Add child (GRD-SY-050), remove child (051), grade change (052), family-discount tier change (053, GRD-SB-046).

## FL-14 Security and boundaries
GRD-SJ-024, 025, 028; GRD-TC-031, 032; GRD-SB-098; GRD-SY-070; GRD-E2E-009.

## FL-15 Admin dependencies
Approve teacher content (OQ-AD-01), define term windows (OQ-AD-02), configure packages/discounts (OQ-AD-03), inspect/modify subscriptions (OQ-AD-04). Covers GRD-TC-027, GRD-SB-016, 097, GRD-SY-072, GRD-E2E-010.

## E2E cases (`GRD-E2E`)

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-E2E-001 | Core flow | Guardian buys single lecture for child; child and guardian see it | GD-1, WAL-OK, C1, ST-C1, T-A with approved+scheduled L1 | 1. FL-01 2. Subjects → S1 → T-A 3. Buy L1 with wallet 4. Subscriptions page 5. Log in as ST-C1, open L1 6. Teacher dashboard | price P | Wallet −P; card on guardian page; L1 accessible to ST-C1; teacher counts +1 subscriber | Critical | Guardian, Student, Teacher, Admin (content approved) · Pending Decision (OQ-BL-05, OQ-BL-06) |
| GRD-E2E-002 | Core flow | Same with annual plan | Same | Choose اشتراك سنوي | year price | Annual coverage visible on both sides | High | Guardian, Student · Pending Decision (OQ-SR-06) |
| GRD-E2E-003 | Package | Custom package 2 subjects | GD-1, WAL-OK | Build 2-subject custom package → pay | S1,S2 | Final price per tier; both subjects accessible to child | High | Guardian, Student · Pending Decision (OQ-SR-12) |
| GRD-E2E-004 | Multi-child | Different types for two children | GD-2, WAL-OK | Select C1 → buy lecture; select C2 → buy year | C1,C2 | Each child's account has only its item; guardian page shows both with correct association | Critical | Guardian ×1, Student ×2 · Pending Decision (OQ-BL-02) |
| GRD-E2E-005 | Multi-child | Three children, family discount | GD-3 | Buy same item per child | item X | Discounts per tier; independent subscriptions | Medium | Guardian · Blocked (OQ-BL-08) |
| GRD-E2E-006 | Failure | Insufficient wallet then top-up | GD-1, WAL-LOW | Pay → insufficient → top-up → return → pay | – | Returns to same checkout; success; one subscription | High | Guardian · Blocked (OQ-SR-19) |
| GRD-E2E-007 | Failure | Card declined then wallet | GD-1 | Decline → switch to wallet | – | No subscription after decline; success after wallet | Medium | Guardian · Blocked (OQ-TD-04) |
| GRD-E2E-008 | Expiry | Expire and renew | Admin time control | Let sub expire → verify both sides → renew | – | Expired then active on both sides | High | Guardian, Student, Admin · Blocked (OQ-AD-07) |
| GRD-E2E-009 | Security | Cross-guardian isolation | GD-1, GD-2 (different children) | GD-1 tries C2 data/purchases through UI/API | – | Nothing visible/purchasable | High | Guardian ×2 · Blocked (OQ-API-03) |
| GRD-E2E-010 | Admin | Unapproved content not purchasable | T-NEW content unapproved | Search/purchase as guardian; ADM approves; retry | – | Hidden/blocked before approval; purchasable after | High | Guardian, Teacher, Admin · Blocked (OQ-AD-01) |
| GRD-E2E-011 | Child changes | Remove child with active sub | GD-1, sub for C1 | Unlink C1 | – | Defined effect on both sides | Medium | Guardian, Student · Blocked (OQ-BL-09) |
| GRD-E2E-012 | Pending link | Purchase for child whose link is pending | GD with pending request | Try purchase | – | Blocked until accepted (or recorded) | Medium | Guardian, Student · Blocked (OQ-BL-04) |

Total E2E cases: 12.
