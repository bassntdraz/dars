// Course lifecycle, published-course management, and cross-role cases:
// TR-CRS-026 to 030, 045 to 058, 063, 064.
//
// Accounts: disposable trainer A for everything that changes data (@modifies-staging); the data trainer and the second
// trainer for read-only checks; a student (and a second graduate for "new student" cases); the admin, who is NOT
// available yet (Q-RP-01): admin steps use flows/adminDecision.flow.js (PROVISIONAL, unverified selectors) and the
// tests skip with a reason until the admin account exists. Published, Hidden, and Rejected courses on disposable trainer
// A are named by the DATA_* variables in data.js. Open business rules are marked BA CONFIRMATION NEEDED.
// PROVISIONAL (never opened): the hide and republish buttons, the delete-confirmation dialog, the student catalog and
// subscription screens, and where a rejection reason is shown.
import { test, expect, requireRole, hasRoleSession, roleSessionPath } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import {
  createCourse, uniqueTitle, expectCourseListed, studentSeesCourse, countCoursesByTitle,
} from '../../../flows/trainer/courses/courseCreate.flow.js';
import { openCourse, currentItemId } from '../../../flows/trainer/trainerContent.flow.js';
import {
  editCourse, deleteCourse, requestHide, requestRepublish, openLecturesTab, lectureCounter, addLectureFromDetail, lectureRow,
  contentRequestsText,
} from '../../../flows/trainer/courses/courseManage.flow.js';
import { decideContentRequest } from '../../../flows/admin/adminDecision.flow.js';
import { openSubscribedCourse } from '../../../flows/student/ratings/studentRating.flow.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';
import { crs, cm, needs } from '../../../test-data/trainer/courses.records.js';
import { adminDecision, verifyPhase, stash, recall } from '../../../flows/admin/cmPhase.flow.js';

const REASON = 'Automation rejection reason';
const mentions = (text, title) => text.split(title).length - 1;

test.describe('Pending course visibility (data trainer and a student, read-only)', () => {
  requireRole(test, ['dataTrainer', 'student'], 'ST-01');

  test('TR-CRS-026 | Verify course visibility while Pending', async ({ dataTrainerPage: trainer, studentPage: student }) => {
    needs(test, crs.pendingCourseOnDataTrainer, 'D-01', 'DATA_PENDING_COURSE_TITLE, the data trainer\'s Pending course');
    // The course appears as Pending for the trainer (verified badge "قيد المراجعة") ...
    await expectCourseListed(trainer, env.baseUrl, crs.pendingCourseOnDataTrainer, { tab: 'قيد المراجعة' });
    // ... and is not available to new students. PROVISIONAL student catalog.
    expect(await studentSeesCourse(student, env.baseUrl, crs.pendingCourseOnDataTrainer, { expectAbsent: true })).toBe(false);
  });
});

test.describe('Admin review of a new course (disposable trainer A, admin, student)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ADM-01, ST-01');

  test('TR-CRS-027 | Verify course publication after admin approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, browser }) => {
    // With an admin session the admin step runs here. Without one, the owner approves a prepared course
    // (DATA_PUBLISHED_COURSE_TITLE) and the checks below run from that state.
    let title;
    if (hasRoleSession('admin')) {
      ({ title } = await createCourse(trainer, env.baseUrl, { lectures: [{ title: 'Lecture one' }] }));
      const adminContext = await browser.newContext({ storageState: roleSessionPath('admin') });
      await decideContentRequest(await adminContext.newPage(), env.baseUrl, { title, decision: 'approve' });
      await adminContext.close();
    } else {
      needs(test, crs.publishedCourse, 'ADM-01', 'DATA_PUBLISHED_COURSE_TITLE, a course of disposable trainer A that an admin approved');
      title = crs.publishedCourse;
    }
    // The course becomes Published and is available to eligible students.
    await expectCourseListed(trainer, env.baseUrl, title, { tab: 'منشورة' });
    expect(await studentSeesCourse(student, env.baseUrl, title)).toBe(true);
  });
});

