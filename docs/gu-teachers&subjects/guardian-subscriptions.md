# Guardian — Subscriptions (الاشتراكات)

Prepared 2026-11-26. Tags/sources as in `guardian-subjects.md`. **Accuracy rule: each subscription type below is marked Confirmed / Partially confirmed / Not confirmed with its evidence. Nothing is assumed to be supported.** Open questions: `guardian-open-questions.md`.

## 0. Evidence limits
- Figma not viewable (access lost). Frames read by **layer text and names**; the QA-page `Session-Type-Modal` and `Custom-Package` texts were readable and are used below.
- No API docs, no subscription rows in `SH`, no admin screens documented. Lifecycle (statuses, expiry, cancel, renew) is almost entirely **[GAP]**.

## 1. Screen inventory

| # | Frame | Node (App / QA) | Known content |
|---|---|---|---|
| B1 | `Guardian/Booking/Session-Type-Modal` | `1127:65632` / `3211:54079` | "كيف تفضل أن تتعلّم؟". **QA page: 4 options** حصة فردية ("حصة واحدة — مثالية للتجربة أو المراجعة السريعة") · اشتراك شهري ("وصول غير محدود لجميع الحصص طوال الشهر") · خطة الفصل الدراسي ("تغطية كاملة للمنهج خلال الفصل الدراسي") · اشتراك سنوي ("التزام كامل لسنة دراسية بأفضل سعر"), each with a price. **App page: only the last 2.** [CONFLICT OQ-SR-01] |
| B2 | `Guardian/Payment/Checkout-Modal-02` + `Success` | `1127:65673`, `1127:65735` | "إتمام الدفع — أكمل عملية الدفع لتأكيد حجزك وبدء رحلتك التعليمية." Methods: **الدفع الإلكتروني** (Visa/Master) · **محفظة التطبيق**. "ملخص الحجز": المعلم: محمد أحمد · المادة: رياضيات · نوع الجلسة: محاضرة فردية · المبلغ الإجمالي |
| B3 | `Guardian/Payment/Checkout-Modal-03`, `-05` + `Success-02`, `Success-04` | `2174:35210`, `2361:38026`, `2174:35266`, `2361:38082` | Same title/methods, **no booking summary**, only total (used by subject/package/custom-package flows) [INFERRED from position] |
| B4 | `Guardian/Payment/Checkout-Modal-04` + `Success-03` | `1127:83550`, `1127:83599` | Courses checkout (professional courses), methods only |
| B5 | `Guardian/Subscriptions/Custom-Package-02` (0/5) | `2361:37847` | Title "تقـــــدّم باقتــــك" · "ابـدأ رحلتــك" · counter **0 / 5** · "ابدأ باختيار أول مادة لك" · السعر النهائي **0** · وفرت **0** · المواد **0** |
| B6 | `Guardian/Subscriptions/Custom-Package` (1/5) | `2361:37900` | counter **1 / 5** · "حدد المادة الثانية واحصل على الخصم" · السعر النهائي **200 ج.م** · وفرت **120 ج.م** · المواد **1** |
| B7 | `Guardian/Subscriptions/My-Courses` | `1127:66676` | Page of the Subscriptions tab: 2-way toggle (`ButtonToggel` ×2), cards with icon, Title, Subtitle, **progress %** and label, `Nav/Guardian-Tabs` (see sync file) |
| B8 | `Guardian/Courses/My-Courses` | `1127:66836` | Sibling page (courses) with the same toggle/cards [GAP: relation to B7] |
| B9 | Student-side `Student/Subscriptions/Packages` | `5044:47223` (listed under Guardian metadata) | Title "الاشتراكات"; first card has **تجديد** + current lesson text; further cards with **اشترك الآن** and Price ×2 |
| B10 | `Guardian/Children/List` | `1127:73651` | **خصم العائلة** banner: "كل ما زاد عدد الطلاب، زاد الخصم" → طالب **خصم 12%** · طالبان **خصم 15%** · 3 طلاب أو أكثر **خصم 20%** [CONFIRMED text] |
| B11 | `Guardian/Wallet/*` | `1167:55595`… | Overview, Transactions, Topup (Modal/Success/Failed), Transfer, Request |
| B12 | `Guardian/Home/Dashboard` packages carousel | `1127:63713` | Packages shown **above** children status (PA UX note #5); price shown "120 ر.س / سنويًا" [BK] |

## 2. Subscription types — verification result

| Type (as asked) | Verdict | Evidence | Gaps |
|---|---|---|---|
| Single lecture | **Confirmed in design + rules** | B1 "حصة فردية"; B2 "نوع الجلسة: محاضرة فردية"; PA BR-05.1 (single or group session); SH Lecture_Price T-15 (1–6 digits, 0 allowed once per subject), Available_For_Individual_Purchase T-14; EF §9 lecture = sale unit | Lecture vs "session booking" are blended (OQ-SR-22); duration of access (OQ-SR-07) |
| Multiple lectures (bundle of N) | **Not confirmed** | No frame, rule or quantity field. "Unlimited sessions for the month" (B1 monthly) is time-based, not count-based | Whether it exists; min/max N (OQ-SR-03) |
| Chapter / part (باب) | **Partially confirmed** | SH Chapter_Price T-02 (1–6 digits, EGP by teacher country); EF §9 sale at chapter level; SH Book T-06: "subscribed to ≥1 chapter" counts as subscriber | **No Guardian purchase UI for a chapter**; coverage rules (OQ-SR-04) |
| Term (ترم) | **Confirmed in design; rules partial** | B1 "خطة الفصل الدراسي"; EF §9/note 3: term derived from `scheduled_at` vs admin windows (first / second / annual) | Window source in admin, purchase of past/future term, proration (OQ-SR-05) |
| Full academic year (سنة) | **Confirmed in design; rules partial** | B1 "اشتراك سنوي"; EF §9; PA BR-07.3 annual billing "وفر 30%" (packages) | Expiry rule (OQ-SR-06) |
| Monthly (not in your list) | **Appears only in QA-page modal** | B1 QA variant "اشتراك شهري" | Absent from App-page modal and from EF's four sale levels [CONFLICT OQ-SR-02] |
| Ready packages: silver (1 subject) · gold (2) · diamond (all) | **Confirmed (inferred by PA)** | PA BR-07.1, flow 2.3; B9 Packages page; QH S6 | Price conflict 120 vs 299/499 (OQ-SR-13); which subject(s)/teachers (OQ-SR-14) |
| Custom package 1–5 subjects | **Confirmed in design** | B5/B6; PA BR-07.2 "progressive discount 0%→20%→40% up to 5 subjects"; QH S6 | Tier mapping per subject count; B6 shows "وفرت 120" with **1** subject while the stated first tier is 0% [CONFLICT OQ-SR-12] |
| Billing cycles | **Confirmed (inferred)** | PA BR-07.3: annual (save 30%) and quarterly | Relation of "quarterly" to "term" (OQ-SR-02) |

## 3. Per-type specification (what is known, what is not)

Legend: **K** known [source] · **?** unknown [OQ].

| Attribute | Single lecture | Chapter | Term | Year | Package (silver/gold/diamond) | Custom package |
|---|---|---|---|---|---|---|
| Name shown | حصة فردية / محاضرة فردية | ? (OQ-SR-04) | خطة الفصل الدراسي | اشتراك سنوي | الباقة الفضية / الذهبية / الماسية [BK] | الباقة المخصصة "تقدّم باقتك" |
| Covers | One lecture K [EF] | All lectures of chapter? ? | "Full curriculum during the term" K (text) | "Full academic year" K (text) | 1 subject / 2 subjects / all K [PA] | 1–5 chosen subjects K |
| Price calculation | Teacher-set `Lecture_Price` K [SH T-15] | Teacher-set `Chapter_Price` K [SH T-02] | ? (sum of chapters? separate price? OQ-SR-11) | ? | Fixed per tier; annual save 30% K [PA]; value conflict ? | Σ subject base − progressive discount; "السعر النهائي"/"وفرت" K; tiers ? |
| Quantity included | 1 lecture K | chapter's lectures ? | term's lectures ? | year's lectures ? | n subjects K | 1–5 K |
| Duration / expiry | ? (OQ-SR-07) | ? | term window (admin) K partial | ? (365 days vs academic-year end) | annual / quarterly K | ? |
| Renewable | ? | ? | ? | ? | "تجديد" button on Packages K (B9) | ? |
| Purchasable more than once | ? (OQ-SR-09) | ? | ? | ? | ? | ? |
| Linked to subject | K (checkout shows المادة) | likely | likely | likely | tier-defined | K |
| Linked to teacher | K (checkout shows المعلم) | likely | likely | likely | ? (OQ-SR-14) | ? |
| Linked to child | **?** (OQ-BL-05) | ? | ? | ? | ? | ? |
| Partial subscription | ? (OQ-SR-16) | ? | ? | ? | ? | ? |
| When expired/consumed | ? (OQ-SR-10) | ? | ? | ? | ? | ? |
| Status changes | Only "active"/progress implied | ? | ? | ? | ? | ? |
| Existing active subscription | ? (OQ-SR-09) | ? | ? | ? | ? | ? |
| Pending/rejected/expired/cancelled | **Not designed** (no frames) | | | | | |
| Payment | Card or wallet K | same | same | same | same | same |
| Success/failure | Success sheet K; Failed + insufficient-balance sheets are student/wallet-only (guardian equivalent ?) | | | | | |

## 4. Purchase flow (confirmed skeleton)

1. Entry: Teacher details CTA → Session-Type-Modal (B1) **or** Packages/Custom-Package → Checkout.
2. Checkout (B2/B3): choose **الدفع الإلكتروني** (card Visa/Master) or **محفظة التطبيق**; total shown. Booking checkout also shows summary المعلم/المادة/نوع الجلسة.
3. Insufficient wallet: dedicated sheet → top-up → return to the same checkout without data loss [PA BR-04.2 inferred, PA T-07 expected]. Guardian wallet has Topup-Success/Failed frames; a guardian "Insufficient-Balance" sheet was **not found** [GAP OQ-SR-19].
4. Failure: Failed-Sheet (student) [PA §2.2]; guardian failure screen for subscriptions **not found** (OQ-SR-18).
5. Success: `Success*` frames contain only a "Message Text"; next destination unknown (OQ-UI-09).
6. **The child for whom the subscription is bought is not visible on any checkout frame** (summary lists teacher/subject/session type/total only) [CONFIRMED gap OQ-BL-05].
7. "الخصم هيطبق تلقائي لما يجي يشترك" — discount applies automatically at subscription [CONFIRMED designer note, PA §2.3].
8. Refund/cancellation policy does not exist (PA BR-04.5, R-04) [CONFIRMED gap].

Related open questions not tied to one case: OQ-SR-20 (referral/first-subscription discount for guardians), OQ-SR-21 (promo codes/other payment methods), OQ-API-04 (idempotency), OQ-UI-11 (guardian insufficient-balance sheet missing).

## 5. Lifecycle (undefined — documented as gaps)
`Active` is implied. `Pending`, `Rejected`, `Expired`, `Cancelled`, `Consumed` have **no frames and no rules** (QH S6 says "validate states where designed"). Do not assert any status label until OQ-SR-10 is answered; tests capture the actual text.

## 6. Test cases (`GRD-SB`)

Columns/status/priority conventions as in `guardian-subjects.md` §4. Wallet cases use `WAL-OK` (balance ≥ price) and `WAL-LOW` (balance < price). Teacher `T-A` has lecture L1, chapter CH1, term and year prices (see test-data file).

### 6.1 Plan options & pricing

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-001 | Plan options | Session-Type-Modal option set | GD-1 on T-A details | Tap CTA; list options | T-A | Record 2 vs 4 options; options ⊆ {حصة فردية, اشتراك شهري, خطة الفصل الدراسي, اشتراك سنوي} | High | Guardian · Pending Decision (OQ-SR-01) |
| GRD-SB-002 | Plan options | Option text and description | Modal open | Read each option | – | Title + description exactly as in B1 | Medium | Guardian · Ready |
| GRD-SB-003 | Pricing | Option price equals teacher-configured price | T-A prices L1=100, term=?, year=? | Compare modal prices to teacher setup | T-A | Equal for each option | Critical | Guardian, Teacher · Pending Decision (OQ-TD-03) |
| GRD-SB-004 | Pricing | Prices formatted with currency and grouping | Price ≥ 1000 | Open modal | price 1000+ | EGP "ج.م", grouped digits (1,000) [SH Chapter T-02] | Low | Guardian · Pending Decision |
| GRD-SB-005 | Pricing | Currency consistent across packages/books/modal | GD-1 | Compare Home packages, books, modal | – | Single currency (EGP) — Home packages show "ر.س" in mock | Medium | Guardian · Pending Decision (OQ-SR-13) |
| GRD-SB-006 | Pricing | Home package price equals Packages page price | GD-1 | Compare Home card and Packages page | silver | Same price (conflict 120 vs 299/499) | High | Guardian · Pending Decision (OQ-SR-13) |

### 6.2 Single lecture / chapter / term / year / monthly / multi

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-010 | Single lecture | Purchase with wallet (success) | GD-1, WAL-OK, C1 selected, L1 published+scheduled | 1. T-A details 2. CTA 3. choose حصة فردية 4. Continue 5. choose محفظة التطبيق 6. confirm | T-A, L1, price P | Success sheet; wallet = old − P; subscription appears (see sync file) | Critical | Guardian, Teacher, Admin(approved content) · Pending Decision (OQ-SR-22) |
| GRD-SB-011 | Single lecture | Purchase with card (success) | Gateway test card | Same with الدفع الإلكتروني | test card | Gateway returns; success; no wallet change | High | Guardian · Blocked (OQ-TD-04) |
| GRD-SB-012 | Single lecture | Free lecture (price 0) | L-FREE | Purchase/enroll | price 0 | Shows "مجاني"; no payment or 0 total; one free per subject [SH T-15] | Medium | Guardian, Teacher · Pending Decision (OQ-SR-15) |
| GRD-SB-013 | Single lecture | Second free lecture in same subject impossible | Teacher side | Teacher sets 0 on second lecture | – | Rejected (teacher validation) | Low | Teacher · Ready (belongs to teacher module) |
| GRD-SB-014 | Chapter | Purchase chapter | CH1 priced | Look for chapter option | CH1 | Option exists and works; else record absence | High | Guardian · Blocked (OQ-SR-04) |
| GRD-SB-015 | Term | Purchase term plan with wallet | GD-1, WAL-OK, term window open | Choose خطة الفصل الدراسي → pay | T-A term | Success; wallet debited; covers the term's content | High | Guardian, Admin(term windows) · Pending Decision (OQ-SR-05) |
| GRD-SB-016 | Term | Term outside admin window | No active window | Open modal | – | Term option hidden/disabled | Medium | Guardian, Admin · Blocked (OQ-AD-02) |
| GRD-SB-017 | Year | Purchase annual with wallet | GD-1, WAL-OK | Choose اشتراك سنوي → pay | T-A year | Success; annual coverage | High | Guardian · Pending Decision (OQ-SR-06) |
| GRD-SB-018 | Year vs term | Annual cheaper per period than term | Both prices | Compare | – | Annual price rule documented by product ("best price") | Low | Guardian · Pending Decision (OQ-SR-11) |
| GRD-SB-019 | Monthly | Purchase monthly | Option exists | Choose اشتراك شهري → pay | – | Access for the month | Medium | Guardian · Blocked (OQ-SR-02) |
| GRD-SB-020 | Multi-lecture | Bundle of N lectures | – | Look for quantity selector | – | Record absence/presence; if present test min/max | Medium | Guardian · Blocked (OQ-SR-03) |

### 6.3 Packages and custom package

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-030 | Packages | Tiers visible | GD-1 | Home packages carousel | – | Silver/Gold/Diamond/Custom present with prices | High | Guardian · Pending Decision |
| GRD-SB-031 | Packages | Buy silver (1 subject) | WAL-OK | Choose package → subject → pay | silver | Success; covers exactly 1 subject | High | Guardian · Pending Decision (OQ-SR-14) |
| GRD-SB-032 | Packages | Buy gold (2 subjects) | WAL-OK | Same with 2 subjects | gold | Covers exactly 2; selecting 3 blocked | High | Guardian · Pending Decision (OQ-SR-14) |
| GRD-SB-033 | Packages | Buy diamond (all subjects) | WAL-OK | Buy | diamond | Covers all subjects of the child | High | Guardian · Pending Decision (OQ-SR-14) |
| GRD-SB-034 | Packages | Annual vs quarterly | – | Toggle billing | silver | Annual price lower ("وفر 30%"); both purchasable | Medium | Guardian · Pending Decision (OQ-SR-13) |
| GRD-SB-035 | Custom | Initial state 0/5 | Open Custom-Package | Read | – | Counter 0/5; السعر النهائي 0; وفرت 0; المواد 0; text "ابدأ باختيار أول مادة لك"; checkout disabled | High | Guardian · Ready |
| GRD-SB-036 | Custom | Select first subject | GRD-SB-035 | Select S1 | S1 | Counter 1/5; text "حدد المادة الثانية واحصل على الخصم"; final = base(S1); saved = 0 (tier 0%) | High | Guardian · Pending Decision (OQ-SR-12) |
| GRD-SB-037 | Custom | Mock-value conflict | Custom-Package(1/5) | Compare saved vs tier | – | Saved amount must be 0 with 1 subject; mock shows 120 | Medium | Guardian · Pending Decision (OQ-SR-12) |
| GRD-SB-038 | Custom | Tier per subject count | – | Select 2,3,4,5 subjects | S1–S5 | Discount per OQ (stated 0/20/40%); final & saved recalculated each step | High | Guardian · Blocked (OQ-SR-12) |
| GRD-SB-039 | Custom | Boundary: max 5 | 5 selected | Try selecting a 6th | S6 | Blocked/no change; counter stays 5/5 | High | Guardian · Pending Decision |
| GRD-SB-040 | Custom | Deselect recalculates | 3 selected | Deselect one | – | Counter 2/5; price and savings recalculated | Medium | Guardian · Ready |
| GRD-SB-041 | Custom | Proceed disabled at 0 subjects | 0/5 | Tap proceed | – | No checkout | Medium | Guardian · Ready |
| GRD-SB-042 | Custom | Checkout total equals page total | n selected | Proceed | S1,S2 | Checkout total = السعر النهائي shown | Critical | Guardian · Ready |
| GRD-SB-043 | Custom | Purchase custom package | WAL-OK | Pay with wallet | S1,S2 | Success; wallet = old − final | High | Guardian · Pending Decision (OQ-SR-12) |
| GRD-SB-044 | Custom | Unavailable subject for child's grade | C1 grade A | Look for subject of other grade | S-OTHER | Not selectable | Medium | Guardian · Pending Decision (OQ-BL-01) |
| GRD-SB-045 | Family discount | Banner on Children list | GD-3 | Open Children/List | – | Shows tiers 12% / 15% / 20% for 1 / 2 / 3+ students | Medium | Guardian · Ready |
| GRD-SB-046 | Family discount | Discount applied at checkout | GD-1, GD-2, GD-3 | Purchase same item as each | item X | Applied % per number of linked students; record base vs final | High | Guardian · Blocked (OQ-BL-08) |

### 6.4 Checkout, payment, errors

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-050 | Checkout | Both methods shown | Checkout open | Read | – | الدفع الإلكتروني (Visa/Master) and محفظة التطبيق | High | Guardian · Ready |
| GRD-SB-051 | Checkout | Summary equals selection | From T-A single lecture | Read summary | T-A, S1, "محاضرة فردية" | Teacher, subject, session type and total equal selection | High | Guardian · Pending Decision (OQ-UI-01) |
| GRD-SB-052 | Checkout | Child shown/confirmed in checkout | GD-2 | Read summary | C2 | Child name shown (or record absence) | High | Guardian · Pending Decision (OQ-BL-05) |
| GRD-SB-053 | Payment | Wallet debit exact | WAL-OK=balance B | Pay price P | – | New balance = B − P; Transactions list has entry | Critical | Guardian · Ready |
| GRD-SB-054 | Payment | Insufficient wallet | WAL-LOW | Pay | – | Insufficient-balance sheet → Topup → back to same checkout with same selections | High | Guardian · Blocked (OQ-SR-19) |
| GRD-SB-055 | Payment | Card declined | Gateway decline card | Pay by card | decline card | Failure message; no subscription; no debit | High | Guardian · Blocked (OQ-TD-04, OQ-SR-18) |
| GRD-SB-056 | Payment | Close checkout without paying | Checkout open | Dismiss | – | No subscription; wallet unchanged | High | Guardian · Ready |
| GRD-SB-057 | Payment | Double tap confirm | WAL-OK | Tap twice quickly | – | One purchase, one debit | High | Guardian · Ready |
| GRD-SB-058 | Payment | Connection lost during payment | WAL-OK | Go offline at confirm | – | Defined outcome; no double charge (E-02 not designed) | Medium | Guardian · Blocked (OQ-SR-18) |
| GRD-SB-059 | Payment | Success sheet | After paid | Read | – | Success message; defined next action | Medium | Guardian · Pending Decision (OQ-UI-09) |
| GRD-SB-060 | Payment | Price changes between selection and pay | Teacher edits price | Open modal → teacher edits → pay | – | Server price/clear update message; no mismatch | Medium | Guardian, Teacher · Blocked (OQ-SR-11) |
| GRD-SB-061 | Payment | Tamper client total | Network tools | Modify amount in request | – | Server ignores/rejects | High | Guardian · Blocked (OQ-API-02) |

### 6.5 Lifecycle & duplicates

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-070 | Lifecycle | Active after purchase | After GRD-SB-010 | Open Subscriptions | – | Entry present in active state | Critical | Guardian · Pending Decision (OQ-SR-10) |
| GRD-SB-071 | Duplicate | Same item, same child | C-ACTIVE has item X | Try buying X again | X | Blocked or warned; no second charge | High | Guardian · Pending Decision (OQ-SR-09) |
| GRD-SB-072 | Duplicate | Same item, sibling | C1 has X | Buy X for C2 | X | Allowed; independent entry per child | High | Guardian · Pending Decision (OQ-BL-11) |
| GRD-SB-073 | Overlap | Lecture then chapter containing it | C1 owns L1 | Buy CH1 | – | Defined (allow/block/credit) | Medium | Guardian · Blocked (OQ-SR-09) |
| GRD-SB-074 | Overlap | Term while year active | C1 has year | Buy term | – | Defined | Medium | Guardian · Blocked (OQ-SR-09) |
| GRD-SB-075 | Expiry | Last day vs day after | Time control | Observe status/access at end boundary | – | Active until end; expired after | High | Guardian, Admin · Blocked (OQ-AD-07) |
| GRD-SB-076 | Renewal | Renew expired | C-EXP | Tap تجديد/renew | – | Checkout for same plan; reactivates | High | Guardian · Pending Decision (OQ-SR-08) |
| GRD-SB-077 | Renewal | Renew while active | C-ACTIVE | Tap renew | – | Extend or blocked; record | Medium | Guardian · Pending Decision (OQ-SR-08) |
| GRD-SB-078 | Lifecycle | Lecture consumed | Lecture watched/attended | Check status | L1 | Status consumed/completed or still active; record | Medium | Guardian, Student · Blocked (OQ-SR-10) |
| GRD-SB-079 | Lifecycle | Pending/rejected/cancelled | – | Look for such states | – | Record presence; none designed | Medium | Guardian · Blocked (OQ-SR-10) |
| GRD-SB-080 | Lifecycle | Cancel subscription | C-ACTIVE | Look for cancel control | – | Cancel flow + refund policy | Medium | Guardian · Blocked (OQ-BL-14) |

### 6.6 Negative / security / cross-role

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SB-090 | Negative | Purchase with no linked child | GD-0 | Try to reach checkout | – | Cannot purchase; prompt to add child | High | Guardian · Pending Decision (OQ-BL-04) |
| GRD-SB-091 | Negative | Child not selected (multi-child) | GD-2, none selected | Start purchase | – | Forced child selection | High | Guardian · Pending Decision (OQ-BL-02) |
| GRD-SB-092 | Negative | Unavailable option after modal open | Teacher removes/unpublishes | Pay | – | Clear error; no charge | Medium | Guardian, Teacher · Blocked |
| GRD-SB-093 | Negative | Purchase for unlinked child (API) | GD-1, child of another guardian | Send purchase request with other child id | – | 403/404; no purchase | High | Guardian ×2 · Blocked (OQ-API-03) |
| GRD-SB-094 | Negative | Custom package quantity 0 or 6 via API | – | POST with 0 and 6 subjects | – | Rejected | Medium | Guardian · Blocked (OQ-API-02) |
| GRD-SB-095 | Cross-role | Teacher sees +1 subscriber and earnings | After GRD-SB-010 | Teacher dashboard | T-A | Students/earnings updated after commission | Medium | Teacher · Blocked (OQ-AD-06) |
| GRD-SB-096 | Cross-role | Admin sees the subscription | After purchase | Admin dashboard | – | Subscription visible with child/guardian/teacher | Medium | Admin · Blocked (OQ-AD-04) |
| GRD-SB-097 | Cross-role | Admin changes package price | Admin | Edit price; Guardian reloads | silver | New price shown and charged | Medium | Admin, Guardian · Blocked (OQ-AD-03) |
| GRD-SB-098 | Security | Unauthenticated checkout | Logged out | Open checkout URL | – | Redirect to login | High | None · Ready |

Total: 66.
