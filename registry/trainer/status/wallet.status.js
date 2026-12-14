// Module 4 — Wallet & Financial (TR-WAL-001 … TR-WAL-079). Source: docs/test-cases/trainer/04-wallet-financial.md
//
// EVERY case has an implemented test in tests/trainer/04-wallet/ (wallet-access, -transactions, -bank, -withdraw, -earnings,
// -topup-consistency). Nothing here is a placeholder.
//   scripted  the test is written, with its steps and assertions, and statically checked. Not executed.
//   pending   the test is written, but the sheet leaves a business rule open. The open rule and its question ID are named.
// Accounts: read-only cases use the data trainer or the empty primary trainer; cases that press a submit control, edit, or delete
// use DISPOSABLE trainer A only (@modifies-staging); cross-role cases need the student or the admin (gated by role).
// A disposable trainer starts with a zero balance and no bank account, so cases that need money check the live balance and
// skip with DATA W-01. PROVISIONAL: the payment gateway, the admin screens, saved-account rows and their edit and delete
// controls, and how a withdrawal request appears in the transaction list.
import { STATUS } from '../../constants.js';

const flags = { createsAccount: false };
const impl = (testTitle, note, modifiesStaging = false) => ({ status: STATUS.SCRIPTED, testTitle, note, ...flags, modifiesStaging });
const pend = (testTitle, reason, modifiesStaging = false) => ({ status: STATUS.PENDING, testTitle, reason, ...flags, modifiesStaging });
/** Read-only scripted test written earlier; kept unchanged. */
const scripted = (testTitle, note) => impl(testTitle, note, false);

