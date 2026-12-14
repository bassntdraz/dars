# Module 2 — Courses: staging inspection record

Read-only inspection of staging with an existing approved trainer. No test was run. After login, every non-GET request was blocked by a guard, and none was attempted. No file was uploaded and no form was submitted.

Inspected on 2026-11-09. Login by phone (credentials are in the gitignored `.env`, never in the repo).

## Pages and states reached

| Page / state | URL | Reached by | Mapped |
|---|---|---|---|
| Login, with new-device verification | `/ar/login` | phone and password, then a method dialog, then "تحقق من جهازك" with 4 code inputs (fixed staging code) | Yes |
| Trainer home | `/ar/trainer` | after login | Sidebar only |
| My Courses (no courses) | `/ar/trainer/courses` | sidebar button "كورساتي" | Yes |
| Course type dialog | same URL | button "إضافة كورس جديد" | Yes |
| Add Course, Step 1 (المعلومات الأساسية) | same URL (modal) | choose Educational or Professional | Yes |

**Not reached (needs a modifying action):** Step 2 (المميزات), Step 3 (رفع المحاضرة), the lecture form, course cards and their actions, course details, edit, hide, republish, and delete. The step indicators are not clickable. Step 2 opens only after Step 1 passes, which needs a cover image and an intro video upload. The inspected account has no courses, so the list is always empty.

## Verified locators (37 of 37 resolved to exactly one element on the live page)

Sidebar (buttons, not links; no `href`):

| Item | Locator |
|---|---|
| Home / Courses / Consultations / Schedule / Content requests / Settings / Logout | `getByRole('button', { name, exact: true })` with names الرئيسية, كورساتي, الاستشارات, مواعيد الاستشارات, طلبات إدارة المحتوى, الإعدادات, تسجيل الخروج |

My Courses:

| Element | Locator |
|---|---|
| Heading | `getByRole('heading', { name: 'كورساتي', exact: true })` |
| Add course | `getByRole('button', { name: 'إضافة كورس جديد' })` |
| Search (`type=search`) | `getByPlaceholder('ابحث عن شيء معين أو مطلوب...')` |
| Type filters | buttons "تعليمي", "مهني" (exact); they get `aria-pressed="true"` when clicked |
| Status tabs | buttons "الكل", "قيد المراجعة", "منشورة", "مرفوض", "مخفي" (exact) |
| Empty state | `getByRole('heading', { name: 'لا توجد كورسات' })` (appears after the page header loads) |
| Type dialog | `getByRole('dialog').filter({ has: getByRole('heading', { name: 'اختر نوع الكورس' }) })` with buttons "كورس تعليمي", "كورس مهني", "إغلاق" |

Add Course, Step 1 (dialog named "اضافة كورس"):

| Element | Locator | Notes |
|---|---|---|
| Dialog | `getByRole('dialog', { name: 'اضافة كورس' })` | |
| Steps list | `getByRole('list', { name: 'خطوات إضافة الكورس' })` | 3 items |
| Active step | `[aria-current="step"]` | copy-independent progress indicator |
| Cover image | button "إضافة صورة الغلاف" | hidden `input[type=file]`, `accept="image/*"` |
| Intro video | button "رفع الفيديو" | hidden `input[type=file]`, `accept="video/*"` |
| Title | `getByRole('textbox', { name: 'عنوان الكورس' })` | `name="title"`; id is generated (`_r_f_`) and unstable; no `maxlength` |
| Description | `getByRole('textbox', { name: 'وصف الكورس' })` | `name="description"`; generated id; no `maxlength` |
| Attachments (optional) | button "يمكنك إرفاق صور أو PDF" | hidden `input[type=file]`, `accept="image/*,.pdf"`, single file |
| Cancel / Next / Close | buttons "إلغاء", "التالي", "إغلاق" | Cancel closes the dialog |

Validation signals:

| Signal | Where | Hook |
|---|---|---|
| Field invalid | title and description | `aria-invalid="true"`, `aria-describedby` → `<p role="alert" id="<fieldId>-message">` |
| Cover required | below the cover field | `<p>` with exact text "ارفع صورة غلاف الكورس." (no role, no aria) |
| Video required | below the video field | `<p>` with exact text "ارفع فيديو مقدمة الكورس." (no role, no aria) |

## Observations (not confirmed bugs)

Client behaviour at Step 1 only. Server-side validation could not be observed because nothing can be saved.

- With nothing filled, "التالي" shows four required messages: cover, video, title, description. Cover image and intro video are required. Attachments are optional.
- A spaces-only title is treated as empty.
- A **1-character title** and a **4-character description** are **not flagged**. A **151-character title** and a **501-character description** are **not flagged** and not truncated (no `maxlength`). The sheet (TR-CRS-008, TR-CRS-010) expects these to be rejected. Whether the app rejects them later (Step 2, 3, or the final save) is unknown.
- Educational and Professional Step 1 are identical in the DOM and show no type indicator.
- The step indicators are not clickable.
- New-device login always asks for verification. A click made the instant the method dialog appears is ignored; the dialog needs about 0.8 seconds to settle.

