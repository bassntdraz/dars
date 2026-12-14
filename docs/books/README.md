# Books Feature — Analysis & Test Documentation (20Minute / DRS)

Prepared 2026-11-17 for Playwright automation. Scope: Books for **Teacher**, **Student**, **Guardian**, with **Admin** moderation where relevant. Nothing was executed on staging; no application code or existing tests were touched.

## 1. Feature overview

Books are teacher-authored study books sold in the **Store** to students (and guardians). A teacher adds a book (title, description, price, cover, 1–5 PDFs, who may buy), an admin reviews it, then it is published. Buyers choose **PDF** (download, tracked in Backpack › التنزيلات) or **printed** (address + phone, tracked in "طلباتي"), and pay by **card** or **app wallet**. Teachers watch **sales count and earnings** on the book page.

Core MVP flow (all Critical tests): `Teacher adds book → Admin approves → Student finds it (grade-filtered) → buys PDF → downloads → Teacher sees +1 sale`.

## 2. Roles in scope

| Role | Books capability | Main doc |
|---|---|---|
| Teacher | Add book, see status (under review / rejected / published), sales & earnings | `teacher-books.md` |
| Assistant | Add book PDFs only if permission "رفع كتب PDF" is on | `cross-role-workflows.md` WF-08 |
| Admin | Approve/reject books; configure PDF max size | `business-logic.md` §8 (undocumented UI) |
| Student | Browse, search, filter, buy PDF/printed, download, orders | `student-books-store.md` |
| Guardian | Browse from Home, buy for a child, subjects list | `guardian-home-books-subjects.md` |

## 3. Navigation (what each role reads)

| Role | Entry | Path |
|---|---|---|
| Teacher | (not designed/read) | Add-Book "أضف كتاب" → "نشر" → Book details (Book-Sales states) |
| Student | Bottom nav **المتجر**; Home "الكتب الأكثر مبيعًا › عرض الكل" | List → Details → "شراء" → Format modal → Checkout → Download sheet / Print sheet → Backpack › التنزيلات / طلباتي |
| Guardian | Home section "الكتب الأكثر مبيعًا" (no Store tab) | Card → Details → "شراء" → Format modal → Checkout → sheets; Home › المواد |

## 4. Files

| File | Content |
|---|---|
| `README.md` | This overview, evidence base, how to use |
| `business-logic.md` | Rules, lifecycle, access/eligibility, pricing, printed vs digital, permissions matrix, system states, edge cases |
| `teacher-books.md` | Teacher screens, fields, states, interactions |
| `student-books-store.md` | Student screens, navigation map, states, locator hints |
| `guardian-home-books-subjects.md` | Guardian Home/Books/Subjects, child dependency |
| `cross-role-workflows.md` | WF-01…WF-11 with actor, state change, next-role view, verification; visibility matrix |
| `test-cases.md` | **278 test cases** (Critical 44 · High 107 · Medium 88 · Low 39) in the requested 8-column format |
| `open-questions.md` | 61 open questions + conflicts register with the defaults I used |

## 5. Evidence base and confidence

| Layer | What was actually read | Confidence |
|---|---|---|
| Figma screens (file `s4UTkyR47NbvYolHwZN6Ia`, App page `872:28210`) | Read via screenshot: Teacher Add-Book + Book-Sales ×3; Student Home, Books, Books-02, New-Arrivals, Book-Details(+02), Format modal(+02), Checkout (-02/-05/-06), Print-Ordered, Download-Progress, Orders list/details, Backpack › Downloads; Guardian Home, Book-Details, Format modal, Subjects list. Figma text/annotation layers searched via metadata | High for what was read |
| Not read (Figma MCP limit reached) | Guardian checkout/Print-Ordered/Download-Progress, Subject Details, Children Select-Modal, No-Child Home, store Filter sheets, Insufficient-balance/Failed sheets, Wallet top-up, Teacher entry points | See OQ-04 |
| Validation sheet `Drs_Validation_Rules` | Teacher *Add Book* T-01…T-06; Student/Guardian *Buy Book* ST-01/02, GR-01/02; related Chapter/Lecture/Profile rules (via project search; full sheet not re-downloaded) | High |
| Project docs | `20MinuteProductAnalysis.pdf` (BR-04, 07, 08.1, 09, 11, T-14/15), `20Minute_QA_Sprint_Handoff.docx.pdf` (S14, S8, S9, S15), `claude/20Minute_established_findings.md`, `claude/20Minute_web_automation_decisions.md` | High |
| `.docs/` folder and application source | **Not available in this environment** (no repository is connected to the session; a search found no `.docs/` directory). Requirements were taken from the project docs above instead | – |
| Backend / API | No documentation found | None (OQ-61) |

**Important:** the three section names in the brief (06-الكتب, 009-الكتب والمتجر, 02-الرئيسيه والكتب والمواد) do not exist as named sections in the Figma file; equivalent frames were analysed instead (OQ-01).

## 6. Source codes used everywhere

| Code | Source |
|---|---|
| `SH` | Google Sheet **Drs_Validation_Rules** (source of truth per automation decision #1) |
| `FG` | Figma file `s4UTkyR47NbvYolHwZN6Ia` (frame names / node ids) |
| `PA` | `20MinuteProductAnalysis.pdf` (BR-xx, T-xx scenarios) |
| `QH` | `20Minute_QA_Sprint_Handoff.docx.pdf` (S-numbers) |
| `EF` | `claude/20Minute_established_findings.md` |
| `WD` | `claude/20Minute_web_automation_decisions.md` |
| `[CONFIRMED] [INFERRED] [CONFLICT] [GAP] [ASSUMPTION] [BLOCKED]` | Evidence tags, defined in `business-logic.md` and `test-cases.md` §0 |

## 7. Using this for Playwright (no code provided)

1. Resolve the **Decide first** list in `open-questions.md` §A, or run `[BLOCKED]`/`[GAP]` cases as *characterisation* (record, do not assert).
2. Create the accounts/data in `test-cases.md` §0.1 (unique data per run, no cleanup — WD #2/#3). Credentials and OTP method are not in any source (OQ-61).
3. Staging: `https://designforge-ui.com/DRS/ar/login` · Admin: `https://twenty.namiprotoflio.com/ar/dashboard` · API: `https://twenty.namiprotoflio.com/api`.
4. Locators: Arabic visible texts are listed in each role document ("Locator hints"); real DOM ids/test-ids must be inspected on the web build.
5. Suggested suite order: `BK-X-001` smoke → `BK-ADD` → `BK-ADM` → `BK-STB` → `BK-STP` → `BK-STD` → `BK-ORD` → `BK-GRD` → `BK-PRM`/`BK-API` → `BK-NET`/`BK-UI`.
6. Where an app behaviour differs from the sheet, log a **bug** (sheet wins) rather than editing the expected result.
7. Priority labels follow the project's MVP priority rules (Critical = blocks core Books flow).

## 8. Top risks found in the design/requirements

1. Add-Book design omits two sheet-required inputs (purchase access, subject/grade) and the per-file PDF naming.
2. Printed purchase has no address/phone UI although the sheet requires it for Student and Guardian.
3. No admin screen documented for approving books; no resubmit/edit path after rejection.
4. Grid card shows a price and "تنزيل" together — risk of unpaid downloads.
5. Currency inconsistency (EGP vs riyal/SAR) and decimal vs integer price.
6. Guardian ownership of purchases and child-scoping undefined; Guardian has no Store tab or list.
7. No loading/empty/error states designed; no refund policy; no commission rate.
