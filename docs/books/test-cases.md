# Books — Test Cases

Scope: Teacher (add book, sales/status), Admin (moderation), Student (store, purchase, download, orders), Guardian (home books, purchase), cross-role flows, permissions, API, network/error, UI/localisation.
Format: `| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |`

## 0. How to read this file

**Priority** follows the project's MVP rule: *Critical* = breaks/blocks the core Books flow (add → approve → discover → buy → access); *High* = important rule or secondary journey, core flow still works; *Medium* = functional/UX issue with workaround; *Low* = cosmetic.

**Expected-result tags**
- `[SH …]` rule from the validation sheet (`Drs_Validation_Rules`); per decision WD #1 the sheet is the source of truth, any app difference is a **bug**, not an expected-result change.
- `[FG …]` behaviour/label visible in Figma (UI text is quoted in Arabic).
- `[PA …]`/`[QH …]` product analysis / QA handoff requirement.
- `[ASSUMPTION OQ-nn]` the expected result is **my proposed behaviour** because nothing documents it — confirm in `open-questions.md` before treating a failure as a bug.
- `[BLOCKED OQ-nn]` the UI/flow is not designed; run only after the gap is closed, otherwise record "not available".
- Validation message text is only known for `Book_Title` ("عنوان الكتاب مطلوب."); elsewhere "validation error shown" means *an inline/visible error exists and nothing is saved*; exact text to be captured on first run.

**Environment (WD):** Staging `https://designforge-ui.com/DRS/ar/login`, Admin `https://twenty.namiprotoflio.com/ar/dashboard`, API base `https://twenty.namiprotoflio.com/api`. Unique data per run, no cleanup (WD #2/#3). Do not execute against staging until accounts/data are agreed.

## 0.1 Test accounts & data (placeholders to be created)

| Key | Meaning |
|---|---|
| TCH1 | Approved teacher, subject **SUBJ-A** (e.g., "الكيمياء"), teaches grade **G3** ("الثالث الثانوي") |
| TCH2 | Second approved teacher (different subject) |
| TCH-PEND | Teacher whose account is **under review** |
| ASST-ON / ASST-OFF | Assistant of TCH1 **with / without** permission "رفع كتب PDF" |
| ADM | Admin with moderation rights |
| STU-G3 | Student, grade G3, wallet ≥ 500, no subscription |
| STU-G1 | Student, grade "الأول الثانوي" |
| STU-UNI | University student |
| STU-LOW | Student, wallet balance < book price |
| STU-LECT | Student subscribed to **a lecture only** of SUBJ-A |
| STU-CHAP | Student subscribed to **≥1 chapter (باب)** of SUBJ-A |
| STU-PKG | Student with a package covering SUBJ-A |
| GRD-2 | Guardian linked to CH-G3 (grade G3) and CH-G1 (grade G1), wallet ≥ 500 |
| GRD-0 | Guardian with no linked children |
| BOOK-ALL | Published book, price 90, access = everyone, 1 PDF |
| BOOK-SUB | Published book, price 90, access = subscribers (SUBJ-A) |
| BOOK-5P | Published book with 5 PDFs |
| Files | `cover-ok.png` (≈500 KB) · `cover-2mb.png` (2,097,152 B) · `cover-2mb-plus1.png` (2,097,153 B) · `cover-bad.pdf` · `book-ok.pdf` (1 MB) · `book-limit.pdf` (= admin max) · `book-over.pdf` (max + 1 B) · `notes.docx` · `p1…p6.pdf` |

---

## 1. Teacher — Add Book form (`BK-ADD`)  · Figma `Teacher/Store/Add-Book` · SH Teacher T-01…T-06

### 1.1 Access & structure
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-001 | Add Book – structure | Form shows all designed fields | TCH1 logged in; Add-Book reachable | 1) Open "أضف كتاب" | Header "أضف كتاب" with back; fields عنوان الكتاب, وصف مختصر, سعر الكتاب (suffix ج.م), غلاف الكتاب (tile "رفع صورة الغلاف"), رفع الكتاب ك pdf (tile "رفع pdf الكتاب"); button "نشر" [FG 1127:85705] | High | TCH1 |
| BK-ADD-002 | Add Book – structure | Purchase-access control exists | As above | 1) Scroll the whole form | A required single-select "من يمكنه شراء الكتاب" with 2 options (everyone / subscribers) is present [SH T-06]. **If absent → bug (design omits it)** | High | TCH1 |
| BK-ADD-003 | Add Book – structure | Subject/grade assignment exists | As above | 1) Look for a subject/grade chooser or auto-assignment | Book is attached to a subject (sheet title "اضافه كتاب للماده"); the chooser lists only TCH1's subjects [SH Teacher T-09] [ASSUMPTION OQ-02] | High | TCH1 |
| BK-ADD-004 | Add Book – access | Entry point reachable from teacher UI | TCH1 | 1) Navigate from Teacher Home/menu to Add-Book | A visible path exists [BLOCKED OQ-03 – entry not designed] | High | TCH1 |
| BK-ADD-005 | Add Book – access | Back without changes | Form untouched | 1) Tap back chevron | Returns to previous screen, nothing created | Low | TCH1 |
| BK-ADD-006 | Add Book – access | Back with unsaved data | Fill title only | 1) Tap back | Either a discard confirmation or data discarded; no book created [ASSUMPTION OQ-37] | Low | TCH1 |

### 1.2 عنوان الكتاب – `Book_Title` (text, required, 5–150)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-010 | Title | Empty title | All other fields valid | 1) Leave title empty 2) Tap "نشر" | Not submitted; error "عنوان الكتاب مطلوب." [SH T-01] | High | TCH1 |
| BK-ADD-011 | Title | Spaces only | Others valid | 1) Type 6 spaces 2) Tap "نشر" | Rejected as empty; same error [SH T-01] | High | TCH1 |
| BK-ADD-012 | Title | 4 characters (min−1) | Others valid | 1) Enter "كتاب" (4) 2) "نشر" | Validation error (min 5); nothing saved [SH T-01] | High | TCH1 |
| BK-ADD-013 | Title | 5 characters (min) | Others valid | 1) Enter exactly 5 chars, e.g. "مبادئ" 2) "نشر" | Accepted; book created [SH T-01] | High | TCH1 |
| BK-ADD-014 | Title | 150 characters (max) | Others valid | 1) Enter exactly 150 chars 2) "نشر" | Accepted; full title stored; card/details render without breaking layout [SH T-01] | Medium | TCH1 |
| BK-ADD-015 | Title | 151 characters (max+1) | Others valid | 1) Paste 151 chars | 151st char not accepted **or** validation error; never saved with 151 [SH T-01] | Medium | TCH1 |
| BK-ADD-016 | Title | Leading/trailing spaces trimmed | Others valid | 1) Enter "  مبادئ الكيمياء  " 2) "نشر" 3) Open book details | Stored/displayed as "مبادئ الكيمياء" without extra spaces [SH T-01] | Medium | TCH1 |
| BK-ADD-017 | Title | Mixed Arabic/English/digits/spaces | Others valid | 1) Enter "Chemistry 101 كيمياء" 2) "نشر" | Accepted [SH T-01 allowed charset] | Low | TCH1 |
| BK-ADD-018 | Title | Disallowed symbols | Others valid | 1) Enter "كتاب<script>@#$" 2) "نشر" | Sheet allows only letters/numbers/spaces → rejected or sanitised; no script executes anywhere the title is rendered [SH T-01] [ASSUMPTION OQ-38: reject vs strip] | Medium | TCH1 |

### 1.3 وصف مختصر – `Book_Description` (required, 10–1000)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-020 | Description | Empty | Others valid | 1) Leave empty 2) "نشر" | Validation error; not saved [SH T-02] | High | TCH1 |
| BK-ADD-021 | Description | Spaces only | Others valid | 1) 12 spaces 2) "نشر" | Rejected as empty [SH T-02] | Medium | TCH1 |
| BK-ADD-022 | Description | 9 characters | Others valid | 1) Enter 9 chars | Validation error (min 10) [SH T-02] | Medium | TCH1 |
| BK-ADD-023 | Description | 10 characters | Others valid | 1) Enter exactly 10 chars 2) "نشر" | Accepted [SH T-02] | Medium | TCH1 |
| BK-ADD-024 | Description | 1000 characters | Others valid | 1) Enter exactly 1000 chars 2) "نشر" 3) Open details | Accepted; full text visible on details, wraps in 2+ paragraphs [SH T-02; FG 1127:86136] | Medium | TCH1 |
| BK-ADD-025 | Description | 1001 characters | Others valid | 1) Paste 1001 chars | 1001st char not accepted or validation error [SH T-02] | Medium | TCH1 |
| BK-ADD-026 | Description | Leading/trailing spaces | Others valid | 1) "   وصف كافٍ للكتاب   " 2) "نشر" | Trimmed on save [SH T-02] | Low | TCH1 |

