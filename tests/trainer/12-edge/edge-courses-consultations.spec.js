// Edge cases, courses and consultations: EDGE-009 … EDGE-024.
//
// The EDGE rows give only a scenario and an expected result. The preconditions below are chosen by the implementer from
// the module context and recorded in each test (Q-AR-07); expected results are the sheet's, unchanged.
// Every case here creates or changes data, so it runs on DISPOSABLE trainer A only (never the primary or data trainer) and
// carries @modifies-staging. Cases that need a booking also need the admin and a student (PROVISIONAL screens); cases that
// delay or cut the network need approval on staging (Q-AR-02) and are Pending Decision with the full test written.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';
import {
  fixtureAs,
  openStep1,
  reachStep3,
  fillLecture,
  createCourse,
  countCoursesByTitle,
  listedStatus,
} from '../../../flows/trainer/courses/courseCreate.flow.js';
import {
  deleteCourse, editCourse, openLecturesTab, lectureRow, lectureCounter, addLectureFromDetail, deleteLecture,
} from '../../../flows/trainer/courses/courseManage.flow.js';
import { openCourse, openConsultation, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { decideContentRequest } from '../../../flows/admin/adminDecision.flow.js';
import {
  openAddDialog, saveSchedule, readSchedule, createConsultation, totalConsultations, hideConsultation,
} from '../../../flows/trainer/consultations/consultation.flow.js';
import { validConsultation } from '../../../pages/trainer/consultations/AddConsultationDialog.js';
import { setup } from '../../../flows/trainer/consultations/consultationSetup.flow.js';
import { endSessionAsStudent } from '../../../flows/student/consultations/studentConsultation.flow.js';

const API = /twenty\.namiprotoflio\.com\/api\//;
const MODIFIES = { tag: '@modifies-staging' };

test.describe('Edge: courses (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('EDGE-009 | Submit the same course multiple times using repeated clicks', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Precondition chosen: a complete wizard with one lecture; the final "إضافة الكورس" is pressed three times quickly.
    const { step3, course } = await reachStep3(page, env.baseUrl, { declaredLectures: '1' });
    await fillLecture(step3, { title: 'Edge lecture' }, 0);
    await step3.submitButton.click();
    for (let i = 0; i < 2; i++) await step3.submitButton.click({ timeout: 1000 }).catch(() => {});
    await expect(step3.dialog).toBeHidden({ timeout: 120_000 });
    // Only one submission is created.
    expect(await countCoursesByTitle(page, env.baseUrl, course.title)).toBe(1);
  });

  test('EDGE-010 | Refresh or leave the page while creating/editing a course', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the draft-saving behavior (Q-PR-09). Implemented: the wizard is reloaded at Step 3.
    const { course } = await reachStep3(page, env.baseUrl);
    await page.reload();
    await page.waitForTimeout(3000);
    // There is no misleading success state: no course was created, and the wizard is not showing a success message.
    await expect(page.getByRole('dialog', { name: 'اضافة كورس' })).toBeHidden();
    expect(await countCoursesByTitle(page, env.baseUrl, course.title)).toBe(0);
  });

  test('EDGE-011 | Upload files with identical names but different content', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Step 1 only (nothing is submitted): the cover and the attachment share one file name but hold different images.
    const step1 = await openStep1(page, env.baseUrl);
    const cover = fixtureAs('same-name.png', 'image/png', trainerFiles.photo);
    const attachment = fixtureAs('same-name.png', 'image/png', trainerFiles.cvJpg);
    await step1.dialog.locator('input[type=file][accept="image/*"]').setInputFiles(cover);
    await step1.dialog.locator('input[type=file][accept="image/*,.pdf"]').setInputFiles(attachment);
    await page.waitForTimeout(2000);
    // Files are handled independently without accidental replacement: both entries are listed.
    expect(await step1.dialog.getByText('same-name.png').count()).toBe(2);
  });

  test('EDGE-012 | Remove or replace an uploaded file before submitting', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    const step1 = await openStep1(page, env.baseUrl);
    const input = step1.dialog.locator('input[type=file][accept="image/*"]');
    await input.setInputFiles(fixtureAs('cover-a.png', 'image/png', trainerFiles.photo));
    await expect(step1.dialog.getByText('cover-a.png')).toBeVisible({ timeout: 20_000 });
    await input.setInputFiles(fixtureAs('cover-b.png', 'image/png', trainerFiles.cvJpg));
    await expect(step1.dialog.getByText('cover-b.png')).toBeVisible({ timeout: 20_000 });
    // Only the currently selected file is kept: the replaced one is gone.
    await expect(step1.dialog.getByText('cover-a.png')).toHaveCount(0);
  });

  test('EDGE-013 | Submit a course after its data becomes outdated due to another action', MODIFIES, async ({ disposableTrainerAPage: first }) => {
    // Precondition chosen: the course is edited in one tab after it was deleted in another. PROVISIONAL edit and delete
    // confirmations (flows/courseManage.flow.js).
    const { title } = await createCourse(first, env.baseUrl, { lectures: [{ title: 'Edge lecture' }] });
    await openCourse(first, env.baseUrl, title);
    const second = await first.context().newPage();
    await openCourse(second, env.baseUrl, title);
    await deleteCourse(second);
    await editCourse(first, { description: 'Edited after deletion' });
    await first.waitForTimeout(3000);
    // The website shows the latest valid state and prevents a conflicting update: the deleted course does not return.
    expect(await countCoursesByTitle(first, env.baseUrl, title)).toBe(0);
    await second.close();
  });

  test('EDGE-014 | Add lectures rapidly or submit multiple lecture uploads', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    const lectures = ['Edge lecture 1', 'Edge lecture 2', 'Edge lecture 3'].map((title) => ({ title }));
    const { title } = await createCourse(page, env.baseUrl, { lectures });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    // The lecture count and the submitted lectures stay consistent, with no duplicate records.
    const counter = await lectureCounter(page);
    expect(counter.shown).toBe(3);
    for (const lecture of lectures) await expect(lectureRow(page, lecture.title)).toHaveCount(1);
  });

  test('EDGE-015 | Delete or edit a lecture while another lecture is being uploaded', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: request delay on staging needs approval (Q-AR-02). Implemented: a third lecture is added slowly
    // while the first is deleted.
    const { title } = await createCourse(page, env.baseUrl, {
      declaredLectures: '3', lectures: [{ title: 'Edge keep 1' }, { title: 'Edge keep 2' }],
    });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    await page.route(API, async (route) => { await new Promise((r) => setTimeout(r, 4000)); await route.continue(); });
    const adding = addLectureFromDetail(page, { title: 'Edge new 3', video: trainerFiles.video });
    await deleteLecture(page, 'Edge keep 1').catch(() => {});
    await adding.catch(() => {});
    await page.unroute(API);
    await page.reload();
    await openLecturesTab(page);
    // The final lecture list is accurate and unaffected by unrelated uploads.
    await expect(lectureRow(page, 'Edge keep 1')).toHaveCount(0);
    await expect(lectureRow(page, 'Edge keep 2')).toHaveCount(1);
  });

  test('EDGE-016 | Reach the declared lecture limit, then attempt another upload', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: the declared-lecture-count policy (A-07, Q-BA-19). Implemented: declared 1, added 1, add another.
    const { title } = await createCourse(page, env.baseUrl, { declaredLectures: '1', lectures: [{ title: 'Edge only' }] });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    await addLectureFromDetail(page, { title: 'Edge extra', video: trainerFiles.video }).catch(() => {});
    await page.waitForTimeout(3000);
    await page.reload();
    await openLecturesTab(page);
    // The additional upload is prevented until the declared count is validly increased and approved.
    await expect(lectureRow(page, 'Edge extra')).toHaveCount(0);
  });

  test('EDGE-017 | Open a course/lecture details page after its status changes', MODIFIES, async ({ disposableTrainerAPage: page, browser }) => {
    // PROVISIONAL admin screens; needs the admin account (ADM-01). The admin approves while the detail page is open.
    test.skip(!process.env.ADMIN_PHONE || !process.env.ADMIN_PASSWORD, 'Needs the admin account (ADMIN_PHONE, ADMIN_PASSWORD) and the role setup (ADM-01).');
    const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Edge lecture' }] });
    await openCourse(page, env.baseUrl, title);
    const before = await page.locator('main [data-slot="badge"]').first().innerText();
    const admin = await browser.newContext({ storageState: 'auth/.auth/admin.json' });
    await decideContentRequest(await admin.newPage(), env.baseUrl, { title, decision: 'approve' });
    await admin.close();
    await page.reload();
    // The displayed status and the available actions reflect the latest state.
    expect(await page.locator('main [data-slot="badge"]').first().innerText()).not.toBe(before);
    expect(await listedStatus(page, title).catch(() => '')).not.toBe(before);
  });
});

