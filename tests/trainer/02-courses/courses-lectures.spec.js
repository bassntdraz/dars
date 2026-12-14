// Course lectures: TR-CRS-031 … TR-CRS-044 and TR-CRS-061.
//
// Everything runs on disposable trainer A. A test that presses the final submit, or that edits or deletes a lecture,
// changes data and carries @modifies-staging. Step 3 (verified) shows no inline validation: a rejected submit leaves the
// wizard open, and an accepted one closes it and lists the course. PROVISIONAL: the lecture menu items, the lecture edit
// and delete dialogs, the add-lecture form on a saved course, and the upload-failure and retry UI (see the flow files).
// TR-CRS-044 and 061 intercept requests: written, but running them on staging needs approval (Q-AR-02).
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';
import { lectureTitleCases } from '../../../test-data/trainer/courses.js';
import {
  createCourse, uniqueTitle, reachStep3, fillLecture, expectCourseListed, fixtureAs, waitForCourseSaved,
} from '../../../flows/trainer/courses/courseCreate.flow.js';
import { openCourse } from '../../../flows/trainer/trainerContent.flow.js';
import {
  openLecturesTab, lectureRow, lectureStatus, editLecture, deleteLecture, addLectureFromDetail, contentRequestsText,
} from '../../../flows/trainer/courses/courseManage.flow.js';
import { crs, cm, needs } from '../../../test-data/trainer/courses.records.js';

/** The video host (Bunny). Blocking it makes a lecture upload fail (approved interception, Q-AR-02). */
const BUNNY_HOST = '**/video.bunnycdn.com/**';

/** Waits until a lecture row appears on the saved course, reloading the lectures tab now and then (the list does not refresh itself). */
async function waitForLectureRow(page, title) {
  for (let i = 0; i < 24; i += 1) {
    if ((await lectureRow(page, title).count()) > 0) return;
    await page.waitForTimeout(5000);
    await page.reload();
    await openLecturesTab(page);
  }
  await expect(lectureRow(page, title).first()).toBeVisible({ timeout: 5000 });
}

/** Aborts every POST whose body mentions the marker (the failing lecture). Returns a function that removes the rule. */
async function failUploadsMentioning(page, marker) {
  const handler = async (route) => {
    const request = route.request();
    const body = request.method() === 'POST' ? (request.postDataBuffer() ?? Buffer.alloc(0)).toString('latin1') : '';
    if (body.includes(marker)) return route.abort();
    return route.continue();
  };
  await page.route('**/*', handler);
  return () => page.unroute('**/*', handler);
}

