// Course and lecture management on a course DETAIL page (/ar/trainer/courses/<id>).
//
// VERIFIED (read-only inspection of the data trainer's Pending course, 2026-11-09): the buttons "تعديل الكورس" and
// "حذف الكورس"; the edit wizard "تعديل كورس" with two steps (المعلومات الأساسية, المميزات), the fields name=title,
// name=description, name=lectureCount, name=totalDuration, name=price, the topics chips (aria-label "<topic> ✕"), and
// the save button "حفظ التعديلات"; the tabs "عن الكورس" and "المحتوى"; in the content tab the heading "محاضرات الكورس"
// with a counter such as "1/3", one button per lecture with aria-label "<title> — <status>", a menu button
// "تعديل <title>", and the button "إضافة محاضرة جديدة".
// PROVISIONAL (never opened, because opening would not be a write but acting on it is): the delete-confirmation dialog,
// the lecture menu items, the lecture edit form, the hide and republish buttons on a PUBLISHED course, and the
// confirmation labels. Each is marked below.
//
// Every function here that saves, deletes, hides, or republishes WRITES to staging. Only tests tagged @modifies-staging on
// a DISPOSABLE trainer may call them.
import { expect } from '@playwright/test';

export const EDIT_DIALOG = /تعديل كورس/;

/** Clicks the last confirm-style button of an open dialog, if a confirmation appears. PROVISIONAL labels. */
export async function confirmIfAsked(page, pattern = /تأكيد|حذف|نعم|إخفاء|إعادة نشر|إرسال/) {
  const dialog = page.getByRole('dialog');
  if (await dialog.count()) {
    await dialog.getByRole('button', { name: pattern }).last().click();
  }
}

/**
 * Edits the open course through the edit wizard and presses "حفظ التعديلات". A staging change.
 * @param {{ title?: string, description?: string, declaredLectures?: string, price?: string }} changes
 */
export async function editCourse(page, changes) {
  await page.getByRole('button', { name: 'تعديل الكورس' }).click();
  const dialog = page.getByRole('dialog', { name: EDIT_DIALOG });
  await expect(dialog).toBeVisible();
  if (changes.title !== undefined) await dialog.getByRole('textbox', { name: 'عنوان الكورس' }).fill(changes.title);
  if (changes.description !== undefined) await dialog.getByRole('textbox', { name: 'وصف الكورس' }).fill(changes.description);
  await dialog.getByRole('button', { name: 'التالي' }).click();
  if (changes.declaredLectures !== undefined) await dialog.getByRole('spinbutton', { name: 'عدد المحاضرات' }).fill(changes.declaredLectures);
  if (changes.price !== undefined) await dialog.getByRole('spinbutton', { name: 'سعر الكورس' }).fill(changes.price);
  // Verified live (2026-11-15): saving sends POST /api/course/courses/<id> and the dialog then closes. Wait for the
  // response: leaving the page earlier can cancel the save.
  const saved = page.waitForResponse(
    (r) => r.request().method() === 'POST' && /\/api\/course\/courses\/\d+$/.test(new URL(r.url()).pathname),
    { timeout: 60_000 },
  );
  await dialog.getByRole('button', { name: 'حفظ التعديلات' }).click();
  const response = await saved;
  expect(response.ok(), `Edit course returned ${response.status()}`).toBe(true);
  return dialog;
}

/** Presses "حذف الكورس" and confirms. A staging change. */
export async function deleteCourse(page) {
  await page.getByRole('button', { name: 'حذف الكورس' }).click();
  // Verified live (2026-11-15): the confirmation dialog has the buttons "رجوع" and "حذف", and "حذف" sends
  // DELETE /api/course/courses/<id>. Wait for that response: leaving the page earlier can cancel the request.
  const deleted = page.waitForResponse(
    (r) => r.request().method() === 'DELETE' && /\/api\/course\/courses\/\d+$/.test(new URL(r.url()).pathname),
    { timeout: 30_000 },
  );
  await page.getByRole('dialog').getByRole('button', { name: 'حذف', exact: true }).click();
  const response = await deleted;
  expect(response.ok(), `DELETE course returned ${response.status()}`).toBe(true);
}

/**
 * Verified live (2026-11-15): "إخفاء" and "إعادة نشر" open a confirmation dialog (buttons "تراجع" and the same action
 * word); confirming sends POST /api/course/courses/<id>/toggle-visibility, which creates a request (is_pending: true).
 * The dialog needs a moment to render, so wait for it, and wait for the response before the test navigates away.
 */
