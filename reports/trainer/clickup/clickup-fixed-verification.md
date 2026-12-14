# ClickUp FIXED verification — progress (2026-11-30)

List: website (1500390000003748), workspace 9012780041. Env: staging, Chromium + headed Edge for #03.
Probe scripts and screenshots: runs/clickup-verify/. Test accounts created: 4 generated numbers (runs/accounts.jsonl).

## Module GN-AUTH (25 tasks): 23 tested, 22 CLOSED, 2 REOPENED, 1 not tested (24), 0 re test

| Task | Result | Evidence | ClickUp |
|---|---|---|---|
| 01 theme toggle | PASS | First click flips theme in both directions (fresh context, both system schemes) | Closed |
| 02 side image size | PASS | 683x768 at 1366 wide on login, register, forgot steps 1-3, signup code page, choose-role (AR/EN) | Closed |
| 03 duplicate eye in Edge | PASS | Headed Edge 158: one icon on login and register | Closed |
| 04 eye icon logic | PASS | Hidden = eye-off, shown = eye | Closed |
| 05 one eye reveals both | PASS | Register and new-password: each eye toggles only its field | Closed |
| 06 phone digits reversed | PASS | AE, FR, UK numbers shown in typed order | Closed |
| 07 forgot invalid-phone msg | PASS | No message for a valid number; shown for "123" | Closed |
| 08 email msg example | PASS | Message ends "مثل example@gmail.com" | Closed |
| 10 invalid code while typing | PASS | Errors only on submit | Closed |
| 11 block after first wrong code | PASS | 4,3,2,1 attempts remaining shown, blocked on the 5th | Closed |
| 12 block timer | PASS | 04:58 -> 04:55 -> 04:52 live countdown | Closed |
| 13 WhatsApp error before method | PASS | Only the "choose a method" notice appears first | Closed |
| 14 new-device text | PASS | Text shows the number for WhatsApp and app | Closed |
| 15 terms text on code page | PASS | Sentence under the confirm button | Closed |
| 16 refresh on signup code page | PASS | Stays on /otp, number kept, countdown continues | Closed |
| 17 back from choose role | FAIL | Browser back from /role lands on the register form | Reopened + Arabic comment |
| 18 login after role selection | PASS | Re-login before completing the profile opens /role | Closed |
| 19 new-device back | PASS | Back button returns to login form; browser back stays on site | Closed |
| 20 edit phone on code page | PASS | Returns to phone step, number kept | Closed |
| 21 back from forgot code page | PASS | Goes to phone step | Closed |
| 22 back from new password | PASS | Goes to code step | Closed |
| 23 header phone after signup | PASS | Header "تسجيل الدخول كـ +20…" shows the registered number | Closed |
| 24 header name after login | NOT TESTED | Staging stopped responding mid-run | still fixed |
| 57 DRS logo | PASS | IMG alt "DRS" above the form | Closed |
| 58 terms/privacy 404 | FAIL | /terms and /privacy still 404 | Reopened + Arabic comment |

## Blockers
- Staging unreachable at the end of the run (curl timeouts); task 24 pending.
- ClickUp MCP daily limit (100 calls) was hit earlier; batch update_many now works.

## Update 2026-11-30: GN-AUTH completed
Task 24 (header name after login): PASS. Skeleton placeholders, then "Test Trainer"; no other account name appears. Closed.

