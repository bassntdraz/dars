// Consultations, cross-role verification: TR-CON-064 to 072.
//
// A student, a disposable trainer, and an admin act on the same consultation. The state is built by the shared setup
// (helpers.js) on DISPOSABLE trainer A and every test carries @modifies-staging. No admin account exists yet (Q-RP-01); the
// admin screens and the student screens are PROVISIONAL (flows/consultation.flow.js, flows/studentConsultation.flow.js), and
// payment is assumed absent (Q-API-04). TR-CON-071 and 072 start from an existing no-show or violation case, which cannot be
// produced without controlling the clock (Q-API-03), so they read its booking id from a data variable and skip without it.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { toMinutes } from '../../../pages/trainer/bookings/BookingsPage.js';
import { createConsultation, uniqueTitle, whereIs } from '../../../flows/trainer/consultations/consultation.flow.js';
import { openConsultation } from '../../../flows/trainer/trainerContent.flow.js';
import { cancelBooking } from '../../../flows/trainer/bookings/bookings.flow.js';
import { studentCanSee, endSessionAsStudent } from '../../../flows/student/consultations/studentConsultation.flow.js';
import { readTransactions } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { fixtureTitle } from '../../../flows/trainer/consultations/consultationFixtures.flow.js';
import { setup, startedSession } from '../../../flows/trainer/consultations/consultationSetup.flow.js';

const NO_SHOW_BOOKING = process.env.DATA_NOSHOW_BOOKING_ID; // a booking id with a no-show report waiting for the admin
const VIOLATION_BOOKING = process.env.DATA_VIOLATION_BOOKING_ID; // a booking id with a pending violation report

/** Opens the consultation wherever it is listed. */
async function openByTitle(page, title) {
  const filter = await whereIs(page, env.baseUrl, title);
  test.skip(filter === null, `The consultation "${title}" is not listed.`);
  await openConsultation(page, env.baseUrl, title, { inactive: filter === 'غير نشطة' });
}

/** The student's own view of the booking list. PROVISIONAL: the "اشتراكاتي" entry is verified, its content is not. */
async function studentBookingsText(student) {
  // Verified live: the student's bookings are under "الإرشاد المهني", tabs "قادمة" / "حالية" / "منتهية".
  await student.goto(`${env.baseUrl}/ar/student/professional-guidance`);
  let all = '';
  for (const tab of ['قادمة', 'حالية', 'منتهية']) {
    const button = student.getByRole('button', { name: tab, exact: true });
    if (await button.count()) { await button.click(); await student.waitForTimeout(1500); }
    await student.getByText('جارٍ التحميل').first().waitFor({ state: 'hidden', timeout: 30_000 }).catch(() => {});
    await student.getByText(/#\d+/).first().waitFor({ timeout: 20_000 }).catch(() => {}); // a booking card, when the tab has any
    all += '\n' + (await student.locator('main').innerText());
  }
  return all;
}

test.describe('Consultation visibility for students (disposable trainer A, null, student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ADM-01, ST-01');

  test('TR-CON-064 | Verify student can book an approved consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { title, bookings } = await setup(test, trainer, null, student, 'Approved');
    // The booking is created and appears in both the student and the trainer accounts.
    expect(await bookings.settledCount()).toBeGreaterThan(0);
    const code = String((await bookings.parse(0)).id).replace('#', ''); // shown to the student as "#<code>"
    void title;
    expect(await studentBookingsText(student)).toContain(code);
  });

  test('TR-CON-065 | Verify student cannot book a Pending consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // The new consultation has not been approved: the student cannot find or book it.
    const title = await createConsultation(trainer, env.baseUrl, { title: uniqueTitle('PendingNoBook') });
    await openByTitle(trainer, title); // records its id for the student page
    expect(await studentCanSee(student, env.baseUrl, title, { expectAbsent: true })).toBe(false);
  });

  test('TR-CON-066 | Verify student cannot book a Rejected consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // The admin acts by hand: use the consultation prepared in advance and rejected (consultation-fixtures.json).
    const title = fixtureTitle('Reject');
    test.skip(!title, 'Needs the prepared consultation "Reject".');
    await openByTitle(trainer, title); // wherever it is listed; records its id for the student page
    expect(await studentCanSee(student, env.baseUrl, title, { expectAbsent: true })).toBe(false);
  });

  test('TR-CON-067 | Verify student cannot book a Hidden consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Prepared consultation whose hide request the admin approved.
    const title = fixtureTitle('HiddenNoBook');
    test.skip(!title, 'Needs the prepared consultation "HiddenNoBook".');
    test.skip((await whereIs(trainer, env.baseUrl, title)) !== 'غير نشطة', `Awaiting admin: approve the hide request of "${title}".`);
    await openConsultation(trainer, env.baseUrl, title, { inactive: true });
    // New booking is blocked.
    expect(await studentCanSee(student, env.baseUrl, title, { expectAbsent: true })).toBe(false);
  });
});

