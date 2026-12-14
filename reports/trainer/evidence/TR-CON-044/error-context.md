# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\03-consultations\consultations-bookings.spec.js >> Bookings list (data trainer, read-only) >> TR-CON-044 | Verify displaying consultation bookings
- Location: tests\trainer\03-consultations\consultations-bookings.spec.js:28:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "مكتمل"
Received: "مؤكد"
```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e4]:
    - complementary [ref=f1e5]:
      - navigation [ref=f1e9]:
        - button "الرئيسية" [ref=f1e10] [cursor=pointer]
        - button "كورساتي" [ref=f1e12] [cursor=pointer]
        - button "الاستشارات" [ref=f1e14] [cursor=pointer]
        - button "مواعيد الاستشارات" [ref=f1e16] [cursor=pointer]
        - button "طلبات إدارة المحتوى" [ref=f1e18] [cursor=pointer]
      - generic [ref=f1e20]:
        - button "الإعدادات" [ref=f1e21] [cursor=pointer]
        - button "تسجيل الخروج" [ref=f1e25] [cursor=pointer]
      - generic [ref=f1e32]:
        - generic [ref=f1e33]: المدرب بسنت
        - generic [ref=f1e34]: مدرب
    - generic [ref=f1e35]:
      - generic [ref=f1e36]:
        - generic [ref=f1e38]:
          - heading "أهلاً، المدرب بسنت" [level=1] [ref=f1e39]
          - paragraph [ref=f1e40]: مرحباً بك في لوحة تحكم
        - generic [ref=f1e41]:
          - searchbox "ابحث عن شيء معين أو مطلوب..." [ref=f1e43]
          - button "English" [ref=f1e44] [cursor=pointer]
          - button "الوضع الليلي" [ref=f1e50] [cursor=pointer]
          - button "الرسائل" [ref=f1e53] [cursor=pointer]
          - button "الإشعارات" [ref=f1e55] [cursor=pointer]:
            - generic [ref=f1e57]: "52"
      - main [ref=f1e58]:
        - generic [ref=f1e59]:
          - generic [ref=f1e60]:
            - generic [ref=f1e61]:
              - button "العودة" [ref=f1e62] [cursor=pointer]
              - heading "الحجوزات" [level=1] [ref=f1e64]
            - button "تاريخ الحجز" [ref=f1e66] [cursor=pointer]:
              - generic [ref=f1e67]: يوم/شهر/سنة
          - generic [ref=f1e70]:
            - button "قادمة" [ref=f1e71] [cursor=pointer]
            - button "حالية" [ref=f1e72] [cursor=pointer]
            - button "مكتمل" [active] [pressed] [ref=f1e73] [cursor=pointer]
            - button "ملغي" [ref=f1e74] [cursor=pointer]
          - list [ref=f1e76]:
            - listitem [ref=f1e77]:
              - generic [ref=f1e79]:
                - generic [ref=f1e80]:
                  - generic [ref=f1e81]: بسنت خريجة
                  - generic [ref=f1e84]: مكتمل
                - generic [ref=f1e85]:
                  - generic [ref=f1e86]: 02:15 مساءً
                  - generic [ref=f1e90]: 2026/11/05
                  - generic [ref=f1e93]: "713532"
            - listitem [ref=f1e97]:
              - generic [ref=f1e99]:
                - generic [ref=f1e100]:
                  - generic [ref=f1e101]: بسنت خريجة
                  - generic [ref=f1e104]: مؤكد
                - generic [ref=f1e105]:
                  - generic [ref=f1e106]: 01:45 مساءً
                  - generic [ref=f1e110]: 2026/11/05
                  - generic [ref=f1e113]: "731089"
            - listitem [ref=f1e117]:
              - generic [ref=f1e119]:
                - generic [ref=f1e120]:
                  - generic [ref=f1e121]: بسنت خريجة
                  - generic [ref=f1e124]: مؤكد
                - generic [ref=f1e125]:
                  - generic [ref=f1e126]: 01:00 مساءً
                  - generic [ref=f1e130]: 2026/11/05
                  - generic [ref=f1e133]: "631164"
            - listitem [ref=f1e137]:
              - generic [ref=f1e139]:
                - generic [ref=f1e140]:
                  - generic [ref=f1e141]: بسنت خريجة
                  - generic [ref=f1e144]: مؤكد
                - generic [ref=f1e145]:
                  - generic [ref=f1e146]: 12:15 مساءً
                  - generic [ref=f1e150]: 2026/11/05
                  - generic [ref=f1e153]: "303415"
            - listitem [ref=f1e157]:
              - generic [ref=f1e159]:
                - generic [ref=f1e160]:
                  - generic [ref=f1e161]: بسنت خريجة
                  - generic [ref=f1e164]: مؤكد
                - generic [ref=f1e165]:
                  - generic [ref=f1e166]: 11:45 صباحًا
                  - generic [ref=f1e170]: 2026/11/05
                  - generic [ref=f1e173]: "448727"
            - listitem [ref=f1e177]:
              - generic [ref=f1e179]:
                - generic [ref=f1e180]:
                  - generic [ref=f1e181]: بسنت خريجة
                  - generic [ref=f1e184]: مؤكد
                - generic [ref=f1e185]:
                  - generic [ref=f1e186]: 11:15 صباحًا
                  - generic [ref=f1e190]: 2026/11/05
                  - generic [ref=f1e193]: "207220"
            - listitem [ref=f1e197]:
              - generic [ref=f1e199]:
                - generic [ref=f1e200]:
                  - generic [ref=f1e201]: بسنت خريجة
                  - generic [ref=f1e204]: مؤكد
                - generic [ref=f1e205]:
                  - generic [ref=f1e206]: 10:45 صباحًا
                  - generic [ref=f1e210]: 2026/11/05
                  - generic [ref=f1e213]: "397679"
                - generic [ref=f1e217]:
                  - paragraph [ref=f1e218]: الملاحظات
                  - paragraph [ref=f1e220]: استشارة مهنية تهدف إلى مناقشة بعض التحديات المتعلقة بالمسار الوظيفي والتعرف على مجموعة من الخيارات المتاحة، مع تقديم بعض المعلومات العامة حول فرص العمل والتطوير المهني. تتناول الاستشارة موضوعات متعددة مثل اختيار التخصص المناسب، والتعامل مع متطلبات سوق العمل، والاستعداد للمقابلات الشخصية، وتحسين السيرة الذاتية، بالإضافة إلى مناقشة بعض النصائح المتعلقة بالتطور الوظيفي. تعتمد الجلسة على طرح الأسئلة ومشاركة الخبرات والمعلومات المتاحة، دون وجود منهج محدد أو خطة واضحة لمخرجات الاستشارة، كما أن التوجيه
            - listitem [ref=f1e221]:
              - generic [ref=f1e223]:
                - generic [ref=f1e224]:
                  - generic [ref=f1e225]: بسنت خريجة
                  - generic [ref=f1e228]: مؤكد
                - generic [ref=f1e229]:
                  - generic [ref=f1e230]: 09:15 صباحًا
                  - generic [ref=f1e234]: 2026/11/05
                  - generic [ref=f1e237]: "216152"
            - listitem [ref=f1e241]:
              - generic [ref=f1e243]:
                - generic [ref=f1e244]:
                  - generic [ref=f1e245]: بسنت خريجة
                  - generic [ref=f1e248]: مؤكد
                - generic [ref=f1e249]:
                  - generic [ref=f1e250]: 09:00 صباحًا
                  - generic [ref=f1e254]: 2026/11/05
                  - generic [ref=f1e257]: "142432"
            - listitem [ref=f1e261]:
              - generic [ref=f1e263]:
                - generic [ref=f1e264]:
                  - generic [ref=f1e265]: Bassant Grad
                  - generic [ref=f1e268]: مؤكد
                - generic [ref=f1e269]:
                  - generic [ref=f1e270]: 11:14 صباحًا
                  - generic [ref=f1e274]: 2026/11/04
                  - generic [ref=f1e277]: "236657"
            - listitem [ref=f1e281]:
              - generic [ref=f1e283]:
                - generic [ref=f1e284]:
                  - generic [ref=f1e285]: Bassant Grad
                  - generic [ref=f1e288]: مؤكد
                - generic [ref=f1e289]:
                  - generic [ref=f1e290]: 10:59 صباحًا
                  - generic [ref=f1e294]: 2026/11/04
                  - generic [ref=f1e297]: "167244"
  - region "Notifications alt+T"
```

