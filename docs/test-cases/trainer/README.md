# Trainer Website — Approved Test Cases (index)

Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
Status: approved by the user. Rows are preserved verbatim. No IDs, steps, preconditions, or expected results were removed, merged, or changed.

## Counts (490 test cases total)

| File | Module / Section | Prefix | Count |
|---|---|---|---|
| 01-registration-account-activation.md | Module 1 — Registration & Account Activation | TR-REG | 14 |
| 02-courses.md | Module 2 — Courses Management | TR-CRS | 64 |
| 03-consultations.md | Module 3 — Consultations Management | TR-CON | 72 |
| 04-wallet-financial.md | Module 4 — Wallet & Financial Management | TR-WAL | 79 |
| 05-profile-account.md | Module 5 — Profile & Account Management | TR-PRO | 44 |
| 06-chat-communication.md | Module 6 — Chat & Communication | TR-CHAT | 20 |
| 07-notifications-content-requests.md | Module 7 — Notifications (TR-NOT 16) + Content Management Requests (TR-CMR 28) | TR-NOT, TR-CMR | 44 |
| 08-reviews-ratings.md | Module 8 — Reviews & Ratings | TR-RAT | 33 |
| 09-dashboard-students-performance.md | Module 9 — Dashboard (8) + Students (7) + Performance (5) | TR-DASH, TR-STU, TR-PER | 20 |
| 10-bookings-service-settings-reports.md | Module 10 — Bookings (12) + Service Settings (7) + Reports (8) | TR-BOOK, TR-SET, TR-REP | 27 |
| 11-website-access-navigation.md | Module 11 — Login & Session (9) + Navigation (8) | TR-AUTH, TR-NAV | 17 |
| 12-missing-edge-cases.md | Trainer Website — Missing Edge Cases | EDGE | 56 |

## Format notes
- Each file keeps the sheet's own module and part headers.
- The source is unquoted CSV. Commas inside a field are not escaped, so rows are kept as single lines in a `csv` block and are not split into columns. Re-export the sheet with quoted fields if column-level parsing is needed.
- Do not change expected results to match the live website. Mismatches are Bugs, per the existing rule.

## Conflicts
See [CONFLICTS.md](CONFLICTS.md) for conflicts with the existing business logic and validation docs, and for live-site differences.
