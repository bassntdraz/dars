// Content-management requests: TR-CMR-001 … TR-CMR-028 (Module 7, Part 2).
//
// Built on what was VERIFIED LIVE on 2026-11-16 (see flows/contentRequests.flow.js): the page lists only PENDING requests, a row
// carries the type, the related content, the status and the date (there is no detail screen), and the state of the content comes
// from the API. The requests below were submitted earlier through the real screens (Modules 2 and 3) on DISPOSABLE trainer A; the
// admin acts by hand, so a case that depends on a decision checks the current state and skips with the exact action to take when
// the request is still pending. The expected results are the sheet's, unchanged.
import { test, expect, requireApprovedTrainer, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiSession, readRequests, findRequest, readNotifications, contentState } from '../../../flows/trainer/content/contentRequests.flow.js';
import { fixtureTitle } from '../../../flows/trainer/consultations/consultationFixtures.flow.js';
import { consultationIdFor } from '../../../flows/trainer/trainerContent.flow.js';
import { studentCanSee } from '../../../flows/student/consultations/studentConsultation.flow.js';

const REJECT_REASON = 'Automation rejection reason';
const PENDING_LABEL = 'قيد المراجعة';

// Requests prepared on disposable trainer A (resource ids from the API; titles are unique).
const COURSE_EDIT = { id: 51, text: 'FX Approve Three 105684892' };
const COURSE_EDIT_V2 = { id: 46, text: 'FX Approve One 995404933 v2' };
const COURSE_HIDE = { id: 53, text: 'FX CM Edit 170271116' };
const LECTURE_DELETE = { id: 80, text: 'Lecture B' };

