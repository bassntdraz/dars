// Account deletion: TR-PRO-028 … TR-PRO-039.
//
// SAFETY, in this order:
//   1. Every test calls requireDeletionEnabled(): nothing is deleted unless ALLOW_DISPOSABLE_ACCOUNT_DELETION=true.
//   2. Only DISPOSABLE trainers are deleted (B in the lifecycle group, A in the scenario tests). The primary trainer, the data
//      trainer, the second trainer, and every shared account are never deleted.
//   3. Each deletion consumes a disposable account (the live dialog says deletion is scheduled for 30 days and logs the
//      trainer out at once). Run ONE deletion scenario per disposable account; a second run on the same account finds it gone.
// Pending Decision for all of them: the sheet expects deletion to complete at once, the live dialog schedules it for 30 days
// (CONFLICTS A-19, Q-BA-01), and the financial, booking, refund, and content effects are undefined (Q-BA-02, Q-BA-03). The
// open assertion in each test is marked BA CONFIRMATION NEEDED. Student and admin screens are PROVISIONAL
// (flows/studentRating.flow.js). Balance, booking, and withdrawal preconditions are checked in the body and skip with the data ID.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env, roleCredentials } from '../../../config/env.js';
import { submitLogin, passDeviceCheck, LOGIN_ERROR } from '../../../flows/shared/login.flow.js';
import { freshLoggedIn, deleteOwnAccount } from '../../../flows/trainer/profile/profile.flow.js';
import { readBalance } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { studentNav, openSubscribedCourse } from '../../../flows/student/ratings/studentRating.flow.js';
import { requireDeletionEnabled, PENDING_WITHDRAWAL_READY, TRAINER_A_NAME } from '../../../test-data/trainer/accountScenarios.js';

const A = 'disposableTrainerA';
const B = 'disposableTrainerB';

/** After deletion, a protected page must not open for the old session. */
async function expectNoAccess(page, path = '/ar/trainer/wallet') {
  await page.goto(`${env.baseUrl}${path}`);
  await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
}

test.describe.serial('Deletion lifecycle (disposable trainer B)', () => {
  requireRole(test, B, 'ACC-DISP');
  let deleted = false;

  test('TR-PRO-028 | Verify confirming account deletion', { tag: '@modifies-staging' }, async ({ browser }) => {
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, B);
    // BA CONFIRMATION NEEDED: immediate deletion (sheet) or 30-day scheduling (live), Q-BA-01. Implemented: the trainer is
    // logged out and can no longer open the account.
    await deleteOwnAccount(page);
    deleted = true;
    await expectNoAccess(page);
    await context.close();
  });

  test('TR-PRO-029 | Verify preventing login after deletion', { tag: '@modifies-staging' }, async ({ browser }) => {
    requireDeletionEnabled(test);
    test.skip(!deleted, 'Runs after TR-PRO-028 in this serial group (it needs the account to be deleted first).');
    const context = await browser.newContext();
    const page = await context.newPage();
    await submitLogin(page, env.baseUrl, roleCredentials(B));
    await passDeviceCheck(page, env.otpCode);
    // BA CONFIRMATION NEEDED: whether login is blocked at once or only after 30 days (Q-BA-01). Implemented: it is blocked.
    await expect(page.getByText(LOGIN_ERROR)).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/ar\/login/);
    await context.close();
  });

  test('TR-PRO-038 | Verify preventing further actions after deletion', { tag: '@modifies-staging' }, async ({ disposableTrainerBPage: page }) => {
    requireDeletionEnabled(test);
    test.skip(!deleted, 'Runs after TR-PRO-028 in this serial group.');
    // The old saved session (copied URLs and direct access) must not reach protected trainer features.
    for (const path of ['/ar/trainer/wallet', '/ar/trainer/courses', '/ar/trainer/profile', '/ar/trainer/messages']) await expectNoAccess(page, path);
  });

  test('TR-PRO-039 | Verify account deletion cannot be submitted repeatedly', { tag: '@modifies-staging' }, async ({ disposableTrainerBPage: page }) => {
    requireDeletionEnabled(test);
    test.skip(!deleted, 'Runs after TR-PRO-028 in this serial group.');
    // An old request or a repeated deletion cannot be submitted: the profile is unreachable, so no second action exists.
    await page.goto(`${env.baseUrl}/ar/trainer/profile`);
    await expect(page).toHaveURL(/\/ar\/login/, { timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'حذف الحساب', exact: true })).toHaveCount(0);
  });
});

test.describe('Deletion scenarios (disposable trainer A, one per account)', () => {
  requireRole(test, A, 'ACC-DISP');

  test('TR-PRO-030 | Verify handling account deletion with existing wallet balance', { tag: '@modifies-staging' }, async ({ browser }) => {
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, A);
    const balance = await readBalance(page, env.baseUrl);
    test.skip(balance <= 0, 'Needs DATA W-03: disposable trainer A with a positive wallet balance.');
    // BA CONFIRMATION NEEDED: the balance becomes unrecoverable and is neither refunded nor transferred (Q-BA-02). The
    // wallet cannot be inspected after deletion, so the check is that the account and its wallet can no longer be opened.
    await deleteOwnAccount(page);
    await expectNoAccess(page, '/ar/trainer/wallet');
    await context.close();
  });

  test('TR-PRO-031 | Verify handling account deletion with negative wallet balance', { tag: '@modifies-staging' }, async ({ browser }) => {
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, A);
    const balance = await readBalance(page, env.baseUrl);
    test.skip(balance >= 0, 'Needs DATA W-02: disposable trainer A with a negative wallet balance.');
    // BA CONFIRMATION NEEDED: deletion completes "according to the deletion flow" without recovering the balance (Q-BA-02).
    await deleteOwnAccount(page);
    await expectNoAccess(page, '/ar/trainer/wallet');
    await context.close();
  });

  test('TR-PRO-037 | Verify handling deletion with pending withdrawal request', { tag: '@modifies-staging' }, async ({ browser }) => {
    requireDeletionEnabled(test);
    test.skip(!PENDING_WITHDRAWAL_READY, 'Needs DATA W-01: DATA_PENDING_WITHDRAWAL_ON_DISPOSABLE=true (a Pending withdrawal on disposable trainer A).');
    const { context, page } = await freshLoggedIn(browser, test, A);
    // BA CONFIRMATION NEEDED: the pending request "follows the defined financial deletion policy", which is not defined
    // (Q-BA-02). Implemented: deletion completes and the wallet is no longer reachable.
    await deleteOwnAccount(page);
    await expectNoAccess(page, '/ar/trainer/wallet');
    await context.close();
  });
});