# Test source

```ts
  1   | // Consultation bookings, sessions, cancellations, fines, no-shows, and violation reports: TR-CON-044 to 063.
  2   | //
  3   | // TR-CON-044 and 045 are read-only and use the data trainer's one verified upcoming booking.
  4   | // Every other case builds its state on DISPOSABLE trainer A: a schedule, a consultation published by an ADMIN, and a booking
  5   | // made by a STUDENT. No admin account exists yet (Q-RP-01) and the student booking screens are PROVISIONAL, so these tests skip
  6   | // with the missing role. Payment is not designed (Q-API-04), so booking is assumed payment-free. Cases that depend on the clock
  7   | // (session start window, an elapsed session, no-shows) cannot control server time (Q-API-03): they read data gates
  8   | // (DATA_START_LEAD_MINUTES, existing bookings in "حالية" or a past time) and skip when the state is absent.
  9   | // Trainer-side controls "بدء الجلسة" and "إلغاء الحجز" are verified; their dialogs and the session screens are PROVISIONAL.
  10  | import { test, expect, requireRole } from '../../../fixtures/index.js';
  11  | import { env } from '../../../config/env.js';
  12  | import { BookingsPage, BOOKING_TABS, toMinutes } from '../../../pages/trainer/bookings/BookingsPage.js';
  13  | import { openConsultation, currentItemId } from '../../../flows/trainerContent.flow.js';
  14  | import { cancelBooking, startSession, submitViolationReport } from '../../../flows/bookings.flow.js';
  15  | import { findConsultationAsStudent, availabilityText, endSessionAsStudent } from '../../../flows/studentConsultation.flow.js';
  16  | import { readTransactions, readBalance } from '../../../flows/walletRead.flow.js';
  17  | import { openScreenOrSkip } from '../../../flows/provisionalScreen.flow.js';
  18  | import { setup, startedSession, captureBody } from '../../../flows/consultationSetup.flow.js';
  19  | 
  20  | const LEAD = Number(process.env.DATA_START_LEAD_MINUTES); // admin-configured start lead time, in minutes (NaN when unset)
  21  | const FINE_FAR = Number(process.env.DATA_FINE_FAR_AMOUNT); // admin-configured fine for a far cancellation
  22  | const FINE_NEAR = Number(process.env.DATA_FINE_NEAR_AMOUNT); // admin-configured fine for a near cancellation
  23  | const REASON_OK = 'Automation reason text';
  24  | 
  25  | test.describe('Bookings list (data trainer, read-only)', () => {
  26  |   requireRole(test, 'dataTrainer', 'B-01');
  27  | 
  28  |   test('TR-CON-044 | Verify displaying consultation bookings', async ({ dataTrainerPage: page }) => {
  29  |     test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
  30  |     await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
  31  |     const bookings = new BookingsPage(page);
  32  |     await bookings.goto(env.baseUrl, currentItemId(page));
  33  |     let withRows = 0;
  34  |     for (const label of BOOKING_TABS) {
  35  |       await bookings.selectTab(label);
  36  |       await page.waitForTimeout(1500);
  37  |       const count = await bookings.rows.count();
  38  |       if (count) withRows++;
  39  |       // Bookings are displayed under their correct statuses and tabs (Upcoming / Current / Completed / Cancelled).
> 40  |       for (let i = 0; i < count; i++) expect((await bookings.parse(i)).badge).toBe(label);
      |                                                                               ^ Error: expect(received).toBe(expected) // Object.is equality
  41  |     }
  42  |     expect(withRows).toBeGreaterThan(0);
  43  |   });
  44  | 
  45  |   test('TR-CON-045 | Verify opening booking details', async ({ dataTrainerPage: page }) => {
  46  |     test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
  47  |     await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
  48  |     const id = currentItemId(page);
  49  |     const bookings = new BookingsPage(page);
  50  |     await bookings.goto(env.baseUrl, id);
  51  |     const booking = await bookings.parse(0);
  52  |     // Consultation (this page belongs to it), student, date, time, and status are displayed.
  53  |     expect(page.url()).toContain(`/consulting/${id}/bookings`);
  54  |     expect(booking.name).not.toBe('');
  55  |     expect(booking.date).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
  56  |     expect(booking.time).toMatch(/\d{1,2}:\d{2}/);
  57  |     expect(booking.badge).not.toBe('');
  58  |     // The same booking is shown on the consultation's own page.
  59  |     await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
  60  |     await expect(page.locator('main')).toContainText(booking.id);
  61  |   });
  62  | 
  63  |   test('TR-CON-051 | Verify booking status after session duration elapses', async ({ dataTrainerPage: page }) => {
  64  |     // Pending Decision: "the appropriate Ended/Expired state according to the defined flow" names no state (see CONFLICTS
  65  |     // section C, Q-API-05). Implemented: no booking whose time has already passed is still listed as upcoming.
  66  |     test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
  67  |     await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
  68  |     const bookings = new BookingsPage(page);
  69  |     await bookings.goto(env.baseUrl, currentItemId(page));
  70  |     await bookings.selectTab('قادمة');
  71  |     for (let i = 0; i < await bookings.rows.count(); i++) {
  72  |       const { date, time } = await bookings.parse(i);
  73  |       const [y, m, d] = date.split('/').map(Number);
  74  |       const start = new Date(y, m - 1, d, 0, 0, 0).getTime() + toMinutes(time) * 60_000;
  75  |       expect(start, `Booking ${date} ${time} is still upcoming after it passed`).toBeGreaterThan(Date.now());
  76  |     }
  77  |   });
  78  | });
  79  | 
  80  | test.describe('Sessions (disposable trainer A, admin, student)', () => {
  81  |   requireRole(test, ['disposableTrainerA', 'admin', 'student'], 'ADM-01, ST-01, T-01');
  82  | 
  83  |   test('TR-CON-046 | Verify preventing booking an already reserved slot', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
  84  |     const { title } = await setup(test, trainer, admin, student, 'Reserved');
  85  |     await findConsultationAsStudent(student, env.baseUrl, title);
  86  |     // The reserved slot cannot be booked again: the booked time is no longer offered. PROVISIONAL student screens.
  87  |     expect((await availabilityText(student)).length).toBe(0);
  88  |   });
  89  | 
  90  |   test('TR-CON-047 | Verify starting a session before its scheduled time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
  91  |     // Pending Decision (Q-BA-12): the lead time is admin-configured. Needs DATA_START_LEAD_MINUTES. A session may start only
  92  |     // inside the window, so when the booking is farther than the lead time, "بدء الجلسة" must not start it.
  93  |     test.skip(Number.isNaN(LEAD), 'Needs DATA T-01: DATA_START_LEAD_MINUTES, the admin-configured start lead time.');
  94  |     const { bookings } = await setup(test, trainer, admin, student, 'LeadBefore');
  95  |     const booking = await bookings.parse(0);
  96  |     const [y, m, d] = booking.date.split('/').map(Number);
  97  |     const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
  98  |     const insideWindow = start - Date.now() <= LEAD * 60_000;
  99  |     await startSession(trainer, bookings);
  100 |     await trainer.waitForTimeout(3000);
  101 |     await bookings.selectTab('حالية');
  102 |     const started = (await bookings.rows.count()) > 0;
  103 |     expect(started, 'The session starts only within the lead time').toBe(insideWindow);
  104 |   });
  105 | 
  106 |   test('TR-CON-048 | Verify starting a session at its scheduled time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
  107 |     // Needs a booking whose scheduled time is now (Q-API-03). Skips unless the booking's time is within 5 minutes of the clock.
  108 |     const { bookings } = await setup(test, trainer, admin, student, 'StartNow');
  109 |     const booking = await bookings.parse(0);
  110 |     const [y, m, d] = booking.date.split('/').map(Number);
  111 |     const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
  112 |     test.skip(Math.abs(start - Date.now()) > 5 * 60_000, 'Needs DATA T-01: a booking scheduled for the current time.');
  113 |     await startSession(trainer, bookings);
  114 |     // The session starts successfully.
  115 |     await bookings.selectTab('حالية');
  116 |     await expect(bookings.rows).not.toHaveCount(0);
  117 |   });
  118 | 
  119 |   test('TR-CON-049 | Verify preventing session start outside the allowed time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
  120 |     // Pending Decision (Q-BA-12): needs DATA_START_LEAD_MINUTES. A booking farther away than the lead time cannot be started.
  121 |     test.skip(Number.isNaN(LEAD), 'Needs DATA T-01: DATA_START_LEAD_MINUTES, the admin-configured start lead time.');
  122 |     const { bookings } = await setup(test, trainer, admin, student, 'LeadBeyond');
  123 |     const booking = await bookings.parse(0);
  124 |     const [y, m, d] = booking.date.split('/').map(Number);
  125 |     const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
  126 |     test.skip(start - Date.now() <= LEAD * 60_000, 'Needs DATA T-01: a booking farther away than the lead time.');
  127 |     await startSession(trainer, bookings);
  128 |     await trainer.waitForTimeout(3000);
  129 |     await bookings.selectTab('حالية');
  130 |     await expect(bookings.rows).toHaveCount(0);
  131 |   });
  132 | 
  133 |   test('TR-CON-050 | Verify beneficiary-controlled session ending', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
  134 |     const { id, bookings } = await startedSession(test, trainer, admin, student, 'EndBySt');
  135 |     await endSessionAsStudent(student);
  136 |     await bookings.goto(env.baseUrl, id);
  137 |     // The session ends and the booking status is updated: it appears under "مكتمل". PROVISIONAL student screen.
  138 |     await bookings.selectTab('مكتمل');
  139 |     await expect(bookings.rows).not.toHaveCount(0);
  140 |   });
```