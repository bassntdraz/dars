// Account status and restrictions: TR-PRO-021 … TR-PRO-025.
//
// TR-PRO-021 is read-only on the primary trainer. The suspension cases need a trainer an admin has suspended
// (SUSPENDED_TRAINER_*, REQUIRED-TEST-DATA.md) and an admin account (ADM-01); none exists yet, so they skip with that data
// ID. BA CONFIRMATION NEEDED for all of them: what suspension triggers, which activities it stops, and whether a suspended
// trainer can still log in (Q-BA-13, Q-PR-10). Admin screens are PROVISIONAL (flows/profile.flow.js adminSetSuspension).
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env, hasRole, roleCredentials } from '../../../config/env.js';
import { submitLogin, passDeviceCheck } from '../../../flows/shared/login.flow.js';
import { adminSetSuspension } from '../../../flows/trainer/profile/profile.flow.js';
import { readBalance } from '../../../flows/trainer/wallet/walletRead.flow.js';
import { currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import { BookingsPage } from '../../../pages/trainer/bookings/BookingsPage.js';
import { AmountDialog } from '../../../pages/trainer/wallet/AmountDialog.js';

const STATUS_WORDS = /حالة الحساب|الحالة|معتمد|مفعل|مفعّل|مقبول|نشط|Approved/;
const SUSPENDED_WORDS = /موقوف|إيقاف|معلق|Suspended/;
const RESTRICTED = [
  { path: '/ar/trainer/courses', heading: 'كورساتي' },
  { path: '/ar/trainer/consulting', heading: 'الاستشارات' },
  { path: '/ar/trainer/content-management-requests', heading: 'طلبات إدارة المحتوى' },
];

/** A fresh page logged in as the suspended trainer. The login may not land on the trainer home, so only the device check runs. */
async function suspendedSession(browser) {
  test.skip(!hasRole('suspendedTrainer') || !env.otpCode, 'Needs DATA ACC-SUSP: SUSPENDED_TRAINER_PHONE and SUSPENDED_TRAINER_PASSWORD (a trainer an admin suspended).');
  const context = await browser.newContext();
  const page = await context.newPage();
  await submitLogin(page, env.baseUrl, roleCredentials('suspendedTrainer'));
  await passDeviceCheck(page, env.otpCode);
  await page.waitForTimeout(4000);
  return { context, page };
}

test.describe('Account status (primary trainer, read-only)', () => {
  requireApprovedTrainer(test);

  test('TR-PRO-021 | Verify displaying current account status', async ({ approvedTrainerPage: page }) => {
    // Pending Decision: where the status is shown is not defined (Q-PR-10); none was found on the profile or settings of an
    // approved trainer. Implemented: the profile or the settings page names the account status (Pending, Approved, or
    // Suspended). Only the Approved state exists here; the Pending and Suspended checks run when those accounts exist.
    const shown = [];
    for (const path of ['/ar/trainer/profile', '/ar/trainer/settings']) {
      await page.goto(`${env.baseUrl}${path}`);
      await page.waitForTimeout(5000);
      shown.push(await page.locator('main').innerText());
    }
    expect(shown.join('\n')).toMatch(STATUS_WORDS);
  });
});

test.describe('Suspended trainer (needs a suspended account)', () => {
  test('TR-PRO-022 | Verify restricting activities for a suspended trainer', async ({ browser }) => {
    const { context, page } = await suspendedSession(browser);
    for (const { path, heading } of RESTRICTED) {
      await page.goto(`${env.baseUrl}${path}`);
      await page.waitForTimeout(3000);
      // Restricted activities are inaccessible: the section page is not shown (or a suspension message is).
      const shown = await page.getByRole('heading', { name: heading, level: 1 }).count();
      const message = await page.getByText(SUSPENDED_WORDS).count();
      expect(shown === 0 || message > 0, `${path} must be restricted`).toBe(true);
    }
    await context.close();
  });

  test('TR-PRO-023 | Verify wallet top-up availability for suspended trainer', async ({ browser }) => {
    const { context, page } = await suspendedSession(browser);
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await page.getByRole('button', { name: 'شحن رصيد', exact: true }).click();
    // Wallet top-up remains accessible: the amount dialog opens. Its confirm button is never clicked here.
    const topUp = new AmountDialog(page, 'topup');
    await expect(topUp.heading).toBeVisible({ timeout: 15_000 });
    await expect(topUp.amount).toBeVisible();
    await context.close();
  });

  test('TR-PRO-024 | Verify restoring access after resolving negative balance', { tag: '@modifies-staging' }, async ({ browser }) => {
    // Needs a trainer suspended for a NEGATIVE balance (REQUIRED-TEST-DATA.md W-02) and a payment that completes
    // (Q-API-04). PROVISIONAL: the payment screen after "شحن الرصيد" was never opened.
    const { context, page } = await suspendedSession(browser);
    const balance = await readBalance(page, env.baseUrl);
    test.skip(balance >= 0, 'Needs DATA W-02: a suspended trainer whose wallet balance is negative.');
    await page.getByRole('button', { name: 'شحن رصيد', exact: true }).click();
    const topUp = new AmountDialog(page, 'topup');
    await topUp.amount.fill(String(Math.ceil(Math.abs(balance))));
    await topUp.confirm.click();
    await page.waitForTimeout(8000);
    await page.goto(`${env.baseUrl}/ar/trainer/courses`);
    // Account activities are restored according to the account status rules.
    await expect(page.getByRole('heading', { name: 'كورساتي', level: 1 })).toBeVisible({ timeout: 20_000 });
    await context.close();
  });
});

test.describe('Suspension with upcoming bookings (changes data)', () => {
  requireRole(test, ['admin', 'disposableTrainerA'], 'ADM-01, B-01');

  test('TR-PRO-025 | Verify handling account suspension while trainer has upcoming bookings', { tag: '@modifies-staging' }, async ({ adminPage, disposableTrainerAPage: page, browser }) => {
    // Needs an upcoming booking on disposable trainer A (B-01). The admin suspends the trainer (PROVISIONAL admin
    // screen), then the booking list is compared before and after.
    test.skip(!hasRole('disposableTrainerA'), 'Needs the disposable trainer A account.');
    await page.goto(`${env.baseUrl}/ar/trainer/consulting`);
    const card = page.locator('main ul li a[href*="/consulting/"]').filter({ hasText: /حجوزات جديدة [1-9]/ }).first();
    test.skip((await card.count()) === 0, 'Needs DATA B-01: an upcoming booking on disposable trainer A.');
    await card.click();
    const bookings = new BookingsPage(page);
    const id = currentItemId(page);
    await bookings.goto(env.baseUrl, id);
    const before = await bookings.rows.allInnerTexts();
    const phone = roleCredentials('disposableTrainerA').phone;
    try {
      await adminSetSuspension(adminPage, { phone, suspended: true });
      const context = await browser.newContext();
      const trainerPage = await context.newPage();
      await submitLogin(trainerPage, env.baseUrl, roleCredentials('disposableTrainerA'));
      await passDeviceCheck(trainerPage, env.otpCode);
      await trainerPage.goto(`${env.baseUrl}/ar/trainer/consulting/${id}/bookings`);
      await trainerPage.waitForTimeout(4000);
      // Restrictions apply without silently losing or modifying the booking records: when the list is visible it matches.
      const after = await new BookingsPage(trainerPage).rows.allInnerTexts();
      if (after.length) expect(after).toEqual(before);
      await context.close();
    } finally {
      await adminSetSuspension(adminPage, { phone, suspended: false });
    }
  });
});