### 1.4 سعر الكتاب – `Book_Price` (integer 1–6 digits)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-030 | Price | Empty | Others valid | 1) Leave empty 2) "نشر" | Validation error [SH T-03] | High | TCH1 |
| BK-ADD-031 | Price | Zero | Others valid | 1) Enter 0 2) "نشر" | Rejected (min 1) → **free books not allowed** [SH T-03] [CONFLICT with free-lecture rule, OQ-14] | High | TCH1 |
| BK-ADD-032 | Price | Minimum 1 | Others valid | 1) Enter 1 2) "نشر" | Accepted; displayed "1 ج.م" on cards/details [SH T-03] | Medium | TCH1 |
| BK-ADD-033 | Price | Maximum 999999 | Others valid | 1) Enter 999999 2) "نشر" 3) Open card | Accepted; displayed with thousands separator "999,999" [SH T-03; chapter-price formatting rule SH T-02 Create Chapter] [ASSUMPTION OQ-39 for books] | Medium | TCH1 |
| BK-ADD-034 | Price | 7 digits (max+1) | Others valid | 1) Enter 1000000 | Not accepted / validation error [SH T-03] | Medium | TCH1 |
| BK-ADD-035 | Price | Negative | Others valid | 1) Enter -5 | Rejected (no negatives) [SH T-03] | High | TCH1 |
| BK-ADD-036 | Price | Leading zeros | Others valid | 1) Enter 0066 2) "نشر" 3) Open details | Stored/displayed as 66 [SH T-03] | Medium | TCH1 |
| BK-ADD-037 | Price | Decimal value | Others valid | 1) Enter 12.5 | Rule says Integer → rejected (UI placeholder shows 0.00) [SH T-03] [CONFLICT OQ-13] | Medium | TCH1 |
| BK-ADD-038 | Price | Non-numeric characters | Others valid | 1) Type "abc", "1e5", "+", "-" | Only digits accepted; field stays empty/invalid [SH T-03] | Medium | TCH1 |
| BK-ADD-039 | Price | Arabic-Indic digits | Others valid | 1) Type "٥٠" | Converted to 50 or rejected consistently [ASSUMPTION OQ-40] | Low | TCH1 |
| BK-ADD-040 | Price | Currency suffix | Form open | 1) Observe price field | Suffix shows the teacher's-country currency (design shows "ج.م") [FG] [CONFLICT OQ-12] | Low | TCH1 |

### 1.5 غلاف الكتاب – `Book_Cover` (image, required, ≤2 MB)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-050 | Cover | Missing cover | Others valid | 1) Do not upload 2) "نشر" | Validation error; not saved [SH T-04] | High | TCH1 |
| BK-ADD-051 | Cover | Valid PNG ≈500 KB | Others valid | 1) Tap "رفع صورة الغلاف" 2) Select `cover-ok.png` | Thumbnail preview shown; can be replaced/removed [SH T-04] [preview behaviour ASSUMPTION OQ-41] | High | TCH1 |
| BK-ADD-052 | Cover | Exactly 2 MB | Others valid | 1) Upload `cover-2mb.png` 2) "نشر" | Accepted [SH T-04] | Medium | TCH1 |
| BK-ADD-053 | Cover | 2 MB + 1 byte | Others valid | 1) Upload `cover-2mb-plus1.png` | Rejected with a size error; nothing uploaded [SH T-04] | High | TCH1 |
| BK-ADD-054 | Cover | Wrong file type | Others valid | 1) Upload `cover-bad.pdf` / `.txt` | Rejected (images only) [SH T-04 "File/Image"] | Medium | TCH1 |
| BK-ADD-055 | Cover | JPG/JPEG accepted | Others valid | 1) Upload a .jpg and a .jpeg | Accepted (formats not listed for books; chapters use JPG/JPEG/PNG) [ASSUMPTION OQ-42] | Low | TCH1 |
| BK-ADD-056 | Cover | Replace cover | Cover already chosen | 1) Choose another image | New image replaces old; only one cover submitted | Low | TCH1 |
| BK-ADD-057 | Cover | Cover shown to buyers | Book published | 1) Student opens Store card and details | Uploaded cover displayed on card and details (no stretching) [FG] | High | TCH1, STU-G3 |

### 1.6 رفع pdf الكتاب – `Book_Files` (1–5 PDFs, admin-configured max size)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-060 | PDF | No PDF | Others valid | 1) "نشر" without PDF | Validation error [SH T-05 min 1] | High | TCH1 |
| BK-ADD-061 | PDF | One valid PDF | Others valid | 1) Upload `book-ok.pdf` | File accepted; listed with default name "book-ok" [SH T-05] [list UI ASSUMPTION OQ-43] | High | TCH1 |
| BK-ADD-062 | PDF | Five PDFs | Others valid | 1) Upload `p1…p5.pdf` | All 5 accepted, each with its own name = file name without extension [SH T-05] | Medium | TCH1 |
| BK-ADD-063 | PDF | Sixth PDF | 5 already uploaded | 1) Upload `p6.pdf` | Rejected; max 5 files [SH T-05] | Medium | TCH1 |
| BK-ADD-064 | PDF | Rename a file | 1 PDF uploaded | 1) Change its name to "الباب الأول" 2) Publish | Custom name stored and shown to buyer [SH T-05 "name independent per file"] [BLOCKED OQ-43 – no name field in design] | Medium | TCH1 |
| BK-ADD-065 | PDF | Max size is displayed | Add-Book open | 1) Look near the PDF tile | The admin-configured maximum is shown to the user [SH T-05] | Medium | TCH1 |
| BK-ADD-066 | PDF | File exactly at the limit | Admin limit = L | 1) Upload `book-limit.pdf` | Accepted [SH T-05] | Medium | TCH1, ADM |
| BK-ADD-067 | PDF | File over the limit | Admin limit = L | 1) Upload `book-over.pdf` | Rejected per file with the limit stated; other files unaffected [SH T-05] | High | TCH1 |
| BK-ADD-068 | PDF | Non-PDF file | Others valid | 1) Upload `notes.docx` | Rejected [SH T-05 "Multi File / PDF"] | Medium | TCH1 |
| BK-ADD-069 | PDF | Remove one of several files | 3 uploaded | 1) Remove #2 | Remaining 2 submitted in order | Low | TCH1 |
| BK-ADD-070 | PDF | Duplicate file name | 1 uploaded | 1) Upload another file with same name | Both kept or conflict message [ASSUMPTION OQ-44] | Low | TCH1 |
| BK-ADD-071 | PDF | Upload progress/failure | Large PDF; throttle network | 1) Upload 2) Cut network mid-upload | Progress shown; failure message with retry; publish blocked until upload completes [ASSUMPTION OQ-28] | Medium | TCH1 |
| BK-ADD-072 | PDF | Admin changes limit | ADM changes max size L→L2 | 1) ADM edits setting 2) TCH1 re-opens form | New limit shown/enforced without redeploy [SH T-05 "Dynamic"] [BLOCKED OQ-22 – setting UI unknown] | Medium | TCH1, ADM |

### 1.7 من يمكنه شراء الكتاب – `Book_Purchase_Access`
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-080 | Access option | Required selection | Others valid | 1) Leave access unselected 2) "نشر" | Validation error [SH T-06 required] [BLOCKED OQ-02 until UI exists] | High | TCH1 |
| BK-ADD-081 | Access option | Exactly one option | Control visible | 1) Choose "everyone" 2) Choose "subscribers" | Only one option selected at a time [SH T-06] | Medium | TCH1 |
| BK-ADD-082 | Access option | Persisted | Book published with "subscribers" | 1) Re-open book details (teacher) | Setting is retained/visible [ASSUMPTION OQ-45] | Medium | TCH1 |

