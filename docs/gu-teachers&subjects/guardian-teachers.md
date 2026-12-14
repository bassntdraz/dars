# Guardian — Teachers (المعلمين)

Prepared 2026-11-26. Tags and source codes as in `guardian-subjects.md` §header. Open questions in `guardian-open-questions.md`. Accounts legend in `guardian-test-data-requirements.md`.

## 0. Evidence limits
Figma could not be viewed (no access). Teacher frames are described from layer names. Teacher card/detail **values** (names, prices, schedule) are placeholders in the file and are not rules. No API documentation.

## 1. Screen inventory

| # | Frame | Node (App / QA) | Known content |
|---|---|---|---|
| T1 | `Guardian/Teachers/List` | `1127:65475` / `3211:53854` | Header; search; **3 dropdown filters** (Subject ×… ) and sort label "ترتيب :"; `Teacher Cards Container` [CONFIRMED names] |
| T2 | `Guardian/Teachers/Select`, `Select-02` | `2361:37962`, `2361:37994` / `3211:56721` | Search icon, "Button Text", placeholder, 3 dropdowns (Subject), sort "ترتيب :", 4 teacher columns; **no bottom nav**. Differs from T1 by a `Button` and by position in the Subjects/Custom-Package cluster [INFERRED: teacher picking step of a subscription flow] |
| T3 | `Guardian/Teachers/Details` | `1127:65511` / `3211:53889` | Cover + avatar; **Teacher Name**, **Teacher Subject**; 3 social icons; stat cards **Rating** (count + score, e.g. 4.6) and **Students** (count); intro video area (Title + player); **Schedule Container** (2 slots with City Name/Period/Time layers); **4 priced option cards** (each: Title, Description, Price ×2 layers) *(App frame has 4 "Title/Description/Price" groups)*; reviews preview with "View All Link" + 3 Review cards; bottom `Button Container` (CTA label unread) |
| T4 | `Guardian/Teachers/Details-02` | `1127:68721` / `3211:53972` | Variant: header with back and "تفاصيل المعلم", subject chip with timer icon, 4 stat Value/Label pairs, same priced options, schedule; no reviews block [GAP: purpose of variant] |
| T5 | `Guardian/Reviews/List`, `View`, `Add*` | `1127:65594`… | Reviews of the teacher; guardian can see ratings even if student hid them (PA BR-06.2, QH S10) |
| T6 | Filter sheets `Guardian/Filters/Subject-02`, `Sort-02`, `Lesson-Type`, `Rating-02` | `1127:65741/65751/65761/65771` | Subject, sort, lesson type, rating filters (14 filter screens project-wide) |
| T7 | `Guardian/Booking/Session-Type-Modal` | `1127:65632` / `3211:54079` | "كيف تفضل أن تتعلّم؟ — اختر الأسلوب الذي يناسب وقتك وطريقة تعلّمك." **App frame: 2 options** (خطة الفصل الدراسي · اشتراك سنوي). **QA-page frame: 4 options** (حصة فردية · اشتراك شهري · خطة الفصل الدراسي · اشتراك سنوي), each with description + price **[CONFLICT OQ-SR-01]** |
| T8 | `Guardian/Payment/Checkout-Modal-02` / `Success` | `1127:65673`, `1127:65735` | Booking checkout with summary المعلم / المادة / نوع الجلسة and total |
| T9 | Home sections "معلمون مناسبون لك" | `1127:63713` | Teacher card entry on Home; there is **no Teachers tab** in the bottom nav [CONFIRMED] |

## 2. Navigation map

```
Home ── "معلمون مناسبون لك" ─▶ Teachers/List ─ card ─▶ Teachers/Details ─ CTA ─▶ Session-Type-Modal ─▶ Checkout-Modal-02 ─▶ Success
Home ── search / filters (Subject, Sort, Lesson-Type, Rating) ─▶ Teachers/List
Teachers/Details ── "View All" ─▶ Reviews/List
Subjects/Details ─▶ Teachers/Select ─ card ─▶ Teachers/Details | Custom-Package    [INFERRED]
```
Student loop for comparison [CONFIRMED, PA §2.2]: `Dashboard → Search/Filters → Teachers/List → Details → Reviews → Booking/Session-Type-Modal → Payment/Checkout-Modal [Card|App Wallet]` → insufficient balance → Wallet/Topup · failure → Failed-Sheet · success → Booking/Success.

## 3. Business logic

