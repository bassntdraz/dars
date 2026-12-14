# Books — Open Questions, Conflicts & Gaps

> Everything here is **unconfirmed**. Each item says what is missing/conflicting, where the evidence is, which tests depend on it, and the **default I used so tests could be written** (tagged `[ASSUMPTION OQ-nn]` in `test-cases.md`). Please answer or change the default; nothing below has been treated as a requirement.
> Priority = impact on the Books MVP flow (add → approve → discover → buy → access): **C**ritical · **H**igh · **M**edium · **L**ow.

## A. Decide first (blocks the most test cases)

| OQ | Topic | Pri |
|---|---|---|
| OQ-01 | Figma sections requested by name do not exist | C |
| OQ-02 | Add-Book design lacks purchase-access and subject/grade fields | C |
| OQ-16 | Printed-order address/phone: required by sheet, absent from design | C |
| OQ-22 | Admin screen for approving books is undocumented | C |
| OQ-05 | Is admin review mandatory for books? (two sources disagree) | H |
| OQ-08 | Do package subscriptions satisfy "subscribers" access? | H |
| OQ-11 | Guardian: does the selected child scope books and eligibility? | H |
| OQ-33 | Who owns a PDF bought by a guardian? | H |
| OQ-26 | Grid card shows price **and** "تنزيل" together | H |
| OQ-61 | No API docs / test accounts / OTP strategy | H |

## B. Sources & scope

| OQ | Question / finding | Evidence | Tests affected | Default used | Pri |
|---|---|---|---|---|---|
| OQ-01 | You asked for **"Section 06 – الكتب" (Teacher)**, **"Section 009 – الكتب والمتجر" (Student)**, **"Section 02 – الرئيسيه والكتب والمواد" (Guardian)**. The Figma file `s4UTkyR47NbvYolHwZN6Ia` (and v2 `Y0MAvArJu8RMhEfvNPPN9r`) exposes only the sections *Shared, Professional, Guardian, Teacher, Assistant, School, Student, add_Guardian, Section 1* on the App page; no node is named with those numbers/titles. Is there a newer file/link or a differently-named page? | Figma metadata of pages `872:28210`, `3211:50499`, `2542:37784` | All | I analysed every frame named `*/Store/*`, Home, Orders, Backpack/Downloads and Guardian Subjects as the equivalent | C |
| OQ-04 | The Figma MCP Starter-plan limit was reached mid-analysis. **Not read:** Guardian `Checkout-Modal`, `Print-Ordered`, `Download-Progress`; Guardian `Subjects/Details*`; `Children/Select-Modal`; `Dashboard-New-User`; Student `Filters/Subject-04`, `Sort-06`; `Payment/Insufficient-Balance-Sheet`, `Failed-Sheet`; `Wallet/Topup-*`; Teacher Home/Lessons/Settings (entry points), `Teacher/Subject/SelectModal`; the Web Desktop 1728 page. Can you re-export these (PDF/PNG) or upgrade the plan so I can finish? | Tool error "reached the Figma MCP tool call limit" | Tests tagged "not read" | Treated as gaps; text names only | H |
| OQ-03 | How does a teacher **reach** Add-Book and the list of own books? No books list/entry screen found (Home/Lessons/Settings not read). | – | BK-ADD-004 | Assumed reachable; test is characterisation | H |
| OQ-34 | QA handoff S14 lists **Student + Teacher** as in-scope roles for Store/Books; the design also gives Guardians a book flow. Is Guardian in scope? Is Admin (moderation) in scope? | QH S14 | BK-GRD-*, BK-ADM-* | Guardian and Admin included | M |
| OQ-27 | Two list designs exist: grid `Student/Store/Books` (card with "تنزيل") vs cards `Books-02`/`New-Arrivals` (card with "تفاصيل", rating). Which is final? | FG 1959:60016 vs 1959:59365 | BK-STB-006/008, BK-UI-010 | Test both labels; flag mismatch as design question | M |

## C. Teacher / Add-Book

