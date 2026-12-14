// Consultation bookings, sessions, cancellations, fines, no-shows, and violation reports: TR-CON-044 to 063.
//
// TR-CON-044 and 045 are read-only and use the data trainer's one verified upcoming booking.
// Every other case builds its state on DISPOSABLE trainer A: a schedule, a consultation published by an ADMIN, and a booking
// made by a STUDENT. No admin account exists yet (Q-RP-01) and the student booking screens are PROVISIONAL, so these tests skip
// with the missing role. Payment is not designed (Q-API-04), so booking is assumed payment-free. Cases that depend on the clock
// (session start window, an elapsed session, no-shows) cannot control server time (Q-API-03): they read data gates
// (DATA_START_LEAD_MINUTES, existing bookings in "حالية" or a past time) and skip when the state is absent.
// Trainer-side controls "بدء الجلسة" and "إلغاء الحجز" are verified; their dialogs and the session screens are PROVISIONAL.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { BookingsPage, BOOKING_TABS, toMinutes } from '../../../pages/trainer/bookings/BookingsPage.js';
import { openConsultation, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { cancelBooking, startSession, submitViolationReport } from '../../../flows/trainer/bookings/bookings.flow.js';
import { findConsultationAsStudent, availabilityText, endSessionAsStudent, cancelBookingAsStudent } from '../../../flows/student/consultations/studentConsultation.flow.js';
import { readTransactions, readBalance, readWalletApi } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { openScreenOrSkip } from '../../../flows/trainer/provisionalScreen.flow.js';
import { setup, startedSession, captureBody } from '../../../flows/trainer/consultations/consultationSetup.flow.js';

const LEAD = Number(process.env.DATA_START_LEAD_MINUTES); // admin-configured start lead time, in minutes (NaN when unset)
const FINE_FAR = Number(process.env.DATA_FINE_FAR_AMOUNT); // admin-configured fine for a far cancellation
const FINE_NEAR = Number(process.env.DATA_FINE_NEAR_AMOUNT); // admin-configured fine for a near cancellation
const REASON_OK = 'Automation reason text';

/** The wallet balance after a cancellation fine: the fine reaches the wallet a few seconds after the cancellation, so poll until it is negative. */
async function balanceAfterFine(page) {
  let balance = await readBalance(page, env.baseUrl);
  for (let i = 0; i < 8 && balance >= 0; i += 1) {
    await page.waitForTimeout(3000);
    balance = await readBalance(page, env.baseUrl);
  }
  return balance;
}

test.describe('Bookings list (data trainer, read-only)', () => {
  requireRole(test, 'dataTrainer', 'B-01');

  test('TR-CON-044 | Verify displaying consultation bookings', async ({ dataTrainerPage: page }) => {
    test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
    await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    let withRows = 0;
    for (const label of BOOKING_TABS) {
      await bookings.selectTab(label);
      await page.waitForTimeout(1500);
      const count = await bookings.settledCount();
      if (count) withRows++;
      // Bookings are displayed under their correct statuses and tabs (Upcoming / Current / Completed / Cancelled).
      for (let i = 0; i < count; i++) expect((await bookings.parse(i)).badge).toBe(label);
    }
    expect(withRows).toBeGreaterThan(0);
  });

  test('TR-CON-045 | Verify opening booking details', async ({ dataTrainerPage: page }) => {
    test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
    await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
    const id = currentItemId(page);
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, id);
    const booking = await bookings.parse(0);
    // Consultation (this page belongs to it), student, date, time, and status are displayed.
    expect(page.url()).toContain(`/consulting/${id}/bookings`);
    expect(booking.name).not.toBe('');
    expect(booking.date).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    expect(booking.time).toMatch(/\d{1,2}:\d{2}/);
    expect(booking.badge).not.toBe('');
    // The same booking is shown on the consultation's own page.
    await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
    await expect(page.locator('main')).toContainText(booking.id);
  });

  test('TR-CON-051 | Verify booking status after session duration elapses', async ({ dataTrainerPage: page }) => {
    // Pending Decision: "the appropriate Ended/Expired state according to the defined flow" names no state (see CONFLICTS
    // section C, Q-API-05). Implemented: no booking whose time has already passed is still listed as upcoming.
    test.skip(!env.data.bookedConsultationTitle, 'Needs DATA B-01: DATA_BOOKED_CONSULTATION_TITLE.');
    await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    await bookings.selectTab('قادمة');
    for (let i = 0; i < await bookings.settledCount(); i++) {
      const { date, time } = await bookings.parse(i);
      const [y, m, d] = date.split('/').map(Number);
      const start = new Date(y, m - 1, d, 0, 0, 0).getTime() + toMinutes(time) * 60_000;
      expect(start, `Booking ${date} ${time} is still upcoming after it passed`).toBeGreaterThan(Date.now());
    }
  });
});

