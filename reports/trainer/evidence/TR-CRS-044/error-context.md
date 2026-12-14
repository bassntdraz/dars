# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-lectures.spec.js >> Course lectures (disposable trainer A) >> TR-CRS-044 | Verify independent lecture upload status
- Location: tests\trainer\02-courses\courses-lectures.spec.js:216:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Lecture B failing').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Lecture B failing').first() with timeout 5000ms
  - waiting for getByText('Lecture B failing').first()

```

```yaml
- complementary:
  - navigation:
    - button "الرئيسية"
    - button "كورساتي"
    - button "الاستشارات"
    - button "مواعيد الاستشارات"
    - button "طلبات إدارة المحتوى"
  - button "الإعدادات"
  - button "تسجيل الخروج"
  - text: مدرب
- heading "أهلاً، محمد أحمد" [level=1]
- paragraph: مرحباً بك في لوحة تحكم
- searchbox "ابحث عن شيء معين أو مطلوب..."
- button "English"
- button "الوضع الليلي"
- button "الرسائل"
- button "الإشعارات": "19"
- main:
  - button "العودة"
  - heading "Independent status 417113321" [level=1]
  - text: قيد المراجعة
  - button "تعديل الكورس"
  - button "حذف الكورس"
  - text: "المدرب: Test Trainer"
  - paragraph: Automation course description.
  - text: المدة الإجمالية 0 س 5 د المحاضرات 3
  - paragraph: السعر
  - paragraph: 100 ج.م
  - tablist "أقسام تفاصيل الكورس":
    - tab "عن الكورس"
    - tab "المحتوى" [selected]
  - tabpanel "المحتوى":
    - heading "محاضرات الكورس" [level=2]
    - text: 2/3
    - button "Lecture A ok — قيد المراجعة": 01 Lecture A ok
    - button "تعديل Lecture A ok"
    - button "Lecture C ok — قيد المراجعة": 02 Lecture C ok
    - button "تعديل Lecture C ok"
    - button "إضافة محاضرة جديدة"
- status:
  - paragraph: تم الرفع وهو قيد المراجعة
  - paragraph: Lecture C ok
  - button "إغلاق"
