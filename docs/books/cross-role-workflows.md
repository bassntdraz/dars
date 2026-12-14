# Books — Cross-Role Workflows

> Actors: **T** Teacher · **A** Assistant · **ADM** Admin · **ST** Student · **GD** Guardian. Tags: [CONFIRMED] / [INFERRED] / [GAP] / [ASSUMPTION]. Each workflow lists: who acts, what state/data changes, what the next role must see, which conditions apply, and how to verify. Test cases implementing each workflow are in `test-cases.md` (prefix `BK-X`).
> Admin UI for books is undocumented (OQ-22); admin steps are written at business level ("approve/reject the book") and the Playwright author must discover the real pending page (candidates: dashboard `https://twenty.namiprotoflio.com/ar/dashboard`).

---

## WF-01 Publish → Approve → Discover (core MVP flow)

| # | Actor | Action | Data / state change | What the next role sees | Conditions | Verify |
|---|---|---|---|---|---|---|
| 1 | T | Open Add-Book, fill all fields (title, description, price, cover, ≥1 PDF, purchase access, subject), tap **"نشر"** | Book created, status **Under review** [INFERRED] | T: book details with badge **"جاري المراجعة"** | T approved; all validations pass | T sees badge; ST/GD do **not** see the book in Store/Home/search |
| 2 | ADM | Opens pending book, reviews data/PDFs, **approves** | Status → **Published** | T: badge disappears; ST/GD: book appears | Admin review mandatory (PA BR-08.1) | T details has no banner; ST Store lists it (matching grade/subject filter) |
| 3 | ST (grade = book grade) | Store → search/filter → card | – | Card with cover, subject badge, title, price, teacher, grade | Filter shows only student's grade subjects (client note) | Title/price/teacher equal to what T entered |
| 4 | GD (child linked) | Home → "الكتب الأكثر مبيعًا" | – | Book appears only if "best seller" logic includes it [GAP OQ-19] | – | Search by title is not possible in Guardian Home unless via search bar [ASSUMPTION] |

## WF-02 Reject → Fix → Resubmit
| # | Actor | Action | State change | Next role sees | Conditions | Verify |
|---|---|---|---|---|---|---|
| 1 | T | Publishes book (WF-01 step 1) | Under review | – | – | – |
| 2 | ADM | **Rejects with reason** | Rejected + reason stored | T: badge **"تم الرفض"** + reason line | Reason mandatory? [GAP] | ST/GD still never see it |
| 3 | T | Edits and resubmits | Under review again | ADM sees it in pending again | **No edit/resubmit control designed** [GAP OQ-06] — test is *blocked until defined* | Badge returns to "جاري المراجعة" |

## WF-03 Digital purchase (PDF), everyone-access book
| # | Actor | Action | State change | Next role sees | Conditions | Verify |
|---|---|---|---|---|---|---|
| 1 | ST | Details → **"شراء"** → modal: **نسخة PDF** → **"الاستمرار للدفع"** → choose **محفظة التطبيق** → **"إتمام الدفع"** | Wallet debited by price; purchase recorded; download starts | ST: sheet/toast "جاري تنزيل الكتاب…" then Backpack › التنزيلات item | Wallet ≥ price; book access = everyone | Wallet balance = old − price; Backpack item completed with file size > 0; file opens as PDF |
| 2 | T | Opens book details | Sales count +1; earnings updated (minus commission [GAP]) | T: "عدد المبيعات" +1 | Commission unknown | Count/earnings delta after refresh |
| 3 | ST | Re-open Store | – | Same book now shows owned/“تنزيل” state? [GAP OQ-26] | – | – |

## WF-04 Subscribers-only book (access matrix)
| # | Actor | Action | Expected | Conditions | Verify |
|---|---|---|---|---|---|
| 1 | T | Publishes book with access = **subscribers**; ADM approves | Published | Subject S | – |
| 2 | ST-NOSUB (no subscription to S) | Tries to buy | **Blocked** (UX undefined: hidden / disabled / message) [GAP OQ-09] | – | No purchase created, wallet unchanged |
| 3 | ST-LECT (subscribed to a **lecture** of S only) | Tries to buy | **Blocked** (SH T-06 explicit) | – | Same |
| 4 | ST-CHAP (subscribed to ≥1 **chapter** of S) | Buys | Allowed | – | Purchase created |
| 5 | ST-PKG (package subscriber covering S) | Buys | **Unknown** [GAP OQ-08] | Package tiers: فضية 1 subject, ذهبية 2, ماسية all | Record behaviour, raise as bug/decision |
| 6 | ST-CHAP after subscription expiry | Re-downloads previously bought PDF | **Unknown** [GAP OQ-35] | – | – |

