# Student — Books & Store (Figma `Student/Store/*`, `Student/Orders/*`, `Student/Backpack/Downloads`)

> Requested label: "Section 009 – الكتب والمتجر". That section name does **not** exist in the file (OQ-01); all store-related frames sit inside the `Student` section (`1889:59972`). Frame IDs below are from file `s4UTkyR47NbvYolHwZN6Ia`.
> Tags: [CONFIRMED] / [INFERRED] / [CONFLICT] / [GAP].

## 1. Screen inventory

| # | Frame | Node ID | Read |
|---|---|---|---|
| S1 | `Student/Home/Dashboard` (section "الكتب الأكثر مبيعًا") | `1889:60796` | Yes |
| S2 | `Student/Store/Books` (list, grid + download toast overlay) | `1959:60016` | Yes |
| S3 | `Student/Store/Books-02` (list, cards with rating) | `1959:59365` | Yes |
| S4 | `Student/Store/New-Arrivals` | `1889:63715` | Yes |
| S5 | `Student/Store/Book-Details` | `1889:63839` | Yes |
| S6 | `Student/Store/Book-Details-02` | `1889:63812`, `4467:46221` | Yes (looks identical to S5) |
| S7 | `Student/Store/Book-Format-Modal` / `-02` | `1889:61317`, `1889:63626`, `4467:46776` | Yes |
| S8 | `Student/Payment/Checkout-Modal-02` / `-05` / `-06` | `1889:61325`, `1889:63634`, `1959:59958` | Yes (-06 = greyed/processing look) |
| S9 | `Student/Store/Print-Ordered` / `-02` | `1889:61374`, `1889:63683`, `4467:46833` | Yes (base only) |
| S10 | `Student/Store/Download-Progress` / `-02` | `1889:61380`, `1889:63689`, `4467:46839` | Yes (base only) |
| S11 | `Feedback/Book-Download-Progress` | `1959:60339` | Seen as overlay inside S2 |
| S12 | `Student/Orders/List` | `2404:121572` | Yes |
| S13 | `Student/Orders/Details` | `2404:121711` | Yes |
| S14 | `Student/Backpack/Downloads` | `1889:72081` | Yes |
| – | `Student/Filters/Subject-04`, `Sort-06` (probable store filters) | `1889:63695`, `1889:63705` | **Not read** |
| – | `Student/Payment/Insufficient-Balance-Sheet`, `Failed-Sheet` | `2412:123413`, `2412:123392` | **Not read** |
| – | `Student/Wallet/Topup-*` | `1889:63194`… | **Not read** |
| – | `Student/Subjects/List` / `Details*` | `2066:33022`, `2357:35743`… | **Not read** |
| – | Note `Student/_Note/Annotation-13` (subject filter rule) | `1889:63618` | Text read |

## 2. Navigation map

```
Bottom nav (Student): الرئيسية | المعلمين | المتجر | اشتراكاتي | حسابي
Home ── "الكتب الأكثر مبيعًا" › عرض الكل ─▶ Store (Books list)
Store tab ─▶ Books list [search · المادة · الصف · sort "وصل حديثًا"]
  ├─ card "تفاصيل" ─▶ Book Details ─ "شراء" ─▶ Format modal ─ "الاستمرار للدفع" ─▶ Checkout "إتمام الدفع"
  │        ├─ PDF ─▶ (pay) ─▶ Download-Progress sheet / toast ─▶ Backpack › التنزيلات
  │        └─ Printed ─▶ (pay) ─▶ Print-Ordered sheet ─▶ طلباتي › تتبع الشحنة
  └─ card "تنزيل" (grid variant S2) ─▶ download toast "جاري تحميل الكتاب… NN%"
Insufficient wallet ─▶ Insufficient-Balance sheet ─▶ Top-up ─▶ back to same checkout   [INFERRED, not read]
```
Header on list screens: name + `id:ABC45678`, notification bell (badge 2), chat (badge 2), avatar.

## 3. Screen details

### S1 Home — "الكتب الأكثر مبيعًا" 🔥
Section title, link **"عرض الكل"**, horizontal carousel of book cards (cover, title e.g. "تطوير تطبيقات الويب", rating ★ 4.9/4.7, price e.g. "120 ج.م"). Other home blocks (packages, المواد, الكورسات, جامعات بالقرب منك) are outside this scope. Currency in packages reads "SAR" (CONFLICT OQ-12).

### S2/S3/S4 Store list variants
| Element | S2 `Books` | S3 `Books-02` / S4 `New-Arrivals` |
|---|---|---|
| Search | "ابحث عن كتاب…" + search button | "ابحث عن…" + mic icon + search button |
| Filter chips | **المادة: العلوم** ▾, **الصف: الأول الثانوي** ▾ | **المادة: الكل** ▾, sort chip **"وصل حديثًا"** (↕), (Books-02 also shows the Grade chip partly) |
| Layout | 2-column grid | Single-column cards |
| Card content | Cover, green subject badge ("العلوم"), title ("أساسيات الضوء"), price **"90 ج.م"**, "محمد العمري · الصف الأول الثانوي", button **"تنزيل"** with download icon | Cover banner, ★ rating (4.9/4.8/4.7), teacher "سلاح التلاميذ", grade "الصف الثالث الثانوي", subject "مادة الأحياء", description snippet, price **"120 ج.م"**, button **"تفاصيل"** |
| Extra | Overlay toast "جاري تحميل الكتاب… 25%" (download feedback) | – |