### 3.1 Confirmed
| # | Rule | Source |
|---|---|---|
| TC-R1 | Teachers list can be filtered by subject, rating, sort, lesson type | PA §2.2, FG filter frames |
| TC-R2 | Teacher with rating > 4.4 shows the **Verified** badge on the teacher card; threshold is admin-configurable (change to 4.6 removes it from a 4.5 teacher without republish) | PA T-08/T-09 |
| TC-R3 | Guardian sees teacher ratings even when the student disabled "rate me" | PA BR-06.2, QH S10 |
| TC-R4 | Selling units per teacher: lecture, chapter (باب), term, year; term is derived from admin-defined windows | EF §9, note 3 |
| TC-R5 | Content visibility for a subscriber: published AND scheduled AND time arrived AND subscribed | EF §10 |
| TC-R6 | A lecture priced 0 shows "مجاني"; only one free lecture per subject | EF note 16, SH T-15 |
| TC-R7 | Checkout payment methods: card (Visa/Master) or app wallet | PA BR-04.1 (inferred) + FG Checkout |
| TC-R8 | Teacher content is hidden from students until admin approval | PA T-05, BR-08.1 |

### 3.2 Not confirmed
- Whether the Teachers list is scoped to the **selected child** (grade/subject/stage/country) (OQ-BL-13).
- What the four priced cards on Teachers/Details are (lecture / chapter / term / year? labels unread) (OQ-UI-08).
- What "Schedule Container" slots are (teacher availability, live schedule, or upcoming lectures) (OQ-UI-08).
- Which options in the Session-Type-Modal are valid (2 vs 4) (OQ-SR-01).
- Effect of an **existing subscription** on teacher visibility or on the CTA (hidden/disabled/"subscribed" label) (OQ-SR-09, OQ-BL-13).
- Restrictions for grade/subject/subscription status: none documented (OQ-BL-13).
- How "selecting a teacher" becomes "subscribing": design shows details → CTA → modal → checkout, so **selection itself creates nothing**; a subscription exists only after payment success [INFERRED from flow]. Where the subscription is attached (teacher+subject? child?) is OQ-BL-05.

## 4. Relationship: selecting a teacher vs subscribing
1. Browsing/selecting a teacher is read-only [INFERRED].
2. The CTA on Teachers/Details opens the Session-Type-Modal, where the unit/billing option is chosen (OQ-SR-01).
3. Checkout summarises المعلم · المادة · نوع الجلسة · المبلغ الإجمالي, then pays by card or wallet.
4. On success a Success sheet appears; resulting subscription visibility is in `guardian-child-subscription-sync.md`.
5. Whether subscription is per teacher, per teacher+subject, or per subject is **undefined** (OQ-SR-14).

## 5. Test cases (`GRD-TC`)

