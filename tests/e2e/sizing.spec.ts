import { test, expect } from '@playwright/test';

const PAGES = ['/zh/', '/zh/item/pork-floss/', '/en/declare/', '/fr/c/meat/', '/es/cny/', '/en/about/', '/zh/list/'];

test.describe('every tap target and every line of text', () => {
  // The card titles are checked through the card itself.
  test('result cards are at least 48px tall', async ({ page }) => {
    await page.goto('/zh/c/meat/');
    const h = await page.locator('.result').first().evaluate((e) => e.getBoundingClientRect().height);
    expect(h).toBeGreaterThanOrEqual(48);
  });

  for (const url of PAGES) {
    test(`links and buttons are at least 48px tall on ${url}`, async ({ page }) => {
      await page.goto(url);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main a, main button, .rail a, .rail button, header a, header summary, footer a')]
          // Card titles stretch an ::after over the whole card, so the real target is the card.
          .filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && !e.matches('.result a.title'))
          .map((e) => ({ t: (e.textContent || '').trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) }))
          .filter((r) => r.h < 47.5 || r.w < 24));
      expect(small, JSON.stringify(small)).toEqual([]);
    });

    test(`text is at least 17px on ${url}`, async ({ page }) => {
      await page.goto(url);
      const tiny = await page.evaluate(() => {
        const out: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const n = walker.currentNode as Text;
          const el = n.parentElement!;
          if (!n.textContent!.trim() || !el.offsetParent || el.closest('.list-count, .sr-only, .skip, .watermark, .mk, script, [aria-hidden="true"]')) continue;
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs < 17) out.push(`${fs}px ${n.textContent!.trim().slice(0, 20)}`);
        }
        return [...new Set(out)];
      });
      expect(tiny, tiny.join(' | ')).toEqual([]);
    });
  }
});