### 1.8 Submit ("نشر")
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADD-090 | Submit | Valid book → Under review | TCH1 approved; all fields valid (title "مبادئ الكيمياء العضوية", desc ≥10, price 120, cover, 1 PDF, access = everyone) | 1) Tap "نشر" 2) Open the book | Success feedback; book detail shows badge **"جاري المراجعة"** [FG 5135:50565; PA BR-08.1] [success UI ASSUMPTION OQ-46] | Critical | TCH1 |
| BK-ADD-091 | Submit | Not visible to students before approval | BK-ADD-090 done | 1) STU-G3 opens Store, searches the title | Not listed (also absent from Home best sellers) [PA BR-08.1; QH S14] | Critical | TCH1, STU-G3 |
| BK-ADD-092 | Submit | Double tap on "نشر" | Valid form | 1) Double-click "نشر" quickly | Exactly one book created; button disabled while submitting | High | TCH1 |
| BK-ADD-093 | Submit | Multiple validation errors at once | Empty form | 1) Tap "نشر" | All required-field errors shown together; focus/scroll to first error | Medium | TCH1 |
| BK-ADD-094 | Submit | Account under review cannot add | TCH-PEND | 1) Try to open Add-Book (UI & direct URL) | Blocked until activation [PA T-03; WD] | High | TCH-PEND |
| BK-ADD-095 | Submit | Server error on submit | Valid form; force 500 | 1) "نشر" | Error message, form data preserved, no duplicate on retry [ASSUMPTION OQ-28] | Medium | TCH1 |
| BK-ADD-096 | Submit | Session expired on submit | Valid form; expire token | 1) "نشر" | Redirect to login; data loss warning or draft kept [ASSUMPTION] | Medium | TCH1 |
| BK-ADD-097 | Submit | Whitespace/RTL rendering | Title 150 chars | 1) Open Store card & details | Text wraps/truncates without overlapping price or button | Low | TCH1, STU-G3 |

---

## 2. Teacher — Book details, status & sales (`BK-TBS`) · Figma `Teacher/Store/Book-Sales` ×3

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-TBS-001 | Book details | Published book layout | TCH1 owns a published book | 1) Open the book "تفاصيل الكتاب" | Back + title; cover; title; price; description; "نظرة عامة" with cards **عدد المبيعات** and **الأرباح**; chart with months يناير…يونيو; no status banner [FG 1127:86136] | High | TCH1 |
| BK-TBS-002 | Book status | Under-review banner | Book in review | 1) Open details | Orange pill "جاري المراجعة" above the title [FG 5135:50565] | High | TCH1 |
| BK-TBS-003 | Book status | Rejected banner + reason | ADM rejected with reason R | 1) Open details | Red pill "تم الرفض" and the exact reason R in red under it [FG 5135:50687] | High | TCH1, ADM |
| BK-TBS-004 | Book status | Banner removed after approval | Under-review book approved by ADM | 1) Refresh details | No banner; book is Published | High | TCH1, ADM |
| BK-TBS-005 | Sales stats | No sales yet | Newly published book | 1) Open details | عدد المبيعات = 0, الأرباح = 0 (empty-state chart); not the mock "1,248" [ASSUMPTION OQ-47] | Medium | TCH1 |
| BK-TBS-006 | Sales stats | Count increments per purchase | BOOK-ALL, count N | 1) STU-G3 buys PDF 2) TCH1 refreshes details | عدد المبيعات = N+1 | Critical | TCH1, STU-G3 |
| BK-TBS-007 | Sales stats | Earnings equal price minus commission | Count N, price P | 1) After one sale compare الأرباح delta | Delta = P − platform commission; if commission undefined, delta = P and OQ-25 logged [ASSUMPTION OQ-25] | High | TCH1, STU-G3 |
| BK-TBS-008 | Sales stats | Printed and PDF both counted | Book with both formats | 1) Buy one PDF and one printed | Count +2 (or split by format) [ASSUMPTION OQ-48] | Medium | TCH1, STU-G3 |
| BK-TBS-009 | Sales stats | Under-review/rejected books show no sales | Books in those states | 1) Open details | Sales/earnings are 0/empty (a never-published book cannot have sales) [ASSUMPTION; FG mock shows 1,248] | Low | TCH1 |
| BK-TBS-010 | Sales stats | Chart tooltip | Book with sales | 1) Tap/hover the highlighted bar | Tooltip shows the value with the defined meaning (design shows "88%") [GAP OQ-49] | Low | TCH1 |
| BK-TBS-011 | Actions | No edit/hide/delete available | Published book | 1) Look for edit/hide/delete | Record whether any control exists; none is designed [GAP OQ-06/07] | Medium | TCH1 |
| BK-TBS-012 | Actions | Rejected book can be edited/resubmitted | Rejected book | 1) Look for "edit/resubmit" | Available per PA T-06 ("ability to edit and resubmit") [BLOCKED OQ-06] | High | TCH1 |
| BK-TBS-013 | Privacy | Another teacher cannot open the book's sales | TCH2 | 1) Open TCH1 book details URL/id | Denied / 403 / not found | High | TCH2 |
| BK-TBS-014 | Currency | Price currency on details | Published book | 1) Compare price on details vs Add-Book vs card | Same currency symbol everywhere (design mixes "ج.م" and riyal mark) [CONFLICT OQ-12] | Medium | TCH1 |
| BK-TBS-015 | Long text | Description of 1000 chars | Book with 1000-char description | 1) Open details | Fully readable; layout intact | Low | TCH1 |

---

## 3. Admin — Moderation of books (`BK-ADM`)

> The admin UI for books is not documented (OQ-22). Steps are expressed as business actions; discover the real page first.

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ADM-001 | Moderation queue | New book appears for review | Book submitted by TCH1 | 1) ADM opens the pending/review area | Book listed with title, teacher, price, cover, PDFs viewable/downloadable [PA BR-08.1] [BLOCKED OQ-22] | Critical | ADM, TCH1 |
| BK-ADM-002 | Moderation | Approve | BK-ADM-001 | 1) Approve the book | Status Published; appears in Store for eligible students; teacher banner removed [PA BR-08.1] | Critical | ADM, TCH1, STU-G3 |
| BK-ADM-003 | Moderation | Reject with reason | Pending book | 1) Reject, enter reason "يوجد خطأ في البيانات" | Status Rejected; reason visible to teacher exactly; not visible to students [FG 5135:50687] | Critical | ADM, TCH1 |
| BK-ADM-004 | Moderation | Reject without reason | Pending book | 1) Reject leaving reason empty | Reason mandatory or optional per decision [GAP OQ-50]; teacher sees generic text if optional | Medium | ADM |
| BK-ADM-005 | Moderation | Notification to teacher | Approve/reject | 1) TCH1 checks notifications | Notification delivered [PA BR-08; ASSUMPTION OQ-23] | Medium | ADM, TCH1 |
| BK-ADM-006 | Moderation | Approved book respects access setting | Book access = subscribers | 1) Approve 2) STU-NOSUB opens Store | Book visible/handled per access rule (see BK-STP-040…) | High | ADM, STU-LECT |
| BK-ADM-007 | Moderation | Teacher-selectable "no review" config | Admin dashboard setting that lets admin choose what to review (client note 13) | 1) Disable review for books 2) TCH1 publishes | Book goes live without queue [CONFLICT PA BR-08.1 vs EF note 13] [BLOCKED OQ-05] | Medium | ADM, TCH1 |
| BK-ADM-008 | Moderation | Already-approved cannot be re-approved twice | Published book | 1) Open the approved item again | Approve action unavailable/idempotent; no duplicate state | Low | ADM |
| BK-ADM-009 | Moderation | PDF viewable by admin | Pending book with 3 PDFs | 1) Open each file | All files openable with their names | Medium | ADM |
| BK-ADM-010 | Admin setting | PDF max size configurable | ADM settings | 1) Change limit 2) Add-Book as TCH1 | Limit enforced (see BK-ADD-072) [SH T-05] | Medium | ADM, TCH1 |

---

