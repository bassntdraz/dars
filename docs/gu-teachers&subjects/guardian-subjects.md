# Guardian — Subjects (المواد)

Prepared 2026-11-26. Tags: **[CONFIRMED]** stated in a source · **[INFERRED]** deduced from names/layout/flow · **[CONFLICT]** sources disagree · **[GAP]** not defined · **[ASSUMPTION]** my default.
Sources: `SH` validation sheet *Drs_Validation_Rules* · `FG` Figma `s4UTkyR47NbvYolHwZN6Ia` (App page `872:28210`, QA page `3211:50499`) · `PA` 20MinuteProductAnalysis.pdf · `QH` QA Sprint Handoff · `EF` established_findings · `WD` web_automation_decisions · `BK` `.docs/test-cases/books/guardian-home-books-subjects.md` (earlier work; its G8 screenshot reading is reused).
Open questions: `guardian-open-questions.md` (IDs like `OQ-BL-01`). Accounts/data legend: `guardian-test-data-requirements.md`.

## 0. Evidence limits

| Item | Status |
|---|---|
| Figma screenshots of Guardian screens | Only `Guardian/Subjects/List` was visually read (earlier session, see BK). All other frames are described from **frame names, layer/text names and canvas position**. Figma access was lost during this task ("no edit access") — OQ-UI-12 |
| Subject Details frames (3 variants) | Text layers are empty; only the component `Card/Subject-Select` is known |
| API / backend | No documentation found (OQ-API-01) |
| Guardian-specific sheet rows for subjects | None in `SH` |

## 1. Screen inventory

| # | Frame | Node (App / QA) | Known content |
|---|---|---|---|
| S1 | `Guardian/Home/Dashboard` section "المواد" (title + "عرض الكل" + carousel) | `1127:63713` / `3211:53750` | Entry point. Child chip, search, packages, **المواد**, نظرة عامة (stat cards: دروس مشترك بها 05 · التقدم العام 88% · غياب 02 · حصص حضرها 42), teachers, books, schools, courses [CONFIRMED, BK] |
| S2 | `Guardian/Subjects/List` | `2159:33692` / `3211:56044` | Header "المواد" + back; 3-column grid of subject tiles with artwork + name: اللغة العربية · الجبر · الكيمياء · علم النفس · اللغة الإنجليزية · الكيمياء (duplicate in mock) · الفيزياء · الأحياء · الهندسة [CONFIRMED, BK] |
| S3 | `Guardian/Subjects/Details` | `2361:37953` / `3211:56712` | `Nav/App-Header`, component `Card/Subject-Select`, a bottom `Row` (CTA) [INFERRED: subject selection + action] |
| S4 | `Guardian/Subjects/Details-02`, `Details-03` | `2361:37829`, `2361:37838` / `3211:56588`, `3211:56597` | Same components as S3; unnamed state variants (selected / multi-selected / other) [GAP OQ-UI-02] |
| S5 | `Guardian/Teachers/Select`, `Select-02` | `2361:37962`, `2361:37994` | Next-step candidate after a subject is chosen (see `guardian-teachers.md`) [INFERRED] |
| S6 | `Guardian/Subscriptions/Custom-Package`, `-02` | `2361:37900`, `2361:37847` | Subject-count driven package (0/5 → 1/5 …). Subjects are the unit being picked (see `guardian-subscriptions.md`) |
| S7 | `Guardian/Filters/Subject`, `Subject-02`, `Subject-03` | `1959:62099`, `1127:65741`, `1127:83732` | Subject filter sheets used in Teachers/Courses lists |
| S8 | `Guardian/Children/Select-Modal` ("اختار الطالب") | `1111:50682` | Child switcher: rows of Name + Class + selection indicator |
| S9 | `Guardian/Home/Dashboard-New-User` (`home-noChild`) | `1127:62629` | No children → "أضف ابنائك" block + courses carousel only; Subjects block not visible in layer names [INFERRED] |

Canvas layout hint [INFERRED, weak]: `Subjects/Details`, `Teachers/Select`, `Subjects/Details-02`, `Checkout-Modal-05`, `Success-04`, `Custom-Package(-02)`, `Details-03`, `Select-02` sit in one cluster (x 1514–2795, y 22951–23866) → a flow "choose subject(s) → choose teacher / custom package → checkout → success".

## 2. Navigation map

