# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: trainer\02-courses\courses-lifecycle.spec.js >> Published course management (disposable trainer A) >> TR-CRS-054 | Verify requesting to republish a Hidden course
- Location: tests\trainer\02-courses\courses-lifecycle.spec.js:176:3

# Error details

```
Error: The Content Requests page shows a server error instead of the request list: "طلبات إدارة المحتوى syntax error, unexpected token "=>", expecting ")""
```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - generic [ref=f2e4]:
    - complementary [ref=f2e5]:
      - navigation [ref=f2e9]:
        - button "الرئيسية" [ref=f2e10] [cursor=pointer]
        - button "كورساتي" [ref=f2e12] [cursor=pointer]
        - button "الاستشارات" [ref=f2e14] [cursor=pointer]
        - button "مواعيد الاستشارات" [ref=f2e16] [cursor=pointer]
        - button "طلبات إدارة المحتوى" [ref=f2e18] [cursor=pointer]
      - generic [ref=f2e20]:
        - button "الإعدادات" [ref=f2e21] [cursor=pointer]
        - button "تسجيل الخروج" [ref=f2e25] [cursor=pointer]
      - generic [ref=f2e32]:
        - generic [ref=f2e33]: Test Trainer
        - generic [ref=f2e34]: مدرب
    - generic [ref=f2e35]:
      - generic [ref=f2e36]:
        - generic [ref=f2e38]:
          - heading "أهلاً، Test Trainer" [level=1] [ref=f2e39]
          - paragraph [ref=f2e40]: مرحباً بك في لوحة تحكم
        - generic [ref=f2e41]:
          - searchbox "ابحث عن شيء معين أو مطلوب..." [ref=f2e43]
          - button "English" [ref=f2e44] [cursor=pointer]
          - button "الوضع الليلي" [ref=f2e50] [cursor=pointer]
          - button "الرسائل" [ref=f2e53] [cursor=pointer]
          - button "الإشعارات" [ref=f2e55] [cursor=pointer]:
            - generic [ref=f2e57]: "11"
      - main [ref=f2e58]:
        - region [ref=f2e59]:
          - heading "طلبات إدارة المحتوى" [level=1] [ref=f2e63]
          - alert [ref=f2e64]:
            - paragraph [ref=f2e68]: syntax error, unexpected token "=>", expecting ")"
  - region "Notifications alt+T"