test.describe('Trainer content requests: page and list', () => {
  requireApprovedTrainer(test);

  test('TR-CMR-001 | Verify content requests page access', async ({ approvedTrainerPage: page }) => {
    await page.goto(`${env.baseUrl}/ar/trainer/content-management-requests`);
    // The trainer can access the requests page.
    await expect(page.getByRole('heading', { name: 'طلبات إدارة المحتوى', level: 1 })).toBeVisible({ timeout: 45_000 });
  });

  test('TR-CMR-002 | Verify empty requests state', async ({ approvedTrainerPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    const requests = await readRequests(api);
    test.skip(requests.length > 0, 'This account has requests; the empty state needs an account without any.');
    // An appropriate empty state is displayed.
    await expect(page.getByText('لا توجد طلبات حتى الآن')).toBeVisible({ timeout: 30_000 });
  });
});

test.describe('Trainer content requests: requests of disposable trainer A', () => {
  requireRole(test, 'disposableTrainerA', 'DISPOSABLE-A');

  test('TR-CMR-003 | Verify requests list', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    const requests = await readRequests(api);
    expect(requests.length, 'Trainer A has several submitted requests').toBeGreaterThan(1);
    // All submitted requests are displayed.
    const rows = page.locator('main li');
    await expect(rows.first()).toBeVisible({ timeout: 45_000 });
    await expect(rows).toHaveCount(requests.length);
    for (const request of requests) await expect(page.locator('main li').filter({ hasText: request.title }).first()).toBeVisible();
  });

  test('TR-CMR-004 | Verify request status display', async ({ disposableTrainerAPage: page }) => {
    // The sheet: with Pending, Approved, and Rejected requests, each request shows its correct status. Verified live: only the
    // Pending ones are ever listed (an approved or rejected request leaves the list), so Approved and Rejected never appear.
    const api = await apiSession(page, env.baseUrl);
    const requests = await readRequests(api);
    await expect(page.locator('main li').first()).toBeVisible({ timeout: 45_000 });
    const text = await page.locator('main').innerText();
    expect(requests.length).toBeGreaterThan(0);
    expect(text, 'Pending requests show their status').toContain(PENDING_LABEL);
    expect.soft(text, 'An Approved request is listed with its status').toMatch(/مقبول|تمت الموافقة|موافق/);
    expect.soft(text, 'A Rejected request is listed with its status').toMatch(/مرفوض/);
  });

  test('TR-CMR-005 | Verify request details', async ({ disposableTrainerAPage: page }) => {
    // The request type, the related content, the status and the date are shown (verified live: in the row itself; there is no
    // separate detail screen).
    const api = await apiSession(page, env.baseUrl);
    const request = findRequest(await readRequests(api), COURSE_EDIT.text);
    expect(request, 'The course edit request exists').toBeTruthy();
    const row = page.locator('main li').filter({ hasText: COURSE_EDIT.text }).first();
    await expect(row).toBeVisible({ timeout: 45_000 });
    const text = await row.innerText();
    expect(text).toContain('طلب تعديل كورس');
    expect(text).toContain(COURSE_EDIT.text);
    expect(text).toContain(PENDING_LABEL);
    // The date has invisible direction marks between its parts, so allow any separators.
    expect(text).toMatch(/\d{1,2}\D+\d{1,2}\D+\d{4}/);
  });

  // 006 to 013: the request exists, is of the right type, and is Pending (submitted earlier through the real screens).
  const SUBMITTED = [
    { id: 'TR-CMR-006', name: 'Verify published course edit request', resource: 'course', field: 'course_details', title: /^طلب تعديل كورس/ },
    { id: 'TR-CMR-007', name: 'Verify published course hide request', resource: 'course', field: 'course_visibility', title: /^طلب إخفاء كورس/ },
    { id: 'TR-CMR-009', name: 'Verify published lecture edit request', resource: 'lecture', field: 'course_lecture_details', title: /^طلب تعديل محاضرة/ },
    { id: 'TR-CMR-010', name: 'Verify published lecture deletion request', resource: 'lecture', field: 'course_lecture_delete', title: /^طلب حذف محاضرة/ },
    { id: 'TR-CMR-011', name: 'Verify consultation edit request', resource: 'consultation', field: 'consultation_details', title: /^طلب تعديل استشارة/ },
    { id: 'TR-CMR-012', name: 'Verify consultation hide request', resource: 'consultation', field: 'consultation_visibility', title: /^طلب إخفاء استشارة/ },
    { id: 'TR-CMR-013', name: 'Verify consultation republish request', resource: 'consultation', field: 'consultation_visibility', title: /^طلب إعادة نشر استشارة/ },
  ];
  for (const item of SUBMITTED) {
    test(`${item.id} | ${item.name}`, async ({ disposableTrainerAPage: page }) => {
      const api = await apiSession(page, env.baseUrl);
      const request = (await readRequests(api)).find((r) => r.resource_type === item.resource && item.title.test(r.title) && r.pending_changes.some((c) => c.field === item.field));
      // The request becomes Pending (and is listed).
      expect(request, `A ${item.field} request of a ${item.resource} is listed`).toBeTruthy();
      expect(request.pending_changes.every((c) => c.status === 'pending')).toBe(true);
      await expect(page.locator('main li').filter({ hasText: request.title }).first()).toBeVisible({ timeout: 45_000 });
    });
  }

  test('TR-CMR-008 | Verify published course deletion request', async ({ disposableTrainerAPage: page }) => {
    // "If the option is available": no course of trainer A has a deletion request, and the option was not exercised.
    const api = await apiSession(page, env.baseUrl);
    const state = await contentState(api, 'course', COURSE_EDIT.id);
    test.skip(!state.data.has_delete_request, 'Blocked: no published course has a deletion request; the "delete course" option for a published course was not exercised.');
    expect(findRequest(await readRequests(api), 'حذف كورس')).toBeTruthy();
  });

  test('TR-CMR-014 | Verify course republish request', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    const hidden = await contentState(api, 'course', COURSE_HIDE.id);
    test.skip(!hidden.data.is_hidden, `Blocked: needs a hidden course; approve the hide request of "${COURSE_HIDE.text}" first.`);
    // The course is hidden (the admin approved its hide request). When no republish request exists yet, the trainer requests it
    // from the course page: the hidden course shows the button "إعادة نشر" (verified live), which sends a request.
    if (!findRequest(await readRequests(api), 'إعادة نشر كورس')) {
      await page.goto(`${env.baseUrl}/ar/trainer/courses/${COURSE_HIDE.id}`);
      const button = page.getByRole('button', { name: 'إعادة نشر', exact: true });
      await expect(button).toBeVisible({ timeout: 60_000 });
      const sent = page.waitForResponse((r) => r.request().method() !== 'GET' && /\/api\//.test(r.url()), { timeout: 30_000 });
      await button.click();
      const dialog = page.getByRole('dialog');
      if (await dialog.getByRole('button', { name: 'إعادة نشر', exact: true }).waitFor({ timeout: 5000 }).then(() => true, () => false)) {
        await dialog.getByRole('button', { name: 'إعادة نشر', exact: true }).click();
      }
      expect((await (await sent).json()).code, 'The republish request is accepted').toBe(200);
    }
    // The republish request is submitted for admin approval and the course stays hidden.
    const after = await apiSession(page, env.baseUrl);
    expect(findRequest(await readRequests(after), 'إعادة نشر كورس'), 'A course republish request is listed').toBeTruthy();
    expect((await contentState(after, 'course', COURSE_HIDE.id)).data.is_hidden).toBe(true);
  });

  test('TR-CMR-015 | Verify pending request impact', async ({ disposableTrainerAPage: page }) => {
    // While an edit request is Pending, the original content keeps its current data. Verified live: the course is named
    // "FX Approve One 995404933 v2", and the pending change (opened with ?pendingChange=301) holds the title "...v2.0".
    const api = await apiSession(page, env.baseUrl);
    expect(findRequest(await readRequests(api), COURSE_EDIT_V2.text), 'The edit request is pending').toBeTruthy();
    const course = await contentState(api, 'course', COURSE_EDIT_V2.id);
    expect(course.exists).toBe(true);
    expect(course.data.name).toBe(COURSE_EDIT_V2.text);
    expect(course.data.pending_change, 'The pending change is kept apart from the course data').toBeTruthy();
    await page.goto(`${env.baseUrl}/ar/trainer/courses/${COURSE_EDIT_V2.id}`);
    await expect(page.getByRole('heading', { name: COURSE_EDIT_V2.text, exact: true }).first()).toBeVisible({ timeout: 60_000 });
  });

  test('TR-CMR-021 | Verify approved republish request', async ({ disposableTrainerAPage: page, studentPage: student }) => {
    // The admin approved the republish request of the prepared consultation "RepublishOk" (see TR-CON-042).
    const title = fixtureTitle('RepublishOk');
    const id = consultationIdFor(title);
    test.skip(!title || !id, 'Needs the prepared consultation "RepublishOk" and its recorded id.');
    const api = await apiSession(page, env.baseUrl);
    const state = await contentState(api, 'consultation', id);
    // The content becomes visible again to the trainer and to the beneficiary.
    expect(state.data.is_hidden).toBe(false);
    // Environment check first: the student app can fail to load its page bundle ("Route error: Failed to fetch dynamically
    // imported module"), which makes every student page empty. Then the beneficiary side cannot be checked.
    await student.goto(`${env.baseUrl}/ar/student/professional-guidance`);
    await student.waitForTimeout(8000);
    const broken = /Route error|Failed to fetch dynamically imported module/.test(await student.locator('body').innerText().catch(() => ''));
    test.skip(broken, 'Environment: the student app failed to load its page bundle ("Route error: Failed to fetch dynamically imported module"), so the beneficiary side cannot be checked now.');
    expect(await studentCanSee(student, env.baseUrl, title)).toBe(true);
  });

  test('TR-CMR-024 | Verify request status persistence', async ({ disposableTrainerAPage: page }) => {
    // The sheet: after an admin decision, refreshing the page and opening the same request shows its latest status. Verified live:
    // the request of the consultation "RepublishOk" was approved by the admin and is no longer listed at all.
    const title = fixtureTitle('RepublishOk');
    const api = await apiSession(page, env.baseUrl);
    const state = await contentState(api, 'consultation', consultationIdFor(title));
    test.skip(!state.exists || state.data.has_hidden_request, 'The request has no admin decision yet.');
    const request = findRequest(await readRequests(api), title);
    expect(request, 'The decided request is still listed with its latest status').toBeTruthy();
  });

  test('TR-CMR-025 | Verify request notification', async ({ disposableTrainerAPage: page }) => {
    // The admin approved the request of "RepublishOk": the trainer has the decision notification.
    const title = fixtureTitle('RepublishOk');
    const api = await apiSession(page, env.baseUrl);
    const notification = (await readNotifications(api)).find((n) => n.body.includes(title));
    expect(notification, 'A notification names the decided request').toBeTruthy();
    expect(notification.title).toContain('تمت الموافقة');
  });

  // 016 to 019, 022, 023, 027: the admin decides by hand; each case checks the outcome and skips with the action to take.
  test('TR-CMR-016 | Verify approved edit request', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), COURSE_EDIT.text), `Awaiting admin: APPROVE the edit request of the course "${COURSE_EDIT.text}".`);
    // The approved changes are applied: the request is closed, the course keeps existing, and the trainer is told.
    expect((await contentState(api, 'course', COURSE_EDIT.id)).exists).toBe(true);
    expect((await readNotifications(api)).some((n) => n.body.includes(COURSE_EDIT.text) && /وافق|موافقة/.test(n.title + n.body))).toBe(true);
  });

  test('TR-CMR-017 | Verify rejected edit request', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), COURSE_EDIT_V2.text), `Awaiting admin: REJECT the edit request of the course "${COURSE_EDIT_V2.text}" with the reason "${REJECT_REASON}".`);
    // The original data remains and the request is no longer pending.
    expect((await contentState(api, 'course', COURSE_EDIT_V2.id)).data.name).toBe(COURSE_EDIT_V2.text);
    expect((await readNotifications(api)).some((n) => n.body.includes(COURSE_EDIT_V2.text) && /رفض|مرفوض/.test(n.title + n.body))).toBe(true);
  });

  test('TR-CMR-018 | Verify rejection reason display', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), COURSE_EDIT_V2.text), `Awaiting admin: REJECT the edit request of "${COURSE_EDIT_V2.text}" with the reason "${REJECT_REASON}".`);
    // The rejection reason is displayed to the trainer.
    expect((await readNotifications(api)).some((n) => n.body.includes(REJECT_REASON))).toBe(true);
  });

  test('TR-CMR-019 | Verify approved hide request', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), COURSE_HIDE.text), `Awaiting admin: APPROVE the hide request of the course "${COURSE_HIDE.text}".`);
    // The content is hidden according to the approved request.
    expect((await contentState(api, 'course', COURSE_HIDE.id)).data.is_hidden).toBe(true);
  });

  test('TR-CMR-022 | Verify rejected hide request', async ({ disposableTrainerAPage: page }) => {
    // The hide request of "HideKeep" was approved by mistake (2026-11-16), so this case uses the prepared consultation "Approve",
    // whose new hide request must be rejected by the admin.
    const title = fixtureTitle('Approve');
    const id = consultationIdFor(title);
    test.skip(!id, 'Needs the recorded id of the prepared consultation "Approve".');
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), title), `Awaiting admin: REJECT the hide request of the consultation "${title}".`);
    // The content remains visible and its status is unchanged.
    const state = await contentState(api, 'consultation', id);
    expect(state.data.is_hidden).toBe(false);
    expect(state.data.has_hidden_request).toBe(false);
  });

  test('TR-CMR-023 | Verify rejected republish request', async ({ disposableTrainerAPage: page }) => {
    const title = fixtureTitle('RepublishPending');
    const id = consultationIdFor(title) ?? 85;
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), title), `Awaiting admin: REJECT the republish request of the consultation "${title}".`);
    // The content remains hidden.
    const state = await contentState(api, 'consultation', id);
    expect(state.data.is_hidden).toBe(true);
    expect(state.data.has_hidden_request).toBe(false);
  });

  test('TR-CMR-027 | Verify related content after deletion approval', async ({ disposableTrainerAPage: page }) => {
    const api = await apiSession(page, env.baseUrl);
    test.skip(findRequest(await readRequests(api), LECTURE_DELETE.text + '"'), `Awaiting admin: APPROVE the deletion request of the lecture "${LECTURE_DELETE.text}".`);
    // The content is no longer available.
    expect((await contentState(api, 'lecture', LECTURE_DELETE.id)).exists).toBe(false);
  });
});

