// Course creation through the "Add course" wizard (Step 1, Step 2, Step 3, final submit).
//
// Verified on staging by read-only inspection: the type dialog, Step 1, Step 2, Step 3, and the list card (article with
// an h3 title and a status badge such as "قيد المراجعة"). NOT verified, because the final submit was never clicked:
// what the app shows after "إضافة الكورس". Success is therefore judged by the course appearing in the list.
//
// createCourse() WRITES a course on staging. Only tests tagged @modifies-staging on a DISPOSABLE trainer may call it.
// Everything before the final submit is client-side only (no draft is created, ASM-CRS-03).
import fs from 'node:fs';
import { expect } from '@playwright/test';
import { MyCoursesPage } from '../../../pages/trainer/courses/MyCoursesPage.js';
import { CourseStep2Page } from '../../../pages/trainer/courses/CourseStep2Page.js';
import { CourseStep3Page } from '../../../pages/trainer/courses/CourseStep3Page.js';
import { trainerFiles } from '../../../test-data/trainer/profile.js';

/** A unique, readable title so a created course can be found again. */
export function uniqueTitle(prefix = 'Automation Course') {
  return `${prefix} ${String(Date.now()).slice(-7)}${Math.floor(Math.random() * 90 + 10)}`;
}

export const DEFAULT_COURSE = Object.freeze({
  description: 'Automation course description.',
  declaredLectures: '1',
  duration: '5',
  price: '100',
});

/** An in-memory file for setInputFiles (name, MIME type, and either bytes or a size in bytes). */
export function inMemoryFile(name, mimeType, bytesOrSize) {
  const buffer = Buffer.isBuffer(bytesOrSize) ? bytesOrSize : Buffer.alloc(bytesOrSize);
  return { name, mimeType, buffer };
}

/** The real JPEG and PDF fixtures as in-memory files under a chosen name. */
export const fixtureAs = (name, mimeType, path) => inMemoryFile(name, mimeType, fs.readFileSync(path));

/** Opens the Add course wizard at Step 1 (Educational by default). Nothing is saved. */
export async function openStep1(page, baseUrl, type = 'educational') {
  const myCourses = new MyCoursesPage(page);
  await myCourses.goto(baseUrl);
  return myCourses.openAddCourse(type);
}

/** Attaches a cover image and an intro video in Step 1 and waits until both file names are shown. */
export async function attachRequiredMedia(step1, { cover = trainerFiles.photo, video = trainerFiles.video } = {}) {
  await step1.dialog.locator('input[type=file][accept="image/*"]').setInputFiles(cover);
  await step1.dialog.locator('input[type=file][accept="video/*"]').setInputFiles(video);
  const name = (f) => (typeof f === 'string' ? f.split(/[\\/]/).pop() : f.name);
  await expect(step1.dialog.getByText(name(cover))).toBeVisible({ timeout: 30_000 });
  await expect(step1.dialog.getByText(name(video))).toBeVisible({ timeout: 90_000 });
}

/** Fills Step 1 completely (title, description, cover, video, optional attachment) without pressing Next. */
export async function fillStep1(step1, { title, description = DEFAULT_COURSE.description, attachment } = {}) {
  await step1.fill({ title, description });
  await attachRequiredMedia(step1);
  if (attachment) await step1.dialog.locator('input[type=file][accept="image/*,.pdf"]').setInputFiles(attachment);
}

/** Presses Next on Step 1 and returns the Step 2 page object once Step 2 is showing. */
export async function toStep2(page, step1) {
  await step1.clickNext();
  const step2 = new CourseStep2Page(page, step1.dialog);
  await step2.expectOpened();
  return step2;
}

/**
 * Types a custom learning topic and confirms it. PROVISIONAL: the combobox "ماذا سنتعلم" is verified (it is a free text
 * input in the edit wizard, with removable chips whose aria-label is "<topic> ✕"); confirming with Enter is a guess.
 */
export async function addTopic(step2, text) {
  await step2.learningTopics.fill(text);
  await step2.learningTopics.press('Enter');
}

/**
 * Fills Step 2: a specialty, one learning topic (or the given custom topics), and the numbers.
 * @param {{ declaredLectures?: string, duration?: string, price?: string, topics?: string[], requirements?: string, outcomes?: string }} values
 */
export async function fillStep2(page, step2, values = {}) {
  const { declaredLectures = DEFAULT_COURSE.declaredLectures, duration = DEFAULT_COURSE.duration, price = DEFAULT_COURSE.price, topics, requirements, outcomes } = values;
  if (topics?.length) {
    await step2.specialty.click();
    await page.getByRole('option', { name: 'تخصص هندسي', exact: true }).click();
    for (const topic of topics) await addTopic(step2, topic);
  } else {
    await step2.chooseRequiredDefaults(page);
  }
  if (requirements !== undefined) await step2.requirements.fill(requirements);
  if (outcomes !== undefined) await step2.outcomes.fill(outcomes);
  await step2.fillNumbers({ lectures: declaredLectures, duration, price });
}

/** Presses Next on Step 2 and returns the Step 3 page object (call isOpen() to learn whether it advanced). */
export async function toStep3(page, step2) {
  await step2.next.click();
  return new CourseStep3Page(page, step2.dialog);
}

