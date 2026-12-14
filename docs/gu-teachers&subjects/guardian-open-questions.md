# Guardian — Open Questions & Decisions Required

Prepared 2026-11-26. Nothing here is silently resolved. Columns: **ID · Module/Screen · Unclear rule · Available evidence · Why it matters for automation · Decision/action required from you**. "Default used" = nothing is assumed unless stated; cases marked *Pending Decision* use the stated default, *Blocked* cases wait for the answer.
Priority hint: **★** = decide first (blocks core flow / many cases).

## 1. Business logic (BL)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-BL-01 ★ | Subjects, Teachers, Packages | Are Subjects/Teachers/Custom-Package scoped to the **selected child** (grade/stage/country) or to the guardian? | PA T-14/T-15 are for students; Guardian frames have no rule | Defines every list assertion and the "unavailable subject" cases | State the scoping rule per list |
| OQ-BL-02 ★ | Home chip, Subscriptions, stats | Does the selected child act globally (all pages) or per page? Does Subscriptions combine all children? | Select-Modal + chip exist; no rule | Child switching and sync assertions | State global vs per-page; combined vs filtered |
| OQ-BL-03 | Subjects/Details | What does choosing a subject do (open teachers, open subscription options, content)? | `Card/Subject-Select`, 3 variants, canvas cluster with Teachers/Select + Custom-Package | Navigation assertions | Describe the intended path |
| OQ-BL-04 | Purchase | May a guardian buy for a child whose link is pending/unaccepted, or with no child? | PA BR-09.2/09.3 link lifecycle; no purchase rule | Negative cases SB-090, E2E-012 | Allowed/blocked + message |
| OQ-BL-05 ★ | Checkout, subscription record | Who owns the subscription (child / guardian / both)? Which wallet pays? Is the child shown at checkout? | Checkout summary shows teacher/subject/type only | Whole sync chain | State ownership and payer; confirm checkout shows child |
| OQ-BL-06 ★ | Child account | Does the child get access immediately? Is the child notified? Where does it appear in the child's app? | Student Packages page exists; no rule | Cross-account verification | State child-side behaviour |
| OQ-BL-07 | Subscriptions page | Does a "guardian's own" subscription exist (not for a child)? What would it cover? | Request wording; frames show only course cards | Scope of "guardian's own subscriptions" | Confirm existence or that all are child-based |
| OQ-BL-08 | Children/List, checkout | Family discount (12/15/20% by number of students): what does it apply to, when, does it stack with packages/custom/referral? | Banner text only | Price assertions | State formula and scope |
| OQ-BL-09 | Children | What happens to subscriptions when a child is unlinked/removed? Is there an unlink flow? | Only add/link frames | Lifecycle cases | State effect on both accounts |
| OQ-BL-10 | Profile/educational info | Effect of a child's grade/stage change on active subscriptions and lists | None | SY-052 | State rule |
| OQ-BL-11 | Multi-child | Do subscriptions or packages ever span siblings (transfer/share)? | QH S11 "no cross-account leakage" | Isolation tests | Confirm none |
| OQ-BL-12 | Visibility | Do guardians see/purchase published-but-unscheduled lectures, hidden subjects, subjects with no teachers? | EF §10 (student rule) | Availability cases | Confirm same rule |
| OQ-BL-13 ★ | Teachers | Teacher listing restrictions by child's grade/subject and existing subscription | None | Teachers filtering | State rule |
| OQ-BL-14 | Refund/cancel | Refund and cancellation policy | PA BR-04.5 "does not exist", R-04 | Cancel cases | Provide policy or confirm out of scope |
| OQ-BL-15 | Home | Guardian with no children: Subjects/Teachers/Subscriptions pages — what shows? | `home-noChild` frame, annotation | Empty/negative cases | Describe behaviour |

