// Earnings and commission: TR-WAL-009 … TR-WAL-016 and TR-WAL-077.
//
// A student pays for a course or a consultation of DISPOSABLE trainer A, and the trainer's wallet is read afterwards.
// PROVISIONAL, and the comments say so: the payment gateway is documented as "not designed" (docs/06 section 5), no
// student purchase or booking screen and no gateway page were ever inspected, and the admin screens are unknown (Q-RP-01).
// The trainer-side reading (transaction rows) is verified. Paying changes staging data: every case carries
// @modifies-staging. Items come from DATA_PAYABLE_* variables (test-data/trainer/wallet-data.js); a missing value skips with W-05.
// BA CONFIRMATION NEEDED: the commission value, how it is expressed, and its rounding (Q-BA-04). Where an exact net amount
// is needed, the test sets the commission through the admin itself, so the expected value is computed from a test input.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { readTransactions } from '../../../flows/trainer/wallet/walletRead.flow.js';
import {
  studentBuyCourse, studentBookConsultation, completeGateway, replayGatewayReturn, setAdminConfig,
} from '../../../flows/trainer/wallet/walletExternal.flow.js';
import { needs, walletData } from '../../../test-data/trainer/wallet-data.js';

const COURSE_TYPE = 'أرباح كورس';
const CONSULTATION_TYPE = 'مستحقات استشارة';
const ids = (rows) => new Set(rows.map((t) => t.id));
const added = (before, after) => after.filter((t) => !ids(before).has(t.id));
const rounded = (n) => Math.round(n * 100) / 100;

/** The trainer's transactions of one type. */
const ofType = (rows, type) => rows.filter((t) => t.type === type);

/** One purchase: the student buys the item and the gateway succeeds (or not). Returns the student's page URL after paying. */
async function pay(student, kind, { succeed = true } = {}) {
  if (kind === 'course') await studentBuyCourse(student, env.baseUrl, walletData.payableCourseTitle);
  else await studentBookConsultation(student, env.baseUrl, walletData.payableConsultationTitle);
  await completeGateway(student, { succeed });
  return student.url();
}

const gate = () => needs(test, walletData.payableCourseTitle && walletData.payableConsultationTitle, 'W-05', 'DATA_PAYABLE_COURSE_TITLE and DATA_PAYABLE_CONSULTATION_TITLE, items of disposable trainer A that student 1 can pay for');

test.describe('Earnings after a payment (disposable trainer A and a student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ST-01, W-05');

  test('TR-WAL-009 | Verify adding trainer earnings after a course purchase', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // BA CONFIRMATION NEEDED: the commission (Q-BA-04). Implemented: one new "أرباح كورس" transaction appears, it is
    // positive, and it does not exceed the course price (the net after commission).
    gate();
    const before = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'course');
    const created = ofType(added(before, await readTransactions(trainer, env.baseUrl)), COURSE_TYPE);
    expect(created).toHaveLength(1);
    expect(created[0].amount).toBeGreaterThan(0);
    if (walletData.payableCoursePrice) expect(created[0].amount).toBeLessThanOrEqual(walletData.payableCoursePrice);
  });

  test('TR-WAL-010 | Verify adding trainer earnings after a consultation booking payment', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // BA CONFIRMATION NEEDED: Q-BA-04. Same assertions as TR-WAL-009 for a consultation ("مستحقات استشارة").
    gate();
    const before = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'consultation');
    const created = ofType(added(before, await readTransactions(trainer, env.baseUrl)), CONSULTATION_TYPE);
    expect(created).toHaveLength(1);
    expect(created[0].amount).toBeGreaterThan(0);
    if (walletData.payableConsultationPrice) expect(created[0].amount).toBeLessThanOrEqual(walletData.payableConsultationPrice);
  });

  test('TR-WAL-014 | Verify preventing duplicate earnings for the same payment', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // BA CONFIRMATION NEEDED: idempotency of the payment event (Q-API-07). A callback cannot be posted from a browser, so
    // the event is replayed by re-opening the page the gateway returned the student to.
    gate();
    const before = await readTransactions(trainer, env.baseUrl);
    const returnUrl = await pay(student, 'course');
    await replayGatewayReturn(student, returnUrl);
    await replayGatewayReturn(student, returnUrl);
    // The trainer's earnings are credited only once.
    expect(ofType(added(before, await readTransactions(trainer, env.baseUrl)), COURSE_TYPE)).toHaveLength(1);
  });

  test('TR-WAL-015 | Verify handling failed or unsuccessful payments', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    gate();
    const before = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'course', { succeed: false });
    // No trainer earnings are credited for an unsuccessful payment.
    expect(added(before, await readTransactions(trainer, env.baseUrl))).toEqual([]);
  });

  test('TR-WAL-016 | Verify wallet update after payment confirmation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student }) => {
    // The payment is held at the gateway (Pending), the wallet is read, then the payment is confirmed (Successful).
    gate();
    const before = await readTransactions(trainer, env.baseUrl);
    await studentBuyCourse(student, env.baseUrl, walletData.payableCourseTitle);
    expect(added(before, await readTransactions(trainer, env.baseUrl)), 'nothing is credited while pending').toEqual([]);
    await completeGateway(student, { succeed: true });
    // Earnings are credited only after successful payment confirmation.
    expect(ofType(added(before, await readTransactions(trainer, env.baseUrl)), COURSE_TYPE)).toHaveLength(1);
  });
});

