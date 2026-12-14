# Inspection record — Module 3, Consultations (2026-11-09)

Read-only inspection with the existing approved trainer. Every non-GET request was aborted and logged; zero writes occurred. Nothing was saved, submitted, or uploaded. The source test cases were not changed.

## Pages mapped

| Page | URL | Verified elements |
|---|---|---|
| Consultations list | `/ar/trainer/consulting` | H1 "الاستشارات"; "أضف استشارة"; filters "نشطة" / "غير نشطة" (adds `?filter=inactive`); search; empty state "لا يوجد استشارات حتى الآن" |
| Schedule gate | dialog over the list | Heading "حدد مواعيد الاستشارة أولاً"; buttons "أضف مواعيد الآن" (opens the schedule page) and "إغلاق". No form is shown. |
| Schedule | `/ar/trainer/consulting-appointments` | H1 "مواعيد الاستشارات"; duration `input[name=duration]` (min 5, max 240); seven `switch` controls named by weekday (السبت … الجمعة); "حفظ" |
| Day enabled | same | A day switch reveals "إضافة موعد" and two time buttons: "اختر الوقت من" (From) and "اختر الوقت الى" (To) |
| Time picker | dialog | Clock dial; header buttons hour, minute, AM/PM; "تأكيد الموعد"; "حذف موعد"; "إغلاق". Hour and minute labels are clicked on the dial. Verified end to end: 10:00 AM to 11:30 AM shows "10:00 AM من" and "11:30 AM الى". |

## Findings

- **Add Consultation form unreachable.** With no saved schedule, "أضف استشارة" shows the schedule gate dialog. Saving a schedule writes to staging, so the form and its fields were not mapped. This matches TR-CON-014 and leaves TR-CON-001 to 013 and 015 unverifiable.
- **No inline validation on the schedule page.** The form is `novalidate`. Duration 4 and 241 make the input natively invalid, but no message appears; a 10-minute slot with a 30-minute duration also shows none. Messages need "حفظ" (a write).
- **Bookings page not found.** No sidebar item; nine guessed paths returned a blank shell with no headings (`/bookings`, `/consulting/bookings`, etc.). Bookings are listed under Module 10.
- **Page max vs sheet.** The sheet says the maximum duration comes from "the live provider"; the page sets max=240. See TR-CON-018.

## Bug candidates

None confirmed in this module. Nothing contradicted the sheet in the parts that could be reached.

## Not done (by rule)

No "حفظ" click, no schedule saved, no consultation created, no bookings or session actions, no student or admin access.