async function confirmVisibilityRequest(page, action) {
  await page.getByRole('button', { name: action, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  const sent = page.waitForResponse(
    (r) => r.request().method() === 'POST' && /\/toggle-visibility$/.test(new URL(r.url()).pathname),
    { timeout: 30_000 },
  );
  await dialog.getByRole('button', { name: action, exact: true }).click();
  const response = await sent;
  expect(response.ok(), `toggle-visibility returned ${response.status()}`).toBe(true);
}

/** The hide button on a published course. A staging change (creates an admin request). */
export async function requestHide(page) {
  await confirmVisibilityRequest(page, 'إخفاء');
}

/** The republish button on a hidden course. A staging change (creates an admin request). */
export async function requestRepublish(page) {
  await confirmVisibilityRequest(page, 'إعادة نشر');
}

/** Opens the "المحتوى" tab (lectures). */
export async function openLecturesTab(page) {
  await page.getByRole('tab', { name: 'المحتوى' }).click();
  await expect(page.getByRole('heading', { name: 'محاضرات الكورس' })).toBeVisible({ timeout: 15_000 });
}

/** The lecture row button for a title (verified aria-label "<title> — <status>"). */
export function lectureRow(page, title) {
  return page.locator(`button[aria-label^="${title} —"]`);
}

/** The status word of a lecture row ("قيد المراجعة" ...), read from the verified aria-label. */
export async function lectureStatus(page, title) {
  const label = await lectureRow(page, title).first().getAttribute('aria-label');
  return label.split('—').pop().trim();
}

/** "shown/declared" counter of the lectures heading, for example { shown: 1, declared: 3 } from "1/3". */
export async function lectureCounter(page) {
  const read = async () => {
    const text = await page.getByRole('heading', { name: 'محاضرات الكورس' }).locator('xpath=..').innerText();
    const m = text.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return { shown: NaN, declared: NaN }; // not loaded yet
    return { shown: Number(m[1]), declared: Number(m[2]) };
  };
  // Verified live (2026-11-15): the counter first shows "0/<declared>" while the lectures load, then the real value.
  // Return only a value that stays the same on two reads one second apart.
  let last = await read();
  for (let i = 0; i < 15; i += 1) {
    await page.waitForTimeout(1000);
    const next = await read();
    if (!Number.isNaN(next.declared) && next.shown === last.shown && next.declared === last.declared) return next;
    last = next;
  }
  return last;
}

/** Opens a lecture's menu (the verified button "تعديل <title>") and picks an item. PROVISIONAL menu items. */
export async function lectureMenuAction(page, title, itemPattern) {
  await page.getByRole('button', { name: `تعديل ${title}` }).click();
  await page.getByRole('menuitem', { name: itemPattern }).first().click();
}

/** Renames a lecture through its menu and saves. PROVISIONAL form and save labels. A staging change. */
export async function editLecture(page, title, newTitle) {
  await lectureMenuAction(page, title, /تعديل/);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'عنوان المحاضرة' }).fill(newTitle);
  await dialog.getByRole('button', { name: /حفظ|تأكيد|إرسال/ }).last().click();
}

/** Deletes a lecture through its menu and confirms. PROVISIONAL. A staging change. */
export async function deleteLecture(page, title) {
  await lectureMenuAction(page, title, /حذف/);
  // Verified live (2026-11-15): the dialog has the buttons "رجوع" and "حذف"; confirming sends DELETE /api/course/lectures/<id>.
  // For a Published lecture the answer is a delete REQUEST (field course_lecture_delete) and the lecture stays listed.
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  const sent = page.waitForResponse(
    (r) => r.request().method() === 'DELETE' && /\/api\/course\/lectures\/\d+$/.test(new URL(r.url()).pathname),
    { timeout: 30_000 },
  );
  await dialog.getByRole('button', { name: 'حذف', exact: true }).click();
  const response = await sent;
  expect(response.ok(), `DELETE lecture returned ${response.status()}`).toBe(true);
}

/** Adds a lecture from the detail page: the verified button "إضافة محاضرة جديدة", then a PROVISIONAL form. A staging change. */
export async function addLectureFromDetail(page, { title, video }) {
  await page.getByRole('button', { name: 'إضافة محاضرة جديدة' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Verified live (2026-11-15): this form has the title field name="title", a video input accept="video/*",
  // the buttons "إضافة محاضرة أخرى", "إضافة" (submit) and "إغلاق". The upload runs after the click, so wait for the dialog to close.
  await dialog.locator('input[name=title]').fill(title);
  await dialog.locator('input[type=file][accept="video/*"]').setInputFiles(video);
  // Seen once (2026-11-15, TR-CRS-047): a click made right after choosing the file left the dialog open. Wait for the file
  // chip (its remove button) and a moment, as in a manual add, before pressing "إضافة".
  await dialog.getByRole('button', { name: /^Remove / }).waitFor({ timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await dialog.getByRole('button', { name: 'إضافة', exact: true }).click();
  await expect(dialog).toBeHidden({ timeout: 120_000 });
}

/** Text of the content-requests page, for asserting that a request was created. */
export async function contentRequestsText(page, baseUrl) {
  await page.goto(`${baseUrl}/ar/trainer/content-management-requests`);
  await page.waitForTimeout(4500);
  const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  // Found live (2026-11-15): once a request exists, GET /api/course/actions answers 500 (a PHP ParseError in
  // CourseActionResource.php) and this page shows the error text. Fail loudly: an error message would otherwise make
  // checks such as "not.toContain" or "at most one mention" pass for the wrong reason.
  if (/syntax error|ParseError|Server Error|Internal Server Error/i.test(text)) {
    throw new Error(`The Content Requests page shows a server error instead of the request list: "${text.slice(0, 160)}"`);
  }
  return text;
}
