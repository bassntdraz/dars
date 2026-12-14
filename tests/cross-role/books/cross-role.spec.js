// Books, Module 4 (cross-role integration): the book travels Teacher → Admin (done by hand, round 1) → Student → Guardian → My Books.
// BK-X-001, 002, 005 (up to the admin step), 012, 013, 014 (partly), 015. X-006/007 (guardian buys) run in the Guardian module once
// admin round 2 approves books 143/142; X-008 runs in the Guardian module. The runs here only read: no purchase is made.
import fs from 'node:fs';
import { test, expect, requireRole } from '../../../fixtures/index.js';
import { env } from '../../../config/env.js';
import { apiClient } from '../../../flows/shared/api-client.js';
import { ownedBooks } from '../../../flows/student/books/booksStudent.flow.js';

const round = JSON.parse(fs.readFileSync('test-data/books/admin-round1.json', 'utf8'));
const CHILD = 944;

async function teacherBook(page, id) {
  const api = await apiClient(page, env.baseUrl, 'teacher');
  return (await api.get(`teacher/books/${id}`)).body.data;
}

test.describe.serial('Cross-role (books teacher, student, guardian)', () => {
  requireRole(test, ['bookTeacher', 'bookStudent', 'bookGuardian'], 'TCH1, STU, GRD');
  const seen = {};

  test('BK-X-001a | Published book: the teacher sees it approved and the student finds it in the store', async ({ bookTeacherPage: t, bookStudentPage: s }) => {
    seen.teacher = await teacherBook(t, round.approvedEveryone);
    expect(seen.teacher.is_verified).toBe('verified');
    const api = await apiClient(s, env.baseUrl, 'student');
    const book = (await api.get(`user/books/${round.approvedEveryone}`)).body.data;
    expect(book.title).toBe(seen.teacher.title);
    seen.student = book;
  });

  test('BK-X-001b | After the purchase the student owns it and the teacher\'s stats count it', async ({ bookStudentPage: s }) => {
    expect((await ownedBooks(s, env.baseUrl)).some((b) => b.book_id === round.approvedEveryone)).toBe(true);
    expect(seen.teacher.statistics.total_sales).toBeGreaterThanOrEqual(1);
  });

  test('BK-X-002 | Rejected book: the teacher sees the reason, the student cannot find or open it', async ({ bookTeacherPage: t, bookStudentPage: s }) => {
    const book = await teacherBook(t, round.rejected);
    expect(book.is_verified).not.toBe('verified');
    expect(book.rejection_reason).toBe(round.rejectionReason);
    const api = await apiClient(s, env.baseUrl, 'student');
    expect((await api.get(`user/books/${round.rejected}`)).body.code).not.toBe(200);
    const list = (await api.get(`user/books?search=${encodeURIComponent(book.title)}`)).body;
    const rows = list.data?.data || list.data || [];
    expect(rows.some((b) => b.id === round.rejected)).toBe(false);
  });

  test('BK-X-012 | One price (120) on the teacher, student and guardian views', async ({ bookStudentPage: s, bookGuardianPage: g }) => {
    expect(seen.teacher.price).toBe(120);
    expect(seen.student.price).toBe(120);
    const api = await apiClient(g, env.baseUrl, 'parent');
    expect((await api.get(`parent/books/${round.approvedEveryone}?student_id=${CHILD}`)).body.data.price).toBe(120);
  });

  test('BK-X-013 | The student paid 120 and the teacher earned 114 (5% commission)', async () => {
    expect(seen.teacher.statistics.total_profit).toBe(114);
    // 120 − 5% = 114; the commission rate is a business decision (OQ-25) — recorded, not asserted.
  });

  test('BK-X-015 | The guardian sees the same published book the student sees (same grade)', async ({ bookGuardianPage: g }) => {
    const api = await apiClient(g, env.baseUrl, 'parent');
    const book = (await api.get(`parent/books/${round.approvedEveryone}?student_id=${CHILD}`)).body.data;
    expect(book.title).toBe(seen.teacher.title);
    expect(book.classroom.id).toBe(3);
  });

  test('BK-X-001c | The owned PDF downloads (the end of the core flow)', async ({ bookStudentPage: s }) => {
    const owned = (await ownedBooks(s, env.baseUrl)).find((b) => b.book_id === round.approvedEveryone);
    const api = await apiClient(s, env.baseUrl, 'student');
    const file = await api.raw(owned.pdf_files[0].download_url);
    expect(file.status, 'known defect: the download endpoint answers 404 for an existing file').toBe(200);
    expect(file.head).toBe('%PDF-');
  });
});

test.describe('Blocked cross-role cases', () => {
  for (const [id, why] of [
    ['BK-X-003', 'no edit/resubmit control for a rejected book (OQ-06)'],
    ['BK-X-004', 'only one non-subscribed student exists; packages and chapter/lecture subscribers are Blocked'],
    ['BK-X-005', 'the printed order was created; its delivery needs an admin status change (not available)'],
    ['BK-X-006', 'waits for admin round 2 (books 143/142)'],
    ['BK-X-007', 'waits for admin round 2 (books 143/142)'],
    ['BK-X-009', 'no assistant account'],
    ['BK-X-010', 'no assistant account'],
    ['BK-X-011', 'needs network interruption, not authorised'],
    ['BK-X-014', 'needs a second grade-3 student account and a concurrent purchase, not authorised'],
    ['BK-X-016', 'no edit/hide/delete control for published books (OQ-07)'],
    ['BK-X-017', 'needs an admin suspension of the teacher (forbidden)'],
  ]) test(`${id} | ${why}`, () => { test.skip(true, why); });
});
