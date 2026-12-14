// Read-only readers for the wallet pages. Verified on staging (data trainer, 2026-11-09):
//   - /ar/trainer/wallet shows "الرصيد المتاح" and the latest transactions;
//   - /ar/trainer/wallet/transactions shows ul[aria-label="آخر المعاملات"] > li > button[aria-label="فتح تفاصيل المعاملة <id>"];
//     each row has a signed amount (span[dir=ltr]) with "ج.م", a <time datetime>, a type paragraph, and an id paragraph;
//     after the last row the page says "لقد وصلت إلى نهاية المعاملات.".
// Types seen: شحن رصيد, غرامة إلغاء استشارة, خصم رصيد من الإدارة, مستحقات استشارة, تعويض إلغاء استشارة, أرباح كورس.
import { expect } from '@playwright/test';

/**
 * All transactions on the transactions page, newest first.
 * @returns {Promise<{ amount: number, type: string, id: string, date: string }[]>}
 */
export async function readTransactions(page, baseUrl) {
  await page.goto(`${baseUrl}/ar/trainer/wallet/transactions`);
  // The list loads more rows as it is scrolled (infinite scroll), so scroll down until the end message shows.
  const end = page.getByText('لقد وصلت إلى نهاية المعاملات.');
  for (let i = 0; i < 75 && !(await end.isVisible().catch(() => false)); i += 1) {
    // The list loads 12 rows at a time when its last row scrolls into view.
    await page.locator('ul[aria-label="آخر المعاملات"] > li').last().scrollIntoViewIfNeeded().catch(() => {});
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(1200);
  }
  await expect(end).toBeVisible({ timeout: 15_000 });
  return page.locator('ul[aria-label="آخر المعاملات"] > li').evaluateAll((lis) =>
    lis.map((li) => {
      const paragraphs = [...li.querySelectorAll('p')].map((p) => p.textContent.trim());
      const amountText = li.querySelector('span[dir="ltr"]')?.textContent ?? '0';
      return {
        amount: Number(amountText.replace(/[^\d.+-]/g, '')),
        type: paragraphs[1] ?? '',
        id: paragraphs[2] ?? '',
        date: li.querySelector('time')?.getAttribute('datetime') ?? '',
      };
    }),
  );
}

/** Sum of the amounts of the transactions of one type. */
export function sumOfType(transactions, type) {
  return transactions.filter((t) => t.type === type).reduce((total, t) => total + t.amount, 0);
}

/** The available balance shown on the wallet page. */
export async function readBalance(page, baseUrl) {
  await page.goto(`${baseUrl}/ar/trainer/wallet`);
  const label = page.getByText('الرصيد المتاح', { exact: true });
  await expect(label).toBeVisible({ timeout: 20_000 });
  const text = await label.locator('xpath=..').innerText();
  return Number(text.replace(/,/g, '').match(/-?\d+(\.\d+)?/)[0]);
}

/**
 * The wallet data as the API returns it (exact amounts). The wallet screens show amounts rounded to whole numbers (verified
 * 2026-11-16: API 137.7 / 6.1 / 2.5 and balance 280.27 are shown as 138 / 6 / 3 and 280), so exact amounts must come from here.
 * @returns {Promise<{ balance: number, transactions: { id: string, type: string, amount: number }[] }>}
 */
export async function readWalletApi(page, baseUrl) {
  const answered = page.waitForResponse((r) => r.request().method() === 'GET' && /\/api\/course\/wallet\?/.test(r.url()), { timeout: 60_000 });
  await page.goto(`${baseUrl}/ar/trainer/wallet/transactions`);
  const body = await (await answered).json();
  return {
    balance: Number(body.balance),
    transactions: (body.data || []).map((t) => ({ id: String(t.code), type: t.operation_type, typeText: t.operation_type_text, status: t.status, amount: Number(t.amount) })),
  };
}

/**
 * Exact wallet figures: the signed transaction amounts and the balance, with the exact values from the API (the screens round to
 * whole numbers) and the sign from the screen row (the API amount is always positive; its type says debit or credit).
 */
export async function readWalletExact(page, baseUrl) {
  const ui = await readTransactions(page, baseUrl);
  const api = await readWalletApi(page, baseUrl);
  const exact = new Map(api.transactions.map((t) => [t.id, t.amount]));
  return {
    balance: api.balance,
    transactions: ui.map((t) => ({ ...t, amount: (t.amount < 0 ? -1 : 1) * (exact.get(t.id) ?? Math.abs(t.amount)) })),
  };
}