| OQ | Question | Evidence | Tests | Default used | Pri |
|---|---|---|---|---|---|
| OQ-02 | Design has no **من يمكنه شراء الكتاب** (SH T-06, required) and no way to pick the **subject/grade** the book belongs to (sheet title "اضافه كتاب للماده"; cards show subject+grade). What are the exact option labels, default, and the subject picker? | SH T-06 vs FG 1127:85705 | BK-ADD-002/003/080-082 | Sheet is source of truth (WD #1) → absence = bug | C |
| OQ-06 | Rejected book: can the teacher edit & resubmit? (PA T-06 says yes for rejected content; no control designed) | PA T-06; FG 5135:50687 | BK-TBS-012, BK-X-003 | Yes, via edit then re-review | H |
| OQ-07 | Can a published book be edited/hidden/deleted? Effect on existing buyers and stats? (EF note 11 covers subject/chapter/lecture only; deletion locked after viewing) | EF note 11 | BK-X-016, BK-STB-031, BK-STP-048, BK-STD-016 | Not available; buyers keep access | H |
| OQ-13 | Price is **Integer** (SH T-03) but the field shows `0.00`. Are decimals allowed? | SH T-03; FG | BK-ADD-037 | Integer only | M |
| OQ-14 | Free books: SH T-03 min 1 (no free) while client note 16 shows "مجاني" for price 0 (lectures; one free lecture per subject). Are free books allowed? | SH T-03/T-14/T-15; EF note 16 | BK-ADD-031 | Not allowed | M |
| OQ-12 | Currency: "ج.م" on Add-Book/cards/checkout; riyal mark on Teacher sales and cover mock; "SAR/ر.س" on packages. Chapter rule says currency follows the teacher's country. What is the rule for books? | FG; SH Create Chapter T-02; EF §5 | BK-ADD-040, BK-TBS-014, BK-UI-001 | EGP everywhere | M |
| OQ-37 | Unsaved-changes behaviour on back from Add-Book | – | BK-ADD-006 | Silent discard | L |
| OQ-38 | Title with disallowed symbols: reject or strip? | SH T-01 | BK-ADD-018 | Reject | M |
| OQ-39 | Thousands separator for **book** prices (chapters require it) | SH Create Chapter T-02 | BK-ADD-033, BK-UI-003 | Apply the same | L |
| OQ-40 | Arabic-Indic digits in price | – | BK-ADD-039 | Normalise to Latin | L |
| OQ-41 | Cover: preview/remove/replace behaviour | – | BK-ADD-051/056 | Preview + replace | L |
| OQ-42 | Cover accepted formats (SH T-04 gives only size) | SH T-04 | BK-ADD-055 | JPG/JPEG/PNG | L |
| OQ-43 | PDF tile: design has one tile, no list, no per-file name field, no size hint, though SH T-05 requires per-file names, max 5 and showing the admin limit | SH T-05 | BK-ADD-061/064/065 | Sheet rules apply | M |
| OQ-44 | Duplicate PDF file names | – | BK-ADD-070 | Allow, suffix | L |
| OQ-45 | Is the chosen purchase access shown/editable on teacher details? | – | BK-ADD-082 | Shown | L |
| OQ-46 | What happens after "نشر" (toast? redirect to details with "جاري المراجعة")? | – | BK-ADD-090 | Redirect to details | M |
| OQ-47 | Sales stats on a never-sold/unpublished book (mock shows 1,248) | FG | BK-TBS-005/009 | 0/empty | L |
| OQ-48 | Are printed and PDF sales both counted/split? | – | BK-TBS-008 | Both counted | M |
| OQ-49 | Meaning of the "88%" tooltip and the fixed Jan–Jun axis | FG | BK-TBS-010 | Unknown | L |
| OQ-25 | Teacher **earnings** formula: platform commission rate for books? (rates unknown; 2.5% seen only for trainers) | EF §14 | BK-TBS-007, BK-X-013 | Earnings = price | H |

## D. Moderation (Admin)

| OQ | Question | Evidence | Tests | Default used | Pri |
|---|---|---|---|---|---|
| OQ-22 | Where does admin review a pending book (no books pending page among `/ar/teachers|assistants|courses|schools/pending`)? Which fields/files can the admin see? Where is the **PDF max size** setting? | WD; SH T-05 | BK-ADM-*, BK-ADD-072 | Business-level steps | C |
| OQ-05 | PA BR-08.1: *all* content incl. books is reviewed. EF note 13 (client): "not every update needs admin approval — admin chooses what to review". Which applies to books? | PA BR-08.1; EF note 13 | BK-ADM-007, BK-ADD-090 | Mandatory review (BR-08.1) | H |
| OQ-50 | Is the rejection reason mandatory? | – | BK-ADM-004 | Mandatory | M |
| OQ-23 | Notifications for books (approved/rejected/sale/order status/download done) | – | BK-ADM-005 | Teacher notified | M |
| OQ-60 | Teacher suspended/deleted after publishing: do their books stay listed? | – | BK-X-017 | Hidden | L |

## E. Access, pricing & discovery

| OQ | Question | Evidence | Tests | Default used | Pri |
|---|---|---|---|---|---|
| OQ-08 | Do **packages** (فضية 1 subject, ذهبية 2, ماسية all, مخصصة) count as "subscribed to ≥1 chapter" for subscribers-only books? | SH T-06; PA BR-07.1 | BK-STP-045, BK-X-004 | Characterise only | H |
| OQ-09 | What does a non-eligible user see — hidden card, disabled "شراء", message? | SH T-06 | BK-STP-041…047 | Visible; "شراء" blocked with message | H |
| OQ-10 | Does the subscribers-only rule also apply to printed copies? | – | BK-STP-047 | Yes | M |
| OQ-35 | Effect of subscription **expiry** on eligibility to buy and on access to already-bought books | – | BK-STP-046, BK-STD-015 | Purchases persist | M |
| OQ-19 | Definition of "الأكثر مبيعًا" (period, metric) | – | BK-STB-003 | By sales count | M |
| OQ-20 | Default ordering, page size, pagination; basis of "وصل حديثًا" (publish vs approval date) | – | BK-STB-021/024 | Newest approved first | M |
| OQ-21 | Relation of Subject pages to books (is there a "books of this subject" list)? | – | BK-GRD-019 | None | L |
| OQ-51 | Search normalisation (diacritics, hamza/ya) and scope (title only vs description/teacher) | – | BK-STB-013 | Title only, tolerant | L |
| OQ-52 | May a student browse other grades via the Grade chip? Default chip value? | FG chip "الصف: الأول الثانوي"; client note on subject filter | BK-STB-018/023, BK-X-015 | Default = own grade, other grades selectable | M |
| OQ-26 | Grid card shows **price 90 ج.م and a "تنزيل" button** — owned book? free? design inconsistency? | FG 1959:60016 | BK-STB-008 | Button must not deliver unpaid books | H |
| OQ-29 | Details screen shows price only inside the cover image mock ("20 ريال فقط"); where is the real price displayed? | FG 1889:63839 | BK-STB-029 | Price text under title | M |
| OQ-28 | No loading / empty / error / offline / upload-failure states designed ("صفر حالات نظام") | EF §14 | many | Standard behaviour expected | M |

## F. Purchase, printed orders, downloads

| OQ | Question | Evidence | Tests | Default used | Pri |
|---|---|---|---|---|---|
| OQ-16 | SH ST-01/02 & GR-01/02 require `delivery_address` (5–500) and `recipient_phone` (7–15) for **printed** purchase; no design collects them. Where/when (before payment? saved addresses?) | SH ST/GR Buy Book | BK-STP-050…065, BK-GRD-013 | Collected before payment | C |
| OQ-17 | Are `Student/Orders/*` the **book** orders? Cards show a person's avatar/name, not a book. How does a user reach "طلباتي"? | FG 2404:121572 | BK-ORD-* | Printed-book orders | H |
| OQ-18 | Order fulfilment: who updates status (قيد التجهيز → تم التسليم / ملغي)? Tracking screen after "تتبع الشحنة"? Stock/inventory? PA BR-11.3 says tracking missing | PA BR-11.3 | BK-ORD-004/010, BK-X-005 | Admin updates; tracking unknown | H |
| OQ-15 | A book may have up to 5 PDFs: how does a buyer receive them (one zip, five files)? | SH T-05 | BK-STD-010 | Five separate downloads | M |
| OQ-30 | Different prices for PDF vs printed? | – | BK-STP-006 | One price | M |
| OQ-31 | How does a teacher offer a **printed** edition (Add-Book has no such field)? | FG | BK-STP-005 | PDF-only books hide printed option | H |
| OQ-53 | Format modal: default selection and enable-state of "الاستمرار للدفع" | FG | BK-STP-002 | PDF default | L |
| OQ-54 | Shipping fee / taxes in "المبلغ المطلوب" | – | BK-STP-011/064 | None | M |
| OQ-55 | Card payment steps (gateway, 3-DS) — "not designed" | PA §1 | BK-STP-021 | Gateway test card | H |
| OQ-56 | Already-owned digital book, repeated purchase, concurrent purchase from two devices | – | BK-STP-026/029 | Block duplicate | M |
| OQ-57 | Offline access / DRM / expiry of downloaded PDFs | QH S8 | BK-STD-013 | Offline allowed | L |
| OQ-32 | UI entry point to Backpack › التنزيلات; does it also hold books (vs videos)? | FG 1889:72081 | BK-STD-002 | Contains books | M |
| OQ-36 | Delete from Backpack: does it affect the purchase? re-download free? | – | BK-STD-008/009 | Purchase kept | M |
| OQ-58 | Cancelled printed order: refund to wallet/card? (PA BR-04.5: no refund policy exists) | PA BR-04.5 | BK-ORD-005 | Unknown | M |

## G. Guardian

| OQ | Question | Evidence | Tests | Default used | Pri |
|---|---|---|---|---|---|
| OQ-11 | Does the **selected child** (Home chip) scope books, subject filter, eligibility ("subscribers") and the recipient? | FG Guardian Home | BK-GRD-007/016/020, BK-X-008 | Scope by child's grade; eligibility by child | H |
| OQ-24 | Does `noChild-home` show books? May a guardian without children buy? | PA BR-09.1 | BK-GRD-009 | Visible, purchase blocked | M |
| OQ-33 | Digital book bought by a guardian: owned by guardian or child? Guardian has no Backpack frame. Paid from the guardian's wallet only? | FG; SH GR-01 note | BK-GRD-011/012, BK-X-006 | Delivered to the child's library | H |
| OQ-59 | Guardian has no Store tab and no Books-list frame; where does "عرض الكل" go? | FG 1127:63713 | BK-GRD-003 | Opens the Student-style Books list | H |

## H. Platform / testing

| OQ | Question | Evidence | Default used | Pri |
|---|---|---|---|---|
| OQ-61 | No Postman/OpenAPI, auth scheme, endpoint list, test accounts for TCH/ADM/ASST/STU/GRD, wallet funding method, or OTP strategy in staging (OTP code is "1" repeated per WD #5, length varies 4–6) | WD | API tests are contract-agnostic; capture requests via DevTools | H |

## Conflicts register (sources that disagree)

| # | Topic | Source A | Source B |
|---|---|---|---|
| C-1 | Review of books | PA BR-08.1 all content incl. books reviewed | EF note 13 admin controls what to review |
| C-2 | Add-Book fields | SH T-01…T-06 (6 fields incl. purchase access, multi-PDF names) | FG Add-Book (4 inputs + 1 PDF tile) |
| C-3 | Price type | SH T-03 Integer | FG placeholder 0.00 |
| C-4 | Free book | SH T-03 min 1 | EF note 16 (price 0 = "مجاني") |
| C-5 | Currency | FG "ج.م" | FG riyal mark/SAR; SH "depends on teacher country" |
| C-6 | Printed delivery data | SH ST-01/02, GR-01/02 | FG: no address/phone UI |
| C-7 | Store list design | FG Books (grid, "تنزيل") | FG Books-02 (cards, "تفاصيل") |
| C-8 | Roles in scope | QH S14 Student+Teacher | FG Guardian has book flow |
| C-9 | Order tracking | PA BR-11.3 (missing) | FG `Student/Orders/*` present |
| C-10 | Requested section names | Task brief (06/009/02) | Figma has none by those names |

---

## Decisions received from the product owner (2026-11-17)

These answers replace the defaults used earlier. Tests that depended on them are now written against the decision (see `web-inspection.md` for the real screens).

| OQ | Decision | Effect on tests |
|---|---|---|
| OQ-02 Subject, grade, who can buy | The teacher reaches books from the navigation bar → **الدروس** → a **subject** → a **grade** → the **الكتب** tab. The subject and grade come from that place, **not from fields in the Add-Book form**. For the current test account the book must belong to the student's grade: Third (الصف الثالث, classroom id 3). | BK-ADD-002/003: the subject and grade are inherited from the route; verify the book is saved under the right subject and grade. The "who can buy" control exists in the dialog (see below). |
| OQ-16 Printed address and phone | When the user picks the **printed** type, a **separate screen** collects the address and phone. | BK-STP-050…065 and BK-GRD-013: inspect that screen and test its fields and validation. |
| OQ-22 Admin approval | Approval and rejection are done in the **Admin Dashboard**. The admin acts **manually**; actions are collected into one list per round and sent to the product owner. No admin session exists. | BK-ADM-*: pause only the dependent cases and continue the independent ones. |
| OQ-05 Mandatory approval | Admin approval is **mandatory** before a book is available to users. | Verify visibility before and after approval (BK-ADD-091, BK-ADM-002/003). |
| OQ-08 Packages | Packages should count as subscriptions that grant book access, but package integration is **not ready**. | Do **not** execute package-dependent cases. Mark them **Blocked / Pending Integration**, not as bugs. |
| OQ-11 Guardian and selected child | Books shown to the guardian **depend on the selected child**. | Verify that displayed books and eligibility change with the selected child. |
| OQ-33 Purchased book ownership | A book a guardian buys for the child appears in the **student's Bag → My Books** page and is accessible or downloadable according to the purchase type. | Verify the book in the student's "كتبي". |
| OQ-26 Download button | Downloading belongs in **My Books only**. The Store card must not offer a download action before purchase. | BK-STB-008: a download action on a Store card is a defect. |

Everything else stays as documented. Where a case still has no decision it is run as characterisation (the real behaviour is recorded, no pass/fail).

### Answered by inspecting the web build (no decision needed)
- OQ-01: the section names in the brief do not exist in Figma, but the web build has the three areas (teacher, student, guardian). Their routes are in `web-inspection.md`.
- OQ-03: the teacher reaches the books list as described above.
- OQ-32: the student's downloads and books live in **حقيبتي → كتبي** (`/ar/student/my-bag/books`).
- OQ-59: the guardian **has** a store (`المتجر` in the guardian navigation, `/ar/parent/store`), scoped by the selected child.
- OQ-52: the store lists books for all subjects and has the subject filter and a sort control.

### Decisions received 2026-11-17 (second batch)

| OQ | Decision | Effect on tests |
|---|---|---|
| Cover size limit | A cover of **exactly 2 MB is accepted** (the limit is inclusive). | BK-ADD-052 is a **confirmed bug**: the form blocks a 2,097,152-byte cover. |
| OQ-38 Symbols in the title | Titles legitimately need symbols such as **parentheses and the underscore**, and similar. Script or markup text must not be stored or executed. The sheet's "letters, digits and spaces only" is too narrow. | BK-ADD-018 asserts only that script/markup is not stored. New BK-ADD-019: common symbols are accepted. |
| OQ-22 PDF size limit | For now the maximum is **10 MB per file** (the admin setting screen is not available to the tests). | BK-ADD-066 (exactly 10 MB accepted) and BK-ADD-067 (10 MB + 1 byte rejected) are executable. BK-ADD-072 (admin changes the limit) stays blocked. |
| Admin round 1 (done) | Approved books 133 (everyone), 139 (subscribers only), 118 (150-character title); rejected book 115 with the reason `يوجد خطأ في البيانات`. | BK-ADM-002/003 and BK-TBS-001/003/004/012 are now executable. |

### Decisions received 2026-11-18

| OQ | Decision | Effect |
|---|---|---|
| OQ-22 PDF size limit | The admin has **no field to set the PDF size limit**. | BK-ADD-072 and BK-ADM-010 are **defects** (the setting required by SH T-05 does not exist), not blocked. BK-ADD-067 is also a defect: a PDF over the assumed 10 MB is accepted. |
| OQ-23 Notifications | The teacher **must be notified** when a book is approved or rejected. | BK-ADM-005 is a **confirmed defect** (no notification about the decided book). |
| OQ-52 Grade filter | The grade filter belongs in **كتبي** (Bag → My Books), **not in the Store**. If it is missing from My Books it is a defect. | BK-STB-018/019/023 are checked on My Books after the first purchase (the page showed only the subject filter while empty). |
