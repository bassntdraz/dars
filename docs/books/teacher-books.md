# Teacher — Books (Figma frames `Teacher/Store/*`)

> Requested label: "Section 06 – الكتب". **No section with that name exists in the Figma file** (see `open-questions.md` OQ-01). The Teacher Books screens live inside the `Teacher` section (`1127:98793`) as `Teacher/Store/Add-Book` and `Teacher/Store/Book-Sales`. This document covers exactly those frames plus the rules from the validation sheet.
> Tags: [CONFIRMED] / [INFERRED] / [CONFLICT] / [GAP] — defined in `business-logic.md`.

## 1. Screen inventory (all read via screenshot)

| # | Frame | Node ID | Purpose | Read |
|---|---|---|---|---|
| T1 | `Teacher/Store/Add-Book` | `1127:85705` | Add a new book (title "أضف كتاب") | Yes |
| T2 | `Teacher/Store/Book-Sales` (published) | `1127:86136` | Book details + sales overview | Yes |
| T3 | `Teacher/Store/Book-Sales` (under review) | `5135:50565` | Same + badge "جاري المراجعة" | Yes |
| T4 | `Teacher/Store/Book-Sales` (rejected) | `5135:50687` | Same + badge "تم الرفض" + reason | Yes |
| – | Teacher **books list / entry point** | not found | How a teacher reaches T1 and T2 | **Missing** |
| – | Teacher Home / Lessons / Settings | `1127:84549`, `1127:84663`, `1127:86213` | Possible entry points | Not read (Figma MCP limit) |
| – | `Teacher/Subject/SelectModal` | `5135:44647` (+4 copies) | Possibly used to choose the subject | Not read |
| – | Assistant permission row "رفع كتب PDF" | `Row/رفع كتب PDF` `2404:121913` | Assistant may upload book PDFs | Name only |

## 2. T1 — Add Book (`1127:85705`)

Layout (top→bottom, RTL): app header [back chevron · title "أضف كتاب"] → form → sticky footer button.

| # | Field (label) | Control / placeholder | Required | Rules (SH Teacher *Add Book*) | In Figma? |
|---|---|---|---|---|---|
| 1 | عنوان الكتاب (`Book_Title`) | Text input, placeholder "عنوان الكتاب" | Yes | 5–150 chars; no empty/spaces-only; trim leading/trailing; Arabic/English letters, numbers, spaces; error "عنوان الكتاب مطلوب." | Yes |
| 2 | وصف مختصر (`Book_Description`) | Textarea, placeholder "اكتب هنا" | Yes | 10–1000 chars; no empty/spaces-only; trim | Yes |
| 3 | سعر الكتاب (`Book_Price`) | Numeric input, placeholder "0.00", suffix "ج.م" | Yes | Integer 1–6 digits; no negatives; leading zeros ignored | Yes (decimal look → OQ-13) |
| 4 | غلاف الكتاب (`Book_Cover`) | Upload tile "رفع صورة الغلاف" | Yes | Image, **max 2 MB** (formats not stated for books) | Yes |
| 5 | رفع الكتاب ك pdf (`Book_Files`) | Upload tile "رفع pdf الكتاب" | Yes | **1–5 PDFs**; max size per file = **admin-configured, shown to user, validated per file**; each file has its own name, default = file name (e.g., `Chapter 1.pdf → "Chapter 1"`) | Yes, but only one tile; no per-file name field, no list, no size hint |
| 6 | من يمكنه شراء الكتاب (`Book_Purchase_Access`) | Single select | Yes | Choose exactly one: everyone / subscribers (≥1 chapter of the subject; lecture-only is not enough) | **No — missing from design** [CONFLICT] |
| 7 | Subject / grade the book belongs to | – | [INFERRED] required ("اضافه كتاب للماده") | Source of the subject badge + grade shown on student cards | **No — missing from design** [GAP] |
| – | Footer CTA | Primary button **"نشر"** (full width) | – | Disabled/enabled logic not designed | Yes |

