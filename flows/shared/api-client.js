// Shared API client for a role's own saved session (used by the Books and Challenges flows and their specs).
import { expect } from '@playwright/test';

/**
 * A small API client for a role's own session: opens its home page, captures the bearer token the page sends, and returns
 * { get(path) } that answers { status, body } in Arabic. Used to read exactly what a role can see.
 * @param {string} landing the role's app area: 'teacher', 'student' or 'parent'
 */
export async function apiClient(page, baseUrl, landing) {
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
  await page.goto(`${baseUrl}/ar/${landing}`);
  await expect.poll(() => token, { timeout: 90_000 }).toBeTruthy();
  page.off('request', onRequest);
  return {
    async get(pathAndQuery) {
      const response = await page.request.get(`${origin}/api/${pathAndQuery}`, { headers: { authorization: token, accept: 'application/json', 'accept-language': 'ar' } });
      let body = {};
      try { body = await response.json(); } catch { /* not JSON */ }
      return { status: response.status(), body };
    },
    /** A multipart POST with the same bearer token (used to replay what the UI sends, or to bypass the UI on purpose). */
    async post(pathAndQuery, form) {
      const response = await page.request.post(`${origin}/api/${pathAndQuery}`, { headers: { authorization: token, accept: 'application/json', 'accept-language': 'ar' }, multipart: form });
      let body = {};
      try { body = await response.json(); } catch { /* not JSON */ }
      return { status: response.status(), body };
    },
    /** A raw GET (for files): { status, contentType, bytes }. */
    async raw(urlOrPath) {
      const url = urlOrPath.startsWith('http') ? urlOrPath : `${origin}/api/${urlOrPath}`;
      const response = await page.request.get(url, { headers: { authorization: token, accept: '*/*' } });
      const buffer = await response.body().catch(() => Buffer.alloc(0));
      return { status: response.status(), contentType: response.headers()['content-type'] || '', bytes: buffer.length, head: buffer.subarray(0, 5).toString('latin1') };
    },
  };
}
