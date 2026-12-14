// Course creation and submission: TR-CRS-001, 009, 022, 023, 024, 025, 059, 060, 062.
//
// Everything runs on disposable trainer A. Tests that submit a course carry @modifies-staging (the final "إضافة الكورس"
// creates a course). The wizard before the final submit is client-side only. Success of a submit is judged by the course
// appearing in the list with the status badge "قيد المراجعة" (verified badge), because what the app shows right after the
// submit was never observed. Titles are unique per run, so no course is reused.
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import {
  createCourse, uniqueTitle, reachStep3, fillLecture, expectCourseListed, listedStatus, countCoursesByTitle,
  openStep1, fillStep1, toStep2, fillStep2, waitForCourseSaved,
} from '../../../flows/trainer/courses/courseCreate.flow.js';
import { openCourse } from '../../../flows/trainer/trainerContent.flow.js';
import { openLecturesTab, lectureCounter, lectureRow, addLectureFromDetail } from '../../../flows/trainer/courses/courseManage.flow.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';

test.describe('Course creation and submission (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('TR-CRS-001 | Verify creating a course with valid data', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Lecture one' }] });
    // The course is created successfully: it is listed.
    await expectCourseListed(page, env.baseUrl, title);
  });

  test('TR-CRS-009 | Verify trimming leading and trailing spaces', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // The saved title has no leading or trailing spaces: the edit form of the saved course holds the trimmed title.
    const trimmed = uniqueTitle('First Course');
    await createCourse(page, env.baseUrl, { title: `  ${trimmed}  `, lectures: [{ title: 'Lecture one' }] });
    await openCourse(page, env.baseUrl, trimmed);
    await page.getByRole('button', { name: 'تعديل الكورس' }).click();
    const editTitle = page.getByRole('dialog', { name: /تعديل كورس/ }).getByRole('textbox', { name: 'عنوان الكورس' });
    await expect(editTitle).toHaveValue(trimmed);
    await page.getByRole('dialog', { name: /تعديل كورس/ }).getByRole('button', { name: 'إغلاق' }).click();
  });

  test('TR-CRS-022 | Verify submitting a course with at least one lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Lecture one' }] });
    await expectCourseListed(page, env.baseUrl, title);
    // The course is created and sent for admin review.
    expect(await listedStatus(page, title)).toBe('قيد المراجعة');
  });

  test('TR-CRS-023 | Verify preventing submission without lectures', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { step3, course } = await reachStep3(page, env.baseUrl, {});
    // No lecture is added: the final submit is attempted and must not create the course.
    await step3.submit();
    expect(await step3.stillOpen(), 'The wizard must stay open without a lecture').toBe(true);
    await step3.close.click();
    await expectCourseListed(page, env.baseUrl, course.title, { present: false });
  });

  test('TR-CRS-024 | Verify submitting fewer lectures than declared count', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the declared-count policy is not defined (CONFLICTS A-07, Q-BA-19). Implemented from the
    // sheet: declared 3, one lecture added, the course is submitted and keeps the declared count of 3 (the lectures
    // heading of a saved course shows "shown/declared", for example "1/3").
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Declared three'), declaredLectures: '3', lectures: [{ title: 'Lecture one' }],
    });
    await expectCourseListed(page, env.baseUrl, title);
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    // The counter loads after the heading (seen live: "0/3" first, then "1/3"), so poll until it settles.
    await expect.poll(() => lectureCounter(page), { timeout: 20_000 }).toEqual({ shown: 1, declared: 3 });
  });

  test('TR-CRS-025 | Verify preventing lectures exceeding declared count', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the declared-count policy is not defined (CONFLICTS A-07, Q-BA-19). Implemented from the
    // sheet: declared 3, three lectures added, a fourth cannot be added. The wizard has one lecture form (verified live),
    // so the first lecture is added in the wizard and the others from the saved course ("إضافة محاضرة جديدة").
    test.setTimeout(300_000); // one course save plus two lecture uploads
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Declared three'), declaredLectures: '3', lectures: [{ title: 'Lecture 1' }],
    });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    for (const n of [2, 3]) {
      await addLectureFromDetail(page, { title: `Lecture ${n}`, video: trainerFiles.video });
      await expect(lectureRow(page, `Lecture ${n}`).first()).toBeVisible({ timeout: 60_000 });
    }
    await expect.poll(() => lectureCounter(page), { timeout: 20_000 }).toEqual({ shown: 3, declared: 3 });
    const add = page.getByRole('button', { name: 'إضافة محاضرة جديدة' });
    const blocked = (await add.count()) === 0 || (await add.isDisabled());
    if (!blocked) {
      await add.click();
      await expect(page.getByRole('dialog'), 'A fourth lecture form must not open').toHaveCount(0);
    }
  });

  test('TR-CRS-059 | Verify course data persistence when navigating between steps', async ({ disposableTrainerAPage: page }) => {
    // Previously entered information remains intact after going back and forward between steps. Client-side only.
    const title = uniqueTitle('Persistence');
    const step1 = await openStep1(page, env.baseUrl);
    await fillStep1(step1, { title, description: 'Persistence description.' });
    const step2 = await toStep2(page, step1);
    await fillStep2(page, step2, { declaredLectures: '2', duration: '10', price: '150', requirements: 'Requirement text' });
    await step2.previous.click();
    await step1.expectOnStep1();
    await expect(step1.title).toHaveValue(title);
    await expect(step1.description).toHaveValue('Persistence description.');
    await step1.clickNext();
    await step2.expectOpened();
    await expect(step2.lectureCount).toHaveValue('2');
    await expect(step2.totalDuration).toHaveValue('10');
    await expect(step2.price).toHaveValue('150');
    await expect(step2.requirements).toHaveValue('Requirement text');
  });

  test('TR-CRS-060 | Verify handling browser refresh during course creation', async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: "the confirmed draft-saving behavior" is not confirmed (Q-PR-09). Implemented: after a
    // refresh in the middle of creation no course is created by accident, and the courses page loads normally.
    const title = uniqueTitle('Refresh');
    const step1 = await openStep1(page, env.baseUrl);
    await fillStep1(step1, { title });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'كورساتي', exact: true })).toBeVisible({ timeout: 20_000 });
    await expectCourseListed(page, env.baseUrl, title, { present: false });
  });

  test('TR-CRS-062 | Verify preventing duplicate course submission', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { step3, course } = await reachStep3(page, env.baseUrl, {});
    await fillLecture(step3, { title: 'Lecture one' });
    // Submit is clicked twice at once: only one course is created.
    // The save runs after the dialog closes (video upload first), so wait for it, then give a duplicate request time to appear.
    let saves = 0;
    page.on('response', (r) => { if (r.request().method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname)) saves += 1; });
    const saved = waitForCourseSaved(page);
    await step3.submitButton.dblclick();
    await expect(step3.dialog).toBeHidden({ timeout: 120_000 });
    await saved;
    await page.waitForTimeout(4000);
    expect(saves, 'Only one create request is sent').toBe(1);
    expect(await countCoursesByTitle(page, env.baseUrl, course.title)).toBe(1);
  });
});
