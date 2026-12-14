// Admin decisions used by cross-role tests: content requests, trainer registrations, and (later) withdrawals.
//
// PROVISIONAL: the admin dashboard was NOT inspected and no admin account is available (Q-RP-01). The admin is a SEPARATE
// web app, documented at https://twenty.namiprotoflio.com/ar/dashboard (docs/01 section 2, docs/06 section 3); that host
// is env.adminBaseUrl (override with ADMIN_BASE_URL). The documented pending-review pages are /ar/teachers/pending,
// /ar/assistants/pending, /ar/courses/pending (this one lists TRAINERS despite its name), and /ar/schools/pending. Every
// selector below is a guess from common admin patterns and must be verified once an admin account exists.
//
// An admin decision changes staging data, so every test that calls these functions is tagged @modifies-staging.
import { expect } from '@playwright/test';
import { env } from '../../config/env.js';

const APPROVE = /قبول|موافقة|Approve/i;
const REJECT = /رفض|Reject/i;

/**
 * Finds a content request by its title on the admin requests screen and approves or rejects it. PROVISIONAL.
 * The admin base URL is env.adminBaseUrl; the first parameter is kept for call-site compatibility and is ignored.
 * @param {import('@playwright/test').Page} adminPage
 * @param {string} _baseUrl ignored (the admin is a separate host)
 * @param {{ title: string, decision: 'approve'|'reject', reason?: string }} input
 */
export async function decideContentRequest(adminPage, _baseUrl, { title, decision, reason }) {
  await adminPage.goto(`${env.adminBaseUrl}/ar/dashboard`);
  // PROVISIONAL path and labels. Replace after inspecting the admin dashboard.
  await adminPage.getByRole('link', { name: /طلبات المحتوى|Content/i }).first().click();
  await adminPage.getByText(title, { exact: false }).first().click();
  if (decision === 'reject' && reason) await adminPage.getByRole('textbox').first().fill(reason);
  await adminPage.getByRole('button', { name: decision === 'approve' ? APPROVE : REJECT }).first().click();
  await expect(adminPage.getByText(/تم|Success/i).first()).toBeVisible({ timeout: 15_000 });
}

/**
 * Approves or rejects a pending TRAINER registration, found by phone number, on the documented pending page
 * (/ar/courses/pending). The review modal lets the admin mark each field valid or invalid, then press "قبول الطلب" or
 * "رفض الطلب" (reason optional) (docs/03 section 2). PROVISIONAL.
 * @param {import('@playwright/test').Page} adminPage
 * @param {{ phone: string, decision: 'approve'|'reject', reason?: string }} input
 */
export async function decideRegistration(adminPage, { phone, decision, reason }) {
  await adminPage.goto(`${env.adminBaseUrl}/ar/courses/pending`);
  await adminPage.getByText(phone, { exact: false }).first().click();
  const modal = adminPage.getByRole('dialog');
  if (decision === 'approve') {
    // "تحديد الكل كصالح" marks every field valid before the request is accepted.
    const all = modal.getByRole('button', { name: /تحديد الكل كصالح/ });
    if (await all.count()) await all.first().click();
    await modal.getByRole('button', { name: /قبول الطلب/ }).click();
  } else {
    if (reason) await modal.getByRole('textbox').first().fill(reason);
    await modal.getByRole('button', { name: /رفض الطلب/ }).click();
  }
  await expect(adminPage.getByText(phone, { exact: false })).toHaveCount(0, { timeout: 20_000 });
}
