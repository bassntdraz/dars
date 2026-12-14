// Consultation schedule: TR-CON-017 to 029 (TR-CON-016 is in consultations-access.spec.js).
//
// The schedule form is novalidate and shows no message until "حفظ" (INSP-CON), so a rejected save is detected by STATE, not by
// message: a baseline schedule with a marker duration (41 minutes) is saved first, then the attempt is saved, then the saved
// schedule is read back. A rejected attempt leaves the marker duration; an accepted one replaces it.
// Every test that presses "حفظ" uses DISPOSABLE trainer A and carries @modifies-staging.
// TR-CON-026 to 028 also need a student; the student screens are PROVISIONAL (flows/studentConsultation.flow.js).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { SchedulePage } from '../../../pages/trainer/consultations/SchedulePage.js';
import { BookingsPage } from '../../../pages/trainer/bookings/BookingsPage.js';
import { saveSchedule, readSchedule, createConsultation, uniqueTitle, whereIs } from '../../../flows/trainer/consultations/consultation.flow.js';
import { fixtureTitle } from '../../../flows/trainer/consultations/consultationFixtures.flow.js';
import { openConsultation, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { findConsultationAsStudent, availabilityText, bookFirstSlot } from '../../../flows/student/consultations/studentConsultation.flow.js';

const MARKER = 41;
const SAT = (...slots) => ({ day: 'السبت', slots: slots.map(([from, to]) => ({ from, to })) });
const BASELINE = { duration: MARKER, days: [SAT(['10:00 AM', '12:00 PM'])] };
/** A wide weekly schedule (Saturday to Monday, 09:00 AM to 09:00 PM) so repeated booking runs do not run out of free slots. */
const ALL_DAYS = ['السبت', 'الأحد', 'الإثنين']; // three days keep the time pickers quick to fill; each has 24 half-hour slots
const BROAD_SCHEDULE = { duration: 30, days: ALL_DAYS.map((day) => ({ day, slots: [{ from: '09:00 AM', to: '09:00 PM' }] })) };

/** Saves the baseline, then the attempt; returns the schedule read back afterwards. */
async function attempt(page, schedule) {
  await saveSchedule(page, env.baseUrl, BASELINE);
  await saveSchedule(page, env.baseUrl, schedule);
  return readSchedule(page, env.baseUrl);
}

test.describe('Consultation schedule (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'SCH-01');

  test('TR-CON-017 | Verify minimum consultation duration', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-VR-14): "5 minutes is accepted if supported by the live provider" is conditional. The input says min 5.
    const low = await attempt(page, { duration: 4, days: [SAT(['10:00 AM', '12:00 PM'])] });
    expect(low.duration, 'A duration below 5 must be rejected').toBe(String(MARKER));
    const five = await attempt(page, { duration: 5, days: [SAT(['10:00 AM', '12:00 PM'])] });
    expect(five.duration, 'A duration of exactly 5 is accepted').toBe('5');
  });

  test('TR-CON-018 | Verify maximum duration based on live provider', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-VR-14): the provider limit is unknown; the schedule input's max attribute (240 observed) stands in.
    const s = new SchedulePage(page);
    await s.goto(env.baseUrl);
    const max = Number(await s.duration.getAttribute('max'));
    test.skip(!max, 'The duration input has no max attribute and no provider limit is known (Q-VR-14).');
    const over = await attempt(page, { duration: max + 1, days: [SAT(['07:00 AM', '01:00 PM'])] });
    // The duration cannot exceed the limit: the baseline stays saved.
    expect(over.duration).toBe(String(MARKER));
  });

  test('TR-CON-019 | Verify requiring at least one available day', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const result = await attempt(page, { duration: 30, days: [] });
    // The schedule cannot be saved without a day: the baseline day is still enabled and the duration did not change.
    expect(result.days.length).toBeGreaterThan(0);
    expect(result.duration).toBe(String(MARKER));
  });

  test('TR-CON-020 | Verify requiring at least one time slot', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Sunday is enabled with no slot: the schedule cannot be saved.
    const result = await attempt(page, { duration: 42, days: [SAT(['10:00 AM', '12:00 PM']), { day: 'الأحد', slots: [] }] });
    expect(result.days).not.toContain('الأحد');
  });

  test('TR-CON-021 | Verify preventing slots shorter than consultation duration', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Duration 30 minutes, slot 20 minutes: rejected.
    const result = await attempt(page, { duration: 30, days: [SAT(['10:00 AM', '10:20 AM'])] });
    expect(result.duration).toBe(String(MARKER));
  });

  test('TR-CON-022 | Verify accepting slots equal to consultation duration', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const result = await attempt(page, { duration: 30, days: [SAT(['10:00 AM', '10:30 AM'])] });
    // Duration 30 minutes, slot 30 minutes: accepted.
    expect(result.duration).toBe('30');
    expect(result.slots.join(' ')).toContain('10:30 AM');
  });

  test('TR-CON-023 | Verify accepting slots longer than consultation duration', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const result = await attempt(page, { duration: 30, days: [SAT(['10:00 AM', '11:00 AM'])] });
    // Duration 30 minutes, slot 60 minutes: accepted.
    expect(result.duration).toBe('30');
    expect(result.slots.join(' ')).toContain('11:00 AM');
  });

  test('TR-CON-024 | Verify preventing overlapping time slots', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // 10:00 to 11:00 and 10:30 to 11:30 on the same day: rejected.
    const result = await attempt(page, { duration: 35, days: [SAT(['10:00 AM', '11:00 AM'], ['10:30 AM', '11:30 AM'])] });
    expect(result.duration).toBe(String(MARKER));
  });

  test('TR-CON-025 | Verify accepting non-overlapping time slots', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // 10:00 to 11:00 and 11:00 to 12:00: accepted.
    const result = await attempt(page, { duration: 30, days: [SAT(['10:00 AM', '11:00 AM'], ['11:00 AM', '12:00 PM'])] });
    expect(result.duration).toBe('30');
    expect(result.slots.join(' ')).toContain('12:00 PM');
  });

  test('TR-CON-029 | Verify schedule persistence after refresh', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const saved = { duration: 30, days: [SAT(['10:00 AM', '11:00 AM'])] };
    await saveSchedule(page, env.baseUrl, saved);
    const before = await readSchedule(page, env.baseUrl);
    await page.reload();
    await new SchedulePage(page).heading.waitFor();
    // The previously saved schedule is displayed correctly after a refresh and a reopen.
    const after = await readSchedule(page, env.baseUrl);
    expect(after).toEqual(before);
    expect(after.duration).toBe('30');
    expect(after.days).toEqual(['السبت']);
  });
});