/** Opens the wizard and fills Steps 1 and 2, ending on Step 3 (nothing is saved). */
export async function reachStep3(page, baseUrl, data = {}) {
  const course = { title: uniqueTitle(), ...data };
  const step1 = await openStep1(page, baseUrl, course.type);
  await fillStep1(step1, course);
  const step2 = await toStep2(page, step1);
  await fillStep2(page, step2, course);
  const step3 = await toStep3(page, step2);
  await step3.expectOpened();
  return { step1, step2, step3, course };
}

/**
 * Fills one lecture form on Step 3. The first lecture uses the visible form; later ones click the PROVISIONAL
 * "إضافة محاضرة" control first. A lecture is { title, video?, bunny?, attachment? }; the default video is the MP4 fixture.
 */
export async function fillLecture(step3, lecture, index = 0) {
  if (index > 0) await step3.addLectureButton.click();
  await step3.lectureTitle.nth(index).fill(lecture.title);
  if (lecture.bunny) {
    await step3.bunnyMode.nth(index).click();
    await step3.bunnyUrl.nth(index).fill(lecture.bunny);
  } else {
    await step3.fileMode.nth(index).click();
    await step3.videoInput.nth(index).setInputFiles(lecture.video ?? trainerFiles.video);
  }
  if (lecture.attachment) await step3.attachInput.nth(index).setInputFiles(lecture.attachment);
}

/**
 * Creates a course with the given lectures and WAITS for the wizard to close. WRITES to staging.
 * @param {{ title?: string, description?: string, declaredLectures?: string, price?: string, topics?: string[], lectures: { title: string, video?: any, bunny?: string, attachment?: any }[] }} data
 * @returns {Promise<{ title: string }>}
 */
export async function createCourse(page, baseUrl, data) {
  const lectures = data.lectures ?? [];
  const { step3, course } = await reachStep3(page, baseUrl, { declaredLectures: String(Math.max(lectures.length, 1)), ...data });
  for (let i = 0; i < lectures.length; i++) await fillLecture(step3, lectures[i], i);
  // Verified live (2026-11-15): the wizard closes at once, then the video uploads to Bunny, and only then does the app
  // POST /api/course/courses. Leaving the page before that response cancels the save, so wait for it.
  const saved = waitForCourseSaved(page);
  await step3.submit();
  await expect(step3.dialog).toBeHidden({ timeout: 120_000 });
  const response = await saved;
  expect(response.ok(), `POST /api/course/courses returned ${response.status()}`).toBe(true);
  return { title: course.title };
}

/**
 * Presses the final submit and returns the server's verdict on the create-course request: { saved, code, id }.
 * Verified live: a rejected course answers HTTP 200 with { "code": 422 }; an accepted one has { "code": 200, data: { id } }.
 * WRITES a course on staging when the server accepts it, so only for disposable trainers.
 */
export async function submitForVerdict(page, step3) {
  const response = waitForCourseSaved(page, 180_000);
  await step3.submit();
  const body = await (await response).json().catch(() => ({}));
  return { saved: body.code === 200, code: body.code, id: body.data?.id };
}

/** Resolves with the response of the create-course request. Start it BEFORE pressing the final submit. */
export function waitForCourseSaved(page, timeout = 180_000) {
  return page.waitForResponse(
    (r) => r.request().method() === 'POST' && /\/api\/course\/courses$/.test(new URL(r.url()).pathname),
    { timeout },
  );
}

/** Number of course cards in the list whose title matches, on a status tab ("الكل" by default). */
export async function countCoursesByTitle(page, baseUrl, title, tab = 'الكل') {
  await page.goto(`${baseUrl}/ar/trainer/courses`);
  await page.getByRole('button', { name: tab, exact: true }).click();
  await page.waitForTimeout(2500);
  return page.locator('main article').filter({ hasText: title }).count();
}

/** Expects a course card with the title to be present (or absent) on a status tab. */
export async function expectCourseListed(page, baseUrl, title, { tab = 'الكل', present = true } = {}) {
  await page.goto(`${baseUrl}/ar/trainer/courses`);
  await page.getByRole('button', { name: tab, exact: true }).click();
  const card = page.locator('main article').filter({ hasText: title });
  if (present) await expect(card.first()).toBeVisible({ timeout: 30_000 });
  else {
    await page.waitForTimeout(3000);
    await expect(card).toHaveCount(0);
  }
  return card;
}

/** The status badge text of a listed course ("قيد المراجعة", ...). */
export async function listedStatus(page, title) {
  return (await page.locator('main article').filter({ hasText: title }).first().locator('[data-slot="badge"]').first().innerText()).trim();
}

/** PROVISIONAL student-side check: is the course visible to the student? (sidebar "الكورسات" is verified; the rest is not.) */
export async function studentSeesCourse(studentPage, baseUrl, title, { expectAbsent = false } = {}) {
  // Verified live (2026-11-15): the catalog is /ar/student/courses with the search box "ابحث عن كورس...", and it shows
  // "جارٍ التحميل" while loading (several seconds). A fixed short wait made "not found" look true before the list loaded.
  await studentPage.goto(`${baseUrl}/ar/student/courses`);
  await studentPage.getByPlaceholder('ابحث عن كورس...').fill(title);
  const card = studentPage.getByText(title, { exact: false }).first();
  if (!expectAbsent) return card.waitFor({ timeout: 30_000 }).then(() => true, () => false);
  // Absence only means something once the list has loaded: wait for the loading text to go, then let the search settle.
  await studentPage.getByText('جارٍ التحميل').waitFor({ state: 'hidden', timeout: 30_000 }).catch(() => {});
  await studentPage.waitForTimeout(3000);
  return (await card.count()) > 0;
}
