// Consultation lifecycle and admin review: TR-CON-030 to 043.
//
// Each test builds its own state on DISPOSABLE trainer A (a schedule, then a new consultation with a unique title) and carries
// @modifies-staging. Publishing, rejecting, and republishing need an ADMIN (no admin account yet, Q-RP-01; every admin screen
// is PROVISIONAL, flows/consultation.flow.js). Cases that involve a student use the PROVISIONAL student flows. The trainer-side
// controls "تعديل" and "إخفاء" are verified; the republish and delete controls and every confirmation are PROVISIONAL.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { fixtureTitle } from '../../../flows/trainer/consultations/consultationFixtures.flow.js';
import { verifyPhase } from '../../../flows/admin/cmPhase.flow.js';
import { env } from '../../../config/env.js';
import { ContentRequestsPage } from '../../../pages/trainer/content/ContentRequestsPage.js';
import { BookingsPage } from '../../../pages/trainer/bookings/BookingsPage.js';
import {
  createConsultation,
  uniqueTitle,
  whereIs,
  editConsultation,
  hideConsultation,
  republishConsultation,
  deleteConsultation,
  ensurePublished,
} from '../../../flows/trainer/consultations/consultation.flow.js';
import { openConsultation, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { studentCanSee, findConsultationAsStudent, availabilityText, bookFirstSlot } from '../../../flows/student/consultations/studentConsultation.flow.js';

/** Opens the consultation wherever it is listed. */
async function openByTitle(page, title) {
  const filter = await whereIs(page, env.baseUrl, title);
  test.skip(filter === null, `The consultation "${title}" is not listed.`);
  await openConsultation(page, env.baseUrl, title, { inactive: filter === 'غير نشطة' });
}

/** A new consultation, published by the admin. */
async function publishedConsultation(trainer, admin, prefix) {
  // The admin acts by hand, so each case uses a consultation prepared in advance (test-data/trainer/consultation-fixtures.json)
  // that the admin approved once. Without a prepared one the old path runs (it needs an admin session).
  const prepared = fixtureTitle(prefix);
  if (prepared) {
    test.skip((await whereIs(trainer, env.baseUrl, prepared)) !== 'نشطة', `Awaiting admin: approve the consultation "${prepared}".`);
    return prepared;
  }
  const title = await createConsultation(trainer, env.baseUrl, { title: uniqueTitle(prefix) });
  await ensurePublished(test, trainer, admin, title);
  return title;
}

/** A prepared consultation whose hide request the admin approved: it must be listed under "غير نشطة", or the test skips naming it. */
async function hiddenFixture(trainer, key) {
  const title = fixtureTitle(key);
  test.skip(!title, `Needs the prepared consultation "${key}" in test-data/trainer/consultation-fixtures.json.`);
  test.skip((await whereIs(trainer, env.baseUrl, title)) !== 'غير نشطة', `Awaiting admin: approve the hide request of the consultation "${title}".`);
  return title;
}

/** A consultation prepared in advance that the admin REJECTED (with the reason below), or a skip naming it. */
function rejectedFixture(key) {
  const title = fixtureTitle(key);
  test.skip(!title, `Needs the prepared consultation "${key}" in test-data/trainer/consultation-fixtures.json.`);
  return title;
}

test.describe('Consultation status (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'CON-03');

  test('TR-CON-030 | Verify newly created consultation status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision (Q-ADM-01): the initial review status and where it is shown are not defined. Implemented: the new
    // consultation's detail page shows a review status.
    const title = await createConsultation(page, env.baseUrl, { title: uniqueTitle('Status') });
    await openByTitle(page, title);
    await expect(page.locator('main')).toContainText(/قيد المراجعة|المراجعة|معلق|بانتظار/);
  });
});

