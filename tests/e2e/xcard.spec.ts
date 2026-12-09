import { test, expect, type Page } from '@playwright/test';

// The card waits a few seconds after a result. The fake clock skips the wait.
async function open(page: Page, url: string) {
  await page.clock.install();
  await page.goto(url);
}

test.describe('X follow card', () => {
  test('hidden on load, shown after a result, inline on phones', async ({ page }) => {
    await open(page, '/zh/item/pork-floss/');
    const card = page.getByTestId('xcard');
    await expect(card).toBeHidden();
    await page.clock.fastForward(2000);
    await expect(card).toBeHidden();
    await page.clock.fastForward(3000);
    await expect(card).toBeVisible();
    expect(await card.evaluate((e) => getComputedStyle(e).position)).toBe('relative');
    // It sits after the verdict and its sources, never over them.
    const verdict = await page.getByTestId('verdict').boundingBox();
    const box = await card.boundingBox();
    expect(box!.y).toBeGreaterThan(verdict!.y + verdict!.height);
  });

  test('links to the X profile in a new tab', async ({ page }) => {
    await open(page, '/en/item/pork-floss/');
    await page.clock.fastForward(5000);
    const follow = page.getByTestId('xcard').getByRole('link', { name: 'Follow @Wendy_YunZi' });
    await expect(follow).toHaveAttribute('href', 'https://x.com/Wendy_YunZi');
    await expect(follow).toHaveAttribute('target', '_blank');
    await expect(follow).toHaveAttribute('rel', /noopener/);
  });

  test('stays hidden after it is closed', async ({ page }) => {
    await open(page, '/fr/item/pork-floss/');
    await page.clock.fastForward(5000);
    const card = page.getByTestId('xcard');
    await card.getByRole('button', { name: 'Fermer' }).click();
    await expect(card).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
    await page.reload();
    await page.clock.fastForward(10000);
    await expect(card).toBeHidden();
  });

  test('Esc closes it', async ({ page }) => {
    await open(page, '/es/item/pork-floss/');
    await page.clock.fastForward(5000);
    const card = page.getByTestId('xcard');
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
  });

  test('on the home page it waits for a search result', async ({ page }) => {
    await open(page, '/zh/');
    const card = page.getByTestId('xcard');
    await page.clock.fastForward(10000);
    await expect(card).toBeHidden();
    await page.locator('#q').fill('肉松');
    await expect(page.locator('#results li').first()).toBeVisible();
    await page.clock.fastForward(5000);
    await expect(card).toBeVisible();
  });
});

test.describe('X follow card on a wide screen', () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });
  test('floats in the bottom right corner without covering the verdict', async ({ page }) => {
    await open(page, '/zh/item/pork-floss/');
    await page.clock.fastForward(5000);
    const card = page.getByTestId('xcard');
    await expect(card).toBeVisible();
    // Measure the resting layout box; the entry slide may still be running.
    const box = await card.evaluate((e) => ({ x: e.offsetLeft, y: e.offsetTop, width: e.offsetWidth, height: e.offsetHeight }));
    expect(await card.evaluate((e) => getComputedStyle(e).position)).toBe('fixed');
    const vw = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    expect(box.x + box.width).toBeLessThanOrEqual(vw.w - 16);
    expect(box.y + box.height).toBeLessThanOrEqual(vw.h - 16);
    const v = (await page.getByTestId('verdict').boundingBox())!;
    const overlap = box.x < v.x + v.width && box.x + box.width > v.x && box.y < v.y + v.height && box.y + box.height > v.y;
    expect(overlap).toBe(false);
  });
});