## 4. Student — Discovery: Home, Store, Search, Filters (`BK-STB`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STB-001 | Navigation | Store tab present | STU-G3 logged in | 1) Check bottom nav | Tabs: الرئيسية · المعلمين · المتجر · اشتراكاتي · حسابي [FG Books-02] | High | STU-G3 |
| BK-STB-002 | Navigation | Open Store | STU-G3 | 1) Tap "المتجر" | Books list opens with search "ابحث عن كتاب…", chips المادة and الصف, cards [FG 1959:60016/59365] | Critical | STU-G3 |
| BK-STB-003 | Home | Best-seller section | STU-G3, ≥1 published book | 1) Open Home | Section "الكتب الأكثر مبيعًا" with cards and link "عرض الكل" [FG 1889:60796] | High | STU-G3 |
| BK-STB-004 | Home | "عرض الكل" goes to Store list | As above | 1) Tap "عرض الكل" | Opens the Books list [INFERRED] | High | STU-G3 |
| BK-STB-005 | Home | Card opens details | As above | 1) Tap a card | Book details of that book | High | STU-G3 |
| BK-STB-006 | Card | Card content | Published book | 1) Inspect a card | Cover, title, price + "ج.م", teacher, grade, subject, rating where designed [FG 3 variants] | High | STU-G3 |
| BK-STB-007 | Card | "تفاصيل" opens details | List variant B | 1) Tap "تفاصيل" | Details page (header "تفاصيل الكتاب", author row, description, "شراء") [FG 1889:63839] | Critical | STU-G3 |
| BK-STB-008 | Card | "تنزيل" button on list variant A | Grid variant | 1) Tap "تنزيل" on an **unpurchased** paid book | Must not download a paid book without purchase; expected: opens purchase flow or button hidden [CONFLICT/GAP OQ-26] | Critical | STU-G3 |
| BK-STB-009 | Search | Exact title | BOOK-ALL titled "مبادئ الكيمياء العضوية" | 1) Search the full title | Book listed | High | STU-G3 |
| BK-STB-010 | Search | Partial title | Same | 1) Search "الكيمياء" | Matching books listed | High | STU-G3 |
| BK-STB-011 | Search | No result | – | 1) Search "zzzzqq" | Empty-state message [BLOCKED OQ-28 – not designed]; no crash, list empty | Medium | STU-G3 |
| BK-STB-012 | Search | Spaces only / empty | – | 1) Type spaces 2) Submit | Full list (no filtering) or no search; no error | Low | STU-G3 |
| BK-STB-013 | Search | Case/diacritics & Arabic variants | Book "مبادئ" | 1) Search "مبادى", "Mبادئ" | Behaviour consistent [ASSUMPTION OQ-51] | Low | STU-G3 |
| BK-STB-014 | Search | Special characters | – | 1) Search `%`, `<b>`, `'` | No error/injection; empty or literal match | Medium | STU-G3 |
| BK-STB-015 | Filter | Subject chip lists only the student's grade subjects | STU-G3 (grade G3) | 1) Tap "المادة" | List contains only G3 subjects; none from other grades or university [Client note `1889:63618`; PA BR-03.2; PA T-14] | Critical | STU-G3 |
| BK-STB-016 | Filter | University student sees university subjects only | STU-UNI | 1) Tap "المادة" | Only university subjects; no school subjects [PA T-15] | High | STU-UNI |
| BK-STB-017 | Filter | Apply subject | STU-G3, books in 2 subjects | 1) Select subject A | Only subject-A books; chip text "المادة: <A>" | High | STU-G3 |
| BK-STB-018 | Filter | Grade chip | Books in several grades | 1) Select "الأول الثانوي" | Only books of that grade [FG chip "الصف: الأول الثانوي"]; whether the student can pick a grade other than their own [ASSUMPTION OQ-52] | Medium | STU-G3 |
| BK-STB-019 | Filter | Subject + grade + search | Mixed data | 1) Combine filters and a query | Intersection; results update | Medium | STU-G3 |
| BK-STB-020 | Filter | Reset to "الكل" | Filter applied | 1) Choose "الكل" | Full list again | Medium | STU-G3 |
| BK-STB-021 | Sort | "وصل حديثًا" | ≥3 books with different publish dates | 1) Select sort chip | Newest first (publish/approval date) [FG New-Arrivals] [date basis ASSUMPTION OQ-20] | Medium | STU-G3 |
| BK-STB-022 | Visibility | Only published books are listed | Books in review/rejected exist | 1) Browse all pages, search their titles | None appear [PA BR-08.1] | Critical | STU-G3, TCH1 |
| BK-STB-023 | Visibility | Student of another grade | STU-G1 | 1) Open Store (no grade chip change) | Books of grade G3 not listed unless filter widened [ASSUMPTION OQ-52] | Medium | STU-G1 |
| BK-STB-024 | List | Pagination / infinite scroll | >20 books | 1) Scroll to bottom | More items load, no duplicates, no skipped items [GAP OQ-20] | Medium | STU-G3 |
| BK-STB-025 | List | Loading state | Throttled network | 1) Open Store | Skeleton/loader visible, then content [BLOCKED OQ-28] | Low | STU-G3 |
| BK-STB-026 | List | Empty store | No published books | 1) Open Store | Empty state [BLOCKED OQ-28] | Low | STU-G3 |
| BK-STB-027 | Details | Details content | Book published | 1) Open details | Cover, title, "تأليف: <teacher>" with verified tick, "<subject> · <grade>", description, "شراء" button [FG 1889:63839] | High | STU-G3 |
| BK-STB-028 | Details | Details data equals teacher input | Book from BK-ADD-090 | 1) Compare | Title/description/price/cover identical to what TCH1 entered | Critical | STU-G3, TCH1 |
| BK-STB-029 | Details | Price visible before purchase | Details open | 1) Look for price | Price displayed (design shows price only inside the cover mock) [GAP OQ-29] | High | STU-G3 |
| BK-STB-030 | Details | Back navigation preserves list state | Search + filter applied | 1) Open details 2) Back | Same filters/scroll position retained | Low | STU-G3 |
| BK-STB-031 | Details | Deleted/unavailable book via stale link | Book hidden/removed | 1) Open its old URL | "Not available" message, no crash [GAP OQ-07] | Medium | STU-G3 |
| BK-STB-032 | Header | Header widgets | Store open | 1) Check header | Name, `id:` value, bell and chat badges, avatar present | Low | STU-G3 |

---

## 5. Student — Purchase flow (`BK-STP`)

### 5.1 Format & checkout
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STP-001 | Format modal | Open from details | STU-G3 on BOOK-ALL details | 1) Tap "شراء" | Modal "اختر نوع كتابك" with X, options "نسخة مطبوعة" and "نسخة PDF", button "الاستمرار للدفع" [FG 1889:61317] | Critical | STU-G3 |
| BK-STP-002 | Format modal | Default selection | Modal open | 1) Observe | "نسخة PDF" highlighted as selected [FG]; the continue button is enabled only with a selection [ASSUMPTION OQ-53] | Medium | STU-G3 |
| BK-STP-003 | Format modal | Switch option | Modal open | 1) Tap "نسخة مطبوعة" 2) Tap "نسخة PDF" | Exactly one option selected at a time | Medium | STU-G3 |
| BK-STP-004 | Format modal | Close | Modal open | 1) Tap X | Modal closes, no order, details remain | Medium | STU-G3 |
| BK-STP-005 | Format modal | Book without a printed edition | Book with PDF only | 1) Open modal | Printed option hidden/disabled [GAP OQ-31 – Add-Book has no printed fields] | High | STU-G3 |
| BK-STP-006 | Format modal | Price per format | Book with both formats | 1) Toggle formats, continue | Checkout "المبلغ المطلوب" matches the selected format's price [GAP OQ-30] | High | STU-G3 |
| BK-STP-010 | Checkout | Open checkout | Modal → PDF → "الاستمرار للدفع" | 1) Continue | Sheet "إتمام الدفع": "دفع الكتروني" and "محفظة التطبيق" options; "المبلغ المطلوب <price> ج.م"; button "إتمام الدفع" [FG 1889:61325] | Critical | STU-G3 |
| BK-STP-011 | Checkout | Amount equals book price | Book price 120 | 1) Read amount | 120 ج.م exactly (no hidden fees unless defined) [OQ-54 shipping/fees] | Critical | STU-G3 |
| BK-STP-012 | Checkout | Close without paying | Checkout open | 1) Tap X | No charge, no purchase/order, returns to details | High | STU-G3 |
| BK-STP-013 | Checkout | Default payment method | Checkout open | 1) Observe | "دفع الكتروني" appears selected [FG]; one method at a time | Low | STU-G3 |