test.describe('Course lectures (disposable trainer A)', () => {
  requireRole(test, 'disposableTrainerA', 'none');

  test('TR-CRS-031 | Verify lecture title boundary validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Titles of 1, 2, 100 and 101 characters; only 2 to 100 are accepted. Each row is a fresh wizard with a valid video.
    test.setTimeout(360_000); // four wizards, each with a real video upload (about 30 s per row, seen live)
    for (const { length, text, valid } of lectureTitleCases) {
      await test.step(`Lecture title of ${length} characters is ${valid ? 'accepted' : 'rejected'}`, async () => {
        const { step3, course } = await reachStep3(page, env.baseUrl, {});
        await fillLecture(step3, { title: text });
        // An accepted submit saves only after the video upload finishes; wait for it before the next row navigates away.
        const saved = waitForCourseSaved(page, valid ? 180_000 : 60_000).catch(() => null);
        await step3.submit();
        if (valid) {
          await expect.soft(step3.dialog, `${length} characters must be accepted`).toBeHidden({ timeout: 120_000 });
          expect.soft(await saved, `${length} characters: the course must be saved`).not.toBeNull();
        } else {
          const stillOpen = await step3.stillOpen();
          expect.soft(stillOpen, `${length} characters must be rejected`).toBe(true);
          // Pressing close on a dialog that already closed would wait for the whole test timeout, so only press it when open.
          // When the app accepted the title, let its save finish so the list check below sees the real result.
          if (stillOpen) await step3.close.click();
          else await saved;
          await expectCourseListed(page, env.baseUrl, course.title, { present: false });
        }
      });
    }
  });

  test('TR-CRS-032 | Verify mandatory lecture video validation', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A lecture needs a video or a Bunny reference: a title alone, and the Bunny mode with an empty field, are rejected.
    for (const mode of ['no video source', 'empty Bunny field']) {
      await test.step(mode, async () => {
        const { step3, course } = await reachStep3(page, env.baseUrl, {});
        await step3.fillTitle('Lecture without video');
        if (mode === 'empty Bunny field') await step3.bunnyMode.click();
        await step3.submit();
        expect.soft(await step3.stillOpen(), `${mode} must be rejected`).toBe(true);
        await step3.close.click().catch(() => {});
        await expectCourseListed(page, env.baseUrl, course.title, { present: false });
      });
    }
  });

  test('TR-CRS-033 | Verify uploading lecture video', async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: "according to admin-configured limits" has no limits defined and TR-CRS-007 fixes them
    // (CONFLICTS A-06, Q-VR-04). Implemented: a valid MP4 is accepted: its name is shown. Client-side only.
    const { step3 } = await reachStep3(page, env.baseUrl, {});
    await step3.fillTitle('Valid video lecture');
    await step3.attachVideo(trainerFiles.video);
    await expect(step3.dialog.getByText('training-video.mp4')).toBeVisible({ timeout: 60_000 });
  });

  test('TR-CRS-034 | Verify adding lecture using Bunny ID', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // PROVISIONAL: the live field takes a URL ("رابط فيديو Bunny"), not an ID (CONFLICTS A-08, Q-PR-08). Needs a real Bunny
    // Stream playback URL and provider access (Q-API-10).
    needs(test, crs.validBunnyUrl, 'DATA_VALID_BUNNY_URL', 'a valid Bunny Stream playback URL');
    const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Bunny lecture', bunny: crs.validBunnyUrl }] });
    await expectCourseListed(page, env.baseUrl, title);
  });

  test('TR-CRS-035 | Verify invalid Bunny ID handling', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    const { step3, course } = await reachStep3(page, env.baseUrl, {});
    await fillLecture(step3, { title: 'Invalid Bunny lecture', bunny: 'https://example.invalid/not-a-bunny-video' });
    await step3.submit();
    // The invalid reference is rejected and the lecture is not submitted successfully.
    expect(await step3.stillOpen()).toBe(true);
    await step3.close.click().catch(() => {});
    await expectCourseListed(page, env.baseUrl, course.title, { present: false });
  });

  test('TR-CRS-036 | Verify adding optional lecture attachments', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // A lecture can be submitted with or without attachments (PDF and image).
    const attachment = fixtureAs('lecture-attachment.pdf', 'application/pdf', trainerFiles.cv);
    const withAttachment = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('With attachment'), lectures: [{ title: 'Lecture with attachment', attachment }],
    });
    const without = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Without attachment'), lectures: [{ title: 'Lecture without attachment' }],
    });
    await expectCourseListed(page, env.baseUrl, withAttachment.title);
    await expectCourseListed(page, env.baseUrl, without.title);
  });

  test('TR-CRS-037 | Verify newly added lecture review status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Needs a Published course on disposable trainer A (C-03a). PROVISIONAL: the add-lecture form on a saved course.
    // A lecture can only be added while the declared count is above the lectures already present, so this needs a Published
    // course with room (DATA_PUBLISHED_COURSE_WITH_ROOM_TITLE); a full course (1 of 1) shows no add-lecture button.
    const course = crs.publishedCourseWithRoom || crs.publishedCourse;
    needs(test, course, 'C-03a', 'DATA_PUBLISHED_COURSE_WITH_ROOM_TITLE, a Published course of disposable trainer A with a declared lecture count above its lectures');
    await openCourse(page, env.baseUrl, course, { tab: 'منشورة' });
    await openLecturesTab(page);
    const title = uniqueTitle('New lecture');
    await addLectureFromDetail(page, { title, video: trainerFiles.video });
    // The new lecture appears as Pending independently, while the published course remains available.
    await expect(lectureRow(page, title).first()).toBeVisible({ timeout: 30_000 });
    expect(await lectureStatus(page, title)).toBe('قيد المراجعة');
    await expectCourseListed(page, env.baseUrl, course, { tab: 'منشورة' });
  });

  test('TR-CRS-038 | Verify editing a Pending lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: the sheet lets the trainer edit a Pending lecture directly; the documents say lecture
    // changes are admin requests (CONFLICTS A-03, Q-BA-18). The sheet's expectation is asserted: the edit is direct.
    const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Pending lecture' }] });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    await editLecture(page, 'Pending lecture', 'Pending lecture renamed');
    await expect(lectureRow(page, 'Pending lecture renamed').first()).toBeVisible({ timeout: 30_000 });
    expect(await contentRequestsText(page, env.baseUrl), 'No content request is created').not.toContain(title);
  });

  test('TR-CRS-039 | Verify deleting a Pending lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: same open rule as TR-CRS-038 (CONFLICTS A-03, Q-BA-18). The sheet's expectation: direct delete.
    // The wizard has a single lecture form (verified live), so the second lecture is added from the saved course.
    test.setTimeout(240_000);
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Delete pending lecture'), declaredLectures: '2', lectures: [{ title: 'Keep lecture' }],
    });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    await addLectureFromDetail(page, { title: 'Remove lecture', video: trainerFiles.video });
    await expect(lectureRow(page, 'Remove lecture').first()).toBeVisible({ timeout: 60_000 });
    await deleteLecture(page, 'Remove lecture');
    await expect(lectureRow(page, 'Remove lecture')).toHaveCount(0, { timeout: 30_000 });
    expect(await contentRequestsText(page, env.baseUrl)).not.toContain(title);
  });

  test('TR-CRS-040 | Verify editing a Rejected lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture, which an admin must reject first.
    needs(test, crs.rejectedLectureCourse && crs.rejectedLecture, 'ADM-01', 'DATA_REJECTED_LECTURE_COURSE_TITLE and DATA_REJECTED_LECTURE_TITLE');
    await openCourse(page, env.baseUrl, crs.rejectedLectureCourse);
    await openLecturesTab(page);
    await editLecture(page, crs.rejectedLecture, `${crs.rejectedLecture} edited`);
    await expect(lectureRow(page, `${crs.rejectedLecture} edited`).first()).toBeVisible({ timeout: 30_000 });
  });

  test('TR-CRS-041 | Verify deleting a Rejected lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // BA CONFIRMATION NEEDED: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture (admin).
    needs(test, crs.rejectedLectureCourse && crs.rejectedLecture, 'ADM-01', 'DATA_REJECTED_LECTURE_COURSE_TITLE and DATA_REJECTED_LECTURE_TITLE');
    await openCourse(page, env.baseUrl, crs.rejectedLectureCourse);
    await openLecturesTab(page);
    await deleteLecture(page, crs.rejectedLecture);
    await expect(lectureRow(page, crs.rejectedLecture)).toHaveCount(0, { timeout: 30_000 });
  });

  test('TR-CRS-042 | Verify editing a Published lecture', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    needs(test, cm.lecture, 'C-04', 'DATA_CM_LECTURE_COURSE, a Published course of disposable trainer A with the published lectures "Lecture A" and "Lecture B"');
    await openCourse(page, env.baseUrl, cm.lecture, { tab: 'منشورة' });
    await openLecturesTab(page);
    await editLecture(page, 'Lecture A', `${'Lecture A'} change`);
    // The modification is submitted for admin approval; the published lecture stays unchanged until approval.
    await page.reload();
    await openLecturesTab(page);
    await expect(lectureRow(page, 'Lecture A').first()).toBeVisible();
    // Verified live (2026-11-15): the requests page names a lecture request after the lecture, not the course.
    expect(await contentRequestsText(page, env.baseUrl)).toContain('طلب تعديل محاضرة "Lecture A"');
  });

  test('TR-CRS-043 | Verify deleting a Published lecture', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
    needs(test, cm.lecture, 'C-04', 'DATA_CM_LECTURE_COURSE, a Published course of disposable trainer A with the published lectures "Lecture A" and "Lecture B"');
    await openCourse(page, env.baseUrl, cm.lecture, { tab: 'منشورة' });
    await openLecturesTab(page);
    await deleteLecture(page, 'Lecture B');
    // The lecture remains available until the admin approves the deletion request.
    await page.reload();
    await openLecturesTab(page);
    await expect(lectureRow(page, 'Lecture B').first()).toBeVisible();
    // Verified live (2026-11-15): the requests page names a lecture request after the lecture, not the course.
    expect(await contentRequestsText(page, env.baseUrl)).toContain('طلب حذف محاضرة "Lecture B"');
  });

  test('TR-CRS-044 | Verify independent lecture upload status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Approved on 2026-11-15 (Q-AR-02, see docs/test-cases/trainer/APPROVALS.md): browser-side interception of the test's own requests.
    // Verified live: a failed lecture upload closes the dialog and shows a persistent toast "فشل الرفع" with the lecture title and
    // the button "إعادة المحاولة"; no failed row is added to the lectures list. The wizard has one lecture form, so lecture A goes
    // in through the wizard and B and C from the saved course. Only B's upload is blocked (the video host is unreachable).
    test.setTimeout(420_000);
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Independent status'), declaredLectures: '3', lectures: [{ title: 'Lecture A ok' }],
    });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    await page.route(BUNNY_HOST, (route) => route.abort());
    await addLectureFromDetail(page, { title: 'Lecture B failing', video: trainerFiles.video });
    await expect(page.getByText('فشل الرفع').first()).toBeVisible({ timeout: 20_000 });
    await page.unroute(BUNNY_HOST);
    await addLectureFromDetail(page, { title: 'Lecture C ok', video: trainerFiles.video });
    // The list refreshes itself after an upload (seen in TR-CRS-037 and 039); a reload here would also dismiss B's failure toast.
    await expect(lectureRow(page, 'Lecture C ok').first()).toBeVisible({ timeout: 120_000 });
    // The failed lecture stays failed (its toast is still there) while the other lectures keep their successful states.
    await expect(page.getByText('Lecture B failing').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'إعادة المحاولة' })).toBeVisible();
    expect(await lectureStatus(page, 'Lecture A ok')).toBe('قيد المراجعة');
    expect(await lectureStatus(page, 'Lecture C ok')).toBe('قيد المراجعة');
    await expect(lectureRow(page, 'Lecture B failing')).toHaveCount(0);
    test.info().annotations.push({ type: 'observation', description: 'The failed state exists only as a toast; after a reload the failed lecture is not listed anywhere.' });
  });

  test('TR-CRS-061 | Verify retrying a failed lecture upload', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
    // Approved on 2026-11-15 (Q-AR-02, see docs/test-cases/trainer/APPROVALS.md). The toast of a failed upload has the button
    // "إعادة المحاولة" (verified live). Only the failed lecture is retried; the lecture that already uploaded is untouched.
    test.setTimeout(420_000);
    const { title } = await createCourse(page, env.baseUrl, {
      title: uniqueTitle('Retry upload'), declaredLectures: '2', lectures: [{ title: 'Settled lecture' }],
    });
    await openCourse(page, env.baseUrl, title);
    await openLecturesTab(page);
    let uploadStarts = 0;
    page.on('request', (q) => { if (q.method() === 'POST' && /video\.bunnycdn\.com\/library\/\d+\/videos$/.test(q.url())) uploadStarts += 1; });
    await page.route(BUNNY_HOST, (route) => route.abort());
    await addLectureFromDetail(page, { title: 'Retry lecture', video: trainerFiles.video });
    await expect(page.getByText('فشل الرفع').first()).toBeVisible({ timeout: 20_000 });
    const settledBefore = await lectureStatus(page, 'Settled lecture');
    await page.unroute(BUNNY_HOST);
    const startsBefore = uploadStarts;
    await page.getByRole('button', { name: 'إعادة المحاولة' }).click();
    await waitForLectureRow(page, 'Retry lecture');
    expect(await lectureStatus(page, 'Retry lecture')).toBe('قيد المراجعة');
    // The earlier lecture is unchanged and exactly one new upload started (the retry of the failed lecture only).
    expect(await lectureStatus(page, 'Settled lecture')).toBe(settledBefore);
    expect(uploadStarts - startsBefore, 'Only the failed lecture is retried').toBe(1);
  });
});
