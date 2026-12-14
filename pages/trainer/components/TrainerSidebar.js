// Trainer dashboard sidebar. Items are <button> elements (no links, no hrefs), verified on staging.
// Reusable by every trainer page object.

export class TrainerSidebar {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    const item = (name) => page.getByRole('button', { name, exact: true });
    this.home = item('الرئيسية');
    this.courses = item('كورساتي');
    this.consultations = item('الاستشارات');
    this.consultationSchedule = item('مواعيد الاستشارات');
    this.contentRequests = item('طلبات إدارة المحتوى');
    this.settings = item('الإعدادات');
    this.logout = item('تسجيل الخروج');
  }
}