test.describe('Admin rejection of a new course (disposable trainer A, admin)', () => {
  requireRole(test, 'disposableTrainerA', 'ADM-01');

  test('TR-CRS-028 | Verify rejected course behavior', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, browser }) => {
    // With an admin session the admin step runs here. Without one, the owner rejects a prepared course
    // (DATA_REJECTED_COURSE_TITLE) with the reason DATA_REJECTION_REASON, and the checks below run from that state.
    let title;
    let reason = REASON;
    if (hasRoleSession('admin')) {
      ({ title } = await createCourse(trainer, env.baseUrl, { lectures: [{ title: 'Lecture one' }] }));
      const adminContext = await browser.newContext({ storageState: roleSessionPath('admin') });
      await decideContentRequest(await adminContext.newPage(), env.baseUrl, { title, decision: 'reject', reason });
      await adminContext.close();
    } else {
      needs(test, crs.rejectedCourse, 'ADM-01', 'DATA_REJECTED_COURSE_TITLE, a course of disposable trainer A that an admin rejected');
      title = crs.rejectedCourse;
      reason = process.env.DATA_REJECTION_REASON || REASON;
    }
    // The course appears under Rejected with the admin rejection reason. PROVISIONAL: where the reason is shown.
    await expectCourseListed(trainer, env.baseUrl, title, { tab: 'مرفوض' });
    await openCourse(trainer, env.baseUrl, title, { tab: 'مرفوض' });
    await expect(trainer.getByText(reason, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
  });
});

test.describe('Rejected course (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'ADM-01');

  test('TR-CRS-029 | Verify editing a rejected course', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet lets the trainer edit a Rejected course with no admin request; the documents say
    // course changes are admin requests (CONFLICTS A-03, Q-BA-18). The sheet's expectation is asserted. Needs a Rejected
    // course (an admin must reject it).
    needs(test, crs.rejectedCourse, 'ADM-01', 'DATA_REJECTED_COURSE_TITLE, a Rejected course of disposable trainer A');
    const edited = `${crs.rejectedCourse} edited`;
    await openCourse(page, env.baseUrl, crs.rejectedCourse, { tab: 'مرفوض' });
    await editCourse(page, { title: edited });
    // Verified live (2026-11-15): the edit is saved at once and the course is resubmitted, so it leaves the Rejected tab
    // and shows as "قيد المراجعة". The sheet only requires that the change is saved with no content-change request.
    await expectCourseListed(page, env.baseUrl, edited, { tab: 'الكل' });
    expect(await contentRequestsText(page, env.baseUrl), 'No content-change request is created').not.toContain(crs.rejectedCourse);
  });

  test('TR-CRS-030 | Verify deleting a rejected course', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: CONFLICTS A-03 (Q-BA-18). The sheet's expectation: deleted without admin approval.
    needs(test, crs.rejectedCourse, 'ADM-01', 'DATA_REJECTED_COURSE_TITLE, a Rejected course of disposable trainer A');
    // TR-CRS-029 renames the same course (adds " edited"), so find it under either title.
    const edited = `${crs.rejectedCourse} edited`;
    const target = (await countCoursesByTitle(page, env.baseUrl, edited, 'مرفوض')) > 0 ? edited : crs.rejectedCourse;
    await openCourse(page, env.baseUrl, target, { tab: 'مرفوض' });
    await deleteCourse(page);
    await expectCourseListed(page, env.baseUrl, target, { tab: 'الكل', present: false });
  });
});