test.describe('Admin review of a consultation (disposable trainer A, admin)', () => {
  requireRole(test, ['disposableTrainerA'], 'ADM-01');

  test('TR-CON-032 | Verify rejected consultation behavior', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    const reason = 'Automation rejection reason';
    const title = rejectedFixture('Reject');
    await openByTitle(trainer, title);
    // The consultation appears as Rejected with the rejection reason.
    await expect(trainer.locator('main')).toContainText(/مرفوض/);
    await expect(trainer.locator('main')).toContainText(reason);
  });

  test('TR-CON-033 | Verify editing a rejected consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    const title = rejectedFixture('RejectEdit');
    await openByTitle(trainer, title);
    const updated = uniqueTitle('Updated');
    await editConsultation(trainer, { title: updated });
    // The trainer edits the rejected consultation directly: the new title is saved and no content request was created.
    expect(await whereIs(trainer, env.baseUrl, updated)).not.toBeNull();
    const requests = new ContentRequestsPage(trainer);
    await requests.open(env.baseUrl);
    await expect(requests.rows.filter({ hasText: updated })).toHaveCount(0);
  });

  test('TR-CON-034 | Verify deleting a rejected consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    const title = rejectedFixture('RejectDelete');
    await openByTitle(trainer, title);
    await deleteConsultation(trainer);
    // The consultation is deleted without a new admin approval: it is no longer listed. PROVISIONAL delete control.
    expect(await whereIs(trainer, env.baseUrl, title)).toBeNull();
  });

  test('TR-CON-035 | Verify requesting modification of an active consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    const title = await publishedConsultation(trainer, null, 'Published');
    await openByTitle(trainer, title);
    await editConsultation(trainer, { title: uniqueTitle('Changed'), price: 777 });
    // Changes need admin approval before they are reflected: the published consultation still shows its old title and price.
    expect(await whereIs(trainer, env.baseUrl, title)).toBe('نشطة');
    const requests = new ContentRequestsPage(trainer);
    await requests.open(env.baseUrl);
    await expect(requests.rows.first()).toBeVisible({ timeout: 20_000 });
  });

  test('TR-CON-036 | Verify hiding a consultation without upcoming bookings', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    // Confirmed by the product owner (2026-11-16): hiding needs admin approval. The hide request is sent first; once the admin
    // approves it the consultation is under "غير نشطة". The prepared consultation "HideFree" is checked in its current state.
    const title = fixtureTitle('HideFree');
    test.skip(!title, 'Needs the prepared consultation "HideFree".');
    let where = await whereIs(trainer, env.baseUrl, title);
    if (where === 'نشطة') {
      await openByTitle(trainer, title);
      await hideConsultation(trainer);
      test.skip(true, `Awaiting admin: approve the hide request of "${title}".`);
    }
    expect(where).toBe('غير نشطة');
  });

  test('TR-CON-041 | Verify requesting republishing of a hidden consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    // The consultation was hidden by an admin-approved hide request before this run (hiding needs the admin).
    const title = await hiddenFixture(trainer, 'Republish');
    await openByTitle(trainer, title);
    await republishConsultation(trainer);
    // A republish request is submitted for admin approval, and the consultation stays hidden. PROVISIONAL republish control.
    const requests = new ContentRequestsPage(trainer);
    await requests.open(env.baseUrl);
    await expect(requests.rows.filter({ hasText: title }).first()).toBeVisible({ timeout: 20_000 });
    expect(await whereIs(trainer, env.baseUrl, title)).toBe('غير نشطة');
  });

  test('TR-CON-042 | Verify republishing after admin approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer }) => {
    const title = fixtureTitle('RepublishOk');
    if (!verifyPhase()) {
      const hidden = await hiddenFixture(trainer, 'RepublishOk');
      await openByTitle(trainer, hidden);
      await republishConsultation(trainer);
      test.skip(true, `Awaiting admin: approve the republish request of the consultation "${hidden}".`);
    }
    // The consultation becomes available for new bookings.
    expect(await whereIs(trainer, env.baseUrl, title)).toBe('نشطة');
  });

});

