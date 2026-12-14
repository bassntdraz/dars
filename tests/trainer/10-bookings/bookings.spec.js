// Bookings: TR-BOOK-001 … TR-BOOK-012.
//
// Bookings are per consultation (BookingsPage.js; there is no global page). Verified on the data trainer, which has ONE
// upcoming booking on one consultation (DATA_BOOKED_CONSULTATION_TITLE). Read-only cases use the data trainer (never
// modified); TR-BOOK-008 cancels a booking and uses disposable trainer A (@modifies-staging, PROVISIONAL cancel dialog).
// Statuses other than "upcoming" have no data yet (REQUIRED-TEST-DATA.md B-01), so those cases skip with that ID.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { BookingsPage, BOOKING_TABS, toMinutes } from '../../../pages/trainer/bookings/BookingsPage.js';
import { NotificationsPage } from '../../../pages/trainer/notifications/NotificationsPage.js';
import { openConsultation, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { cancelBooking } from '../../../flows/trainer/bookings/bookings.flow.js';

const needs = (cond, id, what) => test.skip(!cond, `Needs DATA ${id}: ${what}.`);

/** Opens the bookings list of the booked consultation and returns its page object and the consultation id. */
async function openBooked(page) {
  needs(env.data.bookedConsultationTitle, 'B-01', 'DATA_BOOKED_CONSULTATION_TITLE, a consultation with a booking');
  await openConsultation(page, env.baseUrl, env.data.bookedConsultationTitle);
  const id = currentItemId(page);
  const bookings = new BookingsPage(page);
  await bookings.goto(env.baseUrl, id);
  return { bookings, id };
}

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const asDate = (text) => { const [y, m, d] = text.split('/').map(Number); return new Date(y, m - 1, d); };

test.describe('Bookings: data trainer (read-only)', () => {
  requireRole(test, 'dataTrainer', 'B-01');

  test('TR-BOOK-001 | Verify bookings section and list', async ({ dataTrainerPage: page }) => {
    const { bookings } = await openBooked(page);
    await expect(bookings.heading).toBeVisible();
    // Relevant bookings are displayed correctly: at least one upcoming booking.
    expect(await bookings.rows.count()).toBeGreaterThan(0);
  });

  test('TR-BOOK-002 | Verify booking details', async ({ dataTrainerPage: page }) => {
    const { bookings, id } = await openBooked(page);
    const booking = await bookings.parse(0);
    // Consultation (the page belongs to that consultation), beneficiary, schedule, and status are displayed.
    expect(page.url()).toContain(`/consulting/${id}/bookings`);
    expect(booking.name).not.toBe('');
    expect(booking.date).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    expect(booking.time).toMatch(/\d{1,2}:\d{2}/);
    expect(booking.badge).not.toBe('');
  });

  test('TR-BOOK-003 | Verify booking status categories', async ({ dataTrainerPage: page }) => {
    const { bookings } = await openBooked(page);
    let withRows = 0;
    for (const label of BOOKING_TABS) {
      await bookings.selectTab(label);
      await page.waitForTimeout(1500);
      const count = await bookings.rows.count();
      if (count) withRows++;
      // Bookings appear under their correct statuses: each row's badge matches the selected category.
      for (let i = 0; i < count; i++) expect((await bookings.parse(i)).badge).toBe(label);
    }
    expect(withRows, 'At least one status category holds a booking').toBeGreaterThan(0);
  });

  test('TR-BOOK-004 | Verify upcoming bookings', async ({ dataTrainerPage: page }) => {
    const { bookings } = await openBooked(page);
    await bookings.selectTab('قادمة');
    const count = await bookings.rows.count();
    expect(count).toBeGreaterThan(0);
    // Upcoming bookings show a schedule that has not passed.
    for (let i = 0; i < count; i++) expect(asDate((await bookings.parse(i)).date).getTime()).toBeGreaterThanOrEqual(startOfToday().getTime());
  });

  for (const status of [
    { name: 'TR-BOOK-005 | Verify completed and past bookings', tab: 'مكتمل', what: 'a completed booking' },
    { name: 'TR-BOOK-006 | Verify cancelled bookings', tab: 'ملغي', what: 'a cancelled booking' },
  ]) {
    test(status.name, async ({ dataTrainerPage: page }) => {
      const { bookings } = await openBooked(page);
      await bookings.selectTab(status.tab);
      await page.waitForTimeout(2000);
      needs((await bookings.rows.count()) > 0, 'B-01', status.what);
      // Records display their correct status and details.
      const booking = await bookings.parse(0);
      expect(booking.badge).toBe(status.tab);
      expect(booking.date).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    });
  }

  test('TR-BOOK-007 | Verify booking schedule and timezone', async ({ dataTrainerPage: page }) => {
    // BA CONFIRMATION NEEDED: the website's "configured timezone rules" are not defined. Implemented: the time on the
    // booking row equals the time quoted by the booking notification for the same date (04:30 PM against 16:30).
    const { bookings } = await openBooked(page);
    const booking = await bookings.parse(0);
    const notifications = new NotificationsPage(page);
    await notifications.open(env.baseUrl);
    const date = booking.date.replace(/\//g, '-');
    const card = notifications.cards.filter({ hasText: date }).filter({ hasText: /الساعة \d{2}:\d{2}/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: a booking notification that quotes the booking date and time.');
    const quoted = (await card.innerText()).match(/الساعة (\d{2}):(\d{2})/);
    expect(toMinutes(booking.time)).toBe(Number(quoted[1]) * 60 + Number(quoted[2]));
  });

  test('TR-BOOK-009 | Verify booking after session completion', async ({ dataTrainerPage: page }) => {
    const { bookings } = await openBooked(page);
    await bookings.selectTab('مكتمل');
    await page.waitForTimeout(2000);
    needs((await bookings.rows.count()) > 0, 'B-01', 'a booking whose session has completed');
    // The booking reflects the latest completion state: it is listed as completed, and no longer offers a start button.
    expect((await bookings.parse(0)).badge).toBe('مكتمل');
    await expect(bookings.startButton(0)).toHaveCount(0);
  });

  test('TR-BOOK-010 | Verify booking search and filters', async ({ dataTrainerPage: page }) => {
    // PROVISIONAL: the calendar markup was not opened. The date filter button is verified; the day control is guessed.
    const { bookings } = await openBooked(page);
    const booking = await bookings.parse(0);
    await bookings.dateFilter.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    const day = String(Number(booking.date.split('/')[2]));
    await dialog.getByRole('button', { name: new RegExp(`^${day}$`) }).first().click();
    // Results match the selected criteria: every listed booking has the chosen date.
    await page.waitForTimeout(1500);
    for (let i = 0; i < await bookings.rows.count(); i++) expect((await bookings.parse(i)).date).toBe(booking.date);
  });

  test('TR-BOOK-011 | Verify booking empty state and pagination', async ({ dataTrainerPage: page }) => {
    // The empty-state wording is not known (Q-PR-14). Implemented: a consultation with no bookings lists none, and
    // a "next page" control, when present, never repeats a booking.
    needs(env.data.unratedConsultationTitle, 'B-01', 'DATA_UNRATED_CONSULTATION_TITLE, a consultation with no bookings');
    await openConsultation(page, env.baseUrl, env.data.unratedConsultationTitle);
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    await expect(bookings.rows).toHaveCount(0);
    const next = page.getByRole('button', { name: /التالي/ });
    if (await next.count()) {
      const first = await bookings.rows.allInnerTexts();
      await next.first().click();
      expect((await bookings.rows.allInnerTexts()).filter((t) => first.includes(t))).toEqual([]);
    }
  });
});

test.describe('Bookings: isolation between trainers (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'B-01, SEC-01');

  test('TR-BOOK-012 | Verify booking data isolation', async ({ dataTrainerPage, secondTrainerPage }) => {
    const { bookings, id } = await openBooked(dataTrainerPage);
    const { name } = await bookings.parse(0);
    // BA CONFIRMATION NEEDED: how an unauthorized open is handled is undefined (Q-RP-05); only "not shown" is asserted.
    await secondTrainerPage.goto(`${env.baseUrl}/ar/trainer/consulting/${id}/bookings`);
    await secondTrainerPage.waitForTimeout(4000);
    await expect(secondTrainerPage.getByText(name, { exact: false })).toHaveCount(0);
    await expect(new BookingsPage(secondTrainerPage).rows).toHaveCount(0);
  });
});

test.describe('Bookings: after a cancellation (changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'B-01');

  test('TR-BOOK-008 | Verify booking after cancellation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Needs an upcoming booking on disposable trainer A. PROVISIONAL cancel dialog (flows/bookings.flow.js).
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: an upcoming booking on disposable trainer A.');
    await card.click();
    const bookings = new BookingsPage(page);
    await bookings.goto(env.baseUrl, currentItemId(page));
    const { id } = await bookings.parse(0);
    await cancelBooking(page, bookings, 'Automation cancellation reason');
    // The booking reflects its latest cancellation state: it is listed under "ملغي".
    await bookings.selectTab('ملغي');
    await expect(bookings.rows.filter({ hasText: id })).toHaveCount(1);
  });
});