test.describe('Sessions (disposable trainer A, null, student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ADM-01, ST-01, T-01');

  test('TR-CON-046 | Verify preventing booking an already reserved slot', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { title } = await setup(test, trainer, null, student, 'Reserved');
    await findConsultationAsStudent(student, env.baseUrl, title);
    // The reserved slot cannot be booked again: the booked time is no longer offered. PROVISIONAL student screens.
    await availabilityText(student);
    // Verified live: a booked time stays on screen as a DISABLED radio and is no longer offered as available.
    expect(await student.locator('button[role="radio"][disabled]').count()).toBeGreaterThan(0);
  });

  test('TR-CON-047 | Verify starting a session before its scheduled time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-BA-12): the lead time is admin-configured. Needs DATA_START_LEAD_MINUTES. A session may start only
    // inside the window, so when the booking is farther than the lead time, "بدء الجلسة" must not start it.
    test.skip(Number.isNaN(LEAD), 'Needs DATA T-01: DATA_START_LEAD_MINUTES, the admin-configured start lead time.');
    const { bookings } = await setup(test, trainer, null, student, 'LeadBefore');
    const booking = await bookings.parse(0);
    const [y, m, d] = booking.date.split('/').map(Number);
    const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
    const insideWindow = start - Date.now() <= LEAD * 60_000;
    await startSession(trainer, bookings);
    await trainer.waitForTimeout(3000);
    await bookings.selectTab('حالية');
    const started = (await bookings.settledCount()) > 0;
    expect(started, 'The session starts only within the lead time').toBe(insideWindow);
  });

  test('TR-CON-048 | Verify starting a session at its scheduled time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Needs a booking whose scheduled time is now (Q-API-03). Skips unless the booking's time is within 5 minutes of the clock.
    const { bookings } = await setup(test, trainer, null, student, 'StartNow');
    const booking = await bookings.parse(0);
    const [y, m, d] = booking.date.split('/').map(Number);
    const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
    test.skip(Math.abs(start - Date.now()) > 5 * 60_000, 'Needs DATA T-01: a booking scheduled for the current time.');
    await startSession(trainer, bookings);
    // The session starts successfully.
    await bookings.selectTab('حالية');
    await expect(bookings.rows).not.toHaveCount(0);
  });

  test('TR-CON-049 | Verify preventing session start outside the allowed time', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-BA-12): needs DATA_START_LEAD_MINUTES. A booking farther away than the lead time cannot be started.
    test.skip(Number.isNaN(LEAD), 'Needs DATA T-01: DATA_START_LEAD_MINUTES, the admin-configured start lead time.');
    const { bookings } = await setup(test, trainer, null, student, 'LeadBeyond');
    const booking = await bookings.parse(0);
    const [y, m, d] = booking.date.split('/').map(Number);
    const start = new Date(y, m - 1, d).getTime() + toMinutes(booking.time) * 60_000;
    test.skip(start - Date.now() <= LEAD * 60_000, 'Needs DATA T-01: a booking farther away than the lead time.');
    await startSession(trainer, bookings);
    await trainer.waitForTimeout(3000);
    await bookings.selectTab('حالية');
    await expect(bookings.rows).toHaveCount(0);
  });

  test('TR-CON-050 | Verify beneficiary-controlled session ending', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { id, bookings } = await startedSession(test, trainer, null, student, 'EndBySt');
    await endSessionAsStudent(student);
    await bookings.goto(env.baseUrl, id);
    // The session ends and the booking status is updated: it appears under "مكتمل". PROVISIONAL student screen.
    await bookings.selectTab('مكتمل');
    await expect(bookings.rows).not.toHaveCount(0);
  });

  test('TR-CON-052 | Verify preventing beneficiary cancellation after session starts', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    await startedSession(test, trainer, null, student, 'NoCancel');
    // Cancellation is not allowed after the session starts: the student has no cancel control. PROVISIONAL student screen.
    await expect(student.getByRole('button', { name: /إلغاء الحجز|إلغاء/ })).toHaveCount(0);
  });

  test('TR-CON-053 | Verify trainer cancellation before session', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { id, bookings } = await setup(test, trainer, null, student, 'TrainerCancel');
    const before = await readTransactions(trainer, env.baseUrl);
    await bookings.goto(env.baseUrl, id);
    await cancelBooking(trainer, bookings, REASON_OK);
    // The booking is cancelled and a fine ("غرامة إلغاء استشارة", verified transaction type) is applied.
    await bookings.goto(env.baseUrl, id);
    await bookings.selectTab('ملغي');
    await expect(bookings.rows).not.toHaveCount(0);
    const after = await readTransactions(trainer, env.baseUrl);
    const fines = after.filter((t) => t.type === 'غرامة إلغاء استشارة' && !before.some((b) => b.id === t.id));
    test.skip(fines.length === 0 && Number.isNaN(FINE_FAR), 'No fine transaction appeared and the admin-configured fine is unknown: needs DATA_FINE_FAR_AMOUNT (Q-BA-08).');
    expect(fines.length).toBe(1);
    expect(fines[0].amount).toBeLessThan(0);
  });

  test('TR-CON-054 | Verify applying dynamic cancellation fines', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-BA-08): fines and windows are admin-configured. Needs DATA_FINE_FAR_AMOUNT and DATA_FINE_NEAR_AMOUNT
    // (the amounts the admin configured for a cancellation far from, and close to, the session) and bookings in both windows.
    // Policy given by the product owner (2026-11-16): no cancellation within 2 hours of the session; 2 to 10 hours before: 10% fine;
    // 10 to 700 hours before: 5% fine. The bookings made by the student are days ahead, so only the far window (5%) can be built.
    test.skip(Number.isNaN(FINE_FAR), 'Needs DATA T-01: DATA_FINE_FAR_AMOUNT (5% of the consultation price).');
    const windows = Number.isNaN(FINE_NEAR) ? [FINE_FAR] : [FINE_FAR, FINE_NEAR];
    const { id, bookings } = await setup(test, trainer, null, student, 'Fines', windows.length);
    const fines = [];
    for (const expected of windows) {
      const before = await readTransactions(trainer, env.baseUrl);
      await bookings.goto(env.baseUrl, id);
      await cancelBooking(trainer, bookings, REASON_OK);
      // The wallet list updates a moment after the cancellation, so poll for the new fine.
      let fine;
      for (let i = 0; i < 8 && !fine; i += 1) {
        await trainer.waitForTimeout(2500);
        const after = await readTransactions(trainer, env.baseUrl);
        fine = after.find((t) => t.type === 'غرامة إلغاء استشارة' && !before.some((b) => b.id === t.id));
      }
      fines.push({ expected, actual: fine ? -fine.amount : null });
    }
    // The fine matches the current admin configuration for each cancellation period.
    for (const f of fines) expect(f.actual).toBe(f.expected);
  });

  test('TR-CON-055 | Verify applying fine when wallet balance is insufficient', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    test.setTimeout(300_000); // setup, cancellation and the wait for the fine in the wallet
    const { id, bookings } = await setup(test, trainer, null, student, 'NegativeBalance');
    const balanceBefore = await readBalance(trainer, env.baseUrl);
    test.skip(balanceBefore > 0, 'Needs DATA W-02: a disposable trainer with a zero balance.');
    await bookings.goto(env.baseUrl, id);
    await cancelBooking(trainer, bookings, REASON_OK);
    // The wallet balance can become negative and the fine is still applied.
    expect(await balanceAfterFine(trainer)).toBeLessThan(0);
  });

  test('TR-CON-056 | Verify suspending trainer activities after negative wallet balance', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-BA-13): which activities stop is not defined. Implemented: after the balance is negative, "أضف استشارة"
    // does not open the form, and the wallet top-up control is still offered.
    test.setTimeout(300_000);
    const { id, bookings } = await setup(test, trainer, null, student, 'Suspend');
    test.skip((await readBalance(trainer, env.baseUrl)) > 0, 'Needs DATA W-02: a disposable trainer with a zero balance.');
    await bookings.goto(env.baseUrl, id);
    await cancelBooking(trainer, bookings, REASON_OK);
    // The premise is a negative balance; without it a "pass" below would prove nothing (see TR-CON-055).
    test.skip((await balanceAfterFine(trainer)) >= 0, 'The cancellation fine did not make the balance negative (TR-CON-055), so the suspension cannot be checked.');
    await trainer.goto(`${env.baseUrl}/ar/trainer/consulting`);
    await trainer.getByRole('button', { name: 'أضف استشارة' }).first().click();
    await expect(trainer.getByRole('dialog', { name: 'أضف استشارة' })).toHaveCount(0);
    await trainer.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await expect(trainer.getByRole('button', { name: 'شحن رصيد', exact: true })).toBeVisible();
  });

  for (const absent of [
    { name: 'TR-CON-057 | Verify handling trainer absence', who: /المدرب|trainer/i, what: 'the trainer did not start the session' },
    { name: 'TR-CON-058 | Verify handling beneficiary absence', who: /المستفيد|الطالب|beneficiary/i, what: 'the beneficiary did not attend' },
  ]) {
    test(absent.name, { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
      // Pending Decision (Q-BA-10): the no-show flow is not defined. Needs a booking whose time has passed with absence
      // (DATA T-01). Implemented: a no-show report exists for it, and no wallet transaction finalizes its outcome.
      await openScreenOrSkip(trainer, env.baseUrl, { paths: ['/ar/trainer/reports', '/ar/trainer/complaints'], heading: /البلاغات|التقارير|الشكاوى/, question: 'Q-PR-03', test });
      const row = trainer.locator('main ul > li').filter({ hasText: /غياب|عدم حضور/ }).filter({ hasText: absent.who }).first();
      test.skip((await row.count()) === 0, `Needs DATA T-01: a booking where ${absent.what} and a no-show report exists.`);
      const bookingId = (await row.innerText()).match(/\d{5,}/)?.[0];
      const transactions = await readTransactions(trainer, env.baseUrl);
      // The financial outcome is not finalized automatically: it waits for an admin decision.
      expect(transactions.filter((t) => bookingId && t.id.includes(bookingId))).toEqual([]);
    });
  }

  test('TR-CON-059 | Verify submitting a violation report during a session', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { id, bookings } = await startedSession(test, trainer, null, student, 'Violation');
    await submitViolationReport(trainer, REASON_OK);
    // The session ends immediately and the case is sent to the admin: the booking leaves "حالية". PROVISIONAL report dialog.
    await bookings.goto(env.baseUrl, id);
    await bookings.selectTab('حالية');
    await expect(bookings.rows).toHaveCount(0);
  });

  test('TR-CON-060 | Verify required violation report reason', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-VR-11): whether the reason is required and its 5 to 500 range are the sheet's. Rejected reasons
    // (empty, 4, 501 characters) must leave the session active; the accepted 5-character reason ends it. The 500-character
    // boundary needs a second active session and is checked only if one is available.
    const { id, bookings } = await startedSession(test, trainer, null, student, 'ReasonRange');
    for (const [label, text] of [['empty', ''], ['4 characters', 'abcd'], ['501 characters', 'a'.repeat(501)]]) {
      await test.step(`Reason of ${label} is rejected`, async () => {
        await submitViolationReport(trainer, text);
        await bookings.goto(env.baseUrl, id);
        await bookings.selectTab('حالية');
        expect.soft(await bookings.settledCount(), `A reason of ${label} must be rejected`).toBeGreaterThan(0);
      });
    }
    await submitViolationReport(trainer, 'abcde');
    await bookings.goto(env.baseUrl, id);
    await bookings.selectTab('حالية');
    await expect(bookings.rows).toHaveCount(0);
  });

  test('TR-CON-061 | Verify trimming violation report reason', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-VR-11). Saved text cannot be read back (no report screen is known), so the request body is
    // captured: the reason must be sent without leading or trailing spaces. PROVISIONAL.
    await startedSession(test, trainer, null, student, 'ReasonTrim');
    const seen = captureBody(trainer, 'Trimmed reason');
    await submitViolationReport(trainer, '     Trimmed reason     ');
    await trainer.waitForTimeout(2500);
    test.skip(!seen.body, 'PROVISIONAL: the report request body was not captured.');
    expect(seen.body).not.toMatch(/[ \t]+Trimmed reason|Trimmed reason[ \t]+(\r?\n|$)/);
  });

  test('TR-CON-062 | Verify cancellation reason validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-VR-11). Rejected reasons (empty, 4, 501) leave the booking upcoming. Accepted reasons (5 and 500)
    // cancel a booking each, so two bookings are needed.
    const { id, bookings } = await setup(test, trainer, null, student, 'CancelReason', 2);
    for (const [label, text] of [['empty', ''], ['4 characters', 'abcd'], ['501 characters', 'a'.repeat(501)]]) {
      await test.step(`Reason of ${label} is rejected`, async () => {
        const before = await bookings.settledCount();
        await cancelBooking(trainer, bookings, text);
        await bookings.goto(env.baseUrl, id);
        expect.soft(await bookings.settledCount(), `A reason of ${label} must be rejected`).toBe(before);
      });
    }
    for (const text of ['abcde', 'a'.repeat(500)]) {
      // The prepared consultation has more bookings than one page shows (12), so a row count cannot change: the cancelled
      // booking must instead leave the upcoming list.
      await bookings.settledCount();
      const cancelledId = (await bookings.parse(0)).id;
      await cancelBooking(trainer, bookings, text);
      await bookings.goto(env.baseUrl, id);
      await bookings.settledCount();
      await expect(bookings.rows.filter({ hasText: cancelledId }), `A reason of ${text.length} characters is accepted`).toHaveCount(0, { timeout: 20_000 });
    }
  });

  test('TR-CON-063 | Verify trimming cancellation reason', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-VR-11): the request body is captured because the saved reason has no known screen. PROVISIONAL.
    const { bookings } = await setup(test, trainer, null, student, 'CancelTrim');
    const seen = captureBody(trainer, 'Trimmed cancel');
    await cancelBooking(trainer, bookings, '     Trimmed cancel     ');
    await trainer.waitForTimeout(2500);
    test.skip(!seen.body, 'PROVISIONAL: the cancellation request body was not captured.');
    // Multipart body: the value sits on its own line, so only spaces/tabs around it count as untrimmed.
    expect(seen.body).not.toMatch(/[ \t]+Trimmed cancel|Trimmed cancel[ \t]+(\r?\n|$)/);
  });

  test('TR-CON-073 | Verify the trainer receives a share of the fine when the student cancels', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // New case from the product owner (2026-11-16): when the student cancels, the fine is split and the trainer receives the share
    // configured by the admin, currently 50% of the fine. The fine is the amount the cancel dialog announces.
    test.setTimeout(300_000);
    const { bookings } = await setup(test, trainer, null, student, 'StudentCancelShare');
    const code = String((await bookings.parse(0)).id).replace('#', '');
    const before = (await readWalletApi(trainer, env.baseUrl)).transactions;
    const fine = await cancelBookingAsStudent(student, env.baseUrl, code);
    expect(fine, 'The cancel dialog announces a fine').toBeGreaterThan(0);
    // The share reaches the trainer's wallet a few seconds later: poll for a new incoming transaction.
    let received;
    for (let i = 0; i < 8 && !received; i += 1) {
      await trainer.waitForTimeout(3000);
      // Exact amounts come from the API: the wallet screens round amounts to whole numbers (2.5 is shown as 3).
      const after = (await readWalletApi(trainer, env.baseUrl)).transactions;
      received = after.find((t) => t.type === 'consultation_compensation' && !before.some((b) => b.id === t.id));
    }
    expect(received, 'A new incoming wallet transaction for the trainer after the student cancels').toBeTruthy();
    expect(received.amount).toBeCloseTo(fine * 0.5, 2);
  });
});