### 5.2 Payment outcomes (PDF)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STP-020 | Pay by wallet | Sufficient balance | STU-G3 wallet 500, BOOK-ALL 90, balance noted | 1) شراء → نسخة PDF → الاستمرار للدفع 2) Select "محفظة التطبيق" 3) "إتمام الدفع" | Wallet 500 → 410; purchase recorded; download starts (sheet "جاري تنزيل الكتاب يرجى الانتظار") [PA BR-04.1; FG S10] | Critical | STU-G3, BOOK-ALL |
| BK-STP-021 | Pay by card | Successful electronic payment | Test card accepted by gateway | 1) … select "دفع الكتروني" 2) "إتمام الدفع" 3) Complete card step | Payment success → download starts; wallet unchanged [PA BR-04.1] [BLOCKED OQ-55 – gateway UI not designed] | Critical | STU-G3 |
| BK-STP-022 | Insufficient wallet | Balance below price | STU-LOW (10 < 90) | 1) … "محفظة التطبيق" 2) "إتمام الدفع" | Insufficient-balance sheet opens, no purchase, balance unchanged [PA BR-04.2; FG `Student/Payment/Insufficient-Balance-Sheet` – contents not read] | Critical | STU-LOW |
| BK-STP-023 | Insufficient wallet | Top-up then resume | After BK-STP-022 | 1) Choose top-up 2) Complete top-up (≥ price) | Returns to the same purchase and can complete without re-selecting the book/format [PA BR-04.2/T-07] | High | STU-LOW |
| BK-STP-024 | Payment failed | Card declined | Gateway test decline | 1) Pay by card with a declined card | "Payment failed" sheet; no purchase; wallet unchanged; retry possible [FG `Student/Payment/Failed-Sheet` – name only] | High | STU-G3 |
| BK-STP-025 | Payment | Double tap on "إتمام الدفع" | Wallet sufficient | 1) Tap twice quickly | Single charge, single purchase [PA T-07 integrity] | Critical | STU-G3 |
| BK-STP-026 | Payment | Two devices simultaneously | Same student, 2 sessions | 1) Pay for same book on both | One purchase only (or second blocked as already owned) [ASSUMPTION OQ-56] | Medium | STU-G3 |
| BK-STP-027 | Payment | Network drop during payment | Throttle/offline at step | 1) Tap "إتمام الدفع" 2) Cut network | No double charge; status reconciled on return (purchased or not, never half) [ASSUMPTION OQ-28] | High | STU-G3 |
| BK-STP-028 | Payment | Processing state | Slow gateway | 1) Tap "إتمام الدفع" | Sheet dims (processing, buttons disabled) [FG Checkout-Modal-06] | Low | STU-G3 |
| BK-STP-029 | Purchase | Already-owned book | STU-G3 owns BOOK-ALL (PDF) | 1) Open the same book 2) Tap "شراء" | Prevented or warned; no double charge [GAP OQ-56] | High | STU-G3 |
| BK-STP-030 | Purchase | Teacher earns after payment | BK-STP-020 | 1) TCH1 opens book sales | Count +1 (see BK-TBS-006) | Critical | TCH1, STU-G3 |

### 5.3 Purchase-access rule (`Book_Purchase_Access`)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STP-040 | Access = everyone | Non-subscriber can buy | BOOK-ALL; STU-G3 no subscription | 1) Buy PDF | Allowed [SH T-06] | Critical | STU-G3 |
| BK-STP-041 | Access = subscribers | No subscription | BOOK-SUB; STU-G3 | 1) Open details 2) Try "شراء" | Cannot buy; message/hidden/disabled [SH T-06] [UX GAP OQ-09]; no purchase created | Critical | STU-G3 |
| BK-STP-042 | Access = subscribers | Lecture-only subscription | BOOK-SUB; STU-LECT | 1) Try "شراء" | **Blocked** — lecture-only is not enough [SH T-06 explicit] | Critical | STU-LECT |
| BK-STP-043 | Access = subscribers | Chapter subscription | BOOK-SUB; STU-CHAP | 1) Buy | Allowed [SH T-06] | Critical | STU-CHAP |
| BK-STP-044 | Access = subscribers | Chapter of a different subject | STU subscribed to a chapter of SUBJ-B; book in SUBJ-A | 1) Try to buy | Blocked (must be linked to the book's subject) [SH T-06] | High | STU-CHAP(B) |
| BK-STP-045 | Access = subscribers | Package subscriber | BOOK-SUB; STU-PKG | 1) Try to buy | Behaviour undefined → record, raise decision [GAP OQ-08] | High | STU-PKG |
| BK-STP-046 | Access = subscribers | Subscription expired | STU previously CHAP, expired | 1) Try to buy | Blocked [ASSUMPTION OQ-35] | Medium | STU-CHAP(exp) |
| BK-STP-047 | Access = subscribers | Printed copy of subscribers-only book | STU-NOSUB | 1) Try printed | Same restriction [ASSUMPTION OQ-10] | Medium | STU-G3 |
| BK-STP-048 | Access change | Teacher changes access later | Book switched everyone→subscribers [BLOCKED OQ-07] | 1) Existing buyers re-download | Existing purchases unaffected [ASSUMPTION] | Medium | TCH1, STU-G3 |

### 5.4 Printed purchase (address & phone)
| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STP-050 | Printed | Delivery data required | STU-G3; printed selected | 1) Continue to payment | Student is asked for **العنوان بالتفصيل** and **رقم هاتف المستلم** before paying [SH ST-01/02] [BLOCKED OQ-16 – no UI in design] | Critical | STU-G3 |
| BK-STP-051 | Printed address | Empty | Delivery step | 1) Leave empty 2) Continue | Required error [SH ST-01] | High | STU-G3 |
| BK-STP-052 | Printed address | 4 chars | – | 1) Enter 4 chars | Rejected (min 5) [SH ST-01] | High | STU-G3 |
| BK-STP-053 | Printed address | 5 chars | – | 1) Enter 5 chars | Accepted [SH ST-01] | High | STU-G3 |
| BK-STP-054 | Printed address | 500 chars | – | 1) Enter 500 chars | Accepted [SH ST-01] | Medium | STU-G3 |
| BK-STP-055 | Printed address | 501 chars | – | 1) Enter 501 chars | Rejected/blocked [SH ST-01] | Medium | STU-G3 |
| BK-STP-056 | Printed address | Letters, digits, punctuation | – | 1) Enter "المهندسين، الجيزة — الدور الثالث، شقة 5" | Accepted (allowed charset per SH ST-01) | Medium | STU-G3 |
| BK-STP-057 | Printed phone | Empty | – | 1) Leave empty | Required error [SH ST-02] | High | STU-G3 |
| BK-STP-058 | Printed phone | 6 digits / 7 digits | – | 1) Enter 6 then 7 digits | 6 rejected; 7 accepted (format also validated for the country) [SH ST-02] | High | STU-G3 |
| BK-STP-059 | Printed phone | 15 / 16 digits | – | 1) Enter 15 then 16 digits | 15 accepted; 16 rejected [SH ST-02] | Medium | STU-G3 |
| BK-STP-060 | Printed phone | Invalid for country | Country Egypt | 1) Enter a foreign-format number | Rejected by country validation [SH ST-02] | Medium | STU-G3 |
| BK-STP-061 | Printed | Success sheet | Valid data, payment success | 1) Complete payment | Sheet "هيصلك كتابك في أقرب وقت" [FG 1889:61374]; order appears in "طلباتي" › قيد التجهيز | Critical | STU-G3 |
| BK-STP-062 | Printed | Digital purchase does not ask for address | PDF selected | 1) Proceed to payment | No address/phone requested [QH S14 "Printed order requires shipping address"] | High | STU-G3 |
| BK-STP-063 | Printed | Address persisted on order | BK-STP-061 | 1) Open order details | Notes/address equals entered value ("التوصيل: …") [FG 2404:121711] | High | STU-G3 |
| BK-STP-064 | Printed | Shipping fee | Printed order | 1) Check amount | Fee shown if any [GAP OQ-54] | Medium | STU-G3 |
| BK-STP-065 | Printed | Stock out | Printed copies exhausted | 1) Try printed | Unavailable message [GAP OQ-18] | Medium | STU-G3 |

---