test.describe('Synchronization between trainer and student (disposable trainer A, null, student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ADM-01, ST-01, T-01');

  test('TR-CON-068 | Verify booking synchronization between trainer and student', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { bookings } = await setup(test, trainer, null, student, 'SyncBooking');
    const booking = await bookings.parse(0);
    // Both accounts display the same booking: the student sees the booking id and the same time. PROVISIONAL student screen.
    const text = await studentBookingsText(student);
    expect(text).toContain(booking.id);
    const minutes = [...text.matchAll(/(\d{1,2}):(\d{2})/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));
    expect(minutes.some((m) => m === toMinutes(booking.time) || m === toMinutes(booking.time) % (12 * 60))).toBe(true);
  });

  test('TR-CON-069 | Verify cancellation status synchronization', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { id, bookings } = await setup(test, trainer, null, student, 'SyncCancel');
    await bookings.goto(env.baseUrl, id);
    await cancelBooking(trainer, bookings, 'Automation cancellation reason');
    // The cancellation is reflected in both accounts.
    await bookings.goto(env.baseUrl, id);
    await bookings.selectTab('ملغي');
    await expect(bookings.rows).not.toHaveCount(0);
    expect(await studentBookingsText(student)).toMatch(/ملغي|ملغاة|تم الإلغاء/);
  });

  test('TR-CON-070 | Verify session completion synchronization', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const { id, bookings } = await startedSession(test, trainer, null, student, 'SyncEnd');
    await endSessionAsStudent(student);
    // The completed session status is reflected for both parties.
    await bookings.goto(env.baseUrl, id);
    await bookings.selectTab('مكتمل');
    await expect(bookings.rows).not.toHaveCount(0);
    expect(await studentBookingsText(student)).toMatch(/مكتمل|منتهي|انتهت/);
  });
});

test.describe('Admin decisions on reports (admin, disposable trainer A)', () => {
  requireRole(test, ['disposableTrainerA'], 'ADM-01, T-01');

  for (const decision of [
    { name: 'TR-CON-071 | Verify admin decision after a no-show report', booking: NO_SHOW_BOOKING, what: 'a no-show case awaiting an admin decision', outcome: /قبول|موافقة|تعويض|Approve/i, data: 'DATA_NOSHOW_BOOKING_ID' },
    { name: 'TR-CON-072 | Verify admin decision after a violation report', booking: VIOLATION_BOOKING, what: 'a pending violation report', outcome: /قبول|موافقة|Approve/i, data: 'DATA_VIOLATION_BOOKING_ID' },
  ]) {
    test(decision.name, { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
      // Pending Decision (Q-BA-10 for no-shows, Q-BA-11 for violations): the possible outcomes and their financial effects are
      // not defined. Implemented: the admin decides, then a wallet transaction for that booking exists for the trainer.
      test.skip(!decision.booking, `Needs DATA T-01: ${decision.data}, a booking id with ${decision.what} (the clock cannot be controlled, Q-API-03).`);
      const before = await readTransactions(trainer, env.baseUrl);
      test.skip(true, 'Awaiting admin: the admin decides the report manually (no admin session); then verify the wallet.');
      void decision.outcome;
      // The approved financial outcome is applied to the relevant accounts: a new transaction appears.
      const after = await readTransactions(trainer, env.baseUrl);
      expect(after.length).toBeGreaterThan(before.length);
    });
  }
});
