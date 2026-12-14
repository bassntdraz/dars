// Module 5 — Profile & Account (TR-PRO-001 … TR-PRO-044). Source: docs/test-cases/trainer/05-profile-account.md
//
// Every case has an implemented test in tests/trainer/05-profile/ (profile-access, profile-edit, password, account-status,
// account-deletion, cross-role). Verified on staging by read-only inspection: the profile page, the name inline edit, the
// password dialog, and the delete-account dialog (see docs/test-cases/trainer/INSPECTION-profile.md).
//   scripted  the test is written, with its steps and assertions, and statically checked. Not executed.
//   pending   the test is written, but the sheet leaves a business rule open. The open rule and its question ID are named
//             in the reason, and the test marks that assertion BA CONFIRMATION NEEDED.
// Safety: tests that save, upload, change a password, or delete run ONLY on DISPOSABLE trainers (A or B). The primary
// trainer, the data trainer, and the second trainer are never modified or deleted. Deletion tests also need the explicit
// switch ALLOW_DISPOSABLE_ACCOUNT_DELETION=true, and each deletion consumes one disposable account.
// A test whose data or role is missing skips at runtime and names the data ID (REQUIRED-TEST-DATA.md).
import { STATUS } from '../../constants.js';

const flags = { createsAccount: false };

const impl = (testTitle, note, modifiesStaging = false) => ({ status: STATUS.SCRIPTED, testTitle, note, ...flags, modifiesStaging });
const pend = (testTitle, reason, modifiesStaging = false) => ({ status: STATUS.PENDING, testTitle, reason, ...flags, modifiesStaging });
/** Read-only scripted test: code and locators complete; checked statically; not executed. */
const scripted = (testTitle, note) => impl(testTitle, note, false);

const DISP_A = 'Runs on disposable trainer A (@modifies-staging). ';
const DISP_B = 'Runs on disposable trainer B in fresh contexts, and restores the password afterwards (@modifies-staging). ';
const SAVE = 'Saving is a write, so validation is asserted by behavior (a rejected value is not stored after a reload), because no message was ever seen. ';
const PHOTO = 'PROVISIONAL: the image element and whether a chosen file saves at once were not observed (choosing a file would upload it). ';
const DELETE_CONFLICT = 'Conflict with the live site: the delete confirmation says the deletion is scheduled and happens permanently after 30 days, and that the trainer is logged out now; the sheet expects deletion to complete at once (CONFLICTS A-19, Q-BA-01). ';
const POLICY = 'The sheet refers to a financial, booking, or content deletion policy that is not defined in the source (Q-BA-02, Q-BA-03). ';
const DELETE_SAFE = 'Deletes a DISPOSABLE trainer only, and only when ALLOW_DISPOSABLE_ACCOUNT_DELETION=true; each deletion consumes one disposable account (Q-TD-12). ';
const STUDENT = 'PROVISIONAL student screens (never inspected). ';
const ADMIN = 'PROVISIONAL admin screens (no admin account, ADM-01). ';

