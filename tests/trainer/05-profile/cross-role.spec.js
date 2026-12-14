// Cross-role profile and deletion checks: TR-PRO-040 … TR-PRO-044.
//
// TR-PRO-040 changes a name on disposable trainer A (restored afterwards) and reads it as a student and, when available, an
// admin. TR-PRO-041 to 044 are READ-ONLY after-checks of a trainer that was ALREADY deleted (a disposable one, through the
// deletion tests in account-deletion.spec.js); they need that scenario to have run and name it with environment
// variables (test-data/trainer/accountScenarios.js). Nothing here deletes anything.
// PROVISIONAL: every student screen (flows/studentRating.flow.js) and every admin screen (no admin account exists, ADM-01).
// BA CONFIRMATION NEEDED for 041 to 044: the deletion policy for content, refunds, and records (Q-BA-02, Q-BA-03).
import { test, expect, requireRole, hasRoleSession, roleSessionPath } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { openProfile, saveName, reloadProfile } from '../../../flows/trainer/profile/profile.flow.js';
import { studentNav, openSubscribedCourse } from '../../../flows/student/ratings/studentRating.flow.js';
import { DELETED } from '../../../test-data/trainer/accountScenarios.js';

const needs = (cond, id, what) => test.skip(!cond, `Needs DATA ${id}: ${what}.`);

test.describe('Profile synchronization (disposable trainer A, a student, optionally an admin)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ACC-DISP, ST-01');

  test('TR-PRO-040 | Verify updated trainer profile appears consistently', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, studentPage: student, browser }) => {
    const profile = await openProfile(page);
    const original = await profile.fullName.inputValue();
    const updated = `Sync ${Date.now()}`;
    try {
      await saveName(page, updated);
      await page.waitForTimeout(1500);
      await reloadProfile(page, profile);
      await expect(profile.fullName).toHaveValue(updated);
      // The student sees the updated name wherever the trainer is displayed. PROVISIONAL student screen.
      await student.goto(`${env.baseUrl}/ar/student`);
      await studentNav(student, 'المعلمين');
      await expect(student.getByText(updated, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
      // The admin sees it too, when an admin account exists. PROVISIONAL admin screen.
      if (hasRoleSession('admin')) {
        const adminContext = await browser.newContext({ storageState: roleSessionPath('admin') });
        const adminPage = await adminContext.newPage();
        await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
        await adminPage.getByRole('link', { name: /المدربين|Trainers/i }).first().click();
        await expect(adminPage.getByText(updated, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
        await adminContext.close();
      }
    } finally {
      await saveName(page, original);
    }
  });
});

test.describe('After a trainer was deleted: student view (read-only)', () => {
  requireRole(test, 'student', 'ST-01');

  test('TR-PRO-041 | Verify published course access for existing subscribers after deletion', async ({ studentPage: student }) => {
    needs(DELETED.phone && env.data.subscribedCourseTitle, 'DEL-01', 'DATA_DELETED_TRAINER_PHONE (a trainer already deleted) and DATA_SUBSCRIBED_COURSE_TITLE (its published course the student subscribed to)');
    // The existing student can still access the subscribed course. BA CONFIRMATION NEEDED (Q-BA-03).
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await expect(student.locator('main')).toContainText(env.data.subscribedCourseTitle);
  });

  test('TR-PRO-042 | Verify beneficiary refund after trainer deletion', async ({ studentPage: student }) => {
    needs(DELETED.phone && DELETED.bookedTitle, 'DEL-01', 'DATA_DELETED_TRAINER_PHONE and DATA_DELETED_TRAINER_BOOKED_TITLE (a paid booking of the deleted trainer)');
    await student.goto(`${env.baseUrl}/ar/student`);
    await studentNav(student, 'حقيبتي');
    // Booking cancellation and refund are reflected: the booking is listed as cancelled. BA CONFIRMATION NEEDED (Q-BA-09).
    const row = student.getByText(DELETED.bookedTitle, { exact: false }).first();
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(student.locator('main')).toContainText(/ملغي|ملغاة|مُلغى|استرداد/);
  });
});

test.describe('After a trainer was deleted: admin view (read-only)', () => {
  requireRole(test, 'admin', 'ADM-01');

  test('TR-PRO-043 | Verify deleted trainer status in Admin Dashboard', async ({ adminPage }) => {
    needs(DELETED.phone, 'DEL-01', 'DATA_DELETED_TRAINER_PHONE, a trainer already deleted');
    await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
    await adminPage.getByRole('link', { name: /المدربين|Trainers/i }).first().click();
    // The trainer is no longer treated as an active account. PROVISIONAL admin screen.
    const row = adminPage.getByText(DELETED.phone, { exact: false }).first();
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(row.locator('xpath=ancestor::*[self::tr or self::li or self::div][1]')).toContainText(/محذوف|حذف|غير نشط|Deleted|Inactive/);
  });

  test('TR-PRO-044 | Verify historical records consistency after deletion', async ({ adminPage }) => {
    needs(DELETED.phone && !Number.isNaN(DELETED.transactions) && !Number.isNaN(DELETED.bookings), 'DEL-01', 'DATA_DELETED_TRAINER_PHONE plus DATA_DELETED_TRAINER_TRANSACTIONS and DATA_DELETED_TRAINER_BOOKINGS (the counts recorded before deletion)');
    await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
    await adminPage.getByRole('link', { name: /المدربين|Trainers/i }).first().click();
    await adminPage.getByText(DELETED.phone, { exact: false }).first().click();
    // Historical records remain consistent: the same counts as before deletion, none duplicated or reassigned.
    // PROVISIONAL admin screen: records are counted as list rows under each section.
    const transactions = adminPage.locator('main').getByRole('heading', { name: /المعاملات|المالية/ }).locator('xpath=following::ul[1]/li');
    const bookings = adminPage.locator('main').getByRole('heading', { name: /الحجوزات/ }).locator('xpath=following::ul[1]/li');
    expect(await transactions.count()).toBe(DELETED.transactions);
    expect(await bookings.count()).toBe(DELETED.bookings);
  });
});