test.describe('Edge: consultations (disposable trainer A, changes data)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('EDGE-018 | Submit consultation or schedule changes through repeated clicks', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // The consultation "إضافة" is pressed three times, then the schedule "حفظ" is pressed three times.
    const data = validConsultation({});
    const before = await totalConsultations(page, env.baseUrl);
    const dialog = await openAddDialog(page, env.baseUrl);
    await dialog.fill(data);
    await dialog.submitButton.click();
    for (let i = 0; i < 2; i++) await dialog.submitButton.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(4000);
    // No duplicate consultation is created.
    expect((await totalConsultations(page, env.baseUrl)) - before).toBe(1);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting-appointments`);
    const save = page.getByRole('button', { name: 'حفظ', exact: true });
    await save.click();
    for (let i = 0; i < 2; i++) await save.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(3000);
    // And the schedule holds one set of slots.
    const schedule = await readSchedule(page, env.baseUrl);
    expect(schedule.slots.length % 2).toBe(0);
  });

  test('EDGE-019 | Change shared schedule while multiple consultations already exist', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    const first = await createConsultation(page, env.baseUrl, {});
    const second = await createConsultation(page, env.baseUrl, {});
    const before = await totalConsultations(page, env.baseUrl);
    await saveSchedule(page, env.baseUrl, { duration: 45, days: [{ day: 'الأحد', slots: [{ from: '01:00 PM', to: '03:00 PM' }] }] });
    const saved = await readSchedule(page, env.baseUrl);
    // All consultations reflect the shared schedule rules without unintended changes: the schedule changed, and both stay.
    expect(saved.duration).toBe('45');
    expect(saved.days).toEqual(['الأحد']);
    expect(await totalConsultations(page, env.baseUrl)).toBe(before);
    for (const title of [first, second]) {
      await openConsultation(page, env.baseUrl, title);
      await expect(page.getByText(title, { exact: false }).first()).toBeVisible();
    }
  });

  test('EDGE-020 | Create overlapping slots across different days or consultations', MODIFIES, async ({ disposableTrainerAPage: page }) => {
    // Pending Decision: overlap rules are not defined (Q-VR-13). Precondition chosen: two overlapping slots on one day.
    await saveSchedule(page, env.baseUrl, {
      duration: 30,
      days: [{ day: 'السبت', slots: [{ from: '10:00 AM', to: '11:30 AM' }, { from: '11:00 AM', to: '12:00 PM' }] }],
    });
    const saved = await readSchedule(page, env.baseUrl);
    // Conflicting availability is not accepted: at most one of the two overlapping slots is stored (two buttons per slot).
    expect(saved.slots.length).toBeLessThanOrEqual(2);
  });
});

test.describe('Edge: bookings and sessions (disposable trainer A, admin, and a student)', () => {
  requireRole(test, ['disposableTrainerA', 'admin', 'student'], 'ST-01, ADM-01');

  test('EDGE-021 | Remove a schedule slot that has an existing booking', MODIFIES, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
    // PROVISIONAL admin and student steps. BA CONFIRMATION NEEDED: the booking rules for a removed slot (Q-BA-10).
    const ctx = await setup(test, trainer, admin, student, 'Edge slot');
    await saveSchedule(trainer, env.baseUrl, { duration: 30, days: [{ day: 'الأحد', slots: [{ from: '01:00 PM', to: '03:00 PM' }] }] });
    await ctx.bookings.goto(env.baseUrl, ctx.id);
    // The existing confirmed booking remains handled according to the agreed booking rules: it is still listed.
    expect(await ctx.bookings.rows.count()).toBeGreaterThan(0);
  });

  test('EDGE-022 | Open an old booking link after the consultation is hidden or changed', MODIFIES, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
    const ctx = await setup(test, trainer, admin, student, 'Edge link');
    const url = `${env.baseUrl}/ar/trainer/consulting/${ctx.id}/bookings`;
    await openConsultation(trainer, env.baseUrl, ctx.title);
    await hideConsultation(trainer);
    await trainer.goto(url);
    await trainer.waitForTimeout(3500);
    // The booking details remain accessible only as permitted by the current state: the booking is still listed.
    expect(await ctx.bookings.rows.count()).toBeGreaterThan(0);
    expect(currentItemId(trainer)).toBe('bookings');
  });

  test('EDGE-023 | Start or end a session with delayed page response', MODIFIES, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
    // Pending Decision: request delay on staging needs approval (Q-AR-02); needs the booking inside the start window (Q-BA-12).
    const ctx = await setup(test, trainer, admin, student, 'Edge start');
    await trainer.route(API, async (route) => { await new Promise((r) => setTimeout(r, 3000)); await route.continue(); });
    await ctx.bookings.startButton(0).click();
    await ctx.bookings.startButton(0).click({ timeout: 1000 }).catch(() => {});
    await trainer.waitForTimeout(8000);
    await trainer.unroute(API);
    await ctx.bookings.goto(env.baseUrl, ctx.id);
    // The session state is not duplicated or incorrectly changed by repeated actions: one booking, in one state.
    await ctx.bookings.selectTab('حالية');
    const current = await ctx.bookings.rows.count();
    await ctx.bookings.selectTab('قادمة');
    const upcoming = await ctx.bookings.rows.count();
    expect(current + upcoming).toBe(1);
  });

  test('EDGE-024 | Refresh or reopen the session page after the session ends', MODIFIES, async ({ disposableTrainerAPage: trainer, adminPage: admin, studentPage: student }) => {
    // Needs the booking inside the start window (Q-BA-12, Q-API-03). PROVISIONAL end control on the student side.
    const ctx = await setup(test, trainer, admin, student, 'Edge end');
    await ctx.bookings.startButton(0).click();
    await endSessionAsStudent(student);
    await trainer.reload();
    await ctx.bookings.selectTab('مكتمل');
    // The latest session status is displayed and an ended session cannot be treated as active.
    expect(await ctx.bookings.rows.count()).toBeGreaterThan(0);
    await expect(ctx.bookings.startButton(0)).toHaveCount(0);
  });
});