## Module AUTH SIGNUP / UPDATE PROFILE + pending/rejected (29 tasks): 22 CLOSED, 3 REOPENED, 4 RE TEST
Closed: 26 pending page shows photo circle, ID and bell; 28/40 no Avatar option (photo button opens the file chooser); 31 name 2-150;
32/43 certificate max 10 (11th blocked with message); 34 cover opens a viewer, change/view are separate buttons; 35/42 no premature required messages;
38 refresh keeps the specializations and documents steps; 44 school logo opens the file chooser; 45 2 MB size messages on logo and registry;
46 school name 2-150 live; 47 name message clears on valid input (the form has no address field now); 49 label "المستند القانوني";
50/56 photo delete button for school, university, graduate and guardian; 51 registered guardian: POST /user/parent-request creates a pending request
and the guardian sees the linked account; 52 unregistered guardian: dialog "ولي الأمر غير مسجل لدينا" with "مشاركة التطبيق";
53 no rate-by-teacher toggle; 54 year level is a text field; 55 graduation year accepts 2010-2026, rejects 2027+.
Reopened: 33 and 41 (oversize profile photo shows "الصورة الشخصية مطلوب"); 59 (API returns row-level errors for students, UI shows only the generic message).
Re test (needs admin approval/rejection or a 24 h wait; no admin account): 25, 27, 39, 48.
Test accounts created this run: about 20 generated numbers (runs/accounts.jsonl).

## Module TR-COURSES (11 tasks): 8 CLOSED, 2 REOPENED, 1 RE TEST
Spec: tests/clickup-verify/tr-courses.spec.js (disposable trainer A). Evidence: runs/clickup-verify/tr-courses*.json
- 60 REOPENED: UI blocks (title >= 2, description >= 5 with messages) but the API accepts a 1-char name (course 74) and a 4-char description (course 75).
- 61 CLOSED: price 0 and -1 rejected in the form (min 0.01) and by the API ("على الأقل 1").
- 62 REOPENED: form caps at 500 with a counter, but the API accepts 501-char requirements (course 76) and outcomes (course 77).
- 63 CLOSED: topic input disables at 20. API check inconclusive (repeated ids collapse to one topic).
- 64 CLOSED: lectures 0 and price -1 rejected in the form (blocks Next) and by the API.
- 65 CLOSED: form and API reject duration 4 ("على الأقل 5"); duration 5 accepted.
- 66 CLOSED: unsupported types and a 30 MB attachment rejected on selection with reasons; rejected files are not listed as accepted.
- 67 CLOSED: lecture title 1 char rejected in the form ("بين 2 و100") and by the API.
- 68 CLOSED: sheet "تم إرسال طلبك إلى الإدارة" appears after create, edit and hide.
- 73 RE TEST: needs a controllable failed lecture upload next to a successful one.
- 109 CLOSED: label "المدة الإجمالية (بالدقائق)", placeholder "اضف مده بالدقائق" (Arabic checked; English not).
Side effect: about 10 test courses created on the disposable trainer (ids 72-79 and the 4 UI/API controls).

## Final batch 2026-11-30 (remaining 76 tasks; per-task evidence in runs/clickup-verify/results-*.json and final-batch.json)
Task 17 retest: PASS (browser back now stays on /role). 29: FAIL (oversize photo shows "الصورة الشخصية مطلوب"). 30: PASS.
Agents: trainer1 (wallet/consultations), trainer2 (home/chat/profile), books, student, challenges.
CLOSED 49, REOPENED 8 (75, 87, 88, 93, 107, 110, 124, 130), RE TEST 16 (78, 81, 82, 102, 104, 105, 115, 123, 125, 126, 132, 138, 143, 144, 145, 146).
ClickUp list check after the run: 0 tasks left in FIXED.

## Round 2 (2026-12-06): 36 tasks back in FIXED
CLOSED 26: 29, 33, 41, 60, 62 (retested by me), 75, 130, 151, 152, 153, 156, 157, 158, 159, 160, 163, 165, 166, 167, 168, 171, 173, 174, 176, 178, 180.
REOPENED 5: 59 (school API 500 SQL error 'country_idschool'), 148 (subscribers/reviews counts differ list vs details), 154 (attendance calendar still cramped), 162 (guardian trainers page lacks specialization filter), 169 (student can re-enter a challenge).
RE TEST 5: 138 (no admin decision on books), 150 (no completed lecture exists), 155 (needs a teacher note to check line breaks), 161 (dataTrainer session expired; counter wording/count unconfirmed), 164 (needs a real online payment).
Evidence: runs/clickup-verify/results-{retest2,challenges2,guardian2,misc2}.json.
