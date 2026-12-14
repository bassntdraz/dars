# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-lectures.spec.js >> Course lectures (disposable trainer A) >> TR-CRS-031 | Verify lecture title boundary validation
- Location: tests\trainer\02-courses\courses-lectures.spec.js:36:3

# Error details

```
Error: 1 characters must be rejected

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('main article').filter({ hasText: 'Automation Course 687955027' })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('main article').filter({ hasText: 'Automation Course 687955027' }) with timeout 5000ms
  - waiting for locator('main article').filter({ hasText: 'Automation Course 687955027' })
    13 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e4]:
    - complementary [ref=f1e5]:
      - navigation [ref=f1e9]:
        - button "الرئيسية" [ref=f1e10] [cursor=pointer]
        - button "كورساتي" [ref=f1e12] [cursor=pointer]
        - button "الاستشارات" [ref=f1e14] [cursor=pointer]
        - button "مواعيد الاستشارات" [ref=f1e16] [cursor=pointer]
        - button "طلبات إدارة المحتوى" [ref=f1e18] [cursor=pointer]
      - generic [ref=f1e20]:
        - button "الإعدادات" [ref=f1e21] [cursor=pointer]
        - button "تسجيل الخروج" [ref=f1e25] [cursor=pointer]
      - generic [ref=f1e32]:
        - generic [ref=f1e33]: Test Trainer
        - generic [ref=f1e34]: مدرب
    - generic [ref=f1e35]:
      - generic [ref=f1e36]:
        - generic [ref=f1e38]:
          - heading "أهلاً، Test Trainer" [level=1] [ref=f1e39]
          - paragraph [ref=f1e40]: مرحباً بك في لوحة تحكم
        - generic [ref=f1e41]:
          - searchbox "ابحث عن شيء معين أو مطلوب..." [ref=f1e43]
          - button "English" [ref=f1e44] [cursor=pointer]
          - button "الوضع الليلي" [ref=f1e50] [cursor=pointer]
          - button "الرسائل" [ref=f1e53] [cursor=pointer]
          - button "الإشعارات" [ref=f1e55] [cursor=pointer]
      - main [ref=f1e57]:
        - region [ref=f1e58]:
          - generic [ref=f1e59]:
            - heading "كورساتي" [level=1] [ref=f1e62]
            - button "إضافة كورس جديد" [ref=f1e64] [cursor=pointer]
          - generic [ref=f1e65]:
            - group "نوع الكورس" [ref=f1e66]:
              - generic [ref=f1e67]:
                - button "تعليمي" [pressed] [ref=f1e68] [cursor=pointer]
                - button "مهني" [ref=f1e69] [cursor=pointer]
            - group "حالة الكورس" [ref=f1e70]:
              - button "الكل" [active] [pressed] [ref=f1e71] [cursor=pointer]
              - button "قيد المراجعة" [ref=f1e72] [cursor=pointer]
              - button "منشورة" [ref=f1e73] [cursor=pointer]
              - button "مرفوض" [ref=f1e74] [cursor=pointer]
              - button "مخفي" [ref=f1e75] [cursor=pointer]
          - generic [ref=f1e76]:
            - status [ref=f1e77]: "عدد الكورسات المعروضة: 18"
            - list [ref=f1e78]:
              - listitem [ref=f1e79]:
                - article [ref=f1e80]:
                  - link "قيد المراجعة Automation Course 687955027 Automation course description." [ref=f1e81] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/43
                    - generic [ref=f1e82]:
                      - generic [ref=f1e83]: قيد المراجعة
                      - generic [ref=f1e86]:
                        - heading "Automation Course 687955027" [level=3] [ref=f1e87]
                        - paragraph [ref=f1e88]: Automation course description.
              - listitem [ref=f1e89]:
                - article [ref=f1e90]:
                  - link "قيد المراجعة Automation Course 618561316 Automation course description." [ref=f1e91] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/42
                    - generic [ref=f1e92]:
                      - generic [ref=f1e93]: قيد المراجعة
                      - generic [ref=f1e96]:
                        - heading "Automation Course 618561316" [level=3] [ref=f1e97]
                        - paragraph [ref=f1e98]: Automation course description.
              - listitem [ref=f1e99]:
                - article [ref=f1e100]:
                  - link "قيد المراجعة Automation Course 598080471 Automation course description." [ref=f1e101] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/41
                    - generic [ref=f1e102]:
                      - generic [ref=f1e103]: قيد المراجعة
                      - generic [ref=f1e106]:
                        - heading "Automation Course 598080471" [level=3] [ref=f1e107]
                        - paragraph [ref=f1e108]: Automation course description.
              - listitem [ref=f1e109]:
                - article [ref=f1e110]:
                  - link "قيد المراجعة Declared three 595938677 Automation course description." [ref=f1e111] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/40
                    - generic [ref=f1e112]:
                      - generic [ref=f1e113]: قيد المراجعة
                      - generic [ref=f1e116]:
                        - heading "Declared three 595938677" [level=3] [ref=f1e117]
                        - paragraph [ref=f1e118]: Automation course description.
              - listitem [ref=f1e119]:
                - article [ref=f1e120]:
                  - link "قيد المراجعة Declared three 593701245 Automation course description." [ref=f1e121] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/39
                    - generic [ref=f1e122]:
                      - generic [ref=f1e123]: قيد المراجعة
                      - generic [ref=f1e126]:
                        - heading "Declared three 593701245" [level=3] [ref=f1e127]
                        - paragraph [ref=f1e128]: Automation course description.
              - listitem [ref=f1e129]:
                - article [ref=f1e130]:
                  - link "قيد المراجعة Delete pending lecture 587920082 Automation course description." [ref=f1e131] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/37
                    - generic [ref=f1e132]:
                      - generic [ref=f1e133]: قيد المراجعة
                      - generic [ref=f1e136]:
                        - heading "Delete pending lecture 587920082" [level=3] [ref=f1e137]
                        - paragraph [ref=f1e138]: Automation course description.
              - listitem [ref=f1e139]:
                - article [ref=f1e140]:
                  - link "قيد المراجعة Automation Course 571634365 Automation course description." [ref=f1e141] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/36
                    - generic [ref=f1e142]:
                      - generic [ref=f1e143]: قيد المراجعة
                      - generic [ref=f1e146]:
                        - heading "Automation Course 571634365" [level=3] [ref=f1e147]
                        - paragraph [ref=f1e148]: Automation course description.
              - listitem [ref=f1e149]:
                - article [ref=f1e150]:
                  - link "قيد المراجعة Declared three 531988372 Automation course description." [ref=f1e151] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/35
                    - generic [ref=f1e152]:
                      - generic [ref=f1e153]: قيد المراجعة
                      - generic [ref=f1e156]:
                        - heading "Declared three 531988372" [level=3] [ref=f1e157]
                        - paragraph [ref=f1e158]: Automation course description.
              - listitem [ref=f1e159]:
                - article [ref=f1e160]:
                  - link "قيد المراجعة Automation Course 529314973 Automation course description." [ref=f1e161] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/34
                    - generic [ref=f1e162]:
                      - generic [ref=f1e163]: قيد المراجعة
                      - generic [ref=f1e166]:
                        - heading "Automation Course 529314973" [level=3] [ref=f1e167]
                        - paragraph [ref=f1e168]: Automation course description.
              - listitem [ref=f1e169]:
                - article [ref=f1e170]:
                  - link "قيد المراجعة First Course 527073044 Automation course description." [ref=f1e171] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/33
                    - generic [ref=f1e172]:
                      - generic [ref=f1e173]: قيد المراجعة
                      - generic [ref=f1e176]:
                        - heading "First Course 527073044" [level=3] [ref=f1e177]
                        - paragraph [ref=f1e178]: Automation course description.
              - listitem [ref=f1e179]:
                - article [ref=f1e180]:
                  - link "قيد المراجعة Automation Course 525112240 Automation course description." [ref=f1e181] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/32
                    - generic [ref=f1e182]:
                      - generic [ref=f1e183]: قيد المراجعة
                      - generic [ref=f1e186]:
                        - heading "Automation Course 525112240" [level=3] [ref=f1e187]
                        - paragraph [ref=f1e188]: Automation course description.
              - listitem [ref=f1e189]:
                - article [ref=f1e190]:
                  - link "قيد المراجعة Custom topic course 522632578 Automation course description." [ref=f1e191] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/30
                    - generic [ref=f1e192]:
                      - generic [ref=f1e193]: قيد المراجعة
                      - generic [ref=f1e196]:
                        - heading "Custom topic course 522632578" [level=3] [ref=f1e197]
                        - paragraph [ref=f1e198]: Automation course description.
              - listitem [ref=f1e199]:
                - article [ref=f1e200]:
                  - link "قيد المراجعة Delete me 518722535 Automation course description." [ref=f1e201] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/29
                    - generic [ref=f1e202]:
                      - generic [ref=f1e203]: قيد المراجعة
                      - generic [ref=f1e206]:
                        - heading "Delete me 518722535" [level=3] [ref=f1e207]
                        - paragraph [ref=f1e208]: Automation course description.
              - listitem [ref=f1e209]:
                - article [ref=f1e210]:
                  - link "قيد المراجعة Automation Course 515797169 Automation course description." [ref=f1e211] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/28
                    - generic [ref=f1e212]:
                      - generic [ref=f1e213]: قيد المراجعة
                      - generic [ref=f1e216]:
                        - heading "Automation Course 515797169" [level=3] [ref=f1e217]
                        - paragraph [ref=f1e218]: Automation course description.
              - listitem [ref=f1e219]:
                - article [ref=f1e220]:
                  - link "قيد المراجعة Without attachment 514102412 Automation course description." [ref=f1e221] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/27
                    - generic [ref=f1e222]:
                      - generic [ref=f1e223]: قيد المراجعة
                      - generic [ref=f1e226]:
                        - heading "Without attachment 514102412" [level=3] [ref=f1e227]
                        - paragraph [ref=f1e228]: Automation course description.
              - listitem [ref=f1e229]:
                - article [ref=f1e230]:
                  - link "قيد المراجعة With attachment 512481038 Automation course description." [ref=f1e231] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/26
                    - generic [ref=f1e232]:
                      - generic [ref=f1e233]: قيد المراجعة
                      - generic [ref=f1e236]:
                        - heading "With attachment 512481038" [level=3] [ref=f1e237]
                        - paragraph [ref=f1e238]: Automation course description.
              - listitem [ref=f1e239]:
                - article [ref=f1e240]:
                  - link "قيد المراجعة Diag Course 486135460 Automation course description." [ref=f1e241] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/19
                    - generic [ref=f1e242]:
                      - generic [ref=f1e243]: قيد المراجعة
                      - generic [ref=f1e246]:
                        - heading "Diag Course 486135460" [level=3] [ref=f1e247]
                        - paragraph [ref=f1e248]: Automation course description.
              - listitem [ref=f1e249]:
                - article [ref=f1e250]:
                  - link "قيد المراجعة Automation Course 360257199 Automation course description." [ref=f1e251] [cursor=pointer]:
                    - /url: /DRS/ar/trainer/courses/18
                    - generic [ref=f1e252]:
                      - generic [ref=f1e253]: قيد المراجعة
                      - generic [ref=f1e256]:
                        - heading "Automation Course 360257199" [level=3] [ref=f1e257]
                        - paragraph [ref=f1e258]: Automation course description.
  - region "Notifications alt+T"
```

