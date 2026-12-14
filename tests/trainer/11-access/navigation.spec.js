// Website navigation and access: TR-NAV-001 … TR-NAV-008.
//
// Read-only, on the primary trainer's saved session. Every route and heading below was seen on staging (inspection
// records and the data-trainer map). Sidebar items are BUTTONS, not links (INSP-CRS); only Settings contains anchors.
// BA CONFIRMATION NEEDED: the handling of an unavailable page and of a restricted page is not defined (Q-PR-13,
// Q-RP-05); the cases that depend on it say so.
import { test, expect, requireApprovedTrainer } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { TrainerSidebar } from '../../../pages/trainer/components/TrainerSidebar.js';

const ROUTES = [
  { path: '/ar/trainer/courses', heading: 'كورساتي' },
  { path: '/ar/trainer/consulting', heading: 'الاستشارات' },
  { path: '/ar/trainer/consulting-appointments', heading: 'مواعيد الاستشارات' },
  { path: '/ar/trainer/content-management-requests', heading: 'طلبات إدارة المحتوى' },
  { path: '/ar/trainer/settings', heading: 'الإعدادات' },
  { path: '/ar/trainer/wallet', heading: 'المحفظة' },
  { path: '/ar/trainer/wallet/transactions', heading: 'سجل العمليات' },
  { path: '/ar/trainer/bank-accounts', heading: 'الحسابات البنكية' },
  { path: '/ar/trainer/profile', heading: 'الملف الشخصي' },
  { path: '/ar/trainer/notifications', heading: 'الإشعارات' },
];

const API = /twenty\.namiprotoflio\.com\/api\//;

test.describe('Navigation and access (read-only)', () => {
  requireApprovedTrainer(test);

  test('TR-NAV-001 | Verify main navigation', async ({ approvedTrainerPage: page }) => {
    const sidebar = new TrainerSidebar(page);
    await page.goto(`${env.baseUrl}/ar/trainer`);
    for (const [item, url] of [
      [sidebar.courses, /\/ar\/trainer\/courses$/],
      [sidebar.consultations, /\/ar\/trainer\/consulting$/],
      [sidebar.consultationSchedule, /\/ar\/trainer\/consulting-appointments$/],
      [sidebar.contentRequests, /\/ar\/trainer\/content-management-requests$/],
      [sidebar.settings, /\/ar\/trainer\/settings$/],
      [sidebar.home, /\/ar\/trainer$/],
    ]) {
      // Each navigation item opens the correct website section.
      await item.click();
      await expect(page).toHaveURL(url);
    }
  });

  test('TR-NAV-002 | Verify direct page access', async ({ approvedTrainerPage: page }) => {
    for (const { path, heading } of ROUTES) {
      await page.goto(`${env.baseUrl}${path}`);
      // The correct page loads with its expected content.
      await expect(page.getByRole('heading', { name: heading, level: 1 }), path).toBeVisible({ timeout: 25_000 });
    }
    await page.goto(`${env.baseUrl}/ar/trainer/messages`);
    await expect(page.getByRole('button', { name: /فتح المحادثة مع/ }).first()).toBeVisible({ timeout: 25_000 });
  });

  test('TR-NAV-003 | Verify unavailable page access', async ({ approvedTrainerPage: page }) => {
    // Pending Decision: the unavailable-page design is not defined (Q-PR-13). The inspection saw HTTP 200 and an empty
    // page for unknown routes, so this is expected to expose a gap: an unavailable-page message must be shown.
    await page.goto(`${env.baseUrl}/ar/trainer/this-page-does-not-exist-xyz`);
    await page.waitForTimeout(3000);
    await expect(page.getByText(/غير موجود|غير متاح|404|Not Found/i).first()).toBeVisible();
  });

  test('TR-NAV-004 | Verify unauthorized page access', async ({ approvedTrainerPage: page }) => {
    // Pending Decision: the restricted-page handling is not defined (Q-RP-05). Implemented: a trainer opening the
    // student area is not shown the student dashboard.
    await page.goto(`${env.baseUrl}/ar/student`);
    await page.waitForTimeout(4000);
    await expect(page.getByRole('button', { name: 'اشتراكاتي', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'حقيبتي', exact: true })).toHaveCount(0);
  });

  test('TR-NAV-005 | Verify navigation after refresh', async ({ approvedTrainerPage: page }) => {
    for (const { path, heading } of ROUTES.slice(0, 4)) {
      await page.goto(`${env.baseUrl}${path}`);
      await page.reload();
      // The correct page remains accessible and its content loads.
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible({ timeout: 25_000 });
    }
  });

  test('TR-NAV-006 | Verify navigation links', async ({ approvedTrainerPage: page }) => {
    const links = [
      [/^الحساب الشخصي/, /\/ar\/trainer\/profile$/],
      [/^المحفظة/, /\/ar\/trainer\/wallet$/],
      [/^الحسابات البنكية/, /\/ar\/trainer\/bank-accounts$/],
      [/^تواصل معنا/, /\/ar\/trainer\/contact-us$/],
      [/^الأسئلة الشائعة/, /\/ar\/trainer\/faq$/],
      [/^سياسة الخصوصية/, /\/ar\/trainer\/privacy-policy$/],
      [/^الشروط والأحكام/, /\/ar\/trainer\/terms$/],
    ];
    for (const [name, url] of links) {
      await page.goto(`${env.baseUrl}/ar/trainer/settings`);
      await page.getByRole('link', { name }).click();
      // Links navigate to their correct destinations without a broken route.
      await expect(page).toHaveURL(url);
      await expect(page.locator('main')).not.toHaveText(/^\s*$/, { timeout: 20_000 });
    }
  });

  test('TR-NAV-007 | Verify browser back and forward', async ({ approvedTrainerPage: page }) => {
    const sidebar = new TrainerSidebar(page);
    await page.goto(`${env.baseUrl}/ar/trainer`);
    await sidebar.courses.click();
    await expect(page).toHaveURL(/\/courses$/);
    await sidebar.consultations.click();
    await expect(page).toHaveURL(/\/consulting$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/courses$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/consulting$/);
    // History works without leaving the session: no redirect to the login page.
    await expect(page).not.toHaveURL(/\/ar\/login/);
  });

  test('TR-NAV-008 | Verify page loading and error handling', async ({ approvedTrainerPage: page }) => {
    // Pending Decision: loading and error states are not designed (Q-PR-13); network interception on staging needs
    // approval (Q-AR-02). Implemented: with the API blocked, the page frame stays usable and shows no broken content.
    await page.route(API, (route) => route.abort());
    await page.goto(`${env.baseUrl}/ar/trainer/wallet`);
    await expect(page.getByRole('button', { name: 'الرئيسية', exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('body')).not.toContainText(/undefined|NaN|\[object Object\]/);
  });
});
