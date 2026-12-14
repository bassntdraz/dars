// Shared setup for the Module 3 booking, session, and cross-role specs. Lives in flows/ because Playwright refuses helper
// files under the test directory that import the test object; the test object is therefore passed in as the first argument.
// Everything here changes staging data (a schedule, a consultation, a booking) and may be called only from tests tagged
// @modifies-staging that run on a DISPOSABLE trainer. The admin and student steps are PROVISIONAL (see the flows).
import { env } from '../../../config/env.js';
import { BookingsPage } from '../../../pages/trainer/bookings/BookingsPage.js';
import { createConsultation, uniqueTitle, ensurePublished, whereIs } from './consultation.flow.js';
import { fixtureTitle } from './consultationFixtures.flow.js';
import { openConsultation, currentItemId } from '../trainerContent.flow.js';
import { startSession } from '../bookings/bookings.flow.js';
import { findConsultationAsStudent, availabilityText, bookFirstSlot } from '../../student/consultations/studentConsultation.flow.js';

/** Builds a published consultation with `count` bookings from the student. Skips when the student sees no slot. */
export async function setup(test, trainer, admin, student, prefix, count = 1) {
  // The admin acts by hand, so use a consultation prepared in advance and approved once (test-data/trainer/consultation-fixtures.json).
  // Bookings do not change a consultation, and the wide weekly schedule leaves many free slots. Without one, create and publish.
  let title = fixtureTitle('Confirmed');
  if (title) {
    test.skip((await whereIs(trainer, env.baseUrl, title)) !== 'نشطة', `Awaiting admin: approve the consultation "${title}".`);
    await openConsultation(trainer, env.baseUrl, title); // also records its id for the student pages
  } else {
    title = await createConsultation(trainer, env.baseUrl, { title: uniqueTitle(prefix) });
    await ensurePublished(test, trainer, admin, title);
    await openConsultation(trainer, env.baseUrl, title);
  }
  for (let i = 0; i < count; i++) {
    await findConsultationAsStudent(student, env.baseUrl, title);
    test.skip((await availabilityText(student)).length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    await bookFirstSlot(student);
  }
  await openConsultation(trainer, env.baseUrl, title);
  const id = currentItemId(trainer);
  const bookings = new BookingsPage(trainer);
  await bookings.goto(env.baseUrl, id);
  return { title, id, bookings };
}

/** Sets up one booking and starts its session; skips unless the session really started (needs the start window). */
export async function startedSession(test, trainer, admin, student, prefix) {
  const ctx = await setup(test, trainer, admin, student, prefix);
  await startSession(trainer, ctx.bookings);
  await ctx.bookings.goto(env.baseUrl, ctx.id);
  await ctx.bookings.selectTab('حالية');
  test.skip((await ctx.bookings.rows.count()) === 0, 'Needs DATA T-01: the booking time must be inside the start window (Q-BA-12, Q-API-03).');
  return ctx;
}

/** Records the body of the next POST that contains the text, so a test can check client-side trimming. */
export function captureBody(page, containing) {
  const seen = { body: null };
  page.on('request', (request) => {
    if (request.method() === 'POST' && (request.postData() || '').includes(containing)) seen.body = request.postData();
  });
  return seen;
}