# Test source

```ts
  74  |   await step2.learningTopics.fill(text);
  75  |   await step2.learningTopics.press('Enter');
  76  | }
  77  | 
  78  | /**
  79  |  * Fills Step 2: a specialty, one learning topic (or the given custom topics), and the numbers.
  80  |  * @param {{ declaredLectures?: string, duration?: string, price?: string, topics?: string[], requirements?: string, outcomes?: string }} values
  81  |  */
  82  | export async function fillStep2(page, step2, values = {}) {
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
  150 | /** Resolves with the response of the create-course request. Start it BEFORE pressing the final submit. */
  151 | export function waitForCourseSaved(page, timeout = 180_000) {
  152 |   return page.waitForResponse(
  153 |     (r) => r.request().method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname),
  154 |     { timeout },
  155 |   );
  156 | }
  157 | 
  158 | /** Number of course cards in the list whose title matches, on a status tab ("الكل" by default). */
  159 | export async function countCoursesByTitle(page, baseUrl, title, tab = 'الكل') {
  160 |   await page.goto(`${baseUrl}/ar/trainer/courses`);
  161 |   await page.getByRole('button', { name: tab, exact: true }).click();
  162 |   await page.waitForTimeout(2500);
  163 |   return page.locator('main article').filter({ hasText: title }).count();
  164 | }
  165 | 
  166 | /** Expects a course card with the title to be present (or absent) on a status tab. */
  167 | export async function expectCourseListed(page, baseUrl, title, { tab = 'الكل', present = true } = {}) {
  168 |   await page.goto(`${baseUrl}/ar/trainer/courses`);
  169 |   await page.getByRole('button', { name: tab, exact: true }).click();
  170 |   const card = page.locator('main article').filter({ hasText: title });
  171 |   if (present) await expect(card.first()).toBeVisible({ timeout: 30_000 });
  172 |   else {
  173 |     await page.waitForTimeout(3000);
> 174 |     await expect(card).toHaveCount(0);
      |                        ^ Error: expect(locator).toHaveCount(expected) failed
  175 |   }
  176 |   return card;
  177 | }
  178 | 
  179 | /** The status badge text of a listed course ("قيد المراجعة", ...). */
  180 | export async function listedStatus(page, title) {
  181 |   return (await page.locator('main article').filter({ hasText: title }).first().locator('[data-slot="badge"]').first().innerText()).trim();
  182 | }
  183 | 
  184 | /** PROVISIONAL student-side check: is the course visible to the student? (sidebar "الكورسات" is verified; the rest is not.) */
  185 | export async function studentSeesCourse(studentPage, baseUrl, title) {
  186 |   await studentPage.goto(`${baseUrl}/ar/student`);
  187 |   await studentNav(studentPage, 'الكورسات');
  188 |   await studentPage.waitForTimeout(4000);
  189 |   return (await studentPage.getByText(title, { exact: false }).count()) > 0;
  190 | }
  191 | 
```