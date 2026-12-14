# Inspection record — Module 5, Profile & Account (2026-11-09)

Read-only inspection with the existing approved trainer. Every non-GET request was aborted and logged: zero writes. Nothing was saved, uploaded, deleted, or changed. Dialogs were opened and cancelled only. The phone field and photo input were not touched.

## Pages and elements

| Element | Where | Verified |
|---|---|---|
| Profile | Settings → "الحساب الشخصي" → `/ar/trainer/profile` | H1 "الملف الشخصي" (loads in about 4 s); "المعلومات الأساسية"; `#trainer-profile-full-name`; `#trainer-profile-email` (optional); `#trainer-profile-phone` (+20); "حذف الحساب"; photo input (`accept="image/*"`); CV / video / certificate sections; address (read-only) |
| Name inline edit | "تعديل" in basic info | Field becomes editable; "إلغاء" and "حفظ" appear. Cancel restored the original name. |
| Password dialog | "تعديل" under "كلمة المرور" | Heading "تغيير كلمة المرور"; `#change-password-current`, `#change-password-new`, `#change-password-confirm`; "حفظ كلمة المرور" **disabled** while empty; "إغلاق" |
| Delete confirmation | "حذف الحساب" | Heading "هل أنت متأكد من حذف حسابك؟"; text: deletion is scheduled and removed permanently after 30 days, and the trainer is logged out now; "إلغاء" and "حذف الحساب" |
| Settings | `/ar/trainer/settings` | Links: الحساب الشخصي, المحفظة, الحسابات البنكية, تواصل معنا, الأسئلة الشائعة, سياسة الخصوصية, الشروط والأحكام. **No password or delete entry on Settings.** |

## Findings

- **Password is reached from the profile**, not Settings (the sheet says Settings). Recorded in TR-PRO-013.
- **Name validation shows nothing on blur** (empty, 1, 2, 100, 101 characters, special characters). Messages need "حفظ", which was not clicked. TR-PRO-004 to 006 stay Partially Prepared.
- **Delete semantics conflict.** The live confirmation schedules deletion for 30 days and logs out now. The sheet expects completion at once. Recorded as Pending Decision (CONFLICTS A-19).
- **No account status is shown** on Profile or Settings. TR-PRO-021 is blocked on UNMAPPED-UI.

## Not done (by rule)

No save, no password change, no upload, no account deletion (the confirm button was never clicked), no phone verification, no admin or student access.
