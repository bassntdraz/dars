# Guardian — Home, Books & Subjects (Figma `Guardian/Home/*`, `Guardian/Store/*`, `Guardian/Subjects/*`)

> Requested label: "Section 02 – الرئيسيه والكتب والمواد". Not present as a section name in the Figma file (OQ-01); frames are inside the `Guardian` section (`1127:84460`). Tags: [CONFIRMED] / [INFERRED] / [CONFLICT] / [GAP].

## 1. Screen inventory

| # | Frame | Node ID | Read |
|---|---|---|---|
| G1 | `Guardian/Home/Dashboard` | `1127:63713` | Yes |
| G2 | `Guardian/Home/Dashboard-New-User` (no children → `noChild-home`) | `1127:62629` | Name only |
| G3 | `Guardian/Store/Book-Details` | `1959:61567` | Yes |
| G4 | `Guardian/Store/Book-Format-Modal` | `1959:61498` | Yes |
| G5 | `Guardian/Store/Print-Ordered` | `1959:61555` | Not opened (assumed = Student `Print-Ordered`) |
| G6 | `Guardian/Store/Download-Progress` | `1959:61561` | Not opened (assumed = Student) |
| G7 | `Guardian/Payment/Checkout-Modal` | `1959:61506` | **Not read** (Figma MCP limit hit) |
| G8 | `Guardian/Subjects/List` | `2159:33692` | Yes |
| G9 | `Guardian/Subjects/Details`, `Details-02`, `Details-03` | `2361:37953`, `2361:37829`, `2361:37838` | **Not read** |
| G10 | `Guardian/Children/Select-Modal` | `1111:50682` | **Not read** |
| G11 | `Guardian/Filters/Subject`, `Sort`, `Rating` | `1959:62099`… | Not read |
| – | Guardian **Books list / Store** screen | none in file | **Missing** |

## 2. Navigation map

```
Bottom nav (Guardian): الرئيسية | الإحصائيات | الاشتراكات | حسابي      (no "المتجر" tab)
Home ── "الكتب الأكثر مبيعًا" › عرض الكل ─▶ ??? (no Guardian Books-list frame)  [GAP]
Home ── book card ─▶ Book Details ─ "شراء" ─▶ Format modal ─▶ Checkout ─▶ Print-Ordered | Download-Progress
Home ── "المواد" › عرض الكل ─▶ Subjects list ─▶ Subject details
Home ── child chip "خالد أحمد ▾" ─▶ Children Select-Modal                [not read]
```

## 3. Screen details

### G1 Home (linked-children state)
Top → bottom: header (name "خالد", `id: ABC45678`, notifications badge, chat badge, avatar) · **child selector chip** ("خالد أحمد" ▾) · search ("ابحث عن…" + mic) · packages carousel (الباقة الفضية / الذهبية…, price "120 ر.س / سنويًا", discount badge) · **"المواد"** carousel (title + "عرض الكل") · **"نظرة عامة"** stat cards (دروس مشترك بها 05 · التقدم العام 88% · غياب 02 · حصص حضرتها 42) · **"معلمون مناسبون لك"** teacher card · **"الكتب الأكثر مبيعًا"** 🔥 (title + "عرض الكل" + horizontal cards: cover, title, ★ rating 4.7/4.9, price "120 ج.م") · "مدارس بالقرب منك" · "الكورسات" (tabs: كورسات تعليمية / كورسات مهنية).
- Packages show "ر.س/SAR" while books show "ج.م" (CONFLICT OQ-12).
- Which of these blocks depend on the selected child (stat cards certainly; books/subjects/packages unknown) → OQ-11.

### G3 Book Details (Guardian)
Same layout as the student's plus **★ 4.9** beside the title. CTA **"شراء"**.

### G4 Format modal
Identical to the student's: **"اختر نوع كتابك"** → نسخة مطبوعة / نسخة PDF → **"الاستمرار للدفع"**.

### G8 Subjects list
Header "المواد" + back; 3-column grid of subject tiles with artwork and names: اللغة العربية · الجبر · الكيمياء · علم النفس · اللغة الإنجليزية · الكيمياء (duplicate in mock) · الفيزياء · الأحياء · الهندسة. The tiles link to Subject Details (not read). A relationship between a subject page and its books (e.g., a "books of this subject" block) is not visible (OQ-21).

## 4. Guardian business logic

- **Purchase** uses the same format → checkout flow as the student; printed delivery data per **SH GR-01/GR-02** (`delivery_address` 5–500 required; `recipient_phone` 7–15 required, validated per selected country; "delivery to the student") [CONFIRMED]. The UI that collects them is not in the frames read [CONFLICT/GAP].
- **Payment source**: wallet is the guardian's own wallet (`Guardian/Wallet/*` exists) [INFERRED]; paying from the child's wallet is not designed.
- **Digital ownership**: whether the PDF lands in the guardian's downloads or the child's Backpack is undefined (OQ-33). The Guardian has **no Backpack/Downloads** frame in the file.
- **Child dependency**: a guardian with no linked children is routed to `noChild-home` (PA BR-09.1). Child linking flow = search → request → accept/deny (PA BR-09.2; who approves is open, BR-09.3). Linking is also described in SH GR-03: link executes only for the selected student, after eligibility & no prior link, notification to the student.
- **Visibility**: guardian sees the same published catalogue; eligibility "subscribers only" must be evaluated against someone (guardian or child) → OQ-11.
- Role boundaries: guardian has **no** Add-Book/sales access; QA handoff S14 lists only **Student + Teacher** as roles in scope for Store/Books, so guardian coverage is a design-vs-QA-scope mismatch (OQ-34).

## 5. Guardian-side acceptance checklist (prefix `BK-GRD`, cross-role `BK-X`)
Home Books section and "عرض الكل" target · child selector effect · book details parity with student · format modal · printed address/phone validation · wallet payment from guardian wallet · digital delivery target · no-children Home · Subjects list/detail navigation · permissions (cannot add books, cannot open teacher sales).

## 6. Not verified
Guardian checkout contents · Guardian Print-Ordered/Download-Progress contents · Subject Details · Children Select-Modal behaviour · New-User Home content · "عرض الكل" destination.