## 6. Student — Access, download & Backpack (`BK-STD`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-STD-001 | Download | Starts after payment | BK-STP-020 | 1) Observe immediately after payment | Sheet "جاري تنزيل الكتاب يرجى الانتظار" or toast "جاري تحميل الكتاب… NN%" with increasing % [FG S10/S11] | Critical | STU-G3 |
| BK-STD-002 | Download | Item in Backpack | Download finished | 1) Open Backpack › "التنزيلات" | Item with title, date, size (e.g., 9.7MB) and trash icon [FG 1889:72081] | Critical | STU-G3 |
| BK-STD-003 | Download | File integrity | Completed item | 1) Open file | Valid PDF; page count/size equals what the teacher uploaded | Critical | STU-G3, TCH1 |
| BK-STD-004 | Download | Progress state | Large PDF in progress | 1) Open "التنزيلات" | Pause icon, `x / y MB`, percentage and bar advance [FG] | High | STU-G3 |
| BK-STD-005 | Download | Pause and resume | In progress | 1) Tap pause 2) Wait 5 s 3) Resume | Progress frozen then continues from same byte | Medium | STU-G3 |
| BK-STD-006 | Download | Failure state | In progress; drop network | 1) Cut network | Item shows red "فشل التحميل" with retry icon [FG] | High | STU-G3 |
| BK-STD-007 | Download | Retry after failure | Failed item; network back | 1) Tap retry | Download completes; one item only [QH S8 "retry after interruption"] | High | STU-G3 |
| BK-STD-008 | Download | Delete completed item | Completed | 1) Tap trash 2) Confirm (if asked) | Item removed from list; purchase remains [ASSUMPTION OQ-36] | Medium | STU-G3 |
| BK-STD-009 | Download | Re-download after delete | After BK-STD-008 | 1) Find the owned book and download again | Allowed without paying again [ASSUMPTION OQ-36] | High | STU-G3 |
| BK-STD-010 | Download | Multi-PDF book | BOOK-5P purchased | 1) Open the book's files | 5 files each named per teacher; all downloadable [SH T-05; OQ-15] | High | STU-G3 |
| BK-STD-011 | Download | Not purchased → no access | STU-G3 did not buy | 1) Try to open the PDF through any route (card button, deep link) | No file delivered | Critical | STU-G3 |
| BK-STD-012 | Download | Access persists | Purchased | 1) Log out/in 2) Re-open Downloads | Item still available/linked to the account | High | STU-G3 |
| BK-STD-013 | Download | Offline open of completed file | Completed | 1) Airplane mode 2) Open file | Opens locally [ASSUMPTION OQ-57 offline rules] | Medium | STU-G3 |
| BK-STD-014 | Download | Same item twice in list | Download same book twice | 1) Start second download | Single entry updated or clear duplicate handling [ASSUMPTION] | Low | STU-G3 |
| BK-STD-015 | Download | Access after subscription expiry | Subscribers-only book bought, subscription expired | 1) Open Downloads/owned book | Access persists [ASSUMPTION OQ-35] | Medium | STU-CHAP |
| BK-STD-016 | Download | Book later deleted/hidden | Book removed by teacher/admin | 1) Open Downloads | Local copy retained; remote re-download behaviour defined [BLOCKED OQ-07] | Medium | STU-G3 |

---

## 7. Student — Orders (printed) (`BK-ORD`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-ORD-001 | Orders list | Open "طلباتي" | STU-G3 with printed order | 1) Open Orders | Title "طلباتي"; tabs قيد التجهيز (default) / تم التسليم / ملغي [FG 2404:121572] [entry path OQ-17] | High | STU-G3 |
| BK-ORD-002 | Orders list | New order in "قيد التجهيز" | BK-STP-061 | 1) Open tab قيد التجهيز | Card with order `#id`, order date, scheduled date + time, chip "قيد التجهيز", button "تتبع الشحنة" | Critical | STU-G3 |
| BK-ORD-003 | Orders list | Card identifies the book | Same | 1) Read the card | Book title/cover visible (design shows a person name/avatar instead) [CONFLICT OQ-17] | High | STU-G3 |
| BK-ORD-004 | Orders list | Delivered tab | Order marked delivered | 1) Open "تم التسليم" | Order listed there, absent from قيد التجهيز [BLOCKED OQ-18 – who changes status] | High | STU-G3 |
| BK-ORD-005 | Orders list | Cancelled tab | Order cancelled | 1) Open "ملغي" | Order listed; refund/wallet effect defined [GAP OQ-58] | Medium | STU-G3 |
| BK-ORD-006 | Orders list | Empty tab | No orders in tab | 1) Open tab | Empty state [BLOCKED OQ-28] | Low | STU-G3 |
| BK-ORD-007 | Order details | Open details | Card tapped | 1) Tap card | "تفاصيل الطلب": status chip, id, dates, طريقة الدفع (e.g., بطاقة بنكية · ماستركارد), الملاحظات (address), button "تتبع الشحنة" [FG 2404:121711] | High | STU-G3 |
| BK-ORD-008 | Order details | Payment method matches checkout | Paid by wallet / card | 1) Compare | Details show the real method used (wallet vs card) | Medium | STU-G3 |
| BK-ORD-009 | Order details | Close (X) | Details open | 1) Tap red X | Returns to list | Low | STU-G3 |
| BK-ORD-010 | Tracking | "تتبع الشحنة" | Any order | 1) Tap the button | Tracking view opens [BLOCKED OQ-18 – no tracking screen]; record current behaviour (PA BR-11.3 says tracking is missing) | Medium | STU-G3 |
| BK-ORD-011 | Orders | PDF purchases are not orders | PDF purchased | 1) Check "طلباتي" | PDF purchase absent from printed Orders (appears in Backpack) [ASSUMPTION OQ-17] | Medium | STU-G3 |
| BK-ORD-012 | Orders | Order visible only to its owner | STU-G1 | 1) Open "طلباتي" | Does not show STU-G3's orders | High | STU-G1 |

---