test.describe('Admin review with a student (disposable trainer A, admin, student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ADM-01, ST-01');

  test('TR-CON-031 | Verify consultation availability after admin approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const title = await publishedConsultation(trainer, null, 'Approve');
    // The consultation becomes available for eligible students.
    expect(await studentCanSee(student, env.baseUrl, title)).toBe(true);
  });

  test('TR-CON-037 | Verify hiding a consultation with upcoming bookings', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // Pending Decision (Q-BA-15). PROVISIONAL student booking.
    const title = await publishedConsultation(trainer, null, 'HideBooked');
    await findConsultationAsStudent(student, env.baseUrl, title);
    test.skip((await availabilityText(student)).length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    await bookFirstSlot(student);
    await openByTitle(trainer, title);
    const id = currentItemId(trainer);
    await hideConsultation(trainer);
    // The consultation can be hidden while the existing booking remains valid.
    expect(await whereIs(trainer, env.baseUrl, title)).toBe('غير نشطة');
    const bookings = new BookingsPage(trainer);
    await bookings.goto(env.baseUrl, id);
    expect(await bookings.rows.count()).toBeGreaterThan(0);
  });

  test('TR-CON-038 | Verify preventing new bookings for a hidden consultation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const title = await publishedConsultation(trainer, null, 'HiddenNoBook');
    await openByTitle(trainer, title);
    await hideConsultation(trainer);
    // New bookings are not allowed: the student cannot find or book it.
    expect(await studentCanSee(student, env.baseUrl, title, { expectAbsent: true })).toBe(false);
  });

  test('TR-CON-039 | Verify existing bookings remain available after hiding', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const title = await publishedConsultation(trainer, null, 'HideKeep');
    await findConsultationAsStudent(student, env.baseUrl, title);
    test.skip((await availabilityText(student)).length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    const booked = await bookFirstSlot(student);
    await openByTitle(trainer, title);
    const id = currentItemId(trainer);
    const bookings = new BookingsPage(trainer);
    await bookings.goto(env.baseUrl, id);
    await expect(bookings.rows.first()).toBeVisible({ timeout: 30_000 });
    const before = await bookings.parse(0);
    await openByTitle(trainer, title);
    await hideConsultation(trainer);
    // Trainer and student open the booking: it is available and unchanged.
    await bookings.goto(env.baseUrl, id);
    await expect(bookings.rows.first()).toBeVisible({ timeout: 30_000 });
    expect(await bookings.parse(0)).toEqual(before);
    // Verified live: a student's bookings are under "الإرشاد المهني" and are identified by their code ("#<code>"), not by title.
    await student.goto(`${env.baseUrl}/ar/student/professional-guidance`);
    await expect(student.getByText(`#${booked.code}`).first()).toBeVisible({ timeout: 90_000 });
  });

  test('TR-CON-040 | Verify preventing deletion with upcoming bookings', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const title = await publishedConsultation(trainer, null, 'DeleteBooked');
    await findConsultationAsStudent(student, env.baseUrl, title);
    test.skip((await availabilityText(student)).length === 0, 'Needs DATA ST-01: a student that can see available slots.');
    await bookFirstSlot(student);
    await openByTitle(trainer, title);
    await expect(trainer.getByRole('button', { name: 'تعديل' }).first()).toBeVisible({ timeout: 20_000 });
    // A consultation with an upcoming booking may simply not offer a delete control; that also means it cannot be deleted.
    const deleteOffered = (await trainer.getByRole('button', { name: /حذف/ }).count()) > 0;
    test.info().annotations.push({ type: 'observation', description: `Delete control offered with an upcoming booking: ${deleteOffered}` });
    if (deleteOffered) await deleteConsultation(trainer);
    // The consultation cannot be deleted while upcoming bookings exist.
    expect(await whereIs(trainer, env.baseUrl, title)).not.toBeNull();
  });

  test('TR-CON-043 | Verify hidden consultation remains hidden before approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    const title = await hiddenFixture(trainer, 'RepublishPending');
    await openByTitle(trainer, title);
    await republishConsultation(trainer);
    // The consultation remains unavailable to students until the admin approves.
    expect(await studentCanSee(student, env.baseUrl, title, { expectAbsent: true })).toBe(false);
  });
});