test.describe('Published course management (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'C-03a');

  const published = () => needs(test, crs.publishedCourse, 'C-03a', 'DATA_PUBLISHED_COURSE_TITLE, a Published course of disposable trainer A');

  test('TR-CRS-045 | Verify requesting modification of a Published course', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    needs(test, cm.edit, 'C-03a', 'the dedicated Content Management course for this case');
    await openCourse(page, env.baseUrl, cm.edit, { tab: 'منشورة' });
    const before = await page.locator('main').innerText();
    await editCourse(page, { description: `Automation edit ${Date.now() % 100000}` });
    // The modification is Pending admin approval and the published data stays unchanged.
    await page.goto(page.url());
    expect(await page.locator('main').innerText()).toBe(before);
    expect(await contentRequestsText(page, env.baseUrl)).toContain(cm.edit);
  });

  test('TR-CRS-046 | Verify increasing declared lecture count', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the declared-count policy is not defined (CONFLICTS A-07, Q-BA-19).
    needs(test, cm.countSmall, 'C-03a', 'the dedicated Content Management course for this case');
    await openCourse(page, env.baseUrl, cm.countSmall, { tab: 'منشورة' });
    await openLecturesTab(page);
    const before = await lectureCounter(page);
    await editCourse(page, { declaredLectures: String(before.declared + 2) });
    // The new lecture count needs admin approval: the request exists and the live declared count is unchanged.
    expect(await contentRequestsText(page, env.baseUrl)).toContain(cm.countSmall);
    await openCourse(page, env.baseUrl, cm.countSmall, { tab: 'منشورة' });
    await openLecturesTab(page);
    expect((await lectureCounter(page)).declared).toBe(before.declared);
  });

  test('TR-CRS-048 | Verify preventing additional lectures before count approval', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: CONFLICTS A-07 (Q-BA-19). A count increase is pending; adding lectures beyond the currently
    // approved count must be blocked.
    needs(test, cm.full, 'C-03a', 'the dedicated Content Management course for this case');
    await openCourse(page, env.baseUrl, cm.full, { tab: 'منشورة' });
    await openLecturesTab(page);
    const { shown, declared } = await lectureCounter(page);
    await editCourse(page, { declaredLectures: String(declared + 2) });
    await openCourse(page, env.baseUrl, cm.full, { tab: 'منشورة' });
    await openLecturesTab(page);
    for (let i = shown; i < declared; i++) await addLectureFromDetail(page, { title: uniqueTitle('Within count'), video: trainerFiles.video });
    // The approved count is reached: one more lecture is not allowed.
    const add = page.getByRole('button', { name: 'إضافة محاضرة جديدة' });
    if ((await add.count()) && !(await add.isDisabled())) {
      await add.click();
      await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 5000 });
    }
  });

  test('TR-CRS-050 | Verify requesting to hide a Published course', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    needs(test, cm.hide, 'C-03a', 'the dedicated Content Management course for this case');
    await openCourse(page, env.baseUrl, cm.hide, { tab: 'منشورة' });
    await requestHide(page);
    // The course remains published until admin approval, and a request exists. PROVISIONAL: the hide button.
    await expectCourseListed(page, env.baseUrl, cm.hide, { tab: 'منشورة' });
    expect(await contentRequestsText(page, env.baseUrl)).toContain(cm.hide);
  });

  test('TR-CRS-054 | Verify requesting to republish a Hidden course', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    needs(test, crs.hiddenCourse, 'C-06', 'DATA_HIDDEN_COURSE_TITLE, a Hidden course of disposable trainer A');
    await openCourse(page, env.baseUrl, crs.hiddenCourse, { tab: 'مخفي' });
    await requestRepublish(page);
    // The course remains Hidden until admin approval, and a request exists. PROVISIONAL: the republish button.
    await expectCourseListed(page, env.baseUrl, crs.hiddenCourse, { tab: 'مخفي' });
    expect(await contentRequestsText(page, env.baseUrl)).toContain(crs.hiddenCourse);
  });

  test('TR-CRS-056 | Verify preventing deletion of a course with subscribers', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    needs(test, crs.courseWithSubscribers, 'ST-01', 'DATA_COURSE_WITH_SUBSCRIBERS_TITLE, a course with a subscribed student');
    await openCourse(page, env.baseUrl, crs.courseWithSubscribers);
    // Verified live (2026-11-15): a Published course page offers "تعديل الكورس" and "إخفاء" but no "حذف الكورس".
    await expect(page.getByRole('button', { name: 'تعديل الكورس' })).toBeVisible({ timeout: 20_000 });
    const deleteOffered = (await page.getByRole('button', { name: 'حذف الكورس' }).count()) > 0;
    test.info().annotations.push({ type: 'observation', description: `Delete control offered on a published course with a subscriber: ${deleteOffered}` });
    if (deleteOffered) await deleteCourse(page);
    // The course cannot be deleted while subscribers exist: no delete control is offered, or it is still listed afterwards.
    await expectCourseListed(page, env.baseUrl, crs.courseWithSubscribers);
  });

  test('TR-CRS-057 | Verify deleting a course without subscribers', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: "according to its current status and deletion permissions" does not say which statuses may
    // be deleted (Q-BA-17). Implemented with a Pending course that has no subscribers.
    const { title } = await createCourse(page, env.baseUrl, { title: uniqueTitle('Delete me'), lectures: [{ title: 'Lecture one' }] });
    await openCourse(page, env.baseUrl, title);
    await deleteCourse(page);
    await expectCourseListed(page, env.baseUrl, title, { present: false });
  });

  test('TR-CRS-063 | Verify handling multiple pending content requests', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: "request conflict rules" are not defined (Q-BA-22). Implemented: after an edit request and
    // then a hide request on the same course, no duplicate or conflicting request exists (at most one entry for it).
    needs(test, cm.edit, 'C-03a', 'the dedicated Content Management course for this case');
    await openCourse(page, env.baseUrl, cm.edit, { tab: 'منشورة' });
    await editCourse(page, { description: `Conflict edit ${Date.now() % 100000}` });
    await openCourse(page, env.baseUrl, cm.edit, { tab: 'منشورة' });
    await requestHide(page).catch(() => {});
    expect(mentions(await contentRequestsText(page, env.baseUrl), cm.edit)).toBeLessThanOrEqual(1);
  });
});