Interactions & transitions
- Back chevron → previous screen (unsaved-changes prompt not designed) [GAP].
- Tap cover tile → image picker → preview/remove [not designed].
- Tap PDF tile → document picker; adding up to 5 files [list UI not designed].
- Tap **"نشر"** → validation → submit → book enters **Under review** [INFERRED]; success/error feedback and destination screen not designed [GAP].

Locator hints for Playwright (by visible text; no ids known): label `عنوان الكتاب`, `وصف مختصر`, `سعر الكتاب`, `غلاف الكتاب`, `رفع الكتاب ك pdf`; tiles `رفع صورة الغلاف`, `رفع pdf الكتاب`; button `نشر`.
> The Figma export is a mobile app design; the automation target is the **web** build (WD: staging `https://designforge-ui.com/DRS/ar/login`). Real DOM ids must be inspected at runtime.

## 3. T2/T3/T4 — Book details & sales (`Teacher/Store/Book-Sales`)

Header: back chevron + title **"تفاصيل الكتاب"**.

| Block | Content | Notes |
|---|---|---|
| Status banner (T3/T4 only) | T3: pill "جاري المراجعة" (orange). T4: pill "تم الرفض" (red) + red line with the rejection reason (design text: "يوجد خطأ في البيانات") | T2 (published) has no banner |
| Cover | Large cover image | |
| Title + price | Title (design text "سلاح التلاميذ") + price (design "120" with currency glyph) | Published book shows price "120", others same |
| Description | Two paragraphs of description | Long text must wrap |
| "نظرة عامة" | Two stat cards: **عدد المبيعات** (1,248) and **الأرباح** (1,248) | Same number in both in the mock = placeholder |
| Chart | Bar+line chart, months **يناير فبراير مارس أبريل مايو يونيو**, highlighted bar with tooltip "88%" | Meaning of 88 % and of the month axis (fixed 6 months vs rolling) [GAP] |
| Actions | **None** (no edit, hide, delete, re-submit, download-report) | [GAP] OQ-06/OQ-07 |

Observations to carry into tests
1. In T3 (under review) and T4 (rejected) the stats still show 1,248 — a book that was never published cannot have sales; expected real behaviour: 0 / empty state [ASSUMPTION].
2. Price glyph in T2–T4 is a riyal-style mark while Add-Book uses "ج.م" [CONFLICT OQ-12].
3. The rejected state has no "edit & resubmit" control [GAP] although PA T-06 requires for rejected content "a clear reason and the ability to edit and resubmit".
4. `earnings` vs `commission`: formula unknown [GAP] OQ-25.

## 4. Business logic specific to the teacher

- Teacher must be an **approved** teacher; an account under review cannot create content (PA T-03, WD) [CONFIRMED].
- Subject list available to the teacher derives from the teacher profile (college → subjects; multiple colleges → common subjects only) (SH Teacher T-08/T-09) [CONFIRMED].
- Assistant of this teacher may upload book PDFs if granted "رفع كتب PDF" (EF §1) — and the Assistant permission control is a radio (single choice) instead of checkboxes (design defect) [CONFIRMED].
- Chart/stat visibility to assistants requires the separate permission "الاطلاع على الأرباح" [CONFIRMED EF §1; applicability to books INFERRED].

## 5. Teacher-side acceptance checklist (feeds `test-cases.md`, prefix `BK-ADD`, `BK-TBS`, `BK-ADM`)

- Every Add-Book field: empty / min-1 / min / max / max+1 / spaces-only / trimming.
- Cover and PDF: size boundaries, wrong types, count 1/5/6, admin-configured size limit, default names.
- Purchase-access selection and its effect on student purchase (cross-role).
- Submission → Under-review state → admin approve/reject → teacher-visible state change.
- Sales numbers and earnings reflect purchases (cross-role).
- Negative: other teachers/students cannot open this book's sales page.

## 6. Not verified (must be confirmed before scripting)
Entry point & list of the teacher's books · exact option labels and defaults of purchase-access · subject/grade selection UI · validation message texts other than the title · success state after "نشر" · whether a rejected book can be edited · whether published books can be edited/hidden/deleted · sales/earnings formulas.
