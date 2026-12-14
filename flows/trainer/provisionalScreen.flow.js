// Opens a trainer screen whose route is not known. Tries each candidate route and looks for a heading. When none is
// found, the calling test skips with the question that would resolve it (for example Q-PR-02), instead of failing.
// A candidate route is a GUESS: the SPA answers any /ar/trainer/* path with HTTP 200 and an empty page, so only the
// heading proves a screen exists.

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} baseUrl
 * @param {{ paths: string[], heading: RegExp, question: string, test: import('@playwright/test').TestType<any, any> }} options
 * @returns {Promise<import('@playwright/test').Locator>} the heading locator of the screen found
 */
export async function openScreenOrSkip(page, baseUrl, { paths, heading, question, test }) {
  for (const path of paths) {
    await page.goto(`${baseUrl}${path}`);
    await page.waitForTimeout(3500);
    const found = page.getByRole('heading', { name: heading, level: 1 });
    if ((await found.count()) > 0) return found.first();
  }
  test.skip(true, `The screen was not found at ${paths.join(' or ')} (${question}). Provide its route to enable this case.`);
  return page.getByRole('heading').first();
}