test.describe('Published course with an admin decision (disposable trainer A)', () => {
  // The admin step runs inside the test when an admin session exists. Otherwise the owner decides by hand and the case runs
  // in two phases (see flows/cmPhase.flow.js): the request phase stops at the admin step, the verify phase (CM_PHASE=verify) checks the result.
  requireRole(test, ['disposableTrainerA'], 'C-03a');

  test('TR-CRS-047 | Verify adding additional lectures after count approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, browser }) => {
    // BA CONFIRMATION NEEDED: CONFLICTS A-07 (Q-BA-19). The count is raised by two, the admin approves, and two lectures
    // are added within the new count.
    test.setTimeout(300_000); // two lecture uploads
    needs(test, cm.count, 'C-03a', 'DATA_CM_COUNT_COURSE, a Published course of disposable trainer A');
    await openCourse(page, env.baseUrl, cm.count, { tab: 'منشورة' });
    await openLecturesTab(page);
    let before;
    if (verifyPhase()) {
      before = recall('047-before');
    } else {
      await expect.poll(async () => (await lectureCounter(page)).declared, { timeout: 20_000 }).toBeGreaterThan(0);
      before = await lectureCounter(page);
      stash('047-before', before);
      await editCourse(page, { declaredLectures: String(before.declared + 2) });
    }
    await adminDecision(test, browser, { title: cm.count, decision: 'approve' });
    await openCourse(page, env.baseUrl, cm.count, { tab: 'منشورة' });
    await openLecturesTab(page);
    await expect.poll(async () => (await lectureCounter(page)).declared, { timeout: 20_000 }).toBe(before.declared + 2);
    // Two lectures must be added within the approved count. A run that was interrupted may already have added one, so add only
    // what is still missing. Each lecture is awaited in the list before the next one: seen twice (2026-11-15/16) that the add
    // dialog stays open, with no message, when a second lecture is submitted while the first is still uploading.
    const current = await lectureCounter(page);
    const missing = before.shown + 2 - current.shown;
    for (let i = 0; i < missing; i += 1) {
      const lectureTitle = uniqueTitle('Approved extra');
      await addLectureFromDetail(page, { title: lectureTitle, video: trainerFiles.video });
      await expect(lectureRow(page, lectureTitle).first()).toBeVisible({ timeout: 120_000 });
    }
    await expect.poll(async () => (await lectureCounter(page)).shown, { timeout: 30_000 }).toBe(before.shown + 2);
  });

  test('TR-CRS-049 | Verify admin rejection of published course modification', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page, browser }) => {
    needs(test, cm.reject, 'C-03a', 'DATA_CM_REJECT_COURSE, a Published course of disposable trainer A');
    await openCourse(page, env.baseUrl, cm.reject, { tab: 'منشورة' });
    let before;
    if (verifyPhase()) {
      before = recall('049-before');
    } else {
      await expect(page.getByRole('button', { name: 'تعديل الكورس' })).toBeVisible({ timeout: 20_000 });
      before = await page.locator('main').innerText();
      stash('049-before', before);
      await editCourse(page, { description: `Rejected edit ${Date.now() % 100000}` });
    }
    const reason = process.env.DATA_REJECTION_REASON || REASON;
    await adminDecision(test, browser, { title: cm.reject, decision: 'reject', reason });
    // The original published data is unchanged and the rejection reason is available.
    await openCourse(page, env.baseUrl, cm.reject, { tab: 'منشورة' });
    await expect(page.getByRole('button', { name: 'تعديل الكورس' })).toBeVisible({ timeout: 20_000 });
    expect(await page.locator('main').innerText()).toBe(before);
    expect(await contentRequestsText(page, env.baseUrl)).toContain(reason);
  });
});