## WF-05 Printed purchase & order tracking
| # | Actor | Action | State change | Next role sees | Conditions | Verify |
|---|---|---|---|---|---|---|
| 1 | ST | Details → شراء → **نسخة مطبوعة** → الاستمرار للدفع | Checkout opens | Address/phone capture [UI missing, SH ST-01/02] | address 5–500, phone 7–15 | Validation messages |
| 2 | ST | Pay (wallet or card) | Order created, status **قيد التجهيز** | ST: sheet **"هيصلك كتابك في أقرب وقت"**; **طلباتي › قيد التجهيز** card | Payment success | Order id, date, amount |
| 3 | ADM/fulfilment (unknown actor) | Marks delivered / cancelled | **تم التسليم** / **ملغي** | ST: card moves to the matching tab | Who/how [GAP OQ-18] | Tab membership |
| 4 | ST | **تتبع الشحنة** | – | Tracking screen **does not exist** | – | Record as gap |
| 5 | T | Sales stats | +1 sale for printed? [GAP] | – | – | – |

## WF-06 Guardian purchases for a linked child
| # | Actor | Action | State change | Next role sees | Conditions | Verify |
|---|---|---|---|---|---|---|
| 1 | GD | Home → book card → details → شراء → format → pay (guardian wallet) | Purchase recorded to **?** (guardian or child) [GAP OQ-33] | GD: confirmation sheet | Child selected on Home chip [OQ-11] | Wallet of GD debited |
| 2 | ST (child) | Opens Backpack/Orders | Digital: PDF present? Printed: order visible? | – | Link must be active | Child account shows the item **iff** product decision says so |
| 3 | GD | Printed: address & recipient phone | Delivery "to the student" (SH GR-01) | – | 5–500 / 7–15 | – |
| 4 | T | Sales | +1 | – | – | – |

## WF-07 Child switch changes the guardian's book context
| # | Actor | Action | Expected | Verify |
|---|---|---|---|---|
| 1 | GD with children C1 (grade 1) and C2 (grade 2) | Select C1 on Home chip | Stat cards show C1 data; books/subject scope [ASSUMPTION: follows C1's grade] | Compare lists |
| 2 | GD | Switch to C2 | Lists/stat cards refresh to C2 | Differences = grade-specific books |
| 3 | GD with **no** children | Opens app | Redirected to `noChild-home` | Books section behaviour recorded (OQ-24) |

## WF-08 Assistant adds a book on behalf of a teacher
| # | Actor | Action | Expected |
|---|---|---|---|
| 1 | T | Grants assistant permission **"رفع كتب PDF"** (radio-vs-checkbox defect noted) | Permission stored |
| 2 | A | Opens Add-Book | Allowed only with permission; without it blocked (permission boundary, QH S15) |
| 3 | A | Publishes | Book belongs to **T** (owner) [ASSUMPTION]; Under review |
| 4 | T | Sees book + stats | [ASSUMPTION] visible to teacher; assistant sees earnings only with "الاطلاع على الأرباح" |

## WF-09 Download resilience
| # | Actor | Action | Expected |
|---|---|---|---|
| 1 | ST | Start PDF download | Toast/sheet with %; Backpack item "downloading" with pause icon and `x / y MB` |
| 2 | ST | Pause then resume | Progress continues from the same byte count |
| 3 | ST | Lose connection | Item → **"فشل التحميل"** + retry icon |
| 4 | ST | Tap retry with network | Continues/restarts and completes (QH S8 "retry after interruption") |
| 5 | ST | Delete completed item (trash) | Item removed; purchase **remains**; re-download possible? [GAP OQ-36] |

## WF-10 Permission boundaries across roles (negative)
| Actor | Attempt | Expected |
|---|---|---|
| ST / GD | Open Add-Book URL/route directly | Denied / redirected |
| ST / GD | Call add-book API | 401/403 [endpoint TBD] |
| T2 | Open T1's book sales page by id | Denied |
| ST (not buyer) | Request the PDF file URL of a paid book | Denied (no signed link) |
| Unauthenticated | Browse Store / buy | Redirect to login |
| ST | Buy "subscribers-only" via API while not eligible | Rejected server-side (UI hiding is not enough) |

## WF-11 Price/availability changes after purchase [GAP — blocked until OQ-07 decided]
Teacher edits price / hides / deletes a published book that has buyers → buyer access, order history and teacher stats expected behaviour undefined.

---

### Cross-role state matrix (expected visibility by book state)

| Book state | Teacher | Admin | Student | Guardian |
|---|---|---|---|---|
| Under review | Visible with "جاري المراجعة" | In pending queue | Hidden | Hidden |
| Rejected | Visible with "تم الرفض" + reason | History | Hidden | Hidden |
| Published, access = everyone | Visible + stats | Visible | Visible/purchasable | Visible/purchasable |
| Published, access = subscribers | Visible + stats | Visible | Visible; purchasable only if eligible [UX gap] | Same, eligibility subject [OQ-11] |
