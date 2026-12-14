// Notifications (TR-NOT-001 … TR-NOT-016). Source: docs/test-cases/trainer/07-notifications-content-requests.md, Part 1.
//
// Every case has an implemented test in tests/trainer/07-notifications-content/notifications.spec.js.
//   scripted  the test is written, with its assertions and setup, and statically checked. Not executed.
//   pending   the test is written, but the sheet leaves a business rule open. The open rule is named in the reason
//             and the test marks that assertion for BA confirmation.
// Selectors were verified on the data trainer (46 unread notifications): cards, the "تحديد كمقروء" button, the bell badge.
// A test whose data is missing skips at runtime, naming its DATA ID (docs/test-cases/trainer/REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const implemented = (testTitle, note, modifiesStaging = false) => ({
  status: STATUS.SCRIPTED,
  testTitle,
  note,
  createsAccount: false,
  modifiesStaging,
});
const pendingImplemented = (testTitle, reason, modifiesStaging = false) => ({
  status: STATUS.PENDING,
  testTitle,
  reason,
  createsAccount: false,
  modifiesStaging,
});

const DATA = 'Runs on the data trainer (read-only). ';
const DISP = 'Runs on disposable trainer A, which has no notifications yet, so it skips until DATA ';

export const notificationsStatus = {
  'TR-NOT-001': implemented('TR-NOT-001 | Verify notifications page access', 'Read-only, primary trainer. The header bell opens /ar/trainer/notifications with H1 "الإشعارات" (verified).'),
  'TR-NOT-002': implemented('TR-NOT-002 | Verify notifications list', DATA + 'Each card shows a title, a text, and a date (verified on 46 notifications).'),
  'TR-NOT-003': implemented('TR-NOT-003 | Verify empty notifications state', 'Read-only, primary trainer (empty). Empty heading "لا توجد إشعارات حتى الآن." verified. Skips when notifications exist.'),
  'TR-NOT-004': implemented('TR-NOT-004 | Verify unread notification indicator', DATA + 'The bell badge reads the unread count (46 observed) and unread cards offer "تحديد كمقروء".'),
  'TR-NOT-005': implemented('TR-NOT-005 | Verify notification read status', DISP + 'N-02. "تحديد كمقروء" marks a card read (a staging change, @modifies-staging).', true),
  'TR-NOT-006': implemented('TR-NOT-006 | Verify read status persistence', DISP + 'N-02. Marks one read, reloads, and checks the unread count (@modifies-staging).', true),
  'TR-NOT-007': implemented('TR-NOT-007 | Verify unread count update', DISP + 'N-02. The bell badge drops by one after reading one (@modifies-staging).', true),
  'TR-NOT-008': implemented('TR-NOT-008 | Verify notification navigation', DISP + 'N-03a. A card has no link (Q-PR-20), so the click targets the title; the destination is from the sheet (@modifies-staging).', true),
  'TR-NOT-009': implemented('TR-NOT-009 | Verify consultation notification navigation', DISP + 'N-03b. Same note as TR-NOT-008 (@modifies-staging).', true),
  'TR-NOT-010': implemented('TR-NOT-010 | Verify wallet notification navigation', DISP + 'N-03c. Same note as TR-NOT-008 (@modifies-staging).', true),
  'TR-NOT-011': implemented('TR-NOT-011 | Verify chat notification navigation', DISP + 'N-03d. Same note as TR-NOT-008 (@modifies-staging).', true),
  'TR-NOT-012': pendingImplemented(
    'TR-NOT-012 | Verify notification authorization',
    'Pending Decision: the sheet says "handles the unavailable item safely" and "no unauthorized content is displayed", but does not define the safe handling (message, redirect, or not-found; Q-RP-05). The test asserts only that no server error appears. Runs on disposable trainer A, needs DATA N-04 (@modifies-staging).',
    true,
  ),
  'TR-NOT-013': implemented('TR-NOT-013 | Verify notifications after page refresh', DATA + 'The card count is the same after a reload.'),
  'TR-NOT-014': pendingImplemented(
    'TR-NOT-014 | Verify different notification types',
    'Pending Decision: the sheet requires "the correct type" for each notification but does not list the types or how a type is shown (Q-BA-29). The test asserts that every card has a title and that more than one distinct title appears. ' + DATA,
  ),
  'TR-NOT-015': implemented('TR-NOT-015 | Verify duplicate notifications', DATA + 'Two reloads must not change the card count.'),
  'TR-NOT-016': pendingImplemented(
    'TR-NOT-016 | Verify notification content accuracy',
    'Pending Decision: "content matches the actual event and related item" does not define which fields must match which record (Q-BA-29). The test checks that a consultation notification quoting a title names a consultation that exists in the list. ' + DATA,
  ),
};
