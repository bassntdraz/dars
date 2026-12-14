# Trainer Test Cases — Conflicts

Compared against: `.docs/00`–`07` (existing business logic and validation docs). Live-site observations come from this session (2026-11-08 to 11-09) and are listed separately. Per your instruction, no expected result was changed.

## A. Conflicts with existing documentation

| # | Test case(s) | Sheet says | Existing doc says | Source doc |
|---|---|---|---|---|
| A-01 | TR-CRS-014 | Specialty is **required**. | Course step 2: specialty is **optional** (التخصص اختياري). | `03` §3.2 (Figma analysis, S8) |
| A-02 | TR-CRS-021, TR-CON-010 | Price `0` is **invalid** (positive integers only). | Client note 16: price `0` shows as "free" to the student. | `04` §4 (S3 note 16) |
| A-03 | TR-CRS-029, TR-CRS-030, TR-CRS-038, TR-CRS-039, TR-CRS-040, TR-CRS-041 | Trainer can edit or delete **Pending/Rejected** courses and lectures **directly, with no admin approval**. | Editing, hiding, or deleting a course or lecture is a **request reviewed by admin**. No exception for Pending or Rejected items is documented. | `03` §3.2 |
| A-04 | TR-REG-002 | Mandatory fields include **city**. | Trainer validation table lists only image, name, country, governorate (Tr-01…Tr-04). City is not listed. | `04` §2 |
| A-05 | TR-REG-006, TR-REG-008 | Certificates: **max 5 MB per file**. | Figma analysis also says 5 MB per certificate file. Conflicts with the live site (see B-01). | `04` §3 |
| A-06 | TR-CRS-007 vs TR-CRS-033 | TR-CRS-007 fixes the video limit at **MP4/MOV up to 50 MB and 2 minutes**. TR-CRS-033 says limits are **"admin-configured"**. | `04` §3 lists the course video limit as unclear (`5MP`). Admin-configured limits are not defined. | `04` §3 |
| A-07 | TR-CRS-024, TR-CRS-025 | Declared lecture count is a cap, and a course can be submitted with fewer lectures than declared. | Not defined in any doc. | — (undocumented) |
| A-08 | TR-CRS-032 … TR-CRS-035 | Lectures use **Bunny IDs** as an alternative to upload. | Video provider and DRM are marked `[M]`. | `01` §3, `06` §5 |
| A-09 | TR-WAL-037, TR-WAL-038 | Withdrawals are allowed only in the **last week of the month**. | Withdrawal limits and periods are marked `[M]`. | `03` §7 |
| A-10 | TR-WAL-041 | Admin sets a **minimum withdrawal amount**. | Not defined; withdrawal limits are `[M]`. | `03` §7 |
| A-11 | TR-WAL-009 … TR-WAL-013, TR-WAL-077, TR-SET-002, TR-SET-003 | Commission is "**configured by admin**" (no value stated). | Commission is 2.5% in S8 but "unknown" in S3 §14 (conflict C-10 is still open). | `07` C-10 |
| A-12 | TR-PRO-030, TR-PRO-037 | Deleting an account with a positive wallet balance makes the balance **unrecoverable**. Pending withdrawal follows an **undefined** policy. | Account deletion has no defined path: "لا مسار موجود" (`03` §3.6). | `03` §3.6 |
| A-13 | TR-REG-002, TR-REG-004 | Location is country → governorate → **city**. | Docs model country → governorate only (Tr-03, Tr-04). | `04` §2 |
| A-14 | TR-CON-047 … TR-CON-049 | Early-start lead time is **admin-configured**. | Admin controls live-join lead time (S6). A consultation-specific rule is not documented. | `01` §5, `03` §5 |
| A-15 | TR-CON-053 … TR-CON-055, TR-WAL-060 | Fines apply **even when the balance goes negative**, and activities are suspended until payment. | Consistent with `03` §3.7 ("مبلغ مستحق ← إيقاف النشاط"). Fine amount is `[M]`. | `03` §3.7 |
| A-16 | TR-CON-057, TR-CON-058, TR-CON-071 | No-show outcomes require **admin decision**. | Not defined in docs. | — (undocumented) |
| A-17 | TR-CHAT-019 | A closed conversation can be reopened **at any time**. | Chat lock/unlock rules are `[M]` in `03` §3.5. | `03` §3.5 |
| A-18 | TR-RAT-025 … TR-RAT-028 | Duplicate rating is "prevented or handled per policy" (no policy stated). | Rating rules for trainers are not documented. Verified threshold 4.4 applies to teachers only. | `05` §E, `03` §3 |
| A-19 | TR-PRO-028 … TR-PRO-031, TR-PRO-037 | Deletion is **complete at once**: the trainer can no longer access the account, and the balance and booking rules apply on deletion. | Live delete confirmation says deletion is **scheduled and removed permanently after 30 days**, and the trainer is **logged out now**. Financial and booking rules on deletion are not defined in the source. | Live confirmation text (2026-11-09). Decision needed (BA). |

## B. Live-site observations that differ from the sheet

These come from the live staging site. They are not changes to the expected results. They are mismatches to raise as Bugs or to resolve with the BA. The sheet itself is the reference.

| # | Test case(s) | Sheet | Live site (observed) |
|---|---|---|---|
| B-01 | TR-REG-006, TR-REG-008 | Certificates: PDF/JPG/PNG, **max 5 MB per file**. | Certificates: JPG/JPEG/PNG/PDF, **max 2 MB per file**, 1–5 files. |
| B-02 | TR-REG-005 | CV: PDF and DOC. | CV: PDF, DOC, DOCX, **max 5 MB**. The sheet does not list DOCX. |
| B-03 | TR-REG-001 | Introduction video: no format or size stated. | Introduction video: MP4 or MOV, **max 50 MB, 2 minutes**. |
| B-04 | TR-REG-008 | Document size rule (5 MB) is written for all documents. | The video field's limit is 50 MB, so the sheet's general rule does not match the live video field. |
| B-05 | TR-WAL-036 | A trainer with no bank account is directed to Settings → Bank Accounts when selecting Withdraw. | Live: "سحب رصيد" opens the amount dialog and does not redirect (zero balance, no bank account). **Bug candidate, NOT confirmed**: the expectation comes from the sheet only and must be checked against the source requirements. |

## C. Expected results that are not verifiable as written

These are in the sheet. I have not changed them, but they need a decision before automation.

- **Conditional expected results:** TR-CON-017 ("5 minutes is accepted if supported by the live provider"), TR-CMR-008 ("if the option is available"), TR-RAT-008 ("if allowed").
- **Expected results pointing to an unspecified rule:** TR-CRS-060 ("follows the confirmed draft-saving behavior"), TR-CON-036 ("according to the applicable workflow"), TR-CON-051 ("according to the defined flow"), TR-PRO-031, TR-PRO-037, TR-STU-005 ("without missing or duplicating records"), and most `TR-DASH-*` and `TR-PER-*` rows ("according to applicable counting rules").
- **Near-duplicate cases (not conflicts):** TR-CON-038 and TR-CON-067 (both involve a hidden consultation). TR-CON-044 and TR-BOOK-003 (booking status views). You may want to merge these later. The sheet asks that nothing be merged yet.

## D. ID check
- No duplicate IDs across the 490 rows (checked with a script).
- `EDGE-001` to `EDGE-056` use a different prefix from the existing `E-01…E-12` edge cases in `05`. No collision.
- Trainer IDs (`TR-*`) are separate from the existing `T-01…T-17` product scenarios in `05`. No collision.