Columns, statuses and priority rules as in `guardian-subjects.md` §4.

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-TC-001 | Access | Reach Teachers/List from Home | GD-1 | Tap "معلمون مناسبون لك" (view all / card) | GD-1 | Teachers/List opens with cards | High | Guardian · Ready |
| GRD-TC-002 | Access | No Teachers tab in bottom nav | GD-1 | Inspect nav | – | Tabs = الرئيسية، الإحصائيات، الاشتراكات، حسابي only | Low | Guardian · Ready |
| GRD-TC-003 | UI | List card content | T1 | Read first card | T-A | Teacher image/name, subject, rating, (price?) present; values equal teacher profile | Medium | Guardian, Teacher · Pending Decision (OQ-UI-12) |
| GRD-TC-004 | UI | Filter controls present | T1 | Inspect | – | Search, subject dropdown, sort "ترتيب :", other dropdowns visible | Medium | Guardian · Pending Decision (OQ-UI-03) |
| GRD-TC-005 | Filter | Filter by subject | Teachers of S1 and S2 | Choose S1 | S1 | Only S1 teachers listed | High | Guardian, Teacher · Ready |
| GRD-TC-006 | Filter | Sort | ≥3 teachers | Choose each sort option | – | Order follows option; option set recorded | Medium | Guardian · Ready |
| GRD-TC-007 | Filter | Filter by rating | Teachers rated 3.5/4.8 | Choose rating filter | – | Only teachers meeting the threshold | Medium | Guardian · Ready |
| GRD-TC-008 | Filter | Filter by lesson type | Live and recorded teachers | Choose lesson type | – | Matches lesson type | Medium | Guardian · Pending Decision (OQ-UI-03) |
| GRD-TC-009 | Filter | Search by teacher name | T-A exists | Search name | "T-A name" | T-A listed; non-matching hidden | Medium | Guardian · Ready |
| GRD-TC-010 | Filter | No results | – | Search nonsense | "zzzzqq" | Empty state | Low | Guardian · Blocked (OQ-UI-06) |
| GRD-TC-011 | Child scope | List is relevant to selected child | GD-2 (C1 grade A, C2 grade B) | Select C1, read list; select C2, read list | GD-2 | Teachers teach the child's grade/subject; lists differ per child | Critical | Guardian, Teacher · Pending Decision (OQ-BL-13) |
| GRD-TC-012 | Child scope | Teacher of another grade not offered | T-X teaches grade B only | As C1 (grade A) open list | T-X | T-X not listed (or not purchasable) | High | Guardian, Teacher · Pending Decision (OQ-BL-13) |
| GRD-TC-013 | Navigation | Card opens details | T1 | Tap card | T-A | Teachers/Details opens | Critical | Guardian · Ready |
| GRD-TC-014 | UI | Details header & stats | T3 | Read | T-A | Name, subject, rating score + count, students count equal teacher data | Medium | Guardian, Teacher · Ready |
| GRD-TC-015 | UI | Verified badge | Teacher rating 4.5 with threshold 4.4 | Open list/details | T-V | Verified shown; hidden under threshold | Medium | Guardian, Admin · Pending Decision (OQ-AD-03) |
| GRD-TC-016 | UI | Intro video block | Teacher with video | Open details | T-A | Player area renders; plays | Low | Guardian · Pending Decision (OQ-UI-08) |
| GRD-TC-017 | UI | Schedule block | Teacher with schedule | Open details | T-A | Slots show period/time in 12-hour format | Low | Guardian · Pending Decision (OQ-UI-08) |
| GRD-TC-018 | UI | Priced option cards | T3 | Read all priced cards | T-A | Each card has title, description, price in EGP; prices equal teacher-set prices | Critical | Guardian, Teacher · Pending Decision (OQ-UI-08) |
| GRD-TC-019 | UI | Free lecture label | Teacher with price 0 lecture | Open details | T-FREE | Shows "مجاني", no pay step needed (per product) | Medium | Guardian, Teacher · Pending Decision (OQ-SR-15) |
| GRD-TC-020 | Reviews | Reviews preview & View All | Teacher with reviews | Tap "View All" | T-A | Reviews/List opens with ≥ preview items | Low | Guardian · Ready |
| GRD-TC-021 | Reviews | Guardian sees rating hidden from student | Student disabled "rate me" | Open reviews as guardian | C1 | Rating visible to guardian | Medium | Guardian, Student · Pending Decision |
| GRD-TC-022 | Subscribe | CTA opens plan selection | T3 | Tap CTA | T-A | Session-Type-Modal opens (options per OQ-SR-01) | Critical | Guardian · Ready |
| GRD-TC-023 | Subscribe | Option set matches teacher offering | T-A offers lecture/chapter/term/year | Open modal | T-A | Options shown = options configured; prices equal | High | Guardian, Teacher · Pending Decision (OQ-SR-01) |
| GRD-TC-024 | Subscribe | Selecting a teacher alone creates nothing | GD-1 | Browse details, close without paying | C1 | No subscription in Subscriptions page; wallet unchanged | High | Guardian · Ready |
| GRD-TC-025 | Subscribe | Existing active subscription changes CTA | C-ACTIVE with T-A | Open T-A details | C-ACTIVE | CTA hidden/disabled/"مشترك"; record | High | Guardian · Pending Decision (OQ-SR-09) |
| GRD-TC-026 | Subscribe | Expired subscription allows re-subscribe | C-EXP with T-A | Open details | C-EXP | CTA available (renew) | High | Guardian · Pending Decision (OQ-SR-08) |
| GRD-TC-027 | Visibility | Teacher content not approved is hidden | T-NEW unapproved | Search teacher | T-NEW | Not listed | High | Guardian, Teacher, Admin · Blocked (OQ-AD-01) |
| GRD-TC-028 | Visibility | Unpublished/unscheduled lecture not purchasable | Lecture published, unscheduled | Open details | L-UNSCH | Lecture not offered/visible [TC-R5] | Medium | Guardian, Teacher · Pending Decision (OQ-BL-12) |
| GRD-TC-029 | Select flow | Teachers/Select reached from subject | Subjects/Details | Continue | S1 | Teachers/Select lists teachers of S1 only | High | Guardian · Pending Decision (OQ-UI-03) |
| GRD-TC-030 | Select flow | Pick teacher in Select → next step | GRD-TC-029 | Tap teacher | T-A | Moves to details or custom package; record | Medium | Guardian · Pending Decision (OQ-UI-03) |
| GRD-TC-031 | Security | Unauthenticated | Logged out | Open teacher URL | – | Redirect to login | High | None · Ready |
| GRD-TC-032 | Security | Teacher cannot open Guardian teacher flow | Teacher session | Open Guardian route | – | Denied | Low | Teacher · Blocked (route unknown) |
| GRD-TC-033 | No child | GD-0 opens teacher details and tries to subscribe | GD-0 | Open T-A → CTA | T-A | Prompted to add/select child, or blocked; no purchase | High | Guardian · Pending Decision (OQ-BL-04, OQ-BL-15) |
| GRD-TC-034 | State | Loading/Error | Throttle/offline | Open Teachers | – | Loader/error+retry | Low | Guardian · Blocked (OQ-UI-06) |
| GRD-TC-035 | Cross-role | Teacher edits price after listing | T-A edits lecture price | Teacher changes price; Guardian refreshes | T-A | New price shown to guardian and used at checkout | Medium | Guardian, Teacher · Pending Decision (OQ-SR-11) |

Total: 35.
