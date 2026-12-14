# Guardian Module — Automation Index (Subjects · Teachers · Subscriptions · Child Sync)

Prepared 2026-11-26 for later Playwright automation (documentation only; nothing executed, no staging data changed). Platform: Dars / 20Minute (web staging `https://designforge-ui.com/DRS/ar/login`, admin `https://twenty.namiprotoflio.com/ar/dashboard`).

## 1. Read this first
- **Figma was not viewable** (no access) and **no API docs exist**. Guardian screens were read from frame/layer names, text layers and canvas layout; only the Subjects list was ever read visually. UI assertions are therefore *Pending Decision* until OQ-UI-12 is resolved.
- **Subscription types verification:** single lecture ✔ (design + sheet) · term ✔ (design) · year ✔ (design) · chapter ◐ (price rule exists, **no guardian purchase UI**) · multiple lectures ✘ (no evidence) · monthly ? (only in QA-page frame) · packages silver/gold/diamond ✔ · custom 1–5 subjects ✔ · family discount (Children list) ✔ text only. Details: `guardian-subscriptions.md` §2.
- **Child ↔ guardian subscription relationship is undocumented**; the chain is traced hop by hop with every gap flagged in `guardian-child-subscription-sync.md`.

## 2. File map
| File | Content |
|---|---|
| `guardian-subjects.md` | Screens, navigation, rules, 28 cases (`GRD-SJ`) |
| `guardian-teachers.md` | Teacher browsing/details/selection vs subscribing, 35 cases (`GRD-TC`) |
| `guardian-subscriptions.md` | Type verification matrix, per-type spec, purchase flow, lifecycle, 66 cases (`GRD-SB`) |
| `guardian-child-subscription-sync.md` | Purchase → guardian/child/teacher/admin trace, 39 cases (`GRD-SY`) |
| `guardian-end-to-end-flows.md` | FL-01…FL-15 and 12 E2E cases (`GRD-E2E`) |
| `guardian-test-data-requirements.md` | Accounts, children, catalogue, payment, admin setup |
| `guardian-open-questions.md` | 71 questions in six categories (★ = decide first) |
| `guardian-automation-index.md` | This index |

## 3. Module map and dependencies
```
Admin (approve content, term windows, packages) ─┐
Teacher (lectures/chapters/prices, scheduled) ───┤
Guardian login ─▶ child link/select ─▶ Subjects ─▶ Teachers ─▶ Plan modal / Packages ─▶ Checkout (wallet|card) ─▶ Success
                                                                           │
                       Guardian Subscriptions page ◀────────────────────────┤──▶ Child account (access, notifications)
                                                                           └──▶ Teacher/Admin views, Wallet transactions
```
Wallet and payment must work before any purchase case (PA: wallet S5 before subscriptions S6/S7).

## 4. Test case index (180 cases)
| Prefix | File | Cases | Critical | High | Medium | Low | Ready | Pending Decision | Blocked |
|---|---|---|---|---|---|---|---|---|---|
| GRD-SJ | subjects | 28 | 1 | 12 | 9 | 6 | 5 | 15 | 8 |
| GRD-TC | teachers | 35 | 4 | 11 | 13 | 7 | 12 | 19 | 4 |
| GRD-SB | subscriptions | 66 | 5 | 32 | 26 | 3 | 11 | 31 | 24 |
| GRD-SY | child sync | 39 | 5 | 18 | 14 | 2 | 3 | 19 | 17 |
| GRD-E2E | flows | 12 | 2 | 6 | 4 | 0 | 0 | 4 | 8 |
| **Total** | | **180** | **17** | **79** | **66** | **18** | **31** | **88** | **61** |

Coverage by type: functional, negative (no child, unavailable option, duplicates, expired, declined payment, unauthorised child), boundary (custom 0/5/6 subjects, free lecture, expiry day, one vs many children), UI/state, cross-role (child, teacher, admin).

## 5. Suggested execution order
1. Resolve ★ questions (`guardian-open-questions.md`), obtain accounts/data (`guardian-test-data-requirements.md`), have admin approve T-A content (OQ-AD-01).
2. `GRD-SJ` (no spending) → `GRD-TC` → `GRD-SB` 001–006, 030, 035–045 (read-only pricing) → purchase cases `GRD-SB-010…` → `GRD-SY` → `GRD-E2E`.
3. Time-dependent cases (expiry, renewal) last (OQ-AD-07).
4. Data per run unique, no cleanup, log in `output/state/<runId>.json` (WD). Differences from the validation sheet = Bug.
