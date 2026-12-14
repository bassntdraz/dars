// Content-management requests: reading the trainer's requests and the state of the content they point to.
//
// VERIFIED LIVE (2026-11-16):
//   - The requests page (/ar/trainer/content-management-requests) is fed by GET /api/course/actions?pagination=on&limit_per_page=100.
//     Every item has resource_type (course, consultation, lecture), resource_id, a title in the form
//     'طلب <نوع> <محتوى> "<العنوان>"', status "verified", and pending_changes[] with field and status ("pending").
//     Only PENDING requests are listed: no request that an admin already decided (approved or rejected) is shown.
//   - A row on the page shows the title (type and related content), the status label "قيد المراجعة" and the date; there is no
//     detail screen. Its only buttons are "تعديل الطلب" (when can_edit) and "إلغاء الطلب" (when can_delete).
//   - The content state is read from GET /api/course/courses/<id>, /api/course/consultations/<id> and /api/course/lectures/<id>
//     (is_hidden, has_hidden_request, has_delete_request, subscribers_count, name/title).
import { expect } from '@playwright/test';

/** Opens the requests page and returns a small API client that reuses the page's own bearer token. */
export async function apiSession(page, baseUrl) {
  let token;
  let origin;
  const onRequest = (request) => {
    const auth = request.headers().authorization;
    if (auth && request.url().includes('/api/')) {
      token = auth;
      origin = new URL(request.url()).origin;
    }
  };
  page.on('request', onRequest);
  await page.goto(`${baseUrl}/ar/trainer/content-management-requests`);
  await expect.poll(() => token, { timeout: 60_000 }).toBeTruthy();
  page.off('request', onRequest);
  return {
    async get(path) {
      const response = await page.request.get(`${origin}/api/${path}`, { headers: { authorization: token, accept: 'application/json', 'accept-language': 'ar' } });
      let body = {};
      try { body = await response.json(); } catch { /* not JSON */ }
      return { status: response.status(), body };
    },
  };
}

/** The pending requests of the signed-in trainer, as the API returns them. */
export async function readRequests(api) {
  const { body } = await api.get('course/actions?pagination=on&limit_per_page=100');
  return body.data || [];
}

/** The request of a resource whose title contains the text, or undefined. */
export const findRequest = (requests, text) => requests.find((r) => r.title.includes(text));

/** The notifications of the signed-in trainer (title and body). */
export async function readNotifications(api) {
  const { body } = await api.get('notifications?pagination=on&limit_per_page=100');
  return (body.data || []).map((n) => ({ title: n.title, body: n.body, at: n.created_at }));
}

/** The state of a course, consultation, or lecture. A missing item answers a status other than 200 or a body code other than 200. */
export async function contentState(api, kind, id) {
  const path = { course: 'course/courses', consultation: 'course/consultations', lecture: 'course/lectures' }[kind];
  const { status, body } = await api.get(`${path}/${id}`);
  return { exists: status === 200 && body.code === 200, data: body.data || {} };
}