test.describe('Deletion effects seen by students (disposable trainer A + a student)', () => {
  requireRole(test, [A, 'student'], 'ACC-DISP, ST-01');

  test('TR-PRO-032 | Verify cancelling upcoming bookings after account deletion', { tag: '@modifies-staging' }, async ({ browser, studentPage: student }) => {
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, A);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: an upcoming confirmed booking on disposable trainer A.');
    const title = (await card.locator('h3').innerText()).trim();
    await deleteOwnAccount(page);
    // BA CONFIRMATION NEEDED: whether bookings are cancelled on deletion (Q-BA-02). PROVISIONAL student screen ("حقيبتي").
    await student.goto(`${env.baseUrl}/ar/student`);
    await studentNav(student, 'حقيبتي');
    await expect(student.getByText(title, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    await expect(student.locator('main')).toContainText(/ملغي|ملغاة|مُلغى/);
    await context.close();
  });

  test('TR-PRO-033 | Verify refunding beneficiaries after trainer account deletion', { tag: '@modifies-staging' }, async ({ browser, studentPage: student }) => {
    requireDeletionEnabled(test);
    const { context, page } = await freshLoggedIn(browser, test, A);
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: a paid upcoming booking on disposable trainer A.');
    const price = Number((await card.innerText()).match(/(\d+(\.\d+)?)\s*ج\.م/)[1]);
    const readStudentBalance = async () => {
      await student.goto(`${env.baseUrl}/ar/student`);
      await studentNav(student, 'حقيبتي');
      const text = await student.locator('main').innerText();
      return Number(text.replace(/,/g, '').match(/(\d+(\.\d+)?)\s*ج\.م/)?.[1] ?? NaN);
    };
    const before = await readStudentBalance();
    await deleteOwnAccount(page);
    // BA CONFIRMATION NEEDED: the refund rules for beneficiaries are not defined (Q-BA-09). PROVISIONAL student wallet.
    expect(await readStudentBalance()).toBeGreaterThanOrEqual(before + price);
    await context.close();
  });

  test('TR-PRO-034 | Verify retaining published courses for existing subscribers', { tag: '@modifies-staging' }, async ({ browser, studentPage: student }) => {
    requireDeletionEnabled(test);
    test.skip(!env.data.subscribedCourseTitle, 'Needs DATA ST-01: DATA_SUBSCRIBED_COURSE_TITLE, a published course of disposable trainer A with the student subscribed.');
    const { context, page } = await freshLoggedIn(browser, test, A);
    await deleteOwnAccount(page);
    // BA CONFIRMATION NEEDED: whether published courses stay accessible after deletion (Q-BA-03). PROVISIONAL student screen.
    await openSubscribedCourse(student, env.baseUrl, env.data.subscribedCourseTitle);
    await expect(student.locator('main')).toContainText(env.data.subscribedCourseTitle);
    await context.close();
  });

  test('TR-PRO-036 | Verify removing trainer from active platform listings', { tag: '@modifies-staging' }, async ({ browser, studentPage: student }) => {
    requireDeletionEnabled(test);
    const listed = async () => {
      await student.goto(`${env.baseUrl}/ar/student`);
      await studentNav(student, 'المعلمين');
      await student.waitForTimeout(4000);
      return student.getByText(TRAINER_A_NAME, { exact: false }).count();
    };
    test.skip((await listed()) === 0, 'Needs DATA ST-01: disposable trainer A listed among the trainers (DISPOSABLE_TRAINER_A_DISPLAY_NAME).');
    const { context, page } = await freshLoggedIn(browser, test, A);
    await deleteOwnAccount(page);
    // The deleted trainer no longer appears as an active trainer. PROVISIONAL student screen ("المعلمين").
    expect(await listed()).toBe(0);
    await context.close();
  });
});

test.describe('Deletion effects seen by a new student (disposable trainer A + a second student)', () => {
  requireRole(test, [A, 'graduateStudent2'], 'ACC-DISP, ST-01');

  test('TR-PRO-035 | Verify preventing new subscriptions after trainer deletion', { tag: '@modifies-staging' }, async ({ browser, graduateStudent2Page: student }) => {
    requireDeletionEnabled(test);
    test.skip(!env.data.subscribedCourseTitle, 'Needs DATA ST-01: DATA_SUBSCRIBED_COURSE_TITLE, a published course of disposable trainer A.');
    const { context, page } = await freshLoggedIn(browser, test, A);
    await deleteOwnAccount(page);
    // BA CONFIRMATION NEEDED: whether a deleted trainer's courses are hidden from new subscriptions (Q-BA-03).
    await student.goto(`${env.baseUrl}/ar/student`);
    await studentNav(student, 'الكورسات');
    await student.waitForTimeout(4000);
    await expect(student.getByText(env.data.subscribedCourseTitle, { exact: false })).toHaveCount(0);
    await context.close();
  });
});
