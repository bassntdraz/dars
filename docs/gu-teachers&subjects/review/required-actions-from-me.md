# Required actions from you — Guardian module

Date: 2026-11-26. Written for: the QA lead. Each item says what is needed and why. Nothing here is decided.

## A. Decisions that change expected results (send these first)

1. **Session-Type-Modal options (OQ-SR-01).** The App page shows 2 options (term, year). The QA page shows 4 (single lecture, monthly, term, year). Which list is correct?
2. **Packages price list and currency (OQ-SR-13).** The Home card shows 120 "ر.س" per year; the Packages page shows 299/499. Which is the price, and which currency?
3. **Custom-package tiers (OQ-SR-12).** The docs state 0% / 20% / 40% for 1 / 2 / 3+ subjects, but the mock shows a saving of 120 with one subject. Confirm the table and the base prices.
4. **Guardian scoping (OQ-BL-01, OQ-BL-02, OQ-BL-13).** Do the subject list, teacher list, and subscriptions page follow the selected child (grade, country), or the guardian? Does the selected child persist across pages?
5. **Owner and payer of a purchase (OQ-BL-05).** For a purchase made by a guardian for a child: who owns the subscription, whose wallet pays, and does the checkout show the child?

## B. Accounts and data (needed before the Ready cases can run)

6. **A guardian with two children in different grades (GD-2).** The existing books guardian has four children, all in grade 3. Provide or link a child in another grade, and tell me the phone number to use (password goes only in the local `.env`).
7. **A guardian with three children (GD-3)** for the family-discount tier (GRD-SB-045/046).
8. **An approved teacher T-A** with a published, scheduled lecture L1 and a chapter, a term and a year price, and the exact prices. The books teacher `ali` teaches Mathematics; confirm whether it can be used, or name a different teacher.
9. **A second subject with teachers (S2)** and a subject with no teachers (S-NOTEACH), for filter and empty-state cases.
10. **Rated teachers** (ratings 3.5 and 4.8, and one at 4.5 against the 4.4 verified threshold) and one teacher with reviews (GRD-TC-007, GRD-TC-015, GRD-TC-020).

## C. Money (needs approval for each purchase)

11. **Which account may spend, and up to how much?** Subscriptions are paid from a wallet. Tell me the account and the maximum amount per purchase. I will report the balance before any purchase.
12. **Card test data (OQ-TD-04).** The gateway test cards for success, decline, and 3-D secure. Without them, GRD-SB-011 and GRD-SB-055 are blocked.

## D. Admin actions (you perform them manually)

13. **Approve the teacher content** (T-A, S2) so it is purchasable (OQ-AD-01).
14. **Term windows** (OQ-AD-02): the current term's start and end dates.
15. **Packages and discounts** (OQ-AD-03): the configured prices and the family-discount tiers.
16. **Time control for expiry** (OQ-AD-07): tell me how an expiry can be forced in staging. Without it, the expiry cases stay blocked.

## E. Documentation fixes (no action needed from the app)

17. **Broken path.** The subjects file points to `.docs/test-cases/books/guardian-home-books-subjects.md`. The file is at `.docs/books/guardian-home-books-subjects.md`. Confirm the correct path to keep in the docs.
18. **Ambiguous labels.** The teacher cases use `T1` and `T3` in the precondition column, but these are screen codes; the account is `T-A`. Confirm I may read these as `T-A`.
19. **Index tally.** The index says 31 Ready, 88 Pending, 61 Blocked. Counting the rows gives 33 Ready, 86 Pending, 64 Blocked. Confirm which count the owner wants.