test.describe('Hide and republish with an admin decision and a student (disposable trainer A)', () => {
  requireRole(test, ['disposableTrainerA', 'student'], 'ST-01, C-03a');

  test('TR-CRS-051 | Verify course visibility after admin approves hiding', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, browser }) => {
    // The hide request of this course is created by TR-CRS-050 and approved by the admin; this case checks the result.
    needs(test, cm.hide, 'C-03a', 'DATA_CM_HIDE_COURSE, the course whose hide request TR-CRS-050 created');
    if (hasRoleSession('admin')) {
      await openCourse(trainer, env.baseUrl, cm.hide, { tab: 'منشورة' });
      await requestHide(trainer);
      await adminDecision(test, browser, { title: cm.hide, decision: 'approve' });
    } else {
      test.skip(!verifyPhase(), `Runs after the admin approves the hide request of "${cm.hide}" created by TR-CRS-050.`);
    }
    // The course moves to the Hidden tab for the trainer and is unavailable to new students.
    await expectCourseListed(trainer, env.baseUrl, cm.hide, { tab: 'مخفي' });
    expect(await studentSeesCourse(student, env.baseUrl, cm.hide, { expectAbsent: true })).toBe(false);
  });

  test('TR-CRS-055 | Verify course visibility after republishing approval', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, browser }) => {
    // The republish request of this course is created by TR-CRS-054 and approved by the admin; this case checks the result.
    needs(test, crs.hiddenCourse, 'C-06', 'DATA_HIDDEN_COURSE_TITLE, the course whose republish request TR-CRS-054 created');
    if (hasRoleSession('admin')) {
      await openCourse(trainer, env.baseUrl, crs.hiddenCourse, { tab: 'مخفي' });
      await requestRepublish(trainer);
      await adminDecision(test, browser, { title: crs.hiddenCourse, decision: 'approve' });
    } else {
      test.skip(!verifyPhase(), `Runs after the admin approves the republish request of "${crs.hiddenCourse}" created by TR-CRS-054.`);
    }
    // The course becomes Published and available to new students.
    await expectCourseListed(trainer, env.baseUrl, crs.hiddenCourse, { tab: 'منشورة' });
    expect(await studentSeesCourse(student, env.baseUrl, crs.hiddenCourse)).toBe(true);
  });

  test('TR-CRS-064 | Verify existing course data after admin-approved modification', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: trainer, studentPage: student, browser }) => {
    // BA CONFIRMATION NEEDED: "the defined subscriber visibility rules" are not defined (Q-BA-16). Implemented: after the
    // admin approves a title change, both the subscribed student and the trainer see the approved version.
    needs(test, crs.courseWithSubscribers, 'ST-01', 'DATA_COURSE_WITH_SUBSCRIBERS_TITLE, a course with a subscribed student');
    const updated = `${crs.courseWithSubscribers} v2`;
    if (!verifyPhase()) {
      await openCourse(trainer, env.baseUrl, crs.courseWithSubscribers);
      await expect(trainer.getByRole('button', { name: 'تعديل الكورس' })).toBeVisible({ timeout: 20_000 });
      await editCourse(trainer, { title: updated });
    }
    await adminDecision(test, browser, { title: crs.courseWithSubscribers, decision: 'approve' });
    await expectCourseListed(trainer, env.baseUrl, updated);
    await openSubscribedCourse(student, env.baseUrl, updated);
    await expect(student.getByText(updated, { exact: false }).first()).toBeVisible();
  });
});