## 8. Guardian — Home, Books, Subjects (`BK-GRD`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-GRD-001 | Navigation | No Store tab | GRD-2 | 1) Check bottom nav | الرئيسية · الإحصائيات · الاشتراكات · حسابي only [FG 1127:63713] | Medium | GRD-2 |
| BK-GRD-002 | Home | Books section | GRD-2, published books | 1) Open Home | Section "الكتب الأكثر مبيعًا" with cards (cover, title, rating, price) and "عرض الكل" [FG] | High | GRD-2 |
| BK-GRD-003 | Home | "عرض الكل" destination | Same | 1) Tap "عرض الكل" | A books list opens [BLOCKED OQ-59 – no Guardian list frame; may reuse Student Store] | High | GRD-2 |
| BK-GRD-004 | Home | Card → details | Same | 1) Tap a book card | Details with title, rating ★, teacher, subject · grade, description, "شراء" [FG 1959:61567] | Critical | GRD-2 |
| BK-GRD-005 | Details | Parity with student | Same book | 1) Compare Guardian vs Student details | Same data; Guardian additionally shows rating (design) | Medium | GRD-2, STU-G3 |
| BK-GRD-006 | Child context | Selector chip | GRD-2 | 1) Tap the child chip on Home | Child list modal; selecting changes context [FG chip "خالد أحمد ▾"; `Guardian/Children/Select-Modal` not read] | High | GRD-2 |
| BK-GRD-007 | Child context | Books follow the selected child | CH-G3 vs CH-G1 | 1) Select CH-G3, note books 2) Select CH-G1 | Books/filters scoped to the selected child's grade [ASSUMPTION OQ-11] | High | GRD-2 |
| BK-GRD-008 | Child context | No children | GRD-0 | 1) Log in | Routed to `noChild-home` (Dashboard-New-User) [PA BR-09.1] | High | GRD-0 |
| BK-GRD-009 | Child context | Books on no-child home | GRD-0 | 1) Look for books section and try to buy | Behaviour recorded; purchase without a child blocked or allowed per decision [GAP OQ-24] | Medium | GRD-0 |
| BK-GRD-010 | Purchase | Format modal | GRD-2 on details | 1) "شراء" | Modal "اختر نوع كتابك" → options → "الاستمرار للدفع" [FG 1959:61498] | Critical | GRD-2 |
| BK-GRD-011 | Purchase | Digital via guardian wallet | GRD-2 wallet 500, BOOK-ALL | 1) Pay PDF with "محفظة التطبيق" | Guardian wallet debited; download starts; file location defined [BLOCKED OQ-33] | Critical | GRD-2 |
| BK-GRD-012 | Purchase | Digital ownership | After BK-GRD-011 | 1) Open child's Backpack, guardian's downloads | PDF available to the intended owner (guardian or child) per decision [GAP OQ-33] | High | GRD-2, CH-G3 |
| BK-GRD-013 | Purchase | Printed address required | Printed selected | 1) Continue | العنوان بالتفصيل (5–500) and رقم هاتف المستلم (7–15) requested; "delivered to the student" [SH GR-01/02] [BLOCKED OQ-16] | Critical | GRD-2 |
| BK-GRD-014 | Purchase | Address/phone boundaries | Same | 1) Try 4/5/500/501 chars and 6/7/15/16 digits | Same boundaries as student [SH GR-01/02] | High | GRD-2 |
| BK-GRD-015 | Purchase | Insufficient guardian wallet | Wallet < price | 1) Pay with wallet | Insufficient-balance sheet → top-up → resume [PA BR-04.2] | High | GRD-2 |
| BK-GRD-016 | Purchase | Subscribers-only book | BOOK-SUB; child is STU-CHAP; guardian has no subscription | 1) Guardian tries to buy | Eligibility evaluated on guardian or child per decision [GAP OQ-11] | High | GRD-2 |
| BK-GRD-017 | Purchase | Print-Ordered / Download sheets | After purchase | 1) Complete printed / PDF | Sheets "هيصلك كتابك في أقرب وقت" / "جاري تنزيل الكتاب يرجى الانتظار" [FG Guardian/Store/* – assumed same text] | Medium | GRD-2 |
| BK-GRD-018 | Subjects | List | GRD-2 | 1) Home › المواد › "عرض الكل" | Grid of subject tiles (e.g., اللغة العربية, الجبر, الكيمياء…) [FG 2159:33692]; no duplicates | Medium | GRD-2 |
| BK-GRD-019 | Subjects | Detail navigation | Same | 1) Tap a subject | Subject detail opens; books relation of the subject [GAP OQ-21] | Medium | GRD-2 |
| BK-GRD-020 | Subjects | Scoped to child grade | CH-G3 selected | 1) Open المواد | Only subjects relevant to the child's grade [ASSUMPTION OQ-11/PA BR-03.2] | Medium | GRD-2 |
| BK-GRD-021 | Permissions | Guardian cannot add books | GRD-2 | 1) Try Add-Book URL | Denied | High | GRD-2 |
| BK-GRD-022 | Permissions | Unlinked child's data not exposed | GRD-2 | 1) Try child id not linked | No data/purchase possible | High | GRD-2 |

---

## 9. Cross-role end-to-end (`BK-X`) · see `cross-role-workflows.md`

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-X-001 | WF-01 core | Publish → approve → student sees → buys PDF → downloads → teacher stats | TCH1, ADM, STU-G3 (wallet 500), unique title `QA-Book-<runId>` | 1) TCH1 adds book (price 90, access = everyone) 2) Confirm STU-G3 cannot see it 3) ADM approves 4) STU-G3 finds it in Store 5) Buys PDF with wallet 6) Opens Backpack › التنزيلات 7) TCH1 opens book sales | 2: hidden; 4: visible with identical title/price/cover/teacher; 5: wallet 500→410; 6: completed item, valid PDF; 7: عدد المبيعات +1, الأرباح updated | Critical | TCH1, ADM, STU-G3 |
| BK-X-002 | WF-02 | Reject path | TCH1, ADM | 1) TCH1 adds book 2) ADM rejects with reason "يوجد خطأ في البيانات" 3) TCH1 opens the book 4) STU-G3 searches the title | 3: badge "تم الرفض" + reason; 4: not found | Critical | TCH1, ADM, STU-G3 |
| BK-X-003 | WF-02 | Edit & resubmit after rejection | Rejected book | 1) TCH1 edits and resubmits 2) ADM approves | State goes rejected → under review → published; stale reason cleared [BLOCKED OQ-06] | High | TCH1, ADM |
| BK-X-004 | WF-04 | Subscribers-only access matrix | BOOK-SUB; STU-G3, STU-LECT, STU-CHAP, STU-PKG | 1) Each student opens the book and tries "شراء" | NOSUB: blocked; LECT: blocked; CHAP: allowed; PKG: record (OQ-08) | Critical | TCH1, ADM, 4 students |
| BK-X-005 | WF-05 | Printed purchase end-to-end | STU-G3 wallet 500; printed book | 1) Student buys printed with valid address/phone 2) Check "طلباتي" 3) Fulfilment actor marks delivered 4) Re-check tabs | Order in قيد التجهيز then تم التسليم; amount charged once; teacher stats +1 [BLOCKED OQ-16/18] | High | STU-G3, ADM |
| BK-X-006 | WF-06 | Guardian buys PDF for child | GRD-2 linked to CH-G3; BOOK-ALL | 1) Guardian buys PDF 2) Check guardian wallet 3) Check CH-G3 Backpack | Guardian wallet debited; PDF owned by the intended person [BLOCKED OQ-33] | High | GRD-2, CH-G3 |
| BK-X-007 | WF-06 | Guardian buys printed for child | Same | 1) Guardian buys printed with address "delivery to student" 2) Check CH-G3 Orders and guardian Orders | Order recorded for the right account, shows address [BLOCKED OQ-16/OQ-33] | High | GRD-2, CH-G3 |
| BK-X-008 | WF-07 | Child switch changes context | GRD-2 | 1) Select CH-G3 → note book/subject lists 2) Select CH-G1 | Lists change by grade [ASSUMPTION OQ-11] | High | GRD-2 |
| BK-X-009 | WF-08 | Assistant uploads book (permission ON) | ASST-ON of TCH1 | 1) ASST-ON adds a book 2) ADM approves 3) TCH1 opens it | Book owned by TCH1 [ASSUMPTION], under review then published | Medium | ASST-ON, TCH1, ADM |
| BK-X-010 | WF-08 | Assistant without permission | ASST-OFF | 1) Try Add-Book (UI + direct route) | Blocked [QH S15 permission boundary] | High | ASST-OFF |
| BK-X-011 | WF-09 | Download interruption | STU-G3, large PDF | 1) Start download 2) Drop network at ~50% 3) Restore and retry | "فشل التحميل" then retry completes; single purchase [QH S8] | High | STU-G3 |
| BK-X-012 | Price consistency | Price equals everywhere | Book price 120 | 1) Compare teacher details, Student list, Student details/Format modal, checkout, order details, Guardian card | All show 120 in one currency | Critical | TCH1, STU-G3, GRD-2 |
| BK-X-013 | Wallet consistency | Student vs teacher accounting | BK-X-001 | 1) Compare student debit and teacher earnings (price vs commission) | Student debit = price; teacher earnings = price − commission [OQ-25] | High | STU-G3, TCH1 |
| BK-X-014 | Concurrency | Two students buy the same book | BOOK-ALL published; STU-G3 and a second grade-G3 student, both with wallet ≥ price | 1) Both students buy the PDF 2) TCH1 refreshes sales | Count +2; each student owns an independent download; no cross-visibility of purchases | High | TCH1, 2 students |
| BK-X-015 | Category dependency | Teacher subject vs student filter | Book subject A (grade G3) | 1) STU-G1 and STU-G3 open Store | Only grade-appropriate students see the book in default list [PA BR-03.2; OQ-52] | High | STU-G1, STU-G3 |
| BK-X-016 | WF-11 | Teacher changes/hides a published book with buyers | Book with 1 buyer | 1) Hide/delete/edit price (if available) | Buyer access/order history/teacher stats follow defined policy [BLOCKED OQ-07] | Medium | TCH1, STU-G3 |
| BK-X-017 | Account state | Teacher suspended after publishing | Admin suspends TCH1 | 1) Student opens Store | Policy defined [GAP OQ-60] (listing retained or removed) | Low | ADM, STU-G3 |

---

## 10. Permissions & security (`BK-PRM`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-PRM-001 | Add Book | Student direct route | STU-G3 | 1) Navigate directly to the Add-Book route | Redirect/denied; no form | High | STU-G3 |
| BK-PRM-002 | Add Book | Guardian direct route | GRD-2 | 1) Same | Denied | High | GRD-2 |
| BK-PRM-003 | Add Book | Unauthenticated | Logged out | 1) Open Add-Book/Store URL | Redirect to `/ar/login` | High | – |
| BK-PRM-004 | Teacher sales | Student opens teacher sales route | STU-G3 | 1) Open `Book-Sales` route/id | Denied | High | STU-G3 |
| BK-PRM-005 | PDF files | Direct file URL without purchase | Paid book, STU-G3 not buyer | 1) Obtain/guess the PDF URL and open | 401/403/expired signed link; no file | Critical | STU-G3 |
| BK-PRM-006 | PDF files | File URL shared with another buyer | STU-G3 owns; STU-G1 not | 1) STU-G1 opens STU-G3's file URL | Denied | High | 2 students |
| BK-PRM-007 | Eligibility | Server-side enforcement | BOOK-SUB; STU-NOSUB | 1) Call the purchase endpoint directly (bypass UI) | Rejected server-side [SH T-06] | Critical | STU-G3 |
| BK-PRM-008 | Visibility | Under-review book by direct id | Book in review | 1) STU-G3 opens details by id | Not found / denied | High | STU-G3 |
| BK-PRM-009 | Ownership | Teacher edits another teacher's book | TCH2 | 1) Attempt edit/delete API with TCH1's book id | 403 [endpoint TBD] | High | TCH2 |
| BK-PRM-010 | Input safety | XSS in title/description | TCH1 | 1) Submit `<img src=x onerror=alert(1)>` as description | Not executed in teacher, admin, student or guardian views | High | TCH1 |
| BK-PRM-011 | Pending teacher | Under-review teacher | TCH-PEND | 1) Call add-book API | Denied until activation [PA T-03] | High | TCH-PEND |

---

## 11. API behaviour (`BK-API`) — endpoints unknown, contract-agnostic

> No API documentation exists (OQ-61). Capture real requests with browser DevTools first; fill the endpoint column in your suite. API base: `https://twenty.namiprotoflio.com/api`. Auth scheme unknown.

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-API-001 | Create book | Valid payload | TCH1 token | 1) Capture add-book request from UI 2) Replay with valid data | 2xx; response has book id and status "under review" | High | TCH1 |
| BK-API-002 | Create book | Missing required field (each of title, description, price, cover, file, access) | TCH1 | 1) Omit one field per call | 4xx with a field-level error each time | High | TCH1 |
| BK-API-003 | Create book | Boundary payloads | TCH1 | 1) Title 4/5/150/151, price 0/1/999999/1000000, 6 files | Same accept/reject as BK-ADD tests | Medium | TCH1 |
| BK-API-004 | Create book | Oversize file | TCH1; limit L | 1) Upload L+1 byte PDF | 4xx with limit message; no partial record | Medium | TCH1 |
| BK-API-005 | List books | Only published for students | STU-G3 | 1) Capture Store list request 2) Compare with DB/admin state | Response excludes review/rejected books | Critical | STU-G3 |
| BK-API-006 | List books | Filter params honored | STU-G3 | 1) Replay list with subject/grade/search/sort params | Results match; unauthorized subject param does not leak other grades | High | STU-G3 |
| BK-API-007 | Purchase | Idempotency | STU-G3 | 1) Replay the purchase request twice | One charge/one purchase; second returns same result/409 | Critical | STU-G3 |
| BK-API-008 | Purchase | Insufficient funds | STU-LOW | 1) Replay | 4xx with insufficient-balance code; no record | High | STU-LOW |
| BK-API-009 | Purchase | Eligibility | STU-NOSUB, BOOK-SUB | 1) Replay | 4xx forbidden/not-eligible | Critical | STU-G3 |
| BK-API-010 | Download | Authorised file fetch | Buyer | 1) Request file link | 2xx; content-type PDF; size equals teacher's file | High | STU-G3 |
| BK-API-011 | Orders | Printed order payload | STU-G3 | 1) Replay with address 4/5/500/501 chars and phone 6/7/15/16 digits | Boundaries enforced server-side [SH ST-01/02] | High | STU-G3 |
| BK-API-012 | Sales | Teacher stats | TCH1 | 1) Fetch sales data before/after a purchase | Count/earnings updated consistently with UI | High | TCH1 |

---

## 12. Error handling, network & states (`BK-NET`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-NET-001 | Store | Offline when opening | Network off | 1) Open "المتجر" | Offline message/retry; no blank crash [BLOCKED OQ-28] | Medium | STU-G3 |
| BK-NET-002 | Store | Server 500 on list | Force 500 | 1) Open Store | Error state with retry; no stack trace | Medium | STU-G3 |
| BK-NET-003 | Store | Timeout/slow API | Throttle | 1) Open Store | Loader shown; eventually content or timeout message | Low | STU-G3 |
| BK-NET-004 | Details | Details request fails | Force 500 | 1) Open details | Error + back works | Medium | STU-G3 |
| BK-NET-005 | Purchase | Session expires mid-purchase | Token expired at "إتمام الدفع" | 1) Pay | Redirect to login; no charge; after login return to flow or details | High | STU-G3 |
| BK-NET-006 | Purchase | Gateway timeout | Simulate timeout | 1) Pay by card | User sees pending/failed message; reconciliation without duplicate charge | High | STU-G3 |
| BK-NET-007 | Download | Storage full / permission denied | Device storage full | 1) Download | Clear error; item marked failed with retry [ASSUMPTION] | Low | STU-G3 |
| BK-NET-008 | Teacher | Upload retry after failure | Fail 1st upload | 1) Retry upload | Succeeds without duplicating files | Medium | TCH1 |
| BK-NET-009 | Orders | Orders list fails | Force 500 | 1) Open "طلباتي" | Error + retry | Low | STU-G3 |
| BK-NET-010 | Home | Books section request fails | Force 500 on books only | 1) Open Home (Student/Guardian) | Rest of Home renders; books section hidden/error, no crash | Medium | STU-G3, GRD-2 |

---

## 13. UI, RTL & localisation (`BK-UI`)

| ID | Feature | Scenario | Preconditions | Steps | Expected Result | Priority | Required Role/Data |
|---|---|---|---|---|---|---|---|
| BK-UI-001 | Currency | One currency across roles | Egypt teacher/student | 1) Inspect Add-Book suffix, cards, details, checkout, orders, Home packages | Single currency symbol; no "ر.س/SAR" for an EGP product [CONFLICT OQ-12; EF §5] | Medium | TCH1, STU-G3, GRD-2 |
| BK-UI-002 | RTL | Layout direction | Arabic UI | 1) Open every Books screen | RTL alignment, back chevron direction, numerals consistent | Low | All |
| BK-UI-003 | Price format | Thousands separator | Price 1000 | 1) View card/details/checkout | "1,000" style consistent [SH Create Chapter T-02 rule] [ASSUMPTION OQ-39] | Low | STU-G3 |
| BK-UI-004 | Numerals | Arabic vs Latin digits | Any | 1) Compare prices, dates, order ids | One consistent numeral system [PA: mixed AR/EN numerals is a known issue] | Low | STU-G3 |
| BK-UI-005 | Long text | 150-char title on card/details/orders | Long title book | 1) View each place | Truncation/wrap without overlap | Low | STU-G3 |
| BK-UI-006 | Images | Missing/invalid cover image | Broken image URL | 1) Open card | Placeholder shown, layout stable | Low | STU-G3 |
| BK-UI-007 | Dates | Date/time format | Orders | 1) Check "2026/05/12" and "2:00 مساء" | Arabic AM/PM wording; 12-hour format [SH 12-hour rule] | Low | STU-G3 |
| BK-UI-008 | Modal/sheet | Close behaviours | Format/Checkout/Print/Download sheets | 1) X, back, outside tap | Defined consistent behaviour; no stuck overlay [QH universal checklist] | Low | STU-G3 |
| BK-UI-009 | Toast | Download toast does not block UI | Download running | 1) Browse | Toast dismisses/updates; navigation works | Low | STU-G3 |
| BK-UI-010 | Duplicate design | Two list designs | Compare `Books` vs `Books-02` | 1) Check which is implemented | Implemented UI matches the approved variant (decision OQ-27) | Low | STU-G3 |

---

## 14. Coverage matrix

| Area | Roles | Test IDs |
|---|---|---|
| Add-Book form (T-01…T-06) | Teacher | BK-ADD-001…097 |
| Teacher details/sales/status | Teacher | BK-TBS-001…015 |
| Moderation | Admin, Teacher | BK-ADM-001…010 |
| Store/Home/Search/Filters | Student | BK-STB-001…032 |
| Format/checkout/payment/access/printed | Student | BK-STP-001…065 |
| Download/Backpack | Student | BK-STD-001…016 |
| Orders | Student | BK-ORD-001…012 |
| Home/Books/Subjects | Guardian | BK-GRD-001…022 |
| End-to-end flows | All | BK-X-001…017 |
| Permissions & security | All | BK-PRM-001…011 |
| API | All | BK-API-001…012 |
| Network/error states | Student, Teacher, Guardian | BK-NET-001…010 |
| UI/RTL/localisation | All | BK-UI-001…010 |

**Blocked/needs decision:** every case tagged `[BLOCKED OQ-nn]` or `[GAP …]`. Run them as *characterisation* (record real behaviour) until the decision exists.