## What this enables

| Status | Cases |
|---|---|
| Scripted (complete code, verified locators, not executed) | TR-CRS-004, 006, 008, 010, 011 |
| Partially Prepared | TR-CRS-002, 003, 005, 009, 012 |

The scripted tests upload nothing and save nothing: Step 1 never passes because the cover and video stay empty. Reasons for every other case are in `blocked/trainer/courses.status.js` and `BLOCKERS.md`.

## Addendum — Step 1 with existing fixtures, Step 2 (المميزات) mapped

Inspected 2026-11-09 under the write guard. Requests were logged; none was a write.

**Step 1 with existing fixtures.** Cover image: `test-data/files/profile-photo.png`, accepted; its file name appears in the dialog. Intro video: `test-data/files/training-video.mp4`, accepted; its file name appears in the dialog. Title and description filled. "التالي" advanced to Step 2 with **no server write logged**, so no draft was created.

**Step 2 locators (verified in the accessibility tree):**

| Field | Locator | Notes |
|---|---|---|
| Specialty | `getByRole('combobox', { name: 'التخصص' })` | options: تخصص كورس, مهنية, تعليميه, تخصص هندسي, تخصص طبي, تخصصات اضافي, تخصص سابع. The first is shown selected by default. |
| Requirements (optional) | `getByRole('textbox', { name: 'متطلبات الكورس اختياري' })` | placeholder اكتب متطلبات الكورس |
| Outcomes (optional) | `getByRole('textbox', { name: 'مخرجات الكورس اختياري' })` | placeholder اكتب مخرجات الكورس |
| Learning topics | `getByRole('combobox', { name: 'ماذا سنتعلم' })` | **required**: Next shows "اختر موضوعًا واحدًا على الأقل." and does not advance |
| Lecture count | `getByRole('spinbutton', { name: 'عدد المحاضرات' })` | |
| Total duration | `getByRole('spinbutton', { name: 'المدة الإجمالية' })` | |
| Price | `getByRole('spinbutton', { name: 'سعر الكورس' })` | suffix "ج.م" |
| Previous / Next / Close | buttons "السابق", "التالي", "إغلاق" | |

**Observation:** Step 2 requires a learning topic before Next works. Specialty appears pre-selected, so it may not be required; this was not tested.

## Not inspected (stopped)

- **Step 3 (رفع المحاضرة)** was not reached. Choosing a learning topic, which is needed to advance, was blocked by the permission check described in the report.
- The lecture form, course cards and details, edit, hide, republish, and delete were not inspected.
- Nothing was saved, submitted, published, or deleted.

## Addendum 2 — Step 2 completed, Step 3 (رفع المحاضرة) mapped

Inspected 2026-11-09 under the write guard. Nothing was uploaded, saved, submitted, or published. The request log was empty for every run.

**Path reached:** Step 1 (existing fixtures) → Next → Step 2 (specialty "تخصص هندسي", learning topic "عنصر اول", lecture count 1, duration 5, price 100) → Next → Step 3. Values were entered client-side only.

**Step 3 locators (verified in the accessibility tree):**

| Element | Locator | Notes |
|---|---|---|
| Lecture title | `getByRole('textbox', { name: 'عنوان المحاضرة' })` | `name="lectureTitle"`, no maxlength |
| Video source toggle | `getByRole('group', { name: 'مصدر فيديو المحاضرة' })` with buttons "رفع من الملفات" (default, `aria-pressed="true"`) and "رفع من Bunny" | toggling is client-side |
| Upload-file mode | button "رفع فيديو المحاضرة" | hidden `input[type=file]`, `accept="video/mp4,video/quicktime,video/x-msvideo,.mp4,.mov,.avi"`, single file (**not used**) |
| Bunny mode | textbox "رابط فيديو Bunny" (placeholder `https://`), helper text "أدخل رابط تشغيل أو تضمين من Bunny Stream." | shown only after the Bunny toggle |
| Lecture attachments | button "إضافة مرفقات المحاضرة", helper "اختياري، يمكنك إرفاق صور أو PDF" | hidden `input[type=file]`, `accept="image/*,.pdf"` (**not used**) |
| Previous / final submit / close | buttons "السابق", "إضافة الكورس", "إغلاق" | **"إضافة الكورس" is the final submit: it was never clicked** |

**Step 3 validation:** typing and leaving the field produced **no** inline error for the title (empty, 1 char, 2 chars, 101 chars) or for the Bunny URL (empty, not-a-link, well-formed unknown ID). No `aria-invalid` appeared. Validation most likely runs only on submit, which was not allowed, so TR-CRS-031, 032, 034, and 035 cannot be verified without it.

