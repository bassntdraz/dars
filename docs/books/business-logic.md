# Books — Business Logic & Lifecycle

> Evidence tags: **[CONFIRMED]** = written in a requirements source (validation sheet / client note / project decision) or visibly designed in Figma · **[INFERRED]** = derived from screens or marked "مستنتجة" in the product analysis · **[CONFLICT]** = two sources disagree · **[GAP]** = nothing documents it · **[ASSUMPTION]** = needed to write a test, must be confirmed (see `open-questions.md`).
> Source codes are listed in `README.md` §6. Figma node IDs refer to file `s4UTkyR47NbvYolHwZN6Ia` (App page `872:28210`).

---

## 1. What a "Book" is

| Attribute | Rule | Tag | Source |
|---|---|---|---|
| Owner | A teacher (and an assistant who holds the "رفع كتب PDF" permission) adds a book **to a subject** ("اضافه كتاب للماده") | [CONFIRMED] | SH Teacher *Add Book*; EF §1 |
| Formats | Two purchase formats: **PDF (digital, downloadable)** and **printed (shipped)** | [INFERRED] | PA BR-11.1; FG `Student/Store/Book-Format-Modal` |
| Core data | Title, short description, price, cover image, 1–5 PDF files, purchase-access level | [CONFIRMED] | SH Teacher T-01…T-06 |
| Display data on cards | Cover, subject badge, title, price (ج.م), author/teacher name, grade, rating (★) | [CONFIRMED-FIGMA] | FG `Student/Store/Books`, `Books-02`, `New-Arrivals` |
| Author line on details | "تأليف: <teacher name>" + verified tick + "<subject> · <grade>" | [CONFIRMED-FIGMA] | FG `Student/Store/Book-Details` |
| Currency | Price shown in **ج.م** on Add-Book/cards/checkout. Cover mock and Teacher sales screen show a Saudi riyal mark. Sheet rule for chapters: "currency depends on the teacher's country" | [CONFLICT] | FG vs SH Chapter T-02 → OQ-12 |

## 2. Book lifecycle (moderation axis)

PA BR-08.1: every teacher-created content item **including books** passes admin review before publication [CONFIRMED]. EF §10 defines the general content state machine `draft → uploading → under review → published | rejected(+reason)`. EF note 13 (client) says "not every update needs admin approval — the admin decides from the dashboard what to review" [CONFLICT with BR-08.1, flagged not replaced → OQ-05].

Book states actually **designed** (Teacher/Store/Book-Sales ×3):

| State | Teacher sees | Source | Tag |
|---|---|---|---|
| Published | Details page, no badge, sales stats | FG `1127:86136` | [CONFIRMED-FIGMA] |
| Under review | Badge **"جاري المراجعة"** (orange) above title | FG `5135:50565` | [CONFIRMED-FIGMA] |
| Rejected | Badge **"تم الرفض"** (red) + red reason line (placeholder "يوجد خطأ في البيانات") | FG `5135:50687` | [CONFIRMED-FIGMA] |

State transitions (what the tests assume):

| From | Event | To | Tag |
|---|---|---|---|
| (none) | Teacher taps **"نشر"** on valid Add-Book form | Under review | [INFERRED] (button label is "نشر" but PA BR-08.1 requires review first) |
| Under review | Admin approves | Published (visible in Store) | [INFERRED] (admin UI for books not found, see §8) |
| Under review | Admin rejects with reason | Rejected + reason shown to teacher | [INFERRED] |
| Rejected | Teacher edits & resubmits | Under review | [GAP] – no edit/resubmit control designed → OQ-06 |
| Published | Teacher edits / hides / deletes | – | [GAP] – no control designed; EF note 11 covers subject/chapter/lecture only → OQ-07 |

**Visibility rule (derived):** a book is listed/purchasable by students & guardians **only when Published**. Under-review and rejected books must be invisible in Store, Home "الكتب الأكثر مبيعًا", search and direct URL/API. [INFERRED – from BR-08.1 and QH S14 "Teacher content requires moderation before publication"].

## 3. Access / eligibility rule (who may buy)

SH Teacher **T-06** `Book_Purchase_Access` (Single Select, required) [CONFIRMED]:

- **Available to everyone** → any user can buy.
- **Available to subscribers** → buyer must be subscribed to **at least one chapter (باب)** linked to the book's subject. **Subscribing to a lecture only is NOT enough.**

| Open point | Tag |
|---|---|
| Exact option labels in the UI | [GAP] — the Figma Add-Book screen (`1127:85705`) has **no** purchase-access control | 
| Do package subscriptions (فضية = 1 subject, ذهبية = 2, ماسية = all; PA BR-07.1) count as "subscribed to a chapter"? | [GAP] → OQ-08 |
| What a non-eligible user sees (hidden card? disabled button? message?) | [GAP] → OQ-09 |
| Does eligibility apply to **printed** copies too or only PDF? | [GAP] → OQ-10 |
| Guardian: is eligibility evaluated on the guardian or on the selected child? | [GAP] → OQ-11 |

## 4. Pricing & payment