test.describe('Trainer content requests: beneficiaries and ownership', () => {
  requireRole(test, 'disposableTrainerA', 'DISPOSABLE-A');

  test('TR-CMR-020 | Verify hidden course availability for existing subscribers', async ({ disposableTrainerAPage: page }) => {
    // The course "FX CM Edit" has one subscriber; the case needs its hide request approved, then a check of what that subscriber
    // can still open. The subscriber's own session is not available, so only the first half is checked here.
    const api = await apiSession(page, env.baseUrl);
    const course = await contentState(api, 'course', COURSE_HIDE.id);
    test.skip(true, `Blocked: needs the hide request of "${COURSE_HIDE.text}" approved (it has ${course.data.subscribers_count} subscriber) and the subscriber's own session to check access.`);
  });

  test('TR-CMR-028 | Verify student impact after approved lecture changes', async ({ disposableTrainerAPage: page }) => {
    test.skip(true, 'Blocked: needs an approved lecture edit on a course with an enrolled beneficiary, and that beneficiary session (none of the lecture edit requests belongs to a course with subscribers).');
  });
});

test.describe('Trainer content requests: ownership (second trainer)', () => {
  requireRole(test, ['disposableTrainerA', 'secondTrainer'], 'DISPOSABLE-A, SEC-01');

  test('TR-CMR-026 | Verify request ownership', async ({ disposableTrainerAPage: owner, secondTrainerPage: other }) => {
    const ownerRequests = await readRequests(await apiSession(owner, env.baseUrl));
    expect(ownerRequests.length, 'Trainer A has requests').toBeGreaterThan(0);
    const otherApi = await apiSession(other, env.baseUrl);
    const otherRequests = await readRequests(otherApi);
    // Trainer B cannot see or access Trainer A's requests.
    const ownerTitles = new Set(ownerRequests.map((r) => r.title));
    expect(otherRequests.some((r) => ownerTitles.has(r.title))).toBe(false);
    await expect(other.locator('main')).not.toContainText(ownerRequests[0].title);
  });
});
