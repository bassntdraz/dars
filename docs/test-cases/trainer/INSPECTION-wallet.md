# Inspection record — Module 4, Wallet & Financial (2026-11-09)

Read-only inspection with the existing approved trainer. Every non-GET request was aborted and logged: zero writes. Nothing was saved, submitted, paid, withdrawn, or deleted. Withdraw and top-up dialogs were opened and their amount fields blurred; their confirm buttons were never clicked.

## Pages and elements

| Page | URL | Verified |
|---|---|---|
| Wallet | `/ar/trainer/wallet` (Settings → المحفظة) | H1 "المحفظة"; "الرصيد المتاح" 0 ج.م; "سحب رصيد"; "شحن رصيد"; "آخر المعاملات"; link "عرض الكل" |
| Transactions | `/ar/trainer/wallet/transactions` | "سجل العمليات"; after about 4 s: "لقد وصلت إلى نهاية المعاملات." (no rows) |
| Bank accounts | `/ar/trainer/bank-accounts` (Settings → الحسابات البنكية) | H1; "إضافة حساب بنكي"; empty state "لا توجد حسابات بنكية بعد" |
| Add bank dialog | opened from "إضافة حساب بنكي" | heading "إضافة حساب بنكي"; `accountHolder` (required); bank `select` (options: بنك الراجحى السعودى1, ابو ظبي, البنك الاهلي, QNP, شركة داش); `accountNumber` (IBAN, required); "إضافة الحساب" (NOT clicked); "إغلاق" |
| Withdraw dialog | "سحب رصيد" | heading "أدخل المبلغ"; `amount` min 0.01, step 0.01, **max 0** (the balance); "سحب" (NOT clicked) |
| Top-up dialog | "شحن رصيد" | heading "أدخل المبلغ"; `amount` min 1, step 1; "شحن الرصيد" (NOT clicked) |

## Findings

- **Withdraw opens with no bank account.** With no saved bank account and a zero balance, "سحب رصيد" opens the amount dialog. TR-WAL-036 expects a redirect to Settings → Bank Accounts. **Bug candidate.** Its scripted test is expected to fail until fixed.
- **Withdraw step is 0.01 but the sheet says integer-only.** TR-WAL-046 is Pending Decision.
- **Withdraw max is the balance (0).** Every positive amount fails the native constraint on this account, so the amount rules (TR-WAL-040, 042, 043, 044) cannot be judged until the balance changes.
- **Top-up amounts follow the native constraints.** 0, -1, and 1.5 are rejected at the constraint level and 100 is valid. No inline message appears on blur.
- **Bank form has no message on blur.** The holder field keeps 101 characters, and the IBAN field keeps "SA12@345678" and spaces as typed. Whether those are rejected can only be seen after the submit button, which was not clicked.

## Not done (by rule)

No submit or confirm clicks, no withdrawal or top-up, no bank account saved, no payments.