| Rule | Tag | Source |
|---|---|---|
| Price is a required **integer**, min 1, max 6 digits; negatives rejected; leading zeros ignored (`0066 → 66`) | [CONFIRMED] | SH T-03 |
| UI placeholder is `0.00` (decimal look) while the rule says Integer | [CONFLICT] → OQ-13 | FG vs SH |
| A **free book** (price 0) is not allowed by T-03 (min 1). Client note 16 "price 0 ⇒ shows 'مجاني'" is about lectures (SH T-14/T-15 allow one free lecture per subject) | [CONFLICT/GAP] → OQ-14 | SH, EF note 16 |
| Checkout "إتمام الدفع": **دفع الكتروني** (Visa/Mastercard) or **محفظة التطبيق**; shows "المبلغ المطلوب <price> ج.م" | [CONFIRMED-FIGMA] | FG `Student/Payment/Checkout-Modal-02` |
| Insufficient wallet balance opens a dedicated sheet → top-up → return to the same operation | [INFERRED] | PA BR-04.2; FG `Student/Payment/Insufficient-Balance-Sheet` (name only, not opened) |
| Payment failure uses a dedicated sheet | [INFERRED] | FG `Student/Payment/Failed-Sheet` (name only) |
| Refund / cancellation policy | [GAP] "غير موجودة نهائيًا" | PA BR-04.5 |
| Teacher commission on sales | [GAP] (rates unknown; 2.5 % was seen only on the *trainer* wallet) | EF §14 |
| Payment gateway | [GAP] "not designed" | PA §1 |

## 5. Digital (PDF) path

1. Student/Guardian opens **Book Details** → **"شراء"** → **Format modal "اختر نوع كتابك"** → *نسخة PDF* (pre-selected look) → **"الاستمرار للدفع"** → Checkout → pay.
2. After success the book is downloaded: bottom sheet **"جاري تنزيل الكتاب يرجى الانتظار"** (`Student/Store/Download-Progress`) and/or toast **"جاري تحميل الكتاب… NN%"** (`Feedback/Book-Download-Progress`).
3. Downloads are listed in **Backpack → "التنزيلات"** with 3 item states: completed (trash icon, size), downloading (pause icon, `3.9 / 9.7MB`, 50 %), failed (**"فشل التحميل"** + retry icon) (`Student/Backpack/Downloads` `1889:72081`). [CONFIRMED-FIGMA; that this list also holds *books* is [INFERRED] from the book-stack thumbnails]

Multiple PDFs: a book may hold **1–5 PDFs**, each with its own name (default = file name without extension). How a buyer receives/opens a multi-file book is [GAP] → OQ-15.

## 6. Printed path

1. Same entry; choose *نسخة مطبوعة* → Checkout → pay.
2. Success sheet **"هيصلك كتابك في أقرب وقت"** (`Student/Store/Print-Ordered`).
3. Delivery data required by the sheet: `delivery_address` (Textarea, required, **5–500**) and `recipient_phone` (required, **7–15**, validated against the selected country) — for **Student** (SH ST-01/02) and **Guardian** (SH GR-01/02: "address is used to deliver the book **to the student**"). [CONFIRMED]
4. **No screen collects the address/phone** in Student or Guardian store frames read in Figma [CONFLICT with SH] → OQ-16.
5. Orders: **"طلباتي"** with tabs **قيد التجهيز / تم التسليم / ملغي**, card with order id, date, scheduled date+time, button **"تتبع الشحنة"**; details show payment method and delivery notes (`Student/Orders/List` `2404:121572`, `Student/Orders/Details` `2404:121711`). Whether these are the **book** orders is [INFERRED]; the cards show a person's avatar/name rather than a book → OQ-17. PA BR-11.3 (Aug 2026) says tracking was missing "confirmation screen only" — Orders screens were added later.
6. Stock/inventory, shipping fee, courier statuses beyond the 3 tabs, who changes the order status (admin? teacher?) → [GAP] OQ-18.

## 7. Discovery rules (Store, Home, Subjects)

| Rule | Tag | Source |
|---|---|---|
| Student bottom nav: الرئيسية · المعلمين · **المتجر** · اشتراكاتي · حسابي | [CONFIRMED-FIGMA] | FG `Student/Store/Books-02` |
| Guardian bottom nav: الرئيسية · الإحصائيات · الاشتراكات · حسابي — **no Store tab**; books reached from Home section "الكتب الأكثر مبيعًا" → "عرض الكل" | [CONFIRMED-FIGMA]; destination of "عرض الكل" [GAP] (no Guardian Books-list frame) | FG `Guardian/Home/Dashboard` `1127:63713` |
| Store: search ("ابحث عن كتاب…" + mic), filters **المادة** and **الصف**, sort chip (**"وصل حديثًا"** on New-Arrivals) | [CONFIRMED-FIGMA] | FG `Books`, `Books-02`, `New-Arrivals` |
| **Subject filter shows only the student's grade subjects; a university student sees only their university's subjects** | [CONFIRMED] | EF client note (FG `Student/_Note/Annotation-13` `1889:63618`); PA BR-03.2; PA T-14/T-15 |
| Home sections: "الكتب الأكثر مبيعًا" (carousel + "عرض الكل") for Student and Guardian | [CONFIRMED-FIGMA] | FG `Student/Home/Dashboard` `1889:60796`, Guardian Home |
| "Best seller" definition (sales count? period?) | [GAP] → OQ-19 | – |
| Store list ordering default, pagination, page size | [GAP] → OQ-20 | – |
| Guardian Subjects: grid list "المواد" (e.g., اللغة العربية, الجبر, الكيمياء, اللغة الإنجليزية, علم النفس, الفيزياء, الأحياء, الهندسة) → Subject Details (3 variants, not opened) | [CONFIRMED-FIGMA]; relation of subjects↔books [GAP] → OQ-21 | FG `Guardian/Subjects/List` `2159:33692` |