```
Guardian bottom nav (Nav/Guardian-Tabs): الرئيسية | الإحصائيات | الاشتراكات | حسابي      (no Subjects tab)
Home ── "المواد" › عرض الكل ──▶ Subjects/List ── tile ──▶ Subjects/Details(-02/-03) ──▶ ?  [Teachers/Select or Custom-Package: GAP]
Home ── "المواد" carousel item ──▶ Subjects/Details (assumed same target)   [ASSUMPTION]
Home ── child chip ──▶ Children/Select-Modal ──▶ chosen child ──▶ Home refresh
Home (no children) ──▶ home-noChild
```

## 3. Business logic

### 3.1 Confirmed
| # | Rule | Source |
|---|---|---|
| SJ-R1 | A guardian with no linked children is routed to `home-noChild` | PA BR-09.1, FG note |
| SJ-R2 | Subject filter for a secondary-school student shows **only subjects of the student's grade — no university subjects** | PA T-14 |
| SJ-R3 | Subject filter for a university student shows **only that university's subjects** | PA T-15 |
| SJ-R4 | Subjects depend on the country of the teacher/user (country cannot be edited after approval; data is tied to country) | SH Teacher T-07 note, T-04 |
| SJ-R5 | Content hierarchy: Subject → Chapter (باب) → Lecture. Sale levels: lecture, chapter, term, year | EF §9 |
| SJ-R6 | Content visible to a student = published AND scheduled AND time arrived AND student subscribed | EF §10 |
| SJ-R7 | Custom package: pick 1..5 subjects, progressive discount | PA BR-07.2, flow 2.3 |

### 3.2 Not confirmed (do not assert in automation until answered)
- Whether the Guardian Subjects list is scoped to the **selected child** (grade/stage/country) — SJ-R2/R3 are written for students; applying them to a guardian's child is **[ASSUMPTION]** (OQ-BL-01, OQ-BL-02).
- What tapping a subject opens (teachers of that subject? subscription options? subject content?) (OQ-BL-03).
- Meaning of the three Details variants (OQ-UI-02).
- Relationship subject ↔ teacher ↔ subscription: **teacher-level price items** exist on `Teachers/Details`; **subject-count package** exists on `Custom-Package`. No frame links a subject page to its teachers or to an existing subscription state [GAP].
- Empty, loading, error states: none designed (PA R-09: the only empty state in the project is Notifications) [CONFIRMED gap].
- Unavailable subjects (no teachers, disabled by admin, already subscribed): undefined (OQ-BL-12).

## 4. Test cases (`GRD-SJ`)

Columns: `ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status`.
Status: **Ready** scriptable now · **Pending Decision (OQ)** scripted with the stated default · **Blocked (OQ)** documented only.
Priority per project MVP rules (Critical = core flow broken; lower when uncertain).

