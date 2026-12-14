# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-lifecycle.spec.js >> Hide and republish with an admin decision and a student (disposable trainer A) >> TR-CRS-055 | Verify course visibility after republishing approval
- Location: tests\trainer\02-courses\courses-lifecycle.spec.js:287:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('main article').filter({ hasText: 'FX Approve Two 997911625' }).first()
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('main article').filter({ hasText: 'FX Approve Two 997911625' }).first() with timeout 30000ms
  - waiting for locator('main article').filter({ hasText: 'FX Approve Two 997911625' }).first()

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
  - text: Test Trainer مدرب
- heading "أهلاً، Test Trainer" [level=1]
- paragraph: مرحباً بك في لوحة تحكم
- searchbox "ابحث عن شيء معين أو مطلوب..."
- button "English"
- button "الوضع الليلي"
- button "الرسائل"
- button "الإشعارات": "19"
- main:
  - region "كورساتي":
    - heading "كورساتي" [level=1]
    - button "إضافة كورس جديد"
    - group "نوع الكورس":
      - button "تعليمي" [pressed]
      - button "مهني"
    - group "حالة الكورس":
      - button "الكل"
      - button "قيد المراجعة"
      - button "منشورة" [pressed]
      - button "مرفوض"
      - button "مخفي"
    - status: "عدد الكورسات المعروضة: 8"
    - list:
      - listitem:
        - article "FX CM Lecture 175900241":
          - link "منشورة مكتملة FX CM Lecture 175900241 Automation course description.":
            - /url: /DRS/ar/trainer/courses/57
            - text: منشورة مكتملة
            - heading "FX CM Lecture 175900241" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX CM Reject 175069236":
          - link "منشورة مكتملة FX CM Reject 175069236 Automation course description.":
            - /url: /DRS/ar/trainer/courses/56
            - text: منشورة مكتملة
            - heading "FX CM Reject 175069236" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX CM Count 174247751":
          - link "منشورة مكتملة FX CM Count 174247751 Automation course description.":
            - /url: /DRS/ar/trainer/courses/55
            - text: منشورة مكتملة
            - heading "FX CM Count 174247751" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX CM Hide 173136927":
          - link "منشورة مكتملة FX CM Hide 173136927 Automation course description.":
            - /url: /DRS/ar/trainer/courses/54
            - text: منشورة مكتملة
            - heading "FX CM Hide 173136927" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX CM Edit 170271116":
          - link "منشورة مكتملة FX CM Edit 170271116 Automation course description.":
            - /url: /DRS/ar/trainer/courses/53
            - text: منشورة مكتملة
            - heading "FX CM Edit 170271116" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX Approve Three 105684892":
          - link "منشورة مكتملة FX Approve Three 105684892 Automation course description.":
            - /url: /DRS/ar/trainer/courses/51
            - text: منشورة مكتملة
            - heading "FX Approve Three 105684892" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX Lecture Two 019645296":
          - link "منشورة غير مكتملة FX Lecture Two 019645296 Automation course description.":
            - /url: /DRS/ar/trainer/courses/50
            - text: منشورة غير مكتملة
            - heading "FX Lecture Two 019645296" [level=3]
            - paragraph: Automation course description.
      - listitem:
        - article "FX Approve One 995404933 v2":
          - link "منشورة مكتملة FX Approve One 995404933 v2 Automation course description.":
            - /url: /DRS/ar/trainer/courses/46
            - text: منشورة مكتملة
            - heading "FX Approve One 995404933 v2" [level=3]
            - paragraph: Automation course description.