- region "Notifications alt+T"
```

# Test source

```ts
  135 |     const course = crs.publishedCourseWithRoom || crs.publishedCourse;
  136 |     needs(test, course, 'C-03a', 'DATA_PUBLISHED_COURSE_WITH_ROOM_TITLE, a Published course of disposable trainer A with a declared lecture count above its lectures');
  137 |     await openCourse(page, env.baseUrl, course, { tab: 'منشورة' });
  138 |     await openLecturesTab(page);
  139 |     const title = uniqueTitle('New lecture');
  140 |     await addLectureFromDetail(page, { title, video: trainerFiles.video });
  141 |     // The new lecture appears as Pending independently, while the published course remains available.
  142 |     await expect(lectureRow(page, title).first()).toBeVisible({ timeout: 30_000 });
  143 |     expect(await lectureStatus(page, title)).toBe('قيد المراجعة');
  144 |     await expectCourseListed(page, env.baseUrl, course, { tab: 'منشورة' });
  145 |   });
  146 | 
  147 |   test('TR-CRS-038 | Verify editing a Pending lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  148 |     // BA CONFIRMATION NEEDED: the sheet lets the trainer edit a Pending lecture directly; the documents say lecture
  149 |     // changes are admin requests (CONFLICTS A-03, Q-BA-18). The sheet's expectation is asserted: the edit is direct.
  150 |     const { title } = await createCourse(page, env.baseUrl, { lectures: [{ title: 'Pending lecture' }] });
  151 |     await openCourse(page, env.baseUrl, title);
  152 |     await openLecturesTab(page);
  153 |     await editLecture(page, 'Pending lecture', 'Pending lecture renamed');
  154 |     await expect(lectureRow(page, 'Pending lecture renamed').first()).toBeVisible({ timeout: 30_000 });
  155 |     expect(await contentRequestsText(page, env.baseUrl), 'No content request is created').not.toContain(title);
  156 |   });
  157 | 
  158 |   test('TR-CRS-039 | Verify deleting a Pending lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  159 |     // BA CONFIRMATION NEEDED: same open rule as TR-CRS-038 (CONFLICTS A-03, Q-BA-18). The sheet's expectation: direct delete.
  160 |     // The wizard has a single lecture form (verified live), so the second lecture is added from the saved course.
  161 |     test.setTimeout(240_000);
  162 |     const { title } = await createCourse(page, env.baseUrl, {
  163 |       title: uniqueTitle('Delete pending lecture'), declaredLectures: '2', lectures: [{ title: 'Keep lecture' }],
  164 |     });
  165 |     await openCourse(page, env.baseUrl, title);
  166 |     await openLecturesTab(page);
  167 |     await addLectureFromDetail(page, { title: 'Remove lecture', video: trainerFiles.video });
  168 |     await expect(lectureRow(page, 'Remove lecture').first()).toBeVisible({ timeout: 60_000 });
  169 |     await deleteLecture(page, 'Remove lecture');
  170 |     await expect(lectureRow(page, 'Remove lecture')).toHaveCount(0, { timeout: 30_000 });
  171 |     expect(await contentRequestsText(page, env.baseUrl)).not.toContain(title);
  172 |   });
  173 | 
  174 |   test('TR-CRS-040 | Verify editing a Rejected lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  175 |     // BA CONFIRMATION NEEDED: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture, which an admin must reject first.
  176 |     needs(test, crs.rejectedLectureCourse && crs.rejectedLecture, 'ADM-01', 'DATA_REJECTED_LECTURE_COURSE_TITLE and DATA_REJECTED_LECTURE_TITLE');
  177 |     await openCourse(page, env.baseUrl, crs.rejectedLectureCourse);
  178 |     await openLecturesTab(page);
  179 |     await editLecture(page, crs.rejectedLecture, `${crs.rejectedLecture} edited`);
  180 |     await expect(lectureRow(page, `${crs.rejectedLecture} edited`).first()).toBeVisible({ timeout: 30_000 });
  181 |   });
  182 | 
  183 |   test('TR-CRS-041 | Verify deleting a Rejected lecture', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  184 |     // BA CONFIRMATION NEEDED: CONFLICTS A-03 (Q-BA-18). Needs a Rejected lecture (admin).
  185 |     needs(test, crs.rejectedLectureCourse && crs.rejectedLecture, 'ADM-01', 'DATA_REJECTED_LECTURE_COURSE_TITLE and DATA_REJECTED_LECTURE_TITLE');
  186 |     await openCourse(page, env.baseUrl, crs.rejectedLectureCourse);
  187 |     await openLecturesTab(page);
  188 |     await deleteLecture(page, crs.rejectedLecture);
  189 |     await expect(lectureRow(page, crs.rejectedLecture)).toHaveCount(0, { timeout: 30_000 });
  190 |   });
  191 | 
  192 |   test('TR-CRS-042 | Verify editing a Published lecture', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
  193 |     needs(test, cm.lecture, 'C-04', 'DATA_CM_LECTURE_COURSE, a Published course of disposable trainer A with the published lectures "Lecture A" and "Lecture B"');
  194 |     await openCourse(page, env.baseUrl, cm.lecture, { tab: 'منشورة' });
  195 |     await openLecturesTab(page);
  196 |     await editLecture(page, 'Lecture A', `${'Lecture A'} change`);
  197 |     // The modification is submitted for admin approval; the published lecture stays unchanged until approval.
  198 |     await page.reload();
  199 |     await openLecturesTab(page);
  200 |     await expect(lectureRow(page, 'Lecture A').first()).toBeVisible();
  201 |     expect(await contentRequestsText(page, env.baseUrl)).toContain(cm.lecture);
  202 |   });
  203 | 
  204 |   test('TR-CRS-043 | Verify deleting a Published lecture', { tag: ['@modifies-staging'] }, async ({ disposableTrainerAPage: page }) => {
  205 |     needs(test, cm.lecture, 'C-04', 'DATA_CM_LECTURE_COURSE, a Published course of disposable trainer A with the published lectures "Lecture A" and "Lecture B"');
  206 |     await openCourse(page, env.baseUrl, cm.lecture, { tab: 'منشورة' });
  207 |     await openLecturesTab(page);
  208 |     await deleteLecture(page, 'Lecture B');
  209 |     // The lecture remains available until the admin approves the deletion request.
  210 |     await page.reload();
  211 |     await openLecturesTab(page);
  212 |     await expect(lectureRow(page, 'Lecture B').first()).toBeVisible();
  213 |     expect(await contentRequestsText(page, env.baseUrl)).toContain(cm.lecture);
  214 |   });
  215 | 
  216 |   test('TR-CRS-044 | Verify independent lecture upload status', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  217 |     // Approved on 2026-11-15 (Q-AR-02, see .docs/test-cases/trainer/APPROVALS.md): browser-side interception of the test's own requests.
  218 |     // Verified live: a failed lecture upload closes the dialog and shows a persistent toast "فشل الرفع" with the lecture title and
  219 |     // the button "إعادة المحاولة"; no failed row is added to the lectures list. The wizard has one lecture form, so lecture A goes
  220 |     // in through the wizard and B and C from the saved course. Only B's upload is blocked (the video host is unreachable).
  221 |     test.setTimeout(420_000);
  222 |     const { title } = await createCourse(page, env.baseUrl, {
  223 |       title: uniqueTitle('Independent status'), declaredLectures: '3', lectures: [{ title: 'Lecture A ok' }],
  224 |     });
  225 |     await openCourse(page, env.baseUrl, title);
  226 |     await openLecturesTab(page);
  227 |     await page.route(BUNNY_HOST, (route) => route.abort());
  228 |     await addLectureFromDetail(page, { title: 'Lecture B failing', video: trainerFiles.video });
  229 |     await expect(page.getByText('فشل الرفع').first()).toBeVisible({ timeout: 20_000 });
  230 |     await page.unroute(BUNNY_HOST);
  231 |     await addLectureFromDetail(page, { title: 'Lecture C ok', video: trainerFiles.video });
  232 |     // The list refreshes itself after an upload (seen in TR-CRS-037 and 039); a reload here would also dismiss B's failure toast.
  233 |     await expect(lectureRow(page, 'Lecture C ok').first()).toBeVisible({ timeout: 120_000 });
  234 |     // The failed lecture stays failed (its toast is still there) while the other lectures keep their successful states.
> 235 |     await expect(page.getByText('Lecture B failing').first()).toBeVisible();
      |                                                               ^ Error: expect(locator).toBeVisible() failed
  236 |     await expect(page.getByRole('button', { name: 'إعادة المحاولة' })).toBeVisible();
  237 |     expect(await lectureStatus(page, 'Lecture A ok')).toBe('قيد المراجعة');
  238 |     expect(await lectureStatus(page, 'Lecture C ok')).toBe('قيد المراجعة');
  239 |     await expect(lectureRow(page, 'Lecture B failing')).toHaveCount(0);
  240 |     test.info().annotations.push({ type: 'observation', description: 'The failed state exists only as a toast; after a reload the failed lecture is not listed anywhere.' });
  241 |   });
  242 | 
  243 |   test('TR-CRS-061 | Verify retrying a failed lecture upload', { tag: '@modifies-staging' }, async ({ disposableTrainerAPage: page }) => {
  244 |     // Approved on 2026-11-15 (Q-AR-02, see .docs/test-cases/trainer/APPROVALS.md). The toast of a failed upload has the button
  245 |     // "إعادة المحاولة" (verified live). Only the failed lecture is retried; the lecture that already uploaded is untouched.
  246 |     test.setTimeout(420_000);
  247 |     const { title } = await createCourse(page, env.baseUrl, {
  248 |       title: uniqueTitle('Retry upload'), declaredLectures: '2', lectures: [{ title: 'Settled lecture' }],
  249 |     });
  250 |     await openCourse(page, env.baseUrl, title);
  251 |     await openLecturesTab(page);
  252 |     let uploadStarts = 0;
  253 |     page.on('request', (q) => { if (q.method() === 'POST' && /video\.bunnycdn\.com\/library\/\d+\/videos$/.test(q.url())) uploadStarts += 1; });
  254 |     await page.route(BUNNY_HOST, (route) => route.abort());
  255 |     await addLectureFromDetail(page, { title: 'Retry lecture', video: trainerFiles.video });
  256 |     await expect(page.getByText('فشل الرفع').first()).toBeVisible({ timeout: 20_000 });
  257 |     const settledBefore = await lectureStatus(page, 'Settled lecture');
  258 |     await page.unroute(BUNNY_HOST);
  259 |     const startsBefore = uploadStarts;
  260 |     await page.getByRole('button', { name: 'إعادة المحاولة' }).click();
  261 |     await waitForLectureRow(page, 'Retry lecture');
  262 |     expect(await lectureStatus(page, 'Retry lecture')).toBe('قيد المراجعة');
  263 |     // The earlier lecture is unchanged and exactly one new upload started (the retry of the failed lecture only).
  264 |     expect(await lectureStatus(page, 'Settled lecture')).toBe(settledBefore);
  265 |     expect(uploadStarts - startsBefore, 'Only the failed lecture is retried').toBe(1);
  266 |   });
  267 | });
  268 | 
```