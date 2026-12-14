// Module-local data for the wallet cases. Values come from the environment only; nothing is invented here.
// A missing value makes the test that needs it skip with the data ID (REQUIRED-TEST-DATA.md), never fail.
import process from 'node:process';
import { env } from '../../config/env.js';

export const walletData = {
  /** Admin web app (separate host, documented but unverified). Same value as env.adminBaseUrl. */
  adminBaseUrl: env.adminBaseUrl,
  /** DATA_PAYABLE_COURSE_TITLE: a published course of disposable trainer A that a student can buy (W-05). */
  payableCourseTitle: process.env.DATA_PAYABLE_COURSE_TITLE,
  /** DATA_PAYABLE_CONSULTATION_TITLE: a published consultation of disposable trainer A that a student can book (W-05). */
  payableConsultationTitle: process.env.DATA_PAYABLE_CONSULTATION_TITLE,
  /** DATA_PAYABLE_COURSE_PRICE: the price of that course in ج.م, so net earnings can be computed (W-05). */
  payableCoursePrice: Number(process.env.DATA_PAYABLE_COURSE_PRICE) || undefined,
  /** DATA_PAYABLE_CONSULTATION_PRICE: the price of that consultation in ج.م (W-05). */
  payableConsultationPrice: Number(process.env.DATA_PAYABLE_CONSULTATION_PRICE) || undefined,
  /** DATA_MIN_WITHDRAWAL: the minimum withdrawal the admin configured, in ج.م (W-06). */
  minWithdrawal: Number(process.env.DATA_MIN_WITHDRAWAL) || undefined,
};

/** True when the date falls in the last seven calendar days of its month (Q-BA-05: the exact definition is open). */
export function inLastWeekOfMonth(date = new Date()) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return date.getDate() > lastDay - 7;
}

/** Skips the current test unless the condition holds, with a reason that names the data ID. */
export function needs(test, condition, id, what) {
  test.skip(!condition, `Needs DATA ${id}: ${what}.`);
}