| ID | Feature | Scenario | Preconditions | Test Steps | Test Data | Expected Results | Priority | Dependencies / Required Roles / Status |
|---|---|---|---|---|---|---|---|---|
| GRD-SJ-001 | Access | Open Subjects list from Home "عرض الكل" | GD-1 logged in; Home visible | 1. Locate section "المواد" 2. Tap "عرض الكل" | GD-1, C1 | Subjects/List opens with title "المواد" and back control [S2] | High | Guardian · Ready |
| GRD-SJ-002 | Access | Open subject from Home carousel item | GD-1 on Home | Tap first subject in the carousel | GD-1 | Opens the same destination as list tile (Subject Details) | Medium | Guardian · Pending Decision (OQ-BL-03) |
| GRD-SJ-003 | UI | List tile content | S2 open | Inspect each tile | GD-1 | Each tile shows artwork + subject name; 3-column RTL grid | Medium | Guardian · Pending Decision (OQ-UI-12) |
| GRD-SJ-004 | UI | No duplicate subject tiles | S2 open | Read all tile names | GD-1 | Each subject appears once (mock shows "الكيمياء" twice) | Low | Guardian · Ready |
| GRD-SJ-005 | Child scope | List matches selected child's grade | GD-2 (C1 grade A, C2 grade B), distinct subject sets | 1. Select C1 2. Read list 3. Select C2 4. Read list | GD-2, C1, C2 | Lists equal each child's grade subjects; differ where grades differ [SJ-R2, ASSUMPTION] | Critical | Guardian, Admin catalogue · Pending Decision (OQ-BL-01) |
| GRD-SJ-006 | Child scope | Secondary child sees no university subjects | GD-1 child school grade | Open list | C1 | No university-only subject appears [SJ-R2] | High | Guardian · Pending Decision (OQ-BL-01) |
| GRD-SJ-007 | Child scope | University child sees only own university subjects | GD with C-UNI | Open list | C-UNI | Only subjects of C-UNI's university [SJ-R3] | High | Guardian · Pending Decision (OQ-BL-01, OQ-TD-06) |
| GRD-SJ-008 | Child scope | Selected child persists on Subjects page | GD-2 | Select C2 on Home → open Subjects | GD-2 | Chip/context shows C2; list for C2 | High | Guardian · Pending Decision (OQ-BL-02) |
| GRD-SJ-009 | Child scope | Switch child while on Subjects | GD-2 on S2 | Open Select-Modal (if reachable) → choose other child | GD-2 | List refreshes without stale data | Medium | Guardian · Blocked (OQ-UI-05: no child chip seen on S2) |
| GRD-SJ-010 | Navigation | Tile opens Subject Details | S2 open | Tap a tile | S1 | Subject Details opens; header shows back | High | Guardian · Ready |
| GRD-SJ-011 | UI | Subject Details content | S3 open | Inspect | S1 | Shows `Card/Subject-Select` and a bottom action row | Medium | Guardian · Pending Decision (OQ-UI-02) |
| GRD-SJ-012 | State | Details variants map to states | S3 | Select/deselect subject; compare with Details-02/-03 | S1,S2 | Each variant corresponds to a defined state (e.g., none/one/many selected) | Low | Guardian · Blocked (OQ-UI-02) |
| GRD-SJ-013 | Navigation | Continue from Subject Details to next step | S3 with subject selected | Tap bottom action | S1 | Opens Teachers/Select (subject-filtered) **or** Custom-Package; record target | High | Guardian · Pending Decision (OQ-BL-03) |
| GRD-SJ-014 | Navigation | Back keeps context | S3 | Back to list | – | List retained; no reload flash/duplication | Low | Guardian · Ready |
| GRD-SJ-015 | Consistency | Home carousel equals list contents | GD-1 | Compare carousel items to list | C1 | Carousel items ⊆ list items, same names | Medium | Guardian · Ready |
| GRD-SJ-016 | Search | Search a subject name on Home | GD-1 | Type subject name in search | "الفيزياء" | Result relevant to subject (record whether subject or teacher results) | Low | Guardian · Pending Decision (OQ-UI-07) |
| GRD-SJ-017 | Dependency | Subject → teachers relation | S1 has T-A | Open subject, continue | S1,T-A | Teachers shown teach S1 for C1's grade | High | Guardian, Teacher · Pending Decision (OQ-BL-13) |
| GRD-SJ-018 | Dependency | Subject with already-active subscription | C-ACTIVE subscribed to S1 | Open S1 | C-ACTIVE | Active/subscribed indicator, or purchase actions disabled/changed; record | High | Guardian · Pending Decision (OQ-SR-09) |
| GRD-SJ-019 | Dependency | Subject-count in custom package | Custom-Package open | Select subjects via Subject-Select card | S1..S2 | Counter increments "n / 5" and matches selection | High | Guardian · Pending Decision (see GRD-SB cases) |
| GRD-SJ-020 | Empty | Subject without teachers | Subject with 0 published teachers | Open subject → continue | S-NOTEACH | Empty state or disabled action | Medium | Guardian, Admin · Blocked (OQ-UI-06) |
| GRD-SJ-021 | Empty | No-child guardian | GD-0 | Log in | GD-0 | `home-noChild` shown; record whether Subjects block exists; no crash | High | Guardian · Pending Decision (OQ-BL-15) |
| GRD-SJ-022 | State | Loading | Throttled network | Open Subjects | – | Loader/skeleton shown | Low | Guardian · Blocked (OQ-UI-06) |
| GRD-SJ-023 | State | Error | Offline | Open Subjects | – | Error + retry | Low | Guardian · Blocked (OQ-UI-06) |
| GRD-SJ-024 | Security | Unauthenticated access | Logged out | Open Subjects URL | – | Redirect to login | High | None · Ready (route unknown) |
| GRD-SJ-025 | Security | Another guardian's child scope | GD-1 and GD-2 | As GD-1 request subjects with C2's id (URL/API) | C2 id | Denied / ignored; no C2 data | High | Guardian ×2 · Blocked (OQ-API-03) |
| GRD-SJ-026 | Admin | Subject disabled by admin disappears | Admin can disable subject | ADM disables S1; GD reloads | S1 | S1 no longer listed | Medium | Admin, Guardian · Blocked (OQ-AD-04) |
| GRD-SJ-027 | Country | Subjects follow country | GD Egypt | Open list | – | Only Egypt-country subjects [SJ-R4] | Medium | Guardian · Pending Decision (OQ-TD-06) |
| GRD-SJ-028 | Role | Non-guardian cannot open Guardian Subjects | Student session | Open Guardian route | – | Denied/redirect | Medium | Student · Blocked (route unknown) |

Total: 28.