## 8. Admin involvement (what is known)

- Admin review of books is required by PA BR-08.1 / QH S9 ("Add challenges/exams/books … Admin review sheet and rejection states") [CONFIRMED requirement].
- The **admin web dashboard** exposes pending pages only for Teachers, Assistants, Trainers (`/ar/courses/pending`) and Schools (WD). **No books-review page is documented** [GAP] → OQ-22.
- Admin setting: **max PDF file size** is dynamic and configured by Admin (SH T-05) — where/how it is set is [GAP].
- Admin-set references used elsewhere (discount %, rewards) are not book-related.

## 9. Role permissions & visibility matrix

| Capability | Teacher | Assistant | Student | Guardian | Admin |
|---|---|---|---|---|---|
| Add book | Yes [CONFIRMED] | Only with "رفع كتب PDF" permission [CONFIRMED EF §1]; whether he can *publish*, set price etc. [GAP] | No | No | [GAP] |
| See own book + sales stats | Yes (Book-Sales) | [GAP] ("الاطلاع على الأرباح" is a separate permission) | No | No | [GAP] |
| Browse published books | – | – | Yes | Yes (via Home) | – |
| Buy (PDF / printed) | – | – | Yes | Yes (Parent/Books/Purchase) | – |
| Download purchased PDF | – | – | Yes | [GAP] (own library? child's?) | – |
| Approve / reject book | No | No | No | No | Yes [INFERRED] |
| Edit / hide / delete book | [GAP] | [GAP] | – | – | [GAP] |

## 10. Dependencies

- **Subjects / grade**: book card shows subject + grade; store filters use them; teacher's available subjects come from the teacher profile (SH Teacher T-09: subject depends on college; multiple colleges ⇒ common subjects only).
- **Subscriptions**: purchase-access "subscribers" depends on chapter subscriptions (SH T-06, PA BR-07).
- **Wallet / payments**: checkout, insufficient-balance sheet, top-up (PA BR-04).
- **Account approval**: teacher account must be approved by admin before any content creation (PA T-03: teacher under review is blocked from the app).
- **Guardian ↔ Student link**: guardian purchases happen in the context of a linked child (see §11).
- **Notifications**: none designed for books (new book published, rejection, order status, download complete) [GAP] → OQ-23.

## 11. Guardian specifics

- A guardian with **no linked children** is routed to `Guardian/Home/Dashboard-New-User` (`noChild-home`) [CONFIRMED PA BR-09.1 / FG note `Guardian/_Note/Annotation`]. Whether books are shown there [GAP] → OQ-24.
- Guardian Home has a **child selector chip** (e.g., "خالد أحمد" ▾) that scopes the stat cards. Whether it scopes **books / subject filter / purchase recipient** is [GAP] → OQ-11.
- Printed purchase by guardian delivers **to the student** (SH GR-01 note) [CONFIRMED]. Digital purchase: who owns the PDF is [GAP].
- Absence counted for live lessons only (not book-related).

## 12. System states (design coverage)

| State | Designed? |
|---|---|
| Loading (list/details) | No ("صفر حالات نظام" — EF §14) |
| Empty store / no search results | No |
| No internet / server error | No (PA universal checklist exists but nothing designed) |
| Upload progress / failure on Add-Book | No |
| Validation errors on Add-Book | Messages only for `Book_Title` ("عنوان الكتاب مطلوب.") in SH; the rest blank |
| Success after publish (teacher) | No |
| Download in progress / failed | Yes (sheet, toast, Backpack states) |
| Print order placed | Yes (sheet) |
| Payment failed / insufficient balance | Names exist; contents not read |
| Rejected book | Yes (Teacher Book-Sales) |

All "No" rows are tested as **[ASSUMPTION]** behaviours in `test-cases.md` and logged in `open-questions.md`.

## 13. Edge cases to keep in mind

- Same book bought twice (digital) / re-download after deleting from Backpack.
- Price edited after purchase; book removed after purchase (access must persist? [GAP]).
- Teacher country ≠ buyer country (currency, address validation by country).
- Subscription expires after buying a "subscribers-only" book (does access persist? [GAP]).
- Teacher account suspended/deleted after publishing.
- 5 PDFs each at max size; PDF names with Arabic characters; duplicate names.
- Title 150 chars / description 1000 chars rendering (truncation on cards).
- Leading-zero and thousands-separator formatting of price.
- Concurrent purchase from two devices / double tap on "إتمام الدفع".