test.describe('Hidden course for students (read-only)', () => {
  requireRole(test, 'student', 'ST-01, C-06');

  test('TR-CRS-052 | Verify existing subscribers retain access to hidden course', async ({ studentPage: student }) => {
    // Needs a Hidden course with this student subscribed to it (C-06, ST-01). PROVISIONAL: the subscription screen.
    needs(test, crs.hiddenCourse, 'C-06', 'DATA_HIDDEN_COURSE_TITLE, hidden, with the student subscribed');
    await openSubscribedCourse(student, env.baseUrl, crs.hiddenCourse);
    await expect(student.getByText(crs.hiddenCourse, { exact: false }).first()).toBeVisible();
    await expect(student.getByText(/غير متاح|غير موجود|404/)).toHaveCount(0);
  });
});

test.describe('Hidden course for a new student (read-only)', () => {
  requireRole(test, 'graduateStudent2', 'C-06');

  test('TR-CRS-053 | Verify new students cannot subscribe to hidden course', async ({ graduateStudent2Page: student }) => {
    needs(test, crs.hiddenCourse, 'C-06', 'DATA_HIDDEN_COURSE_TITLE, a Hidden course');
    // The hidden course is unavailable for new subscriptions: a student with no subscription cannot find it.
    expect(await studentSeesCourse(student, env.baseUrl, crs.hiddenCourse, { expectAbsent: true })).toBe(false);
  });
});

test.describe('Course ownership between trainers (read-only)', () => {
  requireRole(test, ['dataTrainer', 'secondTrainer'], 'D-01, SEC-01');

  test("TR-CRS-058 | Verify trainer cannot access another trainer's course management", async ({ dataTrainerPage: owner, secondTrainerPage: other }) => {
    // BA CONFIRMATION NEEDED: how an unauthorized open is handled is not defined (Q-RP-05); only "not shown and not
    // editable" is asserted. The data trainer's Pending course is trainer B; the second trainer is trainer A.
    needs(test, crs.pendingCourseOnDataTrainer, 'D-01', 'DATA_PENDING_COURSE_TITLE');
    await openCourse(owner, env.baseUrl, crs.pendingCourseOnDataTrainer, { tab: 'قيد المراجعة' });
    const id = currentItemId(owner);
    await other.goto(`${env.baseUrl}/ar/trainer/courses/${id}`);
    await other.waitForTimeout(5000);
    await expect(other.getByText(crs.pendingCourseOnDataTrainer, { exact: false })).toHaveCount(0);
    await expect(other.getByRole('button', { name: 'تعديل الكورس' })).toHaveCount(0);
    await expect(other.getByRole('button', { name: 'حذف الكورس' })).toHaveCount(0);
  });
});
