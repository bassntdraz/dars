// Module 6 — Chat & Communication (TR-CHAT-001 … TR-CHAT-020). Source: docs/test-cases/trainer/06-chat-communication.md
//
// Every case has an implemented test in tests/trainer/06-chat/ (chat-read, chat-messages, chat-cross-role, chat-closed).
// Verified on staging by read-only inspection: the messages list, the conversation markup (message blocks, text,
// timestamp, incoming versus outgoing), and the composer with its disabled "إرسال" (INSPECTION-chat.md and the markup probe).
//   scripted  the test is written, with its steps and assertions, and statically checked. Not executed.
//   pending   the test is written, but the sheet leaves a business rule open (CONFLICTS A-17, Q-BA-23). The test marks the
//             open assertion BA CONFIRMATION NEEDED.
// Sending tests run on disposable trainer A only (@modifies-staging). Open observation (Q-PR-19): every account shows the SAME six
// demo conversations, all stamped 2026/09/01, so the chat data may be static. A test whose data or role is missing skips at
// runtime and names the data ID (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const flags = { createsAccount: false };

const impl = (testTitle, note, modifiesStaging = false) => ({ status: STATUS.SCRIPTED, testTitle, note, ...flags, modifiesStaging });
const pend = (testTitle, reason, modifiesStaging = false) => ({ status: STATUS.PENDING, testTitle, reason, ...flags, modifiesStaging });
/** Read-only scripted test: code and locators complete; checked statically; not executed. */
const scripted = (testTitle, note) => impl(testTitle, note, false);

const DISP_A = 'Runs on disposable trainer A (@modifies-staging). ';
const STUDENT = 'PROVISIONAL student chat screens (never inspected, flows/chatStudent.flow.js). Needs an existing conversation between disposable trainer A and the student (CH-02); who starts a conversation is undefined (Q-BA-24). ';
const LOCK_RULES =
  'The chat close and reopen rules are not in the source (CONFLICTS A-17, Q-BA-23): what closes a conversation, who may reopen it, and whether reopening is allowed at any time. No closed conversation exists on any account (CH-01), so the test finds one and skips with that ID. PROVISIONAL: the closed message (from 04 section 3) and the reopen control label. ';

export const chatStatus = {
  // ---- A. Chat access and conversations ----
  'TR-CHAT-001': scripted(
    'TR-CHAT-001 | Verify accessing trainer chat',
    'Read-only. The header "الرسائل" opens /ar/trainer/messages with the tabs "المعلمين", "المساعدين", the search "البحث في الرسائل", and the conversation list (verified).',
  ),
  'TR-CHAT-002': scripted(
    'TR-CHAT-002 | Verify displaying conversation list',
    'Read-only. Six conversations are listed (verified), each with a participant name and a latest message. The test asserts several rows and the names of the first three.',
  ),
  'TR-CHAT-003': scripted(
    'TR-CHAT-003 | Verify opening an existing conversation',
    'Read-only. Opens the first conversation (/ar/trainer/messages/c1) and checks the participant name and the composer (verified). Message history is seen; the message content is not asserted.',
  ),
  'TR-CHAT-004': impl('TR-CHAT-004 | Verify displaying conversation empty state', 'Read-only. Finds a conversation without messages among the list; none of the six has none (CH-01), so it skips. The empty-state wording is not known (Q-PR-14): zero messages and a ready composer.'),
  'TR-CHAT-005': impl('TR-CHAT-005 | Verify displaying the latest message', 'Read-only, verified markup. Every conversation\'s timestamps must be in chronological order. All six share one minute today, so the order check is weak (Q-PR-19). Observation: the list preview shows the FIRST message, not the latest.'),

  // ---- B. Sending and receiving messages ----
  'TR-CHAT-006': impl('TR-CHAT-006 | Verify sending a valid text message', DISP_A + 'The sent text appears as the last message and the composer clears.', true),
  'TR-CHAT-007': scripted(
    'TR-CHAT-007 | Verify preventing empty messages',
    'Read-only. With the composer empty, "إرسال" is disabled (verified), so an empty message cannot be sent. Send is never clicked.',
  ),
  'TR-CHAT-008': scripted(
    'TR-CHAT-008 | Verify handling messages containing spaces only',
    'Read-only. Spaces only: "إرسال" stays disabled (verified). The draft is cleared again; send is never clicked.',
  ),
  'TR-CHAT-009': impl('TR-CHAT-009 | Verify sending messages containing Arabic and English text', DISP_A + 'An Arabic and an English message must both show unchanged.', true),
  'TR-CHAT-010': impl('TR-CHAT-010 | Verify preserving message formatting and special characters', DISP_A + 'A message with punctuation and special characters must show without corruption.', true),
  'TR-CHAT-011': impl('TR-CHAT-011 | Verify receiving student messages', STUDENT + 'The student sends; the trainer must see it as an incoming message (@modifies-staging).', true),
  'TR-CHAT-012': impl('TR-CHAT-012 | Verify conversation updates after receiving a new message', STUDENT + 'After the student sends, the student\'s conversation must be first in the list and show the text (@modifies-staging).', true),
  'TR-CHAT-013': impl('TR-CHAT-013 | Verify message synchronization between trainer and student', STUDENT + 'The trainer sends; the message must appear in both accounts (@modifies-staging).', true),
  'TR-CHAT-014': impl('TR-CHAT-014 | Verify preserving message order', STUDENT + 'Student, trainer, and student send three messages; the trainer\'s history must show them in order, with non-decreasing times (@modifies-staging).', true),

  // ---- C. Closed conversations ----
  'TR-CHAT-015': pend('TR-CHAT-015 | Verify displaying a closed conversation', LOCK_RULES + 'Read-only: the closed status is shown and sending is disabled.'),
  'TR-CHAT-016': pend('TR-CHAT-016 | Verify reopening a closed conversation', LOCK_RULES + 'Disposable trainer A (@modifies-staging).', true),
  'TR-CHAT-017': pend('TR-CHAT-017 | Verify sending messages after reopening', LOCK_RULES + 'Disposable trainer A: after reopening, a message is sent (@modifies-staging).', true),
  'TR-CHAT-018': pend('TR-CHAT-018 | Verify reopening a conversation more than once', LOCK_RULES + 'Disposable trainer A: a second reopen creates no duplicate and no invalid state (@modifies-staging).', true),
  'TR-CHAT-019': pend('TR-CHAT-019 | Verify reopening an old closed conversation', LOCK_RULES + '"An extended period" is undefined; the test uses 30 days since the last message. Disposable trainer A (@modifies-staging).', true),

  // ---- D. Authorization ----
  'TR-CHAT-020': impl('TR-CHAT-020 | Verify handling unauthorized conversation access', 'Read-only. Needs another trainer\'s conversation id that is not one of the trainer\'s own. Every account shows the same ids c1 to c6 (Q-PR-19), so it skips until chat data is per account (CH-01). The unauthorized handling itself is undefined (Q-RP-05); the test asserts the composer and messages are not shown.'),
};
