// Module-local test data switches for Modules 5 and 6. Read from the environment; no value is invented or committed.
// New variables introduced here (all optional, documented in the module reports):
//   ALLOW_DISPOSABLE_ACCOUNT_DELETION   "true" to let tests DELETE a disposable trainer. Off by default: deletion is irreversible
//                                       (30-day scheduled, immediate logout) and each deletion consumes one disposable account.
//   TEMP_PASSWORD_FOR_TESTS             the temporary password used by password-change tests (default below meets 6 to 20 characters).
//   DISPOSABLE_TRAINER_A_DISPLAY_NAME   how disposable trainer A is named to students (observed greeting: "Test Trainer").
//   STUDENT_DISPLAY_NAME                how the graduate student is named to trainers (observed greeting: "Test Student").
//   DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE  "true" when disposable trainer A holds a Pending withdrawal request.
//   DATA_DELETED_TRAINER_PHONE          phone of a trainer that was already deleted (for the admin and student after-checks).
//   DATA_DELETED_TRAINER_BOOKED_TITLE   title of a paid booking that belonged to that deleted trainer (student-side check).
//   DATA_DELETED_TRAINER_TRANSACTIONS / DATA_DELETED_TRAINER_BOOKINGS   expected historical counts for that trainer.
import process from 'node:process';

export const DELETION_ENABLED = process.env.ALLOW_DISPOSABLE_ACCOUNT_DELETION === 'true';
export const TEMP_PASSWORD = process.env.TEMP_PASSWORD_FOR_TESTS || 'Auto-Temp-123456';
export const TRAINER_A_NAME = process.env.DISPOSABLE_TRAINER_A_DISPLAY_NAME || 'Test Trainer';
export const STUDENT_NAME = process.env.STUDENT_DISPLAY_NAME || 'Test Student';
export const PENDING_WITHDRAWAL_READY = process.env.DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE === 'true';
export const DELETED = Object.freeze({
  phone: process.env.DATA_DELETED_TRAINER_PHONE,
  bookedTitle: process.env.DATA_DELETED_TRAINER_BOOKED_TITLE,
  transactions: Number(process.env.DATA_DELETED_TRAINER_TRANSACTIONS ?? NaN),
  bookings: Number(process.env.DATA_DELETED_TRAINER_BOOKINGS ?? NaN),
});

/** Skips a test unless account deletion has been explicitly enabled. Call at the top of a deletion test body. */
export function requireDeletionEnabled(test) {
  test.skip(
    !DELETION_ENABLED,
    'Account deletion is off: set ALLOW_DISPOSABLE_ACCOUNT_DELETION=true to let this test delete a DISPOSABLE trainer (each deletion consumes one account; Q-TD-12).',
  );
}