export const profileStatus = {
  // ---- A. Trainer profile ----
  'TR-PRO-001': scripted(
    'TR-PRO-001 | Verify accessing trainer profile',
    'Read-only. Settings → "الحساب الشخصي" opens /ar/trainer/profile with H1 "الملف الشخصي", "المعلومات الأساسية", the phone field, and "حذف الحساب" (verified). The profile loads in about 4 s.',
  ),
  'TR-PRO-002': scripted(
    'TR-PRO-002 | Verify displaying saved profile information',
    'Read-only. The saved name and phone are non-empty on this account (verified). Values are account data, so the test asserts presence only.',
  ),
  'TR-PRO-003': impl('TR-PRO-003 | Verify updating editable profile information', DISP_A + 'Saves a new name through the inline edit, reloads, and checks it; the original name is restored.', true),
  'TR-PRO-004': impl('TR-PRO-004 | Verify required fields validation', DISP_A + SAVE + 'The empty name must not replace the stored name.', true),
  'TR-PRO-005': pend('TR-PRO-005 | Verify profile information length boundaries', 'Pending Decision: the profile field limits are not stated (Q-VR-10). The test uses the registration limit for the full name, 2 to 150 characters (04 section 2): 1 and 151 rejected, 2 and 150 accepted. ' + DISP_A + SAVE, true),
  'TR-PRO-006': pend('TR-PRO-006 | Verify rejecting unsupported characters', 'Pending Decision: which characters are unsupported is not defined (Q-VR-10). The test uses symbols, markup, and an emoji. ' + DISP_A + SAVE, true),
  'TR-PRO-007': impl('TR-PRO-007 | Verify updating profile image', DISP_A + PHOTO + 'A valid PNG must change the displayed image after a reload.', true),
  'TR-PRO-008': impl('TR-PRO-008 | Verify rejecting invalid profile image format', DISP_A + PHOTO + 'A PDF and a GIF must leave the image unchanged.', true),
  'TR-PRO-009': impl('TR-PRO-009 | Verify rejecting oversized profile image', DISP_A + PHOTO + 'A 2 MB + 1 byte PNG must leave the image unchanged; the rejection message wording is not known.', true),
  'TR-PRO-010': impl('TR-PRO-010 | Verify retaining previous image after failed upload', DISP_A + PHOTO + 'A valid image is saved, then an invalid file must not replace it.', true),
  'TR-PRO-011': impl('TR-PRO-011 | Verify profile changes persistence after refresh', DISP_A + 'The saved name still shows after two further reloads; the original name is restored.', true),

  // ---- B. Account settings and password ----
  'TR-PRO-012': scripted(
    'TR-PRO-012 | Verify accessing account settings',
    'Read-only. Settings (/ar/trainer/settings) shows H1 "الإعدادات" and the links "الحساب الشخصي", "المحفظة", "الحسابات البنكية" (verified).',
  ),
  'TR-PRO-013': scripted(
    'TR-PRO-013 | Verify accessing change password form',
    'Read-only. On the live site the password change is reached from the profile\'s password section ("تعديل" under "كلمة المرور"), not from Settings. It opens "تغيير كلمة المرور" with the current, new, and confirm fields (verified). The sheet says "on Settings"; the path difference is recorded here.',
  ),
  'TR-PRO-014': scripted(
    'TR-PRO-014 | Verify required password validation',
    'Read-only. With all password fields empty, "حفظ كلمة المرور" is disabled (verified). The button is never clicked. This is the live mechanism for "cannot be changed with missing values".',
  ),
  'TR-PRO-015': impl('TR-PRO-015 | Verify current password validation', DISP_B + 'A wrong current password gives no success message, and the original password still logs in. The success text comes from 04 section 3, not seen live.', true),
  'TR-PRO-016': impl('TR-PRO-016 | Verify new password confirmation matching', DISP_B + 'A mismatching confirmation gives no success, and the original password still logs in.', true),
  'TR-PRO-017': impl('TR-PRO-017 | Verify successful password change', DISP_B + 'The success text "تم تغيير كلمة المرور بنجاح" (04 section 3, not seen live) must appear.', true),
  'TR-PRO-018': impl('TR-PRO-018 | Verify login using the new password', DISP_B + 'A new context logs in with the new password.', true),
  'TR-PRO-019': impl('TR-PRO-019 | Verify rejecting old password after password change', DISP_B + 'Login with the old password shows "رقم الهاتف أو كلمة المرور غير صحيحة" (verified wording).', true),
  'TR-PRO-020': impl('TR-PRO-020 | Verify handling password change with an expired session', DISP_B + 'The dialog is filled, the session is expired on the client (the server lifetime is unknown, Q-API-06), then the form is submitted: the trainer must be redirected to login, and the password must not change.', true),

  // ---- C. Account status and restrictions ----
  'TR-PRO-021': pend('TR-PRO-021 | Verify displaying current account status', 'Pending Decision: where the account status is shown is not defined, and none was found on Profile or Settings for an approved trainer (Q-PR-10). The test expects a status word on one of them. Read-only; only the Approved state exists today.'),
  'TR-PRO-022': pend('TR-PRO-022 | Verify restricting activities for a suspended trainer', 'Pending Decision: what suspension stops, and whether login is allowed, is not defined (Q-BA-13). Needs a trainer an admin suspended (SUSPENDED_TRAINER_*, DATA ACC-SUSP). Read-only.'),
  'TR-PRO-023': pend('TR-PRO-023 | Verify wallet top-up availability for suspended trainer', 'Pending Decision: Q-BA-13. Needs a suspended trainer (ACC-SUSP). The top-up dialog must open; its confirm button is never clicked. Read-only.'),
  'TR-PRO-024': pend('TR-PRO-024 | Verify restoring access after resolving negative balance', 'Pending Decision: Q-BA-13. Needs a suspended trainer with a negative balance (W-02) and a payment that completes (Q-API-04). PROVISIONAL payment screen. @modifies-staging.', true),
  'TR-PRO-025': pend('TR-PRO-025 | Verify handling account suspension while trainer has upcoming bookings', 'Pending Decision: Q-BA-13. Needs an admin (ADM-01) and an upcoming booking on disposable trainer A (B-01). ' + ADMIN + 'The admin suspends and then restores the trainer. @modifies-staging.', true),

  // ---- D. Account deletion ----
  'TR-PRO-026': scripted(
    'TR-PRO-026 | Verify accessing account deletion',
    'Read-only. "حذف الحساب" on the profile opens "هل أنت متأكد من حذف حسابك؟" with "إلغاء" and "حذف الحساب". The dialog is cancelled; the confirm button is never clicked.',
  ),
  'TR-PRO-027': scripted(
    'TR-PRO-027 | Verify cancelling account deletion',
    'Read-only. Opens the delete confirmation, clicks "إلغاء", then checks that the dialog closes and the profile is still displayed (the account stays active). Nothing is deleted.',
  ),
  'TR-PRO-028': pend('TR-PRO-028 | Verify confirming account deletion', DELETE_CONFLICT + DELETE_SAFE + 'Disposable trainer B; the trainer is logged out and the account can no longer be opened.', true),
  'TR-PRO-029': pend('TR-PRO-029 | Verify preventing login after deletion', DELETE_CONFLICT + 'Serial group after TR-PRO-028 on disposable trainer B (it skips if 028 did not run). ' + DELETE_SAFE, true),
  'TR-PRO-030': pend('TR-PRO-030 | Verify handling account deletion with existing wallet balance', POLICY + 'Needs a positive balance on disposable trainer A (W-03). ' + DELETE_SAFE, true),
  'TR-PRO-031': pend('TR-PRO-031 | Verify handling account deletion with negative wallet balance', POLICY + 'Needs a negative balance on disposable trainer A (W-02). ' + DELETE_SAFE, true),
  'TR-PRO-032': pend('TR-PRO-032 | Verify cancelling upcoming bookings after account deletion', POLICY + 'Needs an upcoming booking on disposable trainer A (B-01) and a student. ' + STUDENT + DELETE_SAFE, true),
  'TR-PRO-033': pend('TR-PRO-033 | Verify refunding beneficiaries after trainer account deletion', 'Pending Decision: the refund rules are not defined (Q-BA-09). Needs a paid upcoming booking (B-01) and a student. ' + STUDENT + DELETE_SAFE, true),
  'TR-PRO-034': pend('TR-PRO-034 | Verify retaining published courses for existing subscribers', POLICY + 'Needs a published course of disposable trainer A with a subscribed student (DATA_SUBSCRIBED_COURSE_TITLE). ' + STUDENT + DELETE_SAFE, true),
  'TR-PRO-035': pend('TR-PRO-035 | Verify preventing new subscriptions after trainer deletion', POLICY + 'Needs a published course of disposable trainer A and a second student. ' + STUDENT + DELETE_SAFE, true),
  'TR-PRO-036': pend('TR-PRO-036 | Verify removing trainer from active platform listings', 'Pending Decision: deletion timing (30 days or at once) decides when the trainer leaves the listings (Q-BA-01). Needs disposable trainer A listed for students. ' + STUDENT + DELETE_SAFE, true),
  'TR-PRO-037': pend('TR-PRO-037 | Verify handling deletion with pending withdrawal request', POLICY + 'Needs a Pending withdrawal on disposable trainer A (W-01, DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE=true). ' + DELETE_SAFE, true),
  'TR-PRO-038': pend('TR-PRO-038 | Verify preventing further actions after deletion', 'Pending Decision: deletion timing (Q-BA-01). Serial group after TR-PRO-028: the old saved session must not reach protected pages. ' + DELETE_SAFE, true),
  'TR-PRO-039': pend('TR-PRO-039 | Verify account deletion cannot be submitted repeatedly', 'Pending Decision: deletion timing (Q-BA-01). Serial group after TR-PRO-028: no delete control is reachable a second time. ' + DELETE_SAFE, true),

  // ---- E. Cross-role verification ----
  'TR-PRO-040': impl('TR-PRO-040 | Verify updated trainer profile appears consistently', DISP_A + STUDENT + ADMIN + 'A student (and an admin, if available) must see the updated name; the original name is restored.', true),
  'TR-PRO-041': pend('TR-PRO-041 | Verify published course access for existing subscribers after deletion', POLICY + 'Read-only after-check; needs a trainer already deleted (DATA_DELETED_TRAINER_PHONE) and a subscribed course. ' + STUDENT),
  'TR-PRO-042': pend('TR-PRO-042 | Verify beneficiary refund after trainer deletion', 'Pending Decision: the refund behaviour is not defined (Q-BA-09). Read-only after-check; needs DATA_DELETED_TRAINER_BOOKED_TITLE. ' + STUDENT),
  'TR-PRO-043': pend('TR-PRO-043 | Verify deleted trainer status in Admin Dashboard', 'Pending Decision: deletion timing (Q-BA-01). Read-only after-check; needs an admin and DATA_DELETED_TRAINER_PHONE. ' + ADMIN),
  'TR-PRO-044': pend('TR-PRO-044 | Verify historical records consistency after deletion', 'Pending Decision: how historical records are kept is not defined (Q-BA-02). Read-only after-check; needs an admin and the counts recorded before deletion (DATA_DELETED_TRAINER_TRANSACTIONS, DATA_DELETED_TRAINER_BOOKINGS). ' + ADMIN),
};