Notes
- S2 card shows a **price and a "تنزيل" button together**; unclear whether that means "already purchased/owned" or "free" or a UI inconsistency (OQ-26).
- S2 and S3 differ in layout, card fields and CTA — two competing list designs; which is final is unknown (OQ-27).
- Filter rule (client note, node `1889:63618`): the **subject filter lists only the student's grade subjects; for a university student only the university's subjects** [CONFIRMED].
- No empty-state, loading or error design (OQ-28).

### S5/S6 Book Details
Header "تفاصيل الكتاب"; cover with promo text; title ("مبادئ الكيمياء العضوية"); author row **"تأليف: <name>"** with verified tick and "<subject> · <grade>" ("الكيمياء · الصف الثالث الثانوي"); description paragraph; sticky CTA **"شراء"**. (Student version shows **no rating**; the Guardian version shows ★ 4.9.) No price text outside the cover image mock ("20 ريال فقط") — price visibility on this screen is unclear (OQ-29).

### S7 Format modal — "اختر نوع كتابك"
Close (X), two selectable cards: **نسخة مطبوعة** (book icon) and **نسخة PDF** (PDF icon, shown highlighted/selected), primary button **"الاستمرار للدفع"**. Whether printed price ≠ PDF price is unknown (OQ-30). Availability when a teacher supplies only a PDF (Add-Book has no printed-edition input) is unknown (OQ-31).

### S8 Checkout — "إتمام الدفع"
Close (X). Two payment cards: **دفع الكتروني** ("ادفع بأمان باستخدام فيزا أو ماستركارد", selected look) and **محفظة التطبيق** ("استخدم الرصيد الموجود داخل حسابك لإتمام الدفع"). Footer: "المبلغ المطلوب **120 ج.م**" + button **"إتمام الدفع"**. Variant -06 is the same sheet dimmed (processing/disabled). Card-entry screens / 3-DS / gateway not designed.

### S9 Print-Ordered / S10 Download-Progress
Bottom sheets with a green circle animation placeholder: **"هيصلك كتابك في أقرب وقت"** and **"جاري تنزيل الكتاب يرجى الانتظار"**. No buttons (auto-dismiss rule unknown).

### S12/S13 Orders
- **"طلباتي"**, tabs **قيد التجهيز** (default) / **تم التسليم** / **ملغي**.
- Card: avatar, name (design "محمد العمري"), `#12346`, date `2026/05/12`, status chip **"قيد التجهيز"**, `2027/04/15` + `2:00 مساء`, button **"تتبع الشحنة"**.
- Details **"تفاصيل الطلب"**: red close (X) button, same summary, **طريقة الدفع** (بطاقة بنكية · ماستركارد), **الملاحظات** ("التوصيل: المهندسين، الجيزة — الدور الثالث"), button "تتبع الشحنة" (looks disabled).
- The tracking destination screen does not exist (OQ-17/OQ-18).

### S14 Backpack › "التنزيلات"
List items (thumbnail of stacked books, title "الطلب والعرض", date `2026/10/13`):
1. Completed — size `9.7MB`, red trash icon.
2. Downloading — pause icon, `50%`, `3.9 / 9.7MB`, progress bar.
3. Failed — red text **"فشل التحميل"**, play/retry icon, `3.9 / 9.7MB`.
Entry point to Backpack from the UI is not shown in the frames read (OQ-32).

## 4. Student-side business logic summary (see `business-logic.md` for tags)
- Browse only **published** books; subject/grade filters follow the student's grade (or university).
- Purchase access (everyone vs subscribers-of-≥1-chapter) enforced at purchase time; UX unknown.
- Printed purchase requires address (5–500) and recipient phone (7–15) per SH ST-01/ST-02 (UI missing).
- Payment: card or wallet; insufficient balance → top-up → resume.
- Digital: downloads tracked in Backpack with progress/pause/failed/retry/delete. Printed: tracked in Orders.

## 5. Locator hints (Arabic text; verify on web build)
Nav `المتجر`; search placeholder `ابحث عن كتاب…`; chips `المادة`, `الصف`, `وصل حديثًا`; buttons `تفاصيل`, `تنزيل`, `شراء`, `الاستمرار للدفع`, `إتمام الدفع`; options `نسخة PDF`, `نسخة مطبوعة`, `دفع الكتروني`, `محفظة التطبيق`; sheets `هيصلك كتابك في أقرب وقت`, `جاري تنزيل الكتاب يرجى الانتظار`; orders `طلباتي`, tabs `قيد التجهيز / تم التسليم / ملغي`, button `تتبع الشحنة`; downloads `التنزيلات`, `فشل التحميل`.

## 6. Not verified
Filter bottom sheets content · wallet/top-up/insufficient/failed sheets · Subjects pages · exact entry to Backpack · behaviour when a book is already owned · owned-book CTA (open/read?) · whether PDFs open in-app · refund.
