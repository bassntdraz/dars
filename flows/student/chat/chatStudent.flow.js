// Student-side chat helpers for the cross-role chat cases (Module 6).
//
// PROVISIONAL: no student chat screen was ever inspected (the two graduate students were reached only up to the student
// home). The header button "الرسائل" and the conversation controls are ASSUMED to match the trainer side (verified there:
// rows "فتح المحادثة مع <name>", composer "اكتب رسالتك...", button "إرسال"). Verify at the first run.
// Sending changes staging data: only tests tagged @modifies-staging call studentSend().
import { expect } from '@playwright/test';

/** Opens the student's conversation with the named trainer from the header "الرسائل" button. PROVISIONAL. */
export async function studentOpenConversation(page, baseUrl, participantName) {
  await page.goto(`${baseUrl}/ar/student`);
  await page.getByRole('button', { name: 'الرسائل', exact: true }).click();
  const row = page.getByRole('button', { name: `فتح المحادثة مع ${participantName}`, exact: true });
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await expect(page.getByPlaceholder('اكتب رسالتك...')).toBeVisible({ timeout: 20_000 });
}

/** Sends a message from the open student conversation. PROVISIONAL control names. A staging change. */
export async function studentSend(page, text) {
  await page.getByPlaceholder('اكتب رسالتك...').fill(text);
  await page.getByRole('button', { name: 'إرسال', exact: true }).click();
}

/** Message texts of the open student conversation (PROVISIONAL: same markup as the trainer side). */
export function studentMessageTexts(page) {
  return page.locator('main div[dir="ltr"]:has(p[dir="auto"]) p[dir="auto"]').allInnerTexts();
}