## 2. Subscription rules (SR)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-SR-01 ★ | Session-Type-Modal | Which options exist: 2 (App: term, year) or 4 (QA page: single, monthly, term, year)? Which frame is canonical? | `1127:65632` vs `3211:54079` | Which purchase types to automate | Name the authoritative option list |
| OQ-SR-02 | Modal / BR-07.3 | Does "اشتراك شهري" exist? Relationship of "quarterly" billing to "term" | Only QA variant shows monthly; PA says annual+quarterly | Type coverage | Confirm each |
| OQ-SR-03 | Subscriptions | Does a "multiple lectures (N)" bundle exist? Min/max N? | No evidence | Boundary tests (min/max quantity) | Confirm or declare unsupported |
| OQ-SR-04 | Chapter | Guardian purchase path for a chapter (باب); coverage; are later-added lectures included? | SH Chapter_Price, EF levels; no guardian UI | Chapter cases | Describe flow or mark unsupported for guardian |
| OQ-SR-05 | Term | Term windows (admin), current term determination, buying past/future term, mid-term proration | EF note 3, §9 | Term cases and expiry dates | Provide rules and example dates |
| OQ-SR-06 | Year | Year expiry: 12 months from purchase or academic-year end? | None | Expiry boundary | State rule |
| OQ-SR-07 | All types | Duration/expiry for lecture, chapter, term, year, packages | None | Expiry cases | Table of durations |
| OQ-SR-08 | Renewal | Which types are renewable; meaning of "تجديد"; auto-renew; renew before expiry | Student Packages "تجديد" only | Renewal cases | State rules |
| OQ-SR-09 ★ | Repurchase | Same item twice, overlapping coverage (lecture→chapter, term→year), sibling purchases | None | Duplicate/active-subscription cases | State block/allow/credit per pair |
| OQ-SR-10 ★ | Lifecycle | Status model: active/pending/rejected/expired/cancelled/consumed; transitions; who approves "pending" | No frames | Status assertions | Provide list + labels |
| OQ-SR-11 | Pricing | How term/year/chapter prices derive (separate prices vs sums, discounts); price change after listing | SH Lecture/Chapter prices only | Price assertions | State formula |
| OQ-SR-12 ★ | Custom package | Discount per subject count (1..5; PA says 0/20/40); base subject price; why mock shows saved 120 with 1 subject | `Custom-Package` texts | Calculation cases | Provide tier table and base prices |
| OQ-SR-13 | Packages | Price source: 120 vs 299/499; currency ر.س vs ج.م; annual −30% | PA R-03, Q7 | Price assertions | Single price list |
| OQ-SR-14 | Packages | What a package covers (subject chosen by whom, all teachers of the subject?) | PA BR-07.1 | Coverage cases | Define |
| OQ-SR-15 | Free lecture | Purchase flow for price 0 (no checkout? still a subscription?) | SH T-15, EF note 16 | Free cases | Define |
| OQ-SR-16 | All | Partial subscriptions supported? | None | Boundary cases | Confirm |
| OQ-SR-17 | Subscriptions page | Meaning of "progress %" (content progress vs time vs lectures remaining); remaining balance display | Layer names only | Display assertions | Define |
| OQ-SR-18 | Failure | Failed payment: retry, subscription state, duplicate-charge protection; guardian failure screen | Student Failed-Sheet only; E-02 not designed | Failure cases | Define |
| OQ-SR-19 | Insufficient wallet | Guardian insufficient-balance sheet and return-to-checkout behaviour | Student-only per PA T-07; guardian Topup frames exist | Wallet cases | Confirm same behaviour |
| OQ-SR-20 | Discounts | Do referral/first-subscription discounts apply to guardians? | Referral is students-only (med test cases) | Price cases | Confirm |
| OQ-SR-21 | Payment | Promo codes, other methods beyond card/wallet | PA BR-04.1 | Payment cases | Confirm |
| OQ-SR-22 | Modal/Checkout | How "حصة فردية" session booking relates to buying a lecture (checkout says "نوع الجلسة") | B1/B2 | Single-lecture definition | Define |

