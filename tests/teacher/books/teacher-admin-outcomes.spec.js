// Books, Module 1 (Teacher): what the teacher, the student and the guardian see AFTER the admin's decisions.
// BK-ADM-002, 003, 005 and BK-TBS-001, 003, 004, 012.
//
// The admin acts by hand (no admin session). Round 1 (2026-11-17, test-data/books/admin-round1.json): books 133 (everyone), 139
// (subscribers only) and 118 (150-character title) were APPROVED; book 115 was REJECTED with the reason below. These cases verify the
// outcome and skip with the exact action when a decision has not been made yet.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { bookDetailUrl, readBooksApi } from '../../../flows/teacher/books/books.flow.js';
import { apiClient } from '../../../flows/shared/api-client.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const STATS = ['الأرباح', 'اجمالي المبيعات', 'عدد النسخ المطبوعة', 'عدد النسخ pdf'];

async function teacherBook(page, id) {
  const list = await readBooksApi(page, env.baseUrl);
  return list.find((b) => b.id === id);
}

async function openDetails(page, id) {
  await page.goto(bookDetailUrl(env.baseUrl, id));
  await expect(page.getByRole('button', { name: 'تعديل الكتاب' })).toBeVisible({ timeout: 90_000 });
}

test.describe('Admin decisions: teacher view (books teacher)', () => {
  requireRole(test, 'bookTeacher', 'TCH1');

  test('BK-TBS-001 | A published book shows the full details and no banner', async ({ bookTeacherPage: page }) => {
    const book = await teacherBook(page, round.approvedEveryone);
    test.skip(book?.is_verified !== 'verified', `Pending admin: approve book ${round.approvedEveryone}.`);
    await openDetails(page, round.approvedEveryone);
    const text = await page.locator('main').innerText();
    expect(text).toContain(book.title);
    expect(text).not.toContain('جاري المراجعة');
    expect(text).not.toContain('تم الرفض');
    expect(text).toContain('120');
    for (const label of STATS) expect(text).toContain(label);
    await expect(page.getByRole('button', { name: 'تعديل الكتاب' })).toBeVisible();
  });

  test('BK-TBS-004 | The "under review" banner is gone after approval', async ({ bookTeacherPage: page }) => {
    const book = await teacherBook(page, round.approvedEveryone);
    test.skip(book?.is_verified !== 'verified', `Pending admin: approve book ${round.approvedEveryone}.`);
    await openDetails(page, round.approvedEveryone);
    await expect(page.locator('main')).not.toContainText('جاري المراجعة');
    expect(book.is_verified).toBe('verified');
  });

  test('BK-TBS-003 | A rejected book shows "تم الرفض" and the exact reason', async ({ bookTeacherPage: page }) => {
    const book = await teacherBook(page, round.rejected);
    test.skip(book?.is_verified !== 'rejected', `Pending admin: reject book ${round.rejected} with the reason "${round.rejectionReason}".`);
    await openDetails(page, round.rejected);
    await expect(page.locator('main')).toContainText('تم الرفض');
    await expect(page.locator('main')).toContainText(round.rejectionReason);
    expect(book.rejection_reason).toBe(round.rejectionReason);
  });

  test('BK-TBS-012 | A rejected book can be edited (resubmission is recorded, not executed)', async ({ bookTeacherPage: page }) => {
    // PA T-06: a rejected item must offer a way to edit and resubmit. Verified: the edit control opens with the saved data. The
    // resubmission itself would put the shared rejected book back under review, so it is not executed here.
    const book = await teacherBook(page, round.rejected);
    test.skip(book?.is_verified !== 'rejected', `Pending admin: reject book ${round.rejected}.`);
    await openDetails(page, round.rejected);
    await page.getByRole('button', { name: 'تعديل الكتاب' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await expect(dialog.locator('#book-title')).toHaveValue(book.title);
    await dialog.getByRole('button', { name: 'إغلاق', exact: true }).click();
  });

  test('BK-ADM-005 | The teacher is notified of the admin decision', async ({ bookTeacherPage: page }) => {
    // Assumption (OQ-23): a notification names the decided book.
    const api = await apiClient(page, env.baseUrl, 'teacher');
    const { body } = await api.get('notifications?pagination=on&limit_per_page=100');
    const items = (body.data || []).map((n) => `${n.title} ${n.body}`);
    const book = await teacherBook(page, round.approvedEveryone);
    test.skip(book?.is_verified !== 'verified', 'Pending admin: approve the book first.');
    expect(items.some((t) => t.includes(book.title)), 'a notification mentions the approved book').toBe(true);
  });
});

test.describe('Admin decisions: student and guardian view (books student, books guardian)', () => {
  requireRole(test, ['bookTeacher', 'bookStudent', 'bookGuardian'], 'TCH1, STU, GRD');

  test('BK-ADM-002 | An approved book is available to the student and the guardian', async ({ bookTeacherPage: teacher, bookStudentPage: student, bookGuardianPage: guardian }) => {
    const book = await teacherBook(teacher, round.approvedEveryone);
    test.skip(book?.is_verified !== 'verified', `Pending admin: approve book ${round.approvedEveryone}.`);
    const studentApi = await apiClient(student, env.baseUrl, 'student');
    const list = await studentApi.get('user/books?source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((list.body.data || []).some((b) => b.id === round.approvedEveryone), 'the student store lists it').toBe(true);
    const detail = await studentApi.get(`user/books/${round.approvedEveryone}`);
    expect(detail.body.code).toBe(200);
    expect(detail.body.data.title).toBe(book.title);
    const guardianApi = await apiClient(guardian, env.baseUrl, 'parent');
    const gl = await guardianApi.get('parent/books?student_id=944&source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((gl.body.data || []).some((b) => b.id === round.approvedEveryone), 'the guardian store lists it for the child').toBe(true);
  });

  test('BK-ADM-003 | A rejected book is hidden from the student and the guardian', async ({ bookTeacherPage: teacher, bookStudentPage: student, bookGuardianPage: guardian }) => {
    const book = await teacherBook(teacher, round.rejected);
    test.skip(book?.is_verified !== 'rejected', `Pending admin: reject book ${round.rejected}.`);
    expect(book.rejection_reason).toBe(round.rejectionReason);
    const studentApi = await apiClient(student, env.baseUrl, 'student');
    const list = await studentApi.get('user/books?source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((list.body.data || []).some((b) => b.id === round.rejected)).toBe(false);
    const direct = await studentApi.get(`user/books/${round.rejected}`);
    expect(direct.body.code).not.toBe(200);
    const guardianApi = await apiClient(guardian, env.baseUrl, 'parent');
    const gl = await guardianApi.get('parent/books?student_id=944&source=all&order_by=latest&pagination=on&limit_per_page=100&page=1');
    expect((gl.body.data || []).some((b) => b.id === round.rejected)).toBe(false);
  });
});

test.describe('Admin screens (no admin session)', () => {
  test('BK-ADM-001 | A new book appears in the admin review queue', async () => {
    test.skip(true, 'Blocked: no admin session; the admin screen for books is used by the product owner by hand.');
  });
  test('BK-ADM-004 | Rejecting without a reason', async () => {
    test.skip(true, 'Blocked: needs the admin screen (and a decision on a mandatory reason, OQ-50).');
  });
  test('BK-ADM-006 | An approved subscribers-only book respects its access rule', async () => {
    test.skip(true, 'Covered in the Student module (BK-STP-04x): needs a student without a chapter subscription.');
  });
  test('BK-ADM-007 | The admin can disable review for books', async () => {
    test.skip(true, 'Blocked (OQ-05): the decision is that approval is mandatory; there is no setting to test.');
  });
  test('BK-ADM-008 | An approved book cannot be approved twice', async () => {
    test.skip(true, 'Blocked: needs the admin screen.');
  });
  test('BK-ADM-009 | The admin can open every PDF of a pending book', async () => {
    test.skip(true, 'Blocked: needs the admin screen.');
  });
  test('BK-ADM-010 | The PDF maximum size is configurable by the admin', async () => {
    test.skip(true, 'Blocked: the admin setting screen is not available to the tests; the limit is taken as 10 MB per file (BK-ADD-066/067).');
  });
});