```

# Test source

```ts
  74  |   await expect(dialog).toBeVisible({ timeout: 10_000 });
  75  |   const sent = page.waitForResponse(
  76  |     (r) => r.request().method() === 'POST' && /\/toggle-visibility$/.test(new URL(r.url()).pathname),
  77  |     { timeout: 30_000 },
  78  |   );
  79  |   await dialog.getByRole('button', { name: action, exact: true }).click();
  80  |   const response = await sent;
  81  |   expect(response.ok(), `toggle-visibility returned ${response.status()}`).toBe(true);
  82  | }
  83  | 
  84  | /** The hide button on a published course. A staging change (creates an admin request). */
  85  | export async function requestHide(page) {
  86  |   await confirmVisibilityRequest(page, 'إخفاء');
  87  | }
  88  | 
  89  | /** The republish button on a hidden course. A staging change (creates an admin request). */
  90  | export async function requestRepublish(page) {
  91  |   await confirmVisibilityRequest(page, 'إعادة نشر');
  92  | }
  93  | 
  94  | /** Opens the "المحتوى" tab (lectures). */
  95  | export async function openLecturesTab(page) {
  96  |   await page.getByRole('tab', { name: 'المحتوى' }).click();
  97  |   await expect(page.getByRole('heading', { name: 'محاضرات الكورس' })).toBeVisible({ timeout: 15_000 });
  98  | }
  99  | 
  100 | /** The lecture row button for a title (verified aria-label "<title> — <status>"). */
  101 | export function lectureRow(page, title) {
  102 |   return page.locator(`button[aria-label^="${title} —"]`);
  103 | }
  104 | 
  105 | /** The status word of a lecture row ("قيد المراجعة" ...), read from the verified aria-label. */
  106 | export async function lectureStatus(page, title) {
  107 |   const label = await lectureRow(page, title).first().getAttribute('aria-label');
  108 |   return label.split('—').pop().trim();
  109 | }
  110 | 
  111 | /** "shown/declared" counter of the lectures heading, for example { shown: 1, declared: 3 } from "1/3". */
  112 | export async function lectureCounter(page) {
  113 |   const read = async () => {
  114 |     const text = await page.getByRole('heading', { name: 'محاضرات الكورس' }).locator('xpath=..').innerText();
  115 |     const m = text.match(/(\d+)\s*\/\s*(\d+)/);
  116 |     if (!m) return { shown: NaN, declared: NaN }; // not loaded yet
  117 |     return { shown: Number(m[1]), declared: Number(m[2]) };
  118 |   };
  119 |   // Verified live (2026-11-15): the counter first shows "0/<declared>" while the lectures load, then the real value.
  120 |   // Return only a value that stays the same on two reads one second apart.
  121 |   let last = await read();
  122 |   for (let i = 0; i < 15; i += 1) {
  123 |     await page.waitForTimeout(1000);
  124 |     const next = await read();
  125 |     if (!Number.isNaN(next.declared) && next.shown === last.shown && next.declared === last.declared) return next;
  126 |     last = next;
  127 |   }
  128 |   return last;
  129 | }
  130 | 
  131 | /** Opens a lecture's menu (the verified button "تعديل <title>") and picks an item. PROVISIONAL menu items. */
  132 | export async function lectureMenuAction(page, title, itemPattern) {
  133 |   await page.getByRole('button', { name: `تعديل ${title}` }).click();
  134 |   await page.getByRole('menuitem', { name: itemPattern }).first().click();
  135 | }
  136 | 
  137 | /** Renames a lecture through its menu and saves. PROVISIONAL form and save labels. A staging change. */
  138 | export async function editLecture(page, title, newTitle) {
  139 |   await lectureMenuAction(page, title, /تعديل/);
  140 |   const dialog = page.getByRole('dialog');
  141 |   await expect(dialog).toBeVisible();
  142 |   await dialog.getByRole('textbox', { name: 'عنوان المحاضرة' }).fill(newTitle);
  143 |   await dialog.getByRole('button', { name: /حفظ|تأكيد|إرسال/ }).last().click();
  144 | }
  145 | 
  146 | /** Deletes a lecture through its menu and confirms. PROVISIONAL. A staging change. */
  147 | export async function deleteLecture(page, title) {
  148 |   await lectureMenuAction(page, title, /حذف/);
  149 |   await confirmIfAsked(page);
  150 | }
  151 | 
  152 | /** Adds a lecture from the detail page: the verified button "إضافة محاضرة جديدة", then a PROVISIONAL form. A staging change. */
  153 | export async function addLectureFromDetail(page, { title, video }) {
  154 |   await page.getByRole('button', { name: 'إضافة محاضرة جديدة' }).click();
  155 |   const dialog = page.getByRole('dialog');
  156 |   await expect(dialog).toBeVisible();
  157 |   // Verified live (2026-11-15): this form has the title field name="title", a video input accept="video/*",
  158 |   // the buttons "إضافة محاضرة أخرى", "إضافة" (submit) and "إغلاق". The upload runs after the click, so wait for the dialog to close.
  159 |   await dialog.locator('input[name=title]').fill(title);
  160 |   await dialog.locator('input[type=file][accept="video/*"]').setInputFiles(video);
  161 |   await dialog.getByRole('button', { name: 'إضافة', exact: true }).click();
  162 |   await expect(dialog).toBeHidden({ timeout: 120_000 });
  163 | }
  164 | 
  165 | /** Text of the content-requests page, for asserting that a request was created. */
  166 | export async function contentRequestsText(page, baseUrl) {
  167 |   await page.goto(`${baseUrl}/ar/trainer/content-management-requests`);
  168 |   await page.waitForTimeout(4500);
  169 |   const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  170 |   // Found live (2026-11-15): once a request exists, GET /api/course/actions answers 500 (a PHP ParseError in
  171 |   // CourseActionResource.php) and this page shows the error text. Fail loudly: an error message would otherwise make
  172 |   // checks such as "not.toContain" or "at most one mention" pass for the wrong reason.
  173 |   if (/syntax error|ParseError|Server Error|Internal Server Error/i.test(text)) {
> 174 |     throw new Error(`The Content Requests page shows a server error instead of the request list: "${text.slice(0, 160)}"`);
      |           ^ Error: The Content Requests page shows a server error instead of the request list: "طلبات إدارة المحتوى syntax error, unexpected token "=>", expecting ")""
  175 |   }
  176 |   return text;
  177 | }
  178 | 
```