## 3. UI / Navigation (UI)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-UI-01 | Checkout | Which Checkout-Modal/Success variant belongs to which flow (-02 booking, -03/-05 subject/package?) | 5 checkout + 4 success variants | Locators per flow | Map variants to flows |
| OQ-UI-02 | Subjects/Details | Meaning of Details / -02 / -03 | Same components | State assertions | Name each state |
| OQ-UI-03 | Teachers | Difference of `Teachers/Select` vs `Teachers/List`; entry points; Lesson-Type filter | Layer names | Navigation | Describe |
| OQ-UI-04 ★ | Subscriptions page | Toggle labels and what each lists; `Subscriptions/My-Courses` vs `Courses/My-Courses` | Layers only | Page assertions | Provide labels/content |
| OQ-UI-05 | Subscriptions page | Is there a child selector/label on the page? | No child layer found | Child association | Confirm design |
| OQ-UI-06 | Global | Empty/loading/error states (none designed except Notifications) | PA R-09 | State cases | Provide expected UI or accept characterisation |
| OQ-UI-07 | Home | Entry points to Teachers/Subjects (no tabs); search behaviour | Frames | Navigation | Confirm |
| OQ-UI-08 | Teacher details | The four priced cards (labels) and Schedule block meaning | Layer names | Price/option assertions | List labels and meaning |
| OQ-UI-09 | Success sheets | Content and next destination | "Message Text" only | Post-purchase navigation | Define |
| OQ-UI-10 | Home | Final order of Home sections (packages above children status — UX note #5) | PA §5 | Locators | Confirm |
| OQ-UI-11 | Wallet | Guardian insufficient-balance sheet missing | Frames list | Wallet cases | Provide or confirm reuse |
| OQ-UI-12 ★ | Figma | Visual verification of Guardian screens was not possible (access lost) | Tool error | UI assertions | Restore Figma access or send exported screenshots |

## 4. API / Backend (API)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-API-01 ★ | All | API docs/Postman/Swagger for children, subjects, teachers, subscriptions, checkout (base `https://twenty.namiprotoflio.com/api`) | None in project | Backend assertions, setup shortcuts | Provide collection |
| OQ-API-02 | Checkout | Request shape (child id, option, quantity); server-side price validation | None | Tamper/boundary tests | Provide |
| OQ-API-03 | Security | Expected response for another guardian's child (403/404) | None | Security cases | State |
| OQ-API-04 | Payment | Idempotency/duplicate protection | None | Double-tap cases | State |
| OQ-API-05 | Data model | Subscription fields/status enums; gateway callbacks | None | Status mapping | Provide |
| OQ-API-06 | Sync | Propagation to child/guardian views (real-time/refresh) | None | Wait strategy | State latency/refresh model |
| OQ-API-07 | Setup | May tests create/expire subscriptions through API/DB? | None | Expiry/data setup | Authorise approach |

## 5. Test data & accounts (TD)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-TD-01 ★ | Accounts | Guardian credentials/phones and OTP method | WD #5 only for OTP value | Cannot log in | Provide GD-0/1/2/3/X/PEND |
| OQ-TD-02 ★ | Accounts | Child accounts and credentials, linked to guardians | None | Cross-account checks | Provide C1..C3, C-UNI |
| OQ-TD-03 ★ | Teachers | Teacher T-A with approved/scheduled content and exact prices | None | Price assertions | Provide accounts + prices |
| OQ-TD-04 | Payment | Gateway test cards/environment; wallet funding | None | Card/top-up cases | Provide |
| OQ-TD-05 | States | How to get expired/consumed subscriptions | None | Expiry cases | Provide method |
| OQ-TD-06 | Catalogue | Grades, stages, subjects, university data per child | None | Scoping cases | Provide |
| OQ-TD-07 | Packages | Packages configured in admin | None | Package cases | Provide |
| OQ-TD-08 | Environment | Is the Guardian module available on the **web** staging (WD says web only)? | Mobile-first Figma | Whole suite | Confirm |

## 6. Admin actions & dependencies (AD)

| ID | Module/Screen | Unclear rule | Evidence | Why it matters | Decision / action |
|---|---|---|---|---|---|
| OQ-AD-01 | Admin dashboard | Approve teacher content (BR-08.1) so it is purchasable | PA BR-08.1, R-01 (no admin design) | Prerequisite for every purchase | Do/confirm approvals for T-A |
| OQ-AD-02 | Admin | Define term windows | EF note 3 | Term cases | Configure and tell me dates |
| OQ-AD-03 | Admin | Package pricing/discount tiers, family discount, Verified threshold | PA T-09 | Price cases | Configure and tell me values |
| OQ-AD-04 | Admin | View/modify/cancel/expire subscriptions; disable subjects | None | Expiry/cancel/admin-verify cases | Confirm availability |
| OQ-AD-05 | Admin | Guardian-child link approval (who accepts) | PA BR-09.3 | Link prerequisites | Decide |
| OQ-AD-06 | Admin/Teacher | Commission and teacher earnings after subscription | None | Cross-role cases | Provide rate |
| OQ-AD-07 | Admin | Time control to force expiry boundaries | None | Expiry boundary cases | Authorise method |

**Total open questions: 71** (BL 15 · SR 22 · UI 12 · API 7 · TD 8 · AD 7). Decide-first (★): OQ-BL-01, 02, 05, 06, 13 · OQ-SR-01, 09, 10, 12 · OQ-UI-04, 12 · OQ-API-01 · OQ-TD-01, 02, 03.
