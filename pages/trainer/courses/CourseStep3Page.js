// Add Course, Step 3 (رفع المحاضرة). Locators verified on staging by read-only inspection (INSPECTION-courses.md,
// Addendum 2): lecture title, the video-source group with "رفع من الملفات" (default) and "رفع من Bunny", the Bunny field
// "رابط فيديو Bunny", the hidden video input (accept video/mp4, video/quicktime, video/x-msvideo), the attachments
// control (accept image/*,.pdf), and the buttons "السابق", "إضافة الكورس" (the FINAL SUBMIT), "إغلاق".
// PROVISIONAL: the control that adds a second lecture (labelled "إضافة محاضرة" in 04 section 3) and anything shown after
// the final submit. Nothing in this page object clicks "إضافة الكورس" except submit(), which only tests tagged
// @modifies-staging on a DISPOSABLE trainer may call.
import { expect } from '@playwright/test';

export class CourseStep3Page {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} dialog the "اضافة كورس" dialog
   */
  constructor(page, dialog) {
    this.page = page;
    this.dialog = dialog;
    this.lectureTitle = dialog.getByRole('textbox', { name: 'عنوان المحاضرة' });
    this.sourceGroup = dialog.getByRole('group', { name: 'مصدر فيديو المحاضرة' });
    this.fileMode = dialog.getByRole('button', { name: 'رفع من الملفات' });
    this.bunnyMode = dialog.getByRole('button', { name: 'رفع من Bunny' });
    this.bunnyUrl = dialog.getByRole('textbox', { name: 'رابط فيديو Bunny' });
    this.videoInput = dialog.locator('input[type=file][accept*="video/mp4"]');
    this.attachInput = dialog.locator('input[type=file][accept="image/*,.pdf"]');
    this.previous = dialog.getByRole('button', { name: 'السابق' });
    this.submitButton = dialog.getByRole('button', { name: 'إضافة الكورس' });
    this.close = dialog.getByRole('button', { name: 'إغلاق' });
    // PROVISIONAL: adds one more lecture inside the wizard.
    this.addLectureButton = dialog.getByRole('button', { name: /إضافة محاضرة/ });
  }

  async expectOpened(timeout = 15_000) {
    await expect(this.lectureTitle).toBeVisible({ timeout });
  }

  /** True when Step 3 is showing (used to tell whether Step 2 advanced). */
  async isOpen(timeout = 4_000) {
    return this.lectureTitle.waitFor({ state: 'visible', timeout }).then(() => true, () => false);
  }

  /** Types the lecture title. */
  async fillTitle(title) {
    await this.lectureTitle.fill(title);
  }

  /** Chooses the file video source and attaches a video (a path, or { name, mimeType, buffer }). */
  async attachVideo(file) {
    await this.fileMode.click();
    await this.videoInput.setInputFiles(file);
  }

  /** Chooses the Bunny source and types its URL. */
  async useBunny(url) {
    await this.bunnyMode.click();
    await this.bunnyUrl.fill(url);
  }

  /** Attaches an optional lecture attachment (image or PDF). */
  async attach(file) {
    await this.attachInput.setInputFiles(file);
  }

  /** The FINAL submit. A staging change: only for disposable trainers. */
  async submit() {
    await this.submitButton.click();
  }

  /** True while the wizard dialog is still on screen (a rejected submit leaves it open). */
  async stillOpen(timeout = 4_000) {
    return this.dialog.waitFor({ state: 'hidden', timeout }).then(() => false, () => true);
  }
}