**Step 2 validation (partly observed):** "التالي" does not advance without a learning topic. Boundary probes on the numeric fields (lecture count, duration) were attempted, but the browser run was denied by a permission check before it started, so **their results are not recorded here**.

## Stopped

- The Step 2 numeric and text boundary probes were not run (permission denied). Step 2 limits for TR-CRS-015, 016, 017, 019, and 020 remain unverified.
- The lecture form's validation rules (TR-CRS-031, 032, 034, 035) need a submit trigger that was not authorized.
- Course cards, details, edit, hide, republish, and delete were not inspected: the account has no courses.

## Addendum 3 — Step 2 boundary probes (TR-CRS-015, 016, 017, 019, 020)

Run 2026-11-09 under the write guard. Client-side only: each row opened a fresh wizard with the existing fixtures, clicked "التالي" once, and recorded whether Step 2 advanced. Nothing was saved, submitted, published, or uploaded. The request log was empty.

| Case | Value | Advanced to Step 3 | Message / flag | Sheet expects | Result |
|---|---|---|---|---|---|
| TR-CRS-019 | lecture count empty | no | "أدخل عدد المحاضرات." | rejected | matches |
| TR-CRS-019 | 0 | **yes** | none | rejected | **MISMATCH (bug candidate)** |
| TR-CRS-019 | -1 | **yes** | none | rejected | **MISMATCH (bug candidate)** |
| TR-CRS-019 | 1.5 | **yes** | none | rejected | **MISMATCH (bug candidate)** |
| TR-CRS-019 | 3 | yes | none | accepted | matches |
| TR-CRS-020 | duration 4 | **yes** | none | rejected | **MISMATCH (bug candidate)** |
| TR-CRS-020 | 5 | yes | none | accepted | matches |
| TR-CRS-020 | 6 | yes | none | accepted | matches |
| TR-CRS-020 | -1 | no | "أدخل مدة صحيحة أكبر من صفر بالدقائق." | rejected | matches |
| TR-CRS-020 | 5.5 | **yes** | none | rejected | **MISMATCH (bug candidate)** |
| TR-CRS-017 | 0 topics | no | "اختر موضوعًا واحدًا على الأقل." (from earlier observation) | 0 rejected | matches; 20 and 21 **not tested** |
| TR-CRS-015 / 016 | requirements / outcomes, 501 chars | n/a | text kept at 501, no maxlength | 501 rejected | **not verified** (Next not clicked with 501) |
| TR-CRS-015 | requirements, 500 chars | yes | none | accepted | matches |

**Bug candidates (application contradicts the sheet):**
1. TR-CRS-019: lecture count 0, -1, and 1.5 are accepted at Step 2; the sheet says only positive integers are accepted.
2. TR-CRS-020: total duration 4 and 5.5 are accepted at Step 2; the sheet says only integers from 5 are accepted.

These are recorded as bugs. The sheet's expected results were not changed.

**Still unverified:** TR-CRS-015 and 016 (501-character rejection), TR-CRS-017 (20 and 21 topics). Step 3 lecture title and Bunny URL validation (TR-CRS-031, 032, 034, 035) still need a submit trigger, which was not authorized.

## Addendum 4 — Remaining Step 2 probes (TR-CRS-015, 016, 017), 2026-11-09

Read-only client-side probes, approved by the user. Next was clicked only to observe. No submit, save, publish, or upload. The write guard logged zero non-GET requests in every run.

| Case | Input | Next | Observed | Sheet expects | Result |
|---|---|---|---|---|---|
| TR-CRS-015 | requirements, 501 chars | clicked, run A | dialog text shows Step 3 (advanced); the field kept 501 chars | 501 rejected | **bug candidate, not confirmed**: run B (same input, marker check) reported "not advanced" with no alert |
| TR-CRS-016 | outcomes, 501 chars | clicked, run B | no result: the run did not complete the outcomes check | 501 rejected | **not verified** |
| TR-CRS-017 | 20 topics, 21 topics | not reached | adding a second topic failed in three read-only attempts: "إضافة عنصر جديد" was not found before a topic was picked, and after a pick the click did not create a new topic field | 20 accepted, 21 rejected | **not verified** (control not yet understood) |

Summary of the two runs that disagree on TR-CRS-015: the Step 3 check (a textbox named "عنوان المحاضرة") reported "not advanced" in one run, while the dialog text in another run showed Step 3 content. The 500-character requirement case advanced in both earlier runs. Re-check TR-CRS-015 and 016 before drawing a conclusion.

**Next steps (not yet authorized):** a targeted look at the topic control (its name and state before and after a pick) and a repeat of the 501-character check for requirements and outcomes. Both are read-only and need approval before running.
