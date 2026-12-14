# Guardian ↔ Child Subscriptions — Relationship & Cross-Account Synchronisation

Prepared 2026-11-26. Tags/sources as in `guardian-subjects.md`. Questions in `guardian-open-questions.md`. **This relationship is almost entirely undocumented; the document traces what is evidenced hop by hop and marks every break in the chain as a gap. Nothing here is an implementation fact** (no API or code was available).

## 0. Evidence summary
| Evidence | Says |
|---|---|
| PA §2.5 / epic 12, QH S11 | Guardian "pays on behalf of the child" (9 payment screens); exit criterion "complete linking, monitoring and payment **without cross-account leakage**" |
| FG `Guardian/Subscriptions/My-Courses` (`1127:66676`) | Subscriptions tab page: 2-way toggle (`ButtonToggel` ×2), cards (icon, Title, Subtitle, progress % + label) |
| FG `Guardian/Courses/My-Courses` (`1127:66836`) | Sibling page with the same structure |
| FG `Guardian/Home/Dashboard` | Child chip; stat cards "دروس مشترك بها 05" · "التقدم العام 88%" · "غياب 02" · "حصص حضرها 42" (child-level numbers) |
| FG `Guardian/Children/Select-Modal` (`1111:50682`) | "اختار الطالب" — rows Name + Class + selection indicator |
| FG `Guardian/Children/List` (`1127:73651`) | "الأبناء", "إضافة فرد جديد", family-discount banner 12/15/20% |
| FG `Student/Subscriptions/Packages` (`5044:47223`) | Student's own subscriptions page: "تجديد" + "اشترك الآن" cards |
| SH Parent Linking Flow GR-01…GR-04, Student Add Guardian ST-01/02 | Link mechanics (search by guardian phone, link without code or with 4-digit code, notification to student) |
| PA BR-09.2/09.3 | Link goes search → request → accept/deny; **who accepts is open** |

## 1. Traced flow (purchase → everywhere)