- region "Notifications alt+T"
```

# Test source

```ts
  83  |   const { declaredLectures = DEFAULT_COURSE.declaredLectures, duration = DEFAULT_COURSE.duration, price = DEFAULT_COURSE.price, topics, requirements, outcomes } = values;
  84  |   if (topics?.length) {
  85  |     await step2.specialty.click();
  86  |     await page.getByRole('option', { name: 'تخصص هندسي', exact: true }).click();
  87  |     for (const topic of topics) await addTopic(step2, topic);
  88  |   } else {
  89  |     await step2.chooseRequiredDefaults(page);
  90  |   }
  91  |   if (requirements !== undefined) await step2.requirements.fill(requirements);
  92  |   if (outcomes !== undefined) await step2.outcomes.fill(outcomes);
  93  |   await step2.fillNumbers({ lectures: declaredLectures, duration, price });
  94  | }
  95  | 
  96  | /** Presses Next on Step 2 and returns the Step 3 page object (call isOpen() to learn whether it advanced). */
  97  | export async function toStep3(page, step2) {
  98  |   await step2.next.click();
  99  |   return new CourseStep3Page(page, step2.dialog);
  100 | }
  101 | 
  102 | /** Opens the wizard and fills Steps 1 and 2, ending on Step 3 (nothing is saved). */
  103 | export async function reachStep3(page, baseUrl, data = {}) {
  104 |   const course = { title: uniqueTitle(), ...data };
  105 |   const step1 = await openStep1(page, baseUrl, course.type);
  106 |   await fillStep1(step1, course);
  107 |   const step2 = await toStep2(page, step1);
  108 |   await fillStep2(page, step2, course);
  109 |   const step3 = await toStep3(page, step2);
  110 |   await step3.expectOpened();
  111 |   return { step1, step2, step3, course };
  112 | }
  113 | 
  114 | /**
  115 |  * Fills one lecture form on Step 3. The first lecture uses the visible form; later ones click the PROVISIONAL
  116 |  * "إضافة محاضرة" control first. A lecture is { title, video?, bunny?, attachment? }; the default video is the MP4 fixture.
  117 |  */
  118 | export async function fillLecture(step3, lecture, index = 0) {
  119 |   if (index > 0) await step3.addLectureButton.click();
  120 |   await step3.lectureTitle.nth(index).fill(lecture.title);
  121 |   if (lecture.bunny) {
  122 |     await step3.bunnyMode.nth(index).click();
  123 |     await step3.bunnyUrl.nth(index).fill(lecture.bunny);
  124 |   } else {
  125 |     await step3.fileMode.nth(index).click();
  126 |     await step3.videoInput.nth(index).setInputFiles(lecture.video ?? trainerFiles.video);
  127 |   }
  128 |   if (lecture.attachment) await step3.attachInput.nth(index).setInputFiles(lecture.attachment);
  129 | }
  130 | 
  131 | /**
  132 |  * Creates a course with the given lectures and WAITS for the wizard to close. WRITES to staging.
  133 |  * @param {{ title?: string, description?: string, declaredLectures?: string, price?: string, topics?: string[], lectures: { title: string, video?: any, bunny?: string, attachment?: any }[] }} data
  134 |  * @returns {Promise<{ title: string }>}
  135 |  */
  136 | export async function createCourse(page, baseUrl, data) {
  137 |   const lectures = data.lectures ?? [];
  138 |   const { step3, course } = await reachStep3(page, baseUrl, { declaredLectures: String(Math.max(lectures.length, 1)), ...data });
  139 |   for (let i = 0; i < lectures.length; i++) await fillLecture(step3, lectures[i], i);
  140 |   // Verified live (2026-11-15): the wizard closes at once, then the video uploads to Bunny, and only then does the app
  141 |   // POST /api/course/courses. Leaving the page before that response cancels the save, so wait for it.
  142 |   const saved = waitForCourseSaved(page);
  143 |   await step3.submit();
  144 |   await expect(step3.dialog).toBeHidden({ timeout: 120_000 });
  145 |   const response = await saved;
  146 |   expect(response.ok(), `POST /api/course/courses returned ${response.status()}`).toBe(true);
  147 |   return { title: course.title };
  148 | }
  149 | 
  150 | /**
  151 |  * Presses the final submit and returns the server's verdict on the create-course request: { saved, code, id }.
  152 |  * Verified live: a rejected course answers HTTP 200 with { "code": 422 }; an accepted one has { "code": 200, data: { id } }.
  153 |  * WRITES a course on staging when the server accepts it, so only for disposable trainers.
  154 |  */
  155 | export async function submitForVerdict(page, step3) {
  156 |   const response = waitForCourseSaved(page, 180_000);
  157 |   await step3.submit();
  158 |   const body = await (await response).json().catch(() => ({}));
  159 |   return { saved: body.code === 200, code: body.code, id: body.data?.id };
  160 | }
  161 | 
  162 | /** Resolves with the response of the create-course request. Start it BEFORE pressing the final submit. */
  163 | export function waitForCourseSaved(page, timeout = 180_000) {
  164 |   return page.waitForResponse(
  165 |     (r) => r.request().method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname),
  166 |     { timeout },
  167 |   );
  168 | }
  169 | 
  170 | /** Number of course cards in the list whose title matches, on a status tab ("الكل" by default). */
  171 | export async function countCoursesByTitle(page, baseUrl, title, tab = 'الكل') {
  172 |   await page.goto(`${baseUrl}/ar/trainer/courses`);
  173 |   await page.getByRole('button', { name: tab, exact: true }).click();
  174 |   await page.waitForTimeout(2500);
  175 |   return page.locator('main article').filter({ hasText: title }).count();
  176 | }
  177 | 
  178 | /** Expects a course card with the title to be present (or absent) on a status tab. */
  179 | export async function expectCourseListed(page, baseUrl, title, { tab = 'الكل', present = true } = {}) {
  180 |   await page.goto(`${baseUrl}/ar/trainer/courses`);
  181 |   await page.getByRole('button', { name: tab, exact: true }).click();
  182 |   const card = page.locator('main article').filter({ hasText: title });
> 183 |   if (present) await expect(card.first()).toBeVisible({ timeout: 30_000 });
      |                                           ^ Error: expect(locator).toBeVisible() failed
  184 |   else {
  185 |     await page.waitForTimeout(3000);
  186 |     await expect(card).toHaveCount(0);
  187 |   }
  188 |   return card;
  189 | }
  190 | 
  191 | /** The status badge text of a listed course ("قيد المراجعة", ...). */
  192 | export async function listedStatus(page, title) {
  193 |   return (await page.locator('main article').filter({ hasText: title }).first().locator('[data-slot="badge"]').first().innerText()).trim();
  194 | }
  195 | 
  196 | /** PROVISIONAL student-side check: is the course visible to the student? (sidebar "الكورسات" is verified; the rest is not.) */
  197 | export async function studentSeesCourse(studentPage, baseUrl, title, { expectAbsent = false } = {}) {
  198 |   // Verified live (2026-11-15): the catalog is /ar/student/courses with the search box "ابحث عن كورس...", and it shows
  199 |   // "جارٍ التحميل" while loading (several seconds). A fixed short wait made "not found" look true before the list loaded.
  200 |   await studentPage.goto(`${baseUrl}/ar/student/courses`);
  201 |   await studentPage.getByPlaceholder('ابحث عن كورس...').fill(title);
  202 |   const card = studentPage.getByText(title, { exact: false }).first();
  203 |   if (!expectAbsent) return card.waitFor({ timeout: 30_000 }).then(() => true, () => false);
  204 |   // Absence only means something once the list has loaded: wait for the loading text to go, then let the search settle.
  205 |   await studentPage.getByText('جارٍ التحميل').waitFor({ state: 'hidden', timeout: 30_000 }).catch(() => {});
  206 |   await studentPage.waitForTimeout(3000);
  207 |   return (await card.count()) > 0;
  208 | }
  209 | 
```