test.describe('Commission configured by the admin (disposable trainer A, a student, and an admin)', () => {
  requireRole(test, ['disposableTrainerA', 'student', 'admin'], 'ADM-01, ST-01, W-05');

  for (const item of [
    { name: 'TR-WAL-011 | Verify applying the configured commission to course earnings', kind: 'course', label: /عمولة الكورسات/, type: COURSE_TYPE, price: () => walletData.payableCoursePrice },
    { name: 'TR-WAL-012 | Verify applying the configured commission to consultation earnings', kind: 'consultation', label: /عمولة الاستشارات/, type: CONSULTATION_TYPE, price: () => walletData.payableConsultationPrice },
  ]) {
    test(item.name, { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, adminPage: admin }) => {
      // BA CONFIRMATION NEEDED: how the commission is expressed and rounded (Q-BA-04). PROVISIONAL admin screen.
      gate();
      needs(test, item.price(), 'W-05', 'the price of the payable item (DATA_PAYABLE_*_PRICE)');
      const commission = 10; // a test input set through the admin, not a business rule
      await setAdminConfig(admin, { label: item.label, value: commission });
      const before = await readTransactions(trainer, env.baseUrl);
      await pay(student, item.kind);
      const [created] = ofType(added(before, await readTransactions(trainer, env.baseUrl)), item.type);
      // The commission is calculated according to the current admin configuration.
      expect(created.amount).toBeCloseTo(rounded(item.price() * (1 - commission / 100)), 1);
    });
  }

  test('TR-WAL-013 | Verify updating commission configuration', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, adminPage: admin }) => {
    // BA CONFIRMATION NEEDED: Q-BA-04. A payment is made at one commission, the commission is changed, and a second payment
    // is made. The first transaction must keep its amount (history is not recalculated); the second uses the new value.
    gate();
    needs(test, walletData.payableCoursePrice, 'W-05', 'DATA_PAYABLE_COURSE_PRICE');
    await setAdminConfig(admin, { label: /عمولة الكورسات/, value: 10 });
    const start = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'course');
    const [first] = ofType(added(start, await readTransactions(trainer, env.baseUrl)), COURSE_TYPE);
    await setAdminConfig(admin, { label: /عمولة الكورسات/, value: 20 });
    const mid = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'course');
    const after = await readTransactions(trainer, env.baseUrl);
    const [second] = ofType(added(mid, after), COURSE_TYPE);
    expect(second.amount).toBeCloseTo(rounded(walletData.payableCoursePrice * 0.8), 1);
    expect(after.find((t) => t.id === first.id).amount).toBe(first.amount);
  });

  test('TR-WAL-077 | Verify applying updated commission to new transactions', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, adminPage: admin }) => {
    // BA CONFIRMATION NEEDED: Q-BA-04. After the admin changes the commission, a new consultation payment uses it.
    gate();
    needs(test, walletData.payableConsultationPrice, 'W-05', 'DATA_PAYABLE_CONSULTATION_PRICE');
    await setAdminConfig(admin, { label: /عمولة الاستشارات/, value: 15 });
    const before = await readTransactions(trainer, env.baseUrl);
    await pay(student, 'consultation');
    const [created] = ofType(added(before, await readTransactions(trainer, env.baseUrl)), CONSULTATION_TYPE);
    expect(created.amount).toBeCloseTo(rounded(walletData.payableConsultationPrice * 0.85), 1);
  });
});