| Hop | What happens | Evidence | Break/gap |
|---|---|---|---|
| H1 | Guardian chooses the child (Home chip → Select-Modal; list in Children/List) | CONFIRMED frames | Whether the choice is global or per page (OQ-BL-02) |
| H2 | Guardian browses subjects/teachers/packages | See subjects/teachers files | Child scoping unknown (OQ-BL-01/13) |
| H3 | Checkout | `Checkout-Modal-02/03/05` | **Child not displayed** in the summary (OQ-BL-05) |
| H4 | Payment from guardian wallet or card | PA BR-04.1, Wallet frames | Whose wallet (guardian's) is **inferred** (OQ-BL-05) |
| H5 | Subscription record created | – | Owner (child / guardian / both), keys (child+teacher+subject?) unknown (OQ-BL-05, OQ-API-05) |
| H6 | Appears on Guardian Subscriptions page | B7 exists | Child label, grouping, filtering by selected child unknown (OQ-UI-05, OQ-BL-02) |
| H7 | Appears for the child | `Student/Subscriptions/*`, child's content | Child's page for purchased-by-guardian items unknown; notification to child unknown (OQ-BL-06) |
| H8 | Guardian Home numbers update | Stat cards exist | Which child's data the cards show and when they refresh (OQ-BL-02, OQ-API-06) |
| H9 | Teacher/admin side | – | Subscriber identity, earnings, commission (OQ-AD-06) |

## 2. Guardian Subscriptions page (what is known)
- Tab "الاشتراكات" in `Nav/Guardian-Tabs` (الرئيسية · الإحصائيات · الاشتراكات · حسابي).
- Top: toggle with two options (labels unread; could be active/ended, or subjects/courses) [OQ-UI-04].
- Cards (`Teacher Cards Container` → `Card`): header with subject icon + a small left column ("Progress Label"), `Title`, `Subtitle`, a progress bar with `Progress Percentage` and `Progress Label`. 5 cards in the frame.
- **No child name/avatar layer exists on the cards or in the page header** [CONFIRMED by layer names] → how the guardian identifies the child is undefined, unless the page is filtered by the selected child.
- **No remaining-lectures/balance layer**; the only quantity is the progress percentage (OQ-SR-17).
- **No "guardian-owned vs child-owned" distinction** exists in the frames (OQ-BL-07).

## 3. Answers to the specific questions
| Question | Answer from evidence |
|---|---|
| Grouping (child / subject / teacher / type) | **Unknown.** Cards show subject icon + title/subtitle only |
| How the guardian identifies the child | **Not designed on the page**; only via global selected child (unverified) |
| Switch between children | Yes at Home (Select-Modal); whether the Subscriptions page reacts is unknown |
| Purchase for one child affects another | **Unknown** (OQ-BL-11); QH S11 requires "no cross-account leakage" |
| Page combines all children | **Unknown** (OQ-BL-02) |
| Display of status / remaining | Progress % only; statuses undefined (OQ-SR-10) |
| Child-purchased vs guardian-owned display | No such concept in design |
| Child added/removed/changes education info | Add: link flow documented; **remove: no frame**; **grade change: no rule** (OQ-BL-09, OQ-BL-10) |
| Cancel/renew/purchase updates both views | Unknown (OQ-API-06); renewal exists only on the student's Packages ("تجديد") |

## 4. Test cases (`GRD-SY`)

Columns/status/priority conventions as in `guardian-subjects.md` §4. Roles: Guardian (GD), Student/child (ST-Cn = child account of Cn), Teacher (T-A), Admin (ADM).

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SY-001 | Guardian page | New purchase appears on Subscriptions page | After GRD-SB-010 for C1 | GD → الاشتراكات | C1, T-A, L1 | New card present (subject/teacher title) | Critical | Guardian · Pending Decision (OQ-UI-04) |
| GRD-SY-002 | Guardian page | Card content correct | GRD-SY-001 | Read card | T-A, S1 | Title/subtitle match purchased subject/teacher; progress starts at 0% | High | Guardian · Pending Decision (OQ-SR-17) |
| GRD-SY-003 | Guardian page | Child identified on card | GD-2, purchase for C2 | Read card/page header | C2 | C2's name visible, or page scoped to selected child; record | Critical | Guardian · Pending Decision (OQ-UI-05) |
| GRD-SY-004 | Guardian page | Toggle options and content | Page open | Tap each toggle option | – | Each option lists its group; record labels | Medium | Guardian · Pending Decision (OQ-UI-04) |
| GRD-SY-005 | Guardian page | Grouping/ordering | ≥3 subscriptions across children/subjects | Read | – | Record grouping (child/subject/teacher/type) and order | Medium | Guardian · Blocked (OQ-UI-04) |
| GRD-SY-006 | Guardian page | Empty subscriptions | GD-1 with C-NONE | Open page | – | Empty state or empty list; no error | Medium | Guardian · Blocked (OQ-UI-06) |
| GRD-SY-007 | Guardian page | No-child guardian | GD-0 | Open page | – | Empty/redirect; record | Medium | Guardian · Pending Decision (OQ-BL-15) |
| GRD-SY-010 | Multi-child | Page scope vs selected child | GD-2 with subs for C1 and C2 | Select C1 → read page; select C2 → read page | GD-2 | Either filtered per child or combined with child labels; record and compare with OQ answer | Critical | Guardian · Pending Decision (OQ-BL-02) |
| GRD-SY-011 | Multi-child | Switching child refreshes page | GD-2 | Switch via Select-Modal while on page | GD-2 | No stale entries | High | Guardian · Pending Decision (OQ-UI-05) |
| GRD-SY-012 | Multi-child | C1 purchase absent for C2 | C1 bought X | View as C2 (Guardian) | X | X not listed under C2 | High | Guardian · Pending Decision (OQ-BL-11) |
| GRD-SY-013 | Multi-child | C1 purchase does not unlock for C2 | C1 bought X | Log in as ST-C2; open X | X | C2 sees purchase CTA (locked) | High | Student · Pending Decision (OQ-BL-11) |
| GRD-SY-014 | Multi-child | Different states per child | C1 active, C2 expired, C3 none | Read page for each | – | Each child shows its own state | High | Guardian · Pending Decision (OQ-SR-10) |
| GRD-SY-020 | Child account | Child sees guardian-bought subscription | After purchase for C1 | Log in as ST-C1 | C1 | Subscription visible in child's subscriptions/My courses | Critical | Student · Pending Decision (OQ-BL-06) |
| GRD-SY-021 | Child account | Child can access the content | GRD-SY-020 | Open the purchased lecture | L1 | Playable/accessible per visibility rule [EF §10] | Critical | Student, Teacher · Pending Decision (OQ-BL-06) |
| GRD-SY-022 | Child account | Child sees payer/ownership | GRD-SY-020 | Look for "bought by" info | – | Record; none designed | Low | Student · Blocked (OQ-BL-05) |
| GRD-SY-023 | Child account | Child notified | After purchase | Child opens notifications | – | Notification of new subscription (if designed) | Medium | Student · Blocked (OQ-BL-06) |
| GRD-SY-024 | Child account | Child cannot see guardian wallet/payments | ST-C1 | Look in child's wallet | – | Guardian wallet data absent | High | Student, Guardian · Ready |
| GRD-SY-025 | Child account | Child purchase appears for guardian | ST-C1 buys by own wallet | GD → page | – | Appears on guardian page (or not) per decision | High | Student, Guardian · Blocked (OQ-BL-05) |
| GRD-SY-026 | Child account | Duplicate: child buys what guardian bought | C1 owns X | ST-C1 tries X | X | Blocked/warned | Medium | Student · Pending Decision (OQ-SR-09) |
| GRD-SY-030 | Home stats | "دروس مشترك بها" updates | C1 had n lessons | Purchase lecture for C1 → Home | C1 | Count = n+1 for C1 only | High | Guardian · Pending Decision (OQ-BL-02) |
| GRD-SY-031 | Home stats | Other child's stats unchanged | GD-2 | Compare C2 stats before/after C1 purchase | C2 | Unchanged | High | Guardian · Pending Decision |
| GRD-SY-032 | Latency | Appears without manual refresh | After success | Navigate to page without reload | – | Visible immediately or after defined delay | Medium | Guardian · Blocked (OQ-API-06) |
| GRD-SY-033 | Persistence | After re-login on both sides | After purchase | Logout/login guardian and child | – | Data intact on both | High | Guardian, Student · Ready |
| GRD-SY-040 | Progress | Progress reflects child's usage | C1 consumed 1 of 4 lectures | Open guardian page | – | Progress % = 25% (or defined rule) | High | Guardian, Student · Blocked (OQ-SR-17) |
| GRD-SY-041 | Status | Active status same both sides | Active sub | Compare guardian vs child | – | Same status wording/meaning | High | Guardian, Student · Pending Decision (OQ-SR-10) |
| GRD-SY-042 | Status | Expiry reflected both sides | Sub reaches end | Check both after expiry | – | Expired on both; child content locked | High | Guardian, Student, Admin · Blocked (OQ-AD-07) |
| GRD-SY-043 | Status | Renewal updates both | C-EXP | Guardian renews | – | Active on both | High | Guardian, Student · Pending Decision (OQ-SR-08) |
| GRD-SY-044 | Status | Cancellation updates both | Cancel exists | Cancel from guardian | – | Both updated; refund per policy | Medium | Guardian, Student · Blocked (OQ-BL-14) |
| GRD-SY-050 | Child changes | Add child after purchase | GD-1 with sub for C1 | Link C2 | C2 | C2 has no subscriptions; C1 untouched | High | Guardian · Pending Decision (OQ-BL-09) |
| GRD-SY-051 | Child changes | Remove/unlink child | Sub for C1 | Unlink C1 (if possible) | C1 | Guardian page drops C1; child keeps/loses access per decision | High | Guardian, Student · Blocked (OQ-BL-09) |
| GRD-SY-052 | Child changes | Child changes grade | Sub for grade A | Change C1 grade (profile/admin) | C1 | Subscription retained/invalidated per decision; subjects list updates | Medium | Guardian, Student, Admin · Blocked (OQ-BL-10) |
| GRD-SY-053 | Child changes | Family discount tier after adding child | GD-1 → GD-2 | Compare price of same item | X | Discount % moves from 12% to 15% | Medium | Guardian · Blocked (OQ-BL-08) |
| GRD-SY-060 | Ownership | Guardian-owned vs child-owned display | – | Look for differences | – | Record; no such concept in design | Low | Guardian · Blocked (OQ-BL-07) |
| GRD-SY-061 | Ownership | Guardian own subscription (no child) | – | Look for guardian-only subscription | – | Record presence/absence | Medium | Guardian · Blocked (OQ-BL-07) |
| GRD-SY-062 | Wallet | Transaction entry identifies context | After purchase | Open Wallet › Transactions | – | Entry with amount (+ child/item if designed) | Medium | Guardian · Pending Decision |
| GRD-SY-063 | Wallet | Child's wallet unchanged | ST-C1 wallet B | After guardian purchase | – | Balance unchanged | High | Student · Ready |
| GRD-SY-070 | Security | GD-1 cannot view GD-2's children subs | GD-1, GD-2 | Request C2's subs by id | – | Denied / empty | High | Guardian ×2 · Blocked (OQ-API-03) |
| GRD-SY-071 | Cross-role | Teacher sees the child as subscriber | After purchase | Teacher students/earnings | T-A | Child (student) counted, not guardian | Medium | Teacher · Blocked (OQ-AD-06) |
| GRD-SY-072 | Cross-role | Admin sees subscription with child/guardian | After purchase | Admin lists | – | Record shown fields | Medium | Admin · Blocked (OQ-AD-04) |

Total: 39.
