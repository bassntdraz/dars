// Trainer "My Courses" page (/ar/trainer/courses). All locators verified on staging (read-only).
// The inspected account has no courses, so course cards and their actions are NOT mapped.
import { expect } from '@playwright/test';
import { TrainerSidebar } from '../components/TrainerSidebar.js';
import { AddCourseDialog } from './AddCourseDialog.js';

export class MyCoursesPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.sidebar = new TrainerSidebar(page);

    this.heading = page.getByRole('heading', { name: 'كورساتي', exact: true });
    this.addCourseButton = page.getByRole('button', { name: 'إضافة كورس جديد' });
    this.search = page.getByPlaceholder('ابحث عن شيء معين أو مطلوب...');

    // Course-type filters (toggle buttons: aria-pressed becomes "true" when clicked).
    this.educationalFilter = page.getByRole('button', { name: 'تعليمي', exact: true });
    this.professionalFilter = page.getByRole('button', { name: 'مهني', exact: true });

    // Status tabs.
    this.tabs = {
      all: page.getByRole('button', { name: 'الكل', exact: true }),
      pending: page.getByRole('button', { name: 'قيد المراجعة', exact: true }),
      published: page.getByRole('button', { name: 'منشورة', exact: true }),
      rejected: page.getByRole('button', { name: 'مرفوض', exact: true }),
      hidden: page.getByRole('button', { name: 'مخفي', exact: true }),
    };

    this.emptyState = page.getByRole('heading', { name: 'لا توجد كورسات' });

    // "Choose course type" dialog opened by "Add new course".
    this.typeDialog = page
      .getByRole('dialog')
      .filter({ has: page.getByRole('heading', { name: 'اختر نوع الكورس' }) });
    this.educationalType = this.typeDialog.getByRole('button', { name: 'كورس تعليمي' });
    this.professionalType = this.typeDialog.getByRole('button', { name: 'كورس مهني' });
    this.typeDialogClose = this.typeDialog.getByRole('button', { name: 'إغلاق' });
  }

  /** @param {string} baseUrl */
  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/ar/trainer/courses`);
    // Staging shows a full-page spinner before the page renders; the 5 s default is too short (seen as a failure in the first run).
    await expect(this.heading).toBeVisible({ timeout: 45_000 });
  }

  /**
   * Opens "Add new course", chooses a type, and returns the Step 1 dialog.
   * Nothing is saved: the dialog only opens.
   * @param {'educational' | 'professional'} type
   * @returns {Promise<AddCourseDialog>}
   */
  async openAddCourse(type) {
    await this.addCourseButton.click();
    await expect(this.typeDialog).toBeVisible();
    await (type === 'professional' ? this.professionalType : this.educationalType).click();
    const dialog = new AddCourseDialog(this.page);
    await dialog.expectOpened();
    return dialog;
  }
}
