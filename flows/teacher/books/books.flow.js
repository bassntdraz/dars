// Books module (teacher side first): opening the books list of a subject and grade, the "نشر كتاب" dialog, and reading
// the result from the API.
//
// VERIFIED LIVE (2026-11-17), see docs/books/web-inspection.md:
//   - The teacher reaches books from الدروس → a subject → a grade → the "الكتب" tab:
//     /ar/teacher/lessons/<classroomId>/books?subject=<materialId>&academicYearId=<y>&classroomName=<n>&materialName=<m>&termId=<t>
//     The dialog "نشر كتاب" opens with the extra query createBook=true. The subject and grade come from that route.
//   - Dialog fields: #book-title, #book-description, a term <select> (first option empty), #book-price (number),
//     #book-cover (.jpeg .jpg .png .webp), #book-pdfs (PDF, several), and two buttons "جميع الطلاب" / "المشتركون فقط"
//     (aria-pressed; "جميع الطلاب" is the default), then "نشر" and "إغلاق".
//   - An incomplete form shows inline messages and sends NO request.
//   - The app answers HTTP 200 even for a rejected form: the verdict is the body's code.
import path from 'node:path';
import { expect } from '@playwright/test';

export const FILES = Object.freeze({
  cover: path.resolve('test-data/books/files/cover-ok.png'),
  cover2mb: path.resolve('test-data/books/files/cover-2mb.png'),
  cover2mbPlus1: path.resolve('test-data/books/files/cover-2mb-plus1.png'),
  coverJpg: path.resolve('test-data/books/files/cover-small.jpg'),
  coverBad: path.resolve('test-data/books/files/cover-bad.pdf'),
  pdf: path.resolve('test-data/books/files/book-ok.pdf'),
  pdfs: [1, 2, 3, 4, 5, 6].map((n) => path.resolve(`test-data/books/files/p${n}.pdf`)),
  docx: path.resolve('test-data/books/files/notes.docx'),
  // The PDF limit is 10 MB per file (decision 2026-11-17): exactly at the limit, and one byte over.
  pdfLimit: path.resolve('test-data/books/files/book-limit.pdf'),
  pdfOver: path.resolve('test-data/books/files/book-over.pdf'),
});

// The books teacher teaches Mathematics (material 115) and the student's grade is "الصف الثالث" (classroom 3).
export const SUBJECT = Object.freeze({ materialId: 115, materialName: 'مادة الرياضيات', classroomId: 3, classroomName: 'الصف الثالث', academicYearId: 6, termId: 11 });

/** URL of the books tab of the subject and grade. */
export function booksUrl(baseUrl, { create = false } = {}) {
  const q = new URLSearchParams({
    subject: String(SUBJECT.materialId),
    academicYearId: String(SUBJECT.academicYearId),
    classroomName: SUBJECT.classroomName,
    materialName: SUBJECT.materialName,
    termId: String(SUBJECT.termId),
  });
  if (create) q.set('createBook', 'true');
  return `${baseUrl}/ar/teacher/lessons/${SUBJECT.classroomId}/books?${q.toString()}`;
}

/** A unique title for a run (letters, digits, spaces only). */
export const uniqueTitle = (prefix = 'كتاب اختبار') => `${prefix} ${Date.now().toString().slice(-9)}`;

/** Opens the "نشر كتاب" dialog and returns it. */
export async function openAddBook(page, baseUrl) {
  await page.goto(booksUrl(baseUrl, { create: true }));
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 60_000 });
  await expect(dialog.locator('#book-title')).toBeVisible();
  return dialog;
}

/** A valid baseline book; pass overrides to change one field. */
export function validBook(overrides = {}) {
  return {
    title: uniqueTitle(),
    description: 'وصف مختصر لكتاب اختبار آلي صالح.',
    term: '11',
    price: '120',
    cover: FILES.cover,
    pdfs: [FILES.pdf],
    access: 'all',
    ...overrides,
  };
}

/** Fills the dialog. An undefined field is left untouched; null clears/skips it. */
export async function fillBook(dialog, book) {
  if (book.title !== undefined) await dialog.locator('#book-title').fill(book.title ?? '');
  if (book.description !== undefined) await dialog.locator('#book-description').fill(book.description ?? '');
  if (book.term) await dialog.locator('select').selectOption(book.term);
  if (book.price !== undefined) await dialog.locator('#book-price').fill(book.price ?? '');
  if (book.cover) await dialog.locator('#book-cover').setInputFiles(book.cover);
  if (book.pdfs && book.pdfs.length) await dialog.locator('#book-pdfs').setInputFiles(book.pdfs);
  if (book.access === 'subscribers') await dialog.getByRole('button', { name: 'المشتركون فقط', exact: true }).click();
  if (book.access === 'all') await dialog.getByRole('button', { name: 'جميع الطلاب', exact: true }).click();
}

/**
 * Presses "نشر" and reports what happened: { sent, status, code, body }.
 * sent=false means the form blocked the submission on its own (no request left the page).
 */
export async function submitBook(page, dialog, { startWait = 4000, wait = 120_000 } = {}) {
  // sent=false only when NO create request leaves the page shortly after the click (the form blocked it). Once a request has
  // started, its answer can take long (a 10 MB PDF needs ~25 s), so the answer is awaited for up to `wait` ms.
  let started = false;
  const onRequest = (request) => {
    if (request.method() === 'POST' && /\/api\/teacher\/books(\?|$)/.test(request.url())) started = true;
  };
  page.on('request', onRequest);
  const answer = page.waitForResponse((r) => r.request().method() === 'POST' && /\/api\/teacher\/books(\?|$)/.test(r.url()), { timeout: wait }).catch(() => null);
  try {
    await dialog.getByRole('button', { name: 'نشر', exact: true }).click();
    const deadline = Date.now() + startWait;
    while (!started && Date.now() < deadline) await page.waitForTimeout(100);
    if (!started) return { sent: false };
    const response = await answer;
    if (!response) return { sent: true, status: 0, code: undefined, body: undefined, noAnswer: true };
    const body = await response.json().catch(() => ({}));
    return { sent: true, status: response.status(), code: body.code, body };
  } finally {
    page.off('request', onRequest);
  }
}

/** True when the submission created a book. */
export const accepted = (result) => result.sent && result.code === 200;

/** The books list of the subject and grade, from the API the page itself uses. */
export async function readBooksApi(page, baseUrl) {
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && /\/api\/teacher\/books\?/.test(r.url()), { timeout: 60_000 });
  await page.goto(booksUrl(baseUrl));
  const body = await (await answered).json();
  return body.data || [];
}

/** URL of a teacher's book details page. */
export function bookDetailUrl(baseUrl, id) {
  return booksUrl(baseUrl).replace('/books?', `/books/${id}?`);
}

/** The newest book with this exact title in the subject/grade list, or undefined. */
export async function findBook(page, baseUrl, title) {
  const list = await readBooksApi(page, baseUrl);
  return list.filter((b) => b.title === title).sort((a, b) => b.id - a.id)[0];
}

/** The teacher's book as the details API returns it. */
export async function readBookApi(page, baseUrl, id) {
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && new RegExp(`/api/teacher/books/${id}(\\?|$)`).test(r.url()), { timeout: 60_000 });
  await page.goto(bookDetailUrl(baseUrl, id));
  const body = await (await answered).json();
  return body.data || {};
}