/** A consultation prepared in advance that the admin approved (the admin acts by hand), or a skip naming it. */
async function preparedPublished(trainer, key) {
  const title = fixtureTitle(key);
  if (!title) return createConsultation(trainer, env.baseUrl, { title: uniqueTitle(key) });
  test.skip((await whereIs(trainer, env.baseUrl, title)) !== 'نشطة', `Awaiting admin: approve the consultation "${title}".`);
  return title;
}

test.describe('Shared schedule and bookings (disposable trainer A and a student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'SCH-01, ST-01');

  test('TR-CON-026 | Verify schedule is shared across trainer consultations', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // PROVISIONAL student screens. Two consultations, then the shared schedule changes (Sunday 02:00 PM to 03:00 PM is added).
    const first = await preparedPublished(trainer, 'Shared1');
    const second = await preparedPublished(trainer, 'Shared2');
    await saveSchedule(trainer, env.baseUrl, { duration: 30, days: [SAT(['10:00 AM', '12:00 PM']), { day: 'الأحد', slots: [{ from: '02:00 PM', to: '03:00 PM' }] }] });
    const seen = [];
    for (const title of [first, second]) {
      await findConsultationAsStudent(student, env.baseUrl, title);
      seen.push(await availabilityText(student, { allDays: true }));
    }
    // The updated schedule applies to all of the trainer's consultations.
    expect(seen[0]).toEqual(seen[1]);
    expect(seen[0].join(' ')).toContain('02:00');
  });

  test('TR-CON-027 | Verify booked slots are unavailable across all consultations', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    test.setTimeout(360_000); // filling the schedule, two student visits and a booking with payment
    // PROVISIONAL student screens and an assumed payment-free booking (Q-API-04).
    await saveSchedule(trainer, env.baseUrl, BROAD_SCHEDULE);
    const a = await preparedPublished(trainer, 'ConsultationA');
    const b = await preparedPublished(trainer, 'ConsultationB');
    await findConsultationAsStudent(student, env.baseUrl, a);
    const before = await availabilityText(student);
    test.skip(before.length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    await bookFirstSlot(student);
    await findConsultationAsStudent(student, env.baseUrl, b);
    // The booked time is unavailable on the other consultation.
    expect(await availabilityText(student)).not.toContain(before[0]);
  });

  test('TR-CON-028 | Verify changing schedule does not affect confirmed bookings', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    test.setTimeout(360_000);
    await saveSchedule(trainer, env.baseUrl, BROAD_SCHEDULE);
    const title = await preparedPublished(trainer, 'Confirmed');
    await findConsultationAsStudent(student, env.baseUrl, title);
    test.skip((await availabilityText(student)).length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    await bookFirstSlot(student);
    await openConsultation(trainer, env.baseUrl, title);
    const id = currentItemId(trainer);
    const bookings = new BookingsPage(trainer);
    await bookings.goto(env.baseUrl, id);
    await expect(bookings.rows.first()).toBeVisible({ timeout: 30_000 });
    const before = await bookings.rows.count();
    // Available days change (Saturday is removed), then the confirmed booking must remain unchanged.
    await saveSchedule(trainer, env.baseUrl, { duration: 30, days: [{ day: 'الأحد', slots: [{ from: '02:00 PM', to: '03:00 PM' }] }] });
    await bookings.goto(env.baseUrl, id);
    await expect(bookings.rows).toHaveCount(before, { timeout: 30_000 });
    expect(before).toBeGreaterThan(0);
    // Cleanup: put the wide schedule back for the next booking cases.
    await saveSchedule(trainer, env.baseUrl, BROAD_SCHEDULE);
  });
});