export const walletStatus = {
  'TR-WAL-001': scripted(
    "TR-WAL-001 | Verify accessing trainer wallet",
    "Read-only. The wallet (Settings → المحفظة) shows H1 \"المحفظة\", \"الرصيد المتاح\", \"سحب رصيد\", and \"شحن رصيد\" (verified).",
  ),
  'TR-WAL-002': impl(
    "TR-WAL-002 | Verify displaying current wallet balance",
    "Data trainer (read-only). Verified: balance 5 equals the sum of the ten transactions.",
  ),
  'TR-WAL-003': scripted(
    "TR-WAL-003 | Verify displaying zero wallet balance",
    "Read-only. Precondition: the balance is 0 (true on this account). Skips with a reason when funds exist. Balance is parsed from the label container (the label and amount were verified).",
  ),
  'TR-WAL-004': pend(
    "TR-WAL-004 | Verify displaying wallet transaction history",
    "Pending Decision: the sheet expects a status on each transaction, but no row shows one (Q-PR-21, new question). The test asserts amount, type, date, id, the sign per type, and more than one type. Data trainer (read-only). ",
  ),
  'TR-WAL-005': impl(
    "TR-WAL-005 | Verify transaction details",
    "Data trainer (read-only). The row button \"فتح تفاصيل المعاملة <id>\" is verified; the detail screen was never opened (PROVISIONAL).",
  ),
  'TR-WAL-006': pend(
    "TR-WAL-006 | Verify empty transactions state",
    "Pending Decision: the approved empty-state wording (Q-PR-14); \"لقد وصلت إلى نهاية المعاملات.\" is also shown under existing rows. Runs on the empty primary trainer. Read-only.",
  ),
  'TR-WAL-007': impl(
    "TR-WAL-007 | Verify transaction history after page refresh",
    "Data trainer (read-only). Balance and rows are equal after a reload.",
  ),
  'TR-WAL-008': impl(
    "TR-WAL-008 | Verify balance consistency across wallet sections",
    "Data trainer (read-only). The overview balance equals the history total, and the overview shows the latest transaction ids.",
  ),
  'TR-WAL-009': pend(
    "TR-WAL-009 | Verify adding trainer earnings after a course purchase",
    "Pending Decision: the commission (Q-BA-04); the test asserts one positive net transaction not above the price. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-010': pend(
    "TR-WAL-010 | Verify adding trainer earnings after a consultation booking payment",
    "Pending Decision: Q-BA-04, for a consultation payout. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-011': pend(
    "TR-WAL-011 | Verify applying the configured commission to course earnings",
    "Pending Decision: how the commission is expressed and rounded (Q-BA-04); the test sets the commission through the admin and computes the net. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-012': pend(
    "TR-WAL-012 | Verify applying the configured commission to consultation earnings",
    "Pending Decision: Q-BA-04, consultation commission. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-013': pend(
    "TR-WAL-013 | Verify updating commission configuration",
    "Pending Decision: Q-BA-04. Two payments around a commission change; the first transaction must keep its amount. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-014': pend(
    "TR-WAL-014 | Verify preventing duplicate earnings for the same payment",
    "Pending Decision: idempotency of the payment event (Q-API-07). A callback cannot be posted from a browser, so the event is replayed by re-opening the gateway return page. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-015': impl(
    "TR-WAL-015 | Verify handling failed or unsuccessful payments",
    "A failed payment must credit nothing. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-016': impl(
    "TR-WAL-016 | Verify wallet update after payment confirmation",
    "Nothing is credited while the payment is pending; credited once after confirmation. A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-017': scripted(
    "TR-WAL-017 | Verify accessing bank accounts settings",
    "Read-only. Settings → \"الحسابات البنكية\" opens /ar/trainer/bank-accounts with H1 \"الحسابات البنكية\" and \"إضافة حساب بنكي\" (verified).",
  ),
  'TR-WAL-018': impl(
    "TR-WAL-018 | Verify required account holder name",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-019': impl(
    "TR-WAL-019 | Verify account holder name boundaries",
    "Disposable trainer A. Lengths 0, 1, 100, 101. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-020': impl(
    "TR-WAL-020 | Verify account holder name allowed characters",
    "Disposable trainer A. Arabic, English, numbers, spaces accepted; symbols rejected. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-021': impl(
    "TR-WAL-021 | Verify required bank selection",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-022': impl(
    "TR-WAL-022 | Verify selecting a valid bank",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-023': impl(
    "TR-WAL-023 | Verify required IBAN validation",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-024': impl(
    "TR-WAL-024 | Verify IBAN length boundaries",
    "Disposable trainer A. IBAN lengths 14, 15, 34, 35 built from the mod-97 generator (test-data/generators/iban.js). Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-025': impl(
    "TR-WAL-025 | Verify accepting valid IBAN structure",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-026': impl(
    "TR-WAL-026 | Verify rejecting invalid IBAN check digits",
    "Disposable trainer A. Wrong check digits from the generator. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-027': impl(
    "TR-WAL-027 | Verify rejecting invalid country code",
    "Disposable trainer A. Country code \"ZZ\" with check digits valid for that code. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-028': impl(
    "TR-WAL-028 | Verify handling spaces within IBAN input",
    "Disposable trainer A. Compares the last four digits and checks no spaced form is shown (the list may mask the number). Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-029': impl(
    "TR-WAL-029 | Verify rejecting unsupported IBAN characters",
    "Disposable trainer A. The sheet's \"SA12@345678\" and a full-length IBAN with \"@\". Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-030': impl(
    "TR-WAL-030 | Verify saving a bank account with valid data",
    "Disposable trainer A. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-031': impl(
    "TR-WAL-031 | Verify displaying saved bank account details",
    "Disposable trainer A. Creates its own account, reloads, and reads it back. Verified add-bank dialog; saved-account rows are PROVISIONAL. The rule asserted comes from the sheet only (Q-VR-01). Behavior is asserted, not message text. ",
    true,
  ),
  'TR-WAL-032': impl(
    "TR-WAL-032 | Verify editing an existing bank account",
    "Disposable trainer A. PROVISIONAL edit control and dialog (never opened). Creates an account first when none exists.",
    true,
  ),
  'TR-WAL-033': impl(
    "TR-WAL-033 | Verify deleting an existing bank account",
    "Disposable trainer A. Deletes a bank account on a DISPOSABLE trainer only. PROVISIONAL delete control and confirmation.",
    true,
  ),
  'TR-WAL-034': pend(
    "TR-WAL-034 | Verify handling withdrawal when the associated bank account is deleted",
    "Pending Decision: the policy for a pending withdrawal whose account is deleted (Q-BA-02). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL request representation.",
    true,
  ),
  'TR-WAL-035': pend(
    "TR-WAL-035 | Verify accessing withdrawal functionality",
    "Pending Decision: what makes a trainer eligible is undefined; the live form opens even with a zero balance and no bank account (Q-BA-05, Q-BA-06, and the eligibility question raised in INSPECTION-wallet.md). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
  ),
  'TR-WAL-036': scripted(
    "TR-WAL-036 | Verify preventing withdrawal without a bank account",
    "Read-only. Precondition: no saved bank account (skips otherwise). BUG CANDIDATE, NOT CONFIRMED: on the live site, \"سحب رصيد\" opens the amount dialog and does not redirect to Settings → Bank Accounts. The expected behaviour comes from the sheet only and is not yet confirmed against the source requirements, so this is not a confirmed bug. The sheet expectation is unchanged.",
  ),
  'TR-WAL-037': pend(
    "TR-WAL-037 | Verify withdrawal eligibility during the last week of the month",
    "Pending Decision: the definition of \"last week\" and its timezone (Q-BA-05). Runs only in the last seven days of the month. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-038': pend(
    "TR-WAL-038 | Verify preventing withdrawal outside the allowed period",
    "Pending Decision: Q-BA-05. Runs only outside the last seven days. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-039': impl(
    "TR-WAL-039 | Verify required withdrawal amount validation",
    "Disposable trainer A. Empty submit: the dialog stays open and no request is created. Verified dialog.",
    true,
  ),
  'TR-WAL-040': impl(
    "TR-WAL-040 | Verify rejecting zero and negative withdrawal amounts",
    "Disposable trainer A. Amounts 0 and -1 create nothing. Verified dialog.",
    true,
  ),
  'TR-WAL-041': pend(
    "TR-WAL-041 | Verify enforcing admin-defined minimum withdrawal amount",
    "Pending Decision: the default minimum and who edits it (Q-BA-06). The minimum is DATA_MIN_WITHDRAWAL. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-042': impl(
    "TR-WAL-042 | Verify preventing withdrawal exceeding wallet balance",
    "Disposable trainer A. Balance + 1 is rejected; works on an empty account (balance 0, amount 1). Verified dialog.",
    true,
  ),
  'TR-WAL-043': impl(
    "TR-WAL-043 | Verify accepting withdrawal equal to wallet balance",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-044': impl(
    "TR-WAL-044 | Verify accepting withdrawal below wallet balance",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-045': impl(
    "TR-WAL-045 | Verify normalizing leading zeros",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL request representation: the latest request row amount is 100.",
    true,
  ),
  'TR-WAL-046': pend(
    "TR-WAL-046 | Verify rejecting decimal amounts when the supported format is integer-only",
    "Pending Decision (Q-BA-07): the sheet rejects decimals only if integer-only is configured. Expected result unchanged; decimals are NOT assumed valid. The test runs only when the input is configured with step 1 and skips otherwise. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-047': impl(
    "TR-WAL-047 | Verify submitting a valid withdrawal request",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL: a request is assumed to appear as a transaction row whose type mentions \"سحب\"; its Pending status is not shown.",
    true,
  ),
  'TR-WAL-048': impl(
    "TR-WAL-048 | Verify wallet balance is not deducted when request is submitted",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-049': impl(
    "TR-WAL-049 | Verify preventing another request while a previous request is Pending",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). Asserts a disabled withdraw button, or that a second submit creates nothing.",
    true,
  ),
  'TR-WAL-050': impl(
    "TR-WAL-050 | Verify allowing a new request after previous request is rejected",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-051': pend(
    "TR-WAL-051 | Verify handling approved withdrawal request",
    "Pending Decision: what \"processed\" means and when the wallet is debited (Q-BA-35). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-052': impl(
    "TR-WAL-052 | Verify handling rejected withdrawal request",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). PROVISIONAL status wording.",
    true,
  ),
  'TR-WAL-053': impl(
    "TR-WAL-053 | Verify refreshing withdrawal status",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). PROVISIONAL: the list text changes after the admin decision.",
    true,
  ),
  'TR-WAL-054': impl(
    "TR-WAL-054 | Verify preventing duplicate withdrawal submission",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). A double click on the submit button creates at most one request.",
    true,
  ),
  'TR-WAL-055': scripted(
    "TR-WAL-055 | Verify accessing wallet top-up",
    "Read-only. \"شحن رصيد\" opens the amount dialog (heading \"أدخل المبلغ\", amount input, \"شحن الرصيد\"). The confirm button is never clicked: it starts a payment.",
  ),
  'TR-WAL-056': impl(
    "TR-WAL-056 | Verify successful wallet top-up",
    "Disposable trainer A. PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-057': impl(
    "TR-WAL-057 | Verify preventing wallet update after failed top-up",
    "Disposable trainer A. PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-058': pend(
    "TR-WAL-058 | Verify preventing duplicate top-up credit",
    "Pending Decision: idempotency of the payment event (Q-API-07); replayed by re-opening the return page. Disposable trainer A. PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-059': pend(
    "TR-WAL-059 | Verify topped-up funds are eligible for withdrawal",
    "Pending Decision: the withdrawal period (Q-BA-05); runs only in the last week of the month. Disposable trainer A. PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-060': impl(
    "TR-WAL-060 | Verify allowing wallet balance to become negative after a fine",
    "Disposable trainer A. Needs an upcoming booking (DATA B-01). PROVISIONAL cancellation dialog. The fine amount is open (Q-BA-08); the test uses the fine the app applies.",
    true,
  ),
  'TR-WAL-061': pend(
    "TR-WAL-061 | Verify restricting trainer activities when wallet balance is negative",
    "Pending Decision: which activities are restricted (Q-BA-13). Needs a negative balance (DATA W-02; the test skips otherwise). Asserts creating a course is not available while the top-up opens. Read-only. Disposable trainer A. ",
  ),
  'TR-WAL-062': impl(
    "TR-WAL-062 | Verify allowing wallet top-up while trainer is suspended",
    "Disposable trainer A. Needs a negative balance (DATA W-02). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-063': pend(
    "TR-WAL-063 | Verify restoring activities after wallet balance is no longer negative",
    "Pending Decision: which activities return and when (Q-BA-13). Needs DATA W-02. Disposable trainer A. PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-064': impl(
    "TR-WAL-064 | Verify retaining restrictions when top-up does not clear negative balance",
    "Disposable trainer A. Needs a negative balance of at least 2 (DATA W-02). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). ",
    true,
  ),
  'TR-WAL-065': impl(
    "TR-WAL-065 | Verify wallet balance after multiple transaction types",
    "Data trainer (read-only). All four transaction types appear and the balance equals their sum.",
  ),
  'TR-WAL-066': impl(
    "TR-WAL-066 | Verify wallet balance after rejected withdrawal",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-067': pend(
    "TR-WAL-067 | Verify wallet balance after approved withdrawal",
    "Pending Decision: when the wallet is debited (Q-BA-35). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-068': pend(
    "TR-WAL-068 | Verify recalculating available balance after a new fine",
    "Pending Decision: how a decision follows the state after a fine (Q-BA-02, Q-BA-08). Needs a Pending request and a booking (DATA B-01). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-069': impl(
    "TR-WAL-069 | Verify revalidating wallet balance at submission time",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). Two pages of the same trainer: the first reduces the balance, the stale form must be rejected.",
    true,
  ),
  'TR-WAL-070': impl(
    "TR-WAL-070 | Verify revalidating Pending withdrawal status at submission time",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). Two pages of the same trainer: a Pending request already exists when the stale form submits.",
    true,
  ),
  'TR-WAL-071': pend(
    "TR-WAL-071 | Verify preventing concurrent duplicate withdrawal requests",
    "Pending Decision: concurrent submissions on staging need approval (Q-AR-02). Two pages click submit at once; one request must result. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). ",
    true,
  ),
  'TR-WAL-072': scripted(
    "TR-WAL-072 | Verify financial history remains consistent after repeated refreshes",
    "Read-only. Reloads the wallet three times (balance must not change) and the transactions page three times (its text must not change). No precondition: it compares before and after, so it works with zero transactions.",
  ),
  'TR-WAL-073': impl(
    "TR-WAL-073 | Verify displaying trainer withdrawal request in Admin Dashboard",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-074': pend(
    "TR-WAL-074 | Verify approving a trainer withdrawal request",
    "Pending Decision: when the wallet is debited (Q-BA-35). Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-075': impl(
    "TR-WAL-075 | Verify rejecting a trainer withdrawal request",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-076': pend(
    "TR-WAL-076 | Verify applying updated minimum withdrawal amount",
    "Pending Decision: the default minimum and who edits it (Q-BA-06). The old minimum is DATA_MIN_WITHDRAWAL. Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-077': pend(
    "TR-WAL-077 | Verify applying updated commission to new transactions",
    "Pending Decision: the commission (Q-BA-04). A student pays disposable trainer A's item (DATA W-05). PROVISIONAL payment gateway page (documented \"not designed\", Q-API-04). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
  'TR-WAL-078': impl(
    "TR-WAL-078 | Verify admin can view trainer financial transactions",
    "Read-only on the data trainer. PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
  ),
  'TR-WAL-079': impl(
    "TR-WAL-079 | Verify trainer wallet update after admin financial action",
    "Disposable trainer A. Needs a funded disposable trainer: the test reads the live balance and skips with DATA W-01 (a balance needs a top-up payment or an admin credit). PROVISIONAL admin screens; needs the admin account (Q-RP-01). ",
    true,
  ),
};
