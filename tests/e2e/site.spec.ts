import { test, expect } from '@playwright/test';

test.describe('search', () => {
  test('Chinese name shows the right verdict and links to the item page', async ({ page }) => {
    await page.goto('/');
    await page.fill('#q', '肉松');
    const first = page.locator('#results li').first();
    await expect(first).toContainText('肉松');
    await expect(first.locator('.badge')).toHaveText('禁止携带');
    await first.locator('a.title').click();
    await expect(page).toHaveURL(/\/item\/pork-floss\/$/);
    await expect(page.getByTestId('verdict')).toContainText('禁止携带');
    await expect(page.getByTestId('verdict')).toContainText('所有食品都必须申报');
    await expect(page.getByTestId('verdict')).toContainText('以上按中国大陆出发');
  });

  test('pinyin with a typo and English both work', async ({ page }) => {
    await page.goto('/');
    await page.fill('#q', 'rousng');
    await expect(page.locator('#results li').first()).toContainText('肉松');
    await page.fill('#q', 'beef jerky');
    await expect(page.locator('#results li').first()).toContainText('牛肉干');
  });

  test('a miss shows the fourth state and official tools, never a guess', async ({ page }) => {
    await page.goto('/');
    await page.fill('#q', '电脑');
    const none = page.locator('#no-result');
    await expect(none).toBeVisible();
    await expect(none).toContainText('没查到官方规定，建议不带或申报');
    await expect(none.locator('a[href^="https://acir.aphis.usda.gov"]')).toBeVisible();
    await expect(page.locator('#results li')).toHaveCount(0);
  });

  test('query in the URL is restored and clearing brings back browse', async ({ page }) => {
    await page.goto('/?q=%E6%9C%88%E9%A5%BC');
    await expect(page.locator('#q')).toHaveValue('月饼');
    await expect(page.locator('#results li').first()).toContainText('月饼');
    await page.click('.search .clear');
    await expect(page.locator('#browse')).toBeVisible();
  });

  test('hint chips run a search', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-hint="茶叶"]');
    await expect(page.locator('#results li').first()).toContainText('茶叶');
  });
});

test.describe('pages', () => {
  test('item page shows sources with official links and an English section', async ({ page }) => {
    await page.goto('/item/egg-yolk-mooncake/');
    await expect(page.locator('h1')).toHaveText('蛋黄月饼能带进美国吗？');
    await expect(page.getByTestId('verdict')).toContainText('看成分或包装，申报后由官员决定');
    const src = page.locator('.source a[href^="https://www.aphis.usda.gov/"]').first();
    await expect(src).toBeVisible();
    await expect(page.locator('.source blockquote').first()).toContainText('Moon cakes');
    await expect(page.locator('#en-h')).toHaveText('In English');
    await expect(page.locator('.disclaimer')).toContainText('信息参考，不构成法律意见，以美国海关现场为准');
  });

  test('no page shows a bare 可以带 verdict', async ({ page }) => {
    for (const url of ['/', '/item/tea-leaves/', '/item/milk-powder/', '/c/sauce/']) {
      await page.goto(url);
      const text = await page.locator('main').innerText();
      expect(text.replace(/没有“可以带”这个结论/g, '')).not.toContain('可以带');
    }
  });

  test('category page groups items by verdict', async ({ page }) => {
    await page.goto('/c/meat/');
    await expect(page.locator('h2').first()).toContainText('禁止携带');
    await expect(page.locator('.result').first()).toBeVisible();
  });

  test('declare page quotes CBP penalties verbatim', async ({ page }) => {
    await page.goto('/declare/');
    await expect(page.locator('blockquote', { hasText: 'first time offenders $300' })).toBeVisible();
    await expect(page.locator('blockquote', { hasText: 'up to $1,000 per first-time offense' })).toBeVisible();
    await expect(page.locator('blockquote', { hasText: 'Question 11' })).toBeVisible();
  });

  test('unknown item points to an official lookup tool', async ({ page }) => {
    await page.goto('/item/bird-nest/');
    await expect(page.getByTestId('verdict')).toContainText('没查到官方规定，建议不带或申报');
    await expect(page.locator('.source a[href*="aphis.usda.gov"]')).toBeVisible();
  });

  test('404 page renders', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.locator('h1')).toHaveText('页面不存在');
  });
});

test.describe('packing list', () => {
  test('add items, see grouped list and the personal checklist card', async ({ page }) => {
    await page.goto('/item/pork-floss/');
    await page.click('button[data-add="pork-floss"]');
    await expect(page.locator('button[data-add="pork-floss"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-list-count]')).toHaveText('1');
    await page.goto('/item/tea-leaves/');
    await page.click('button[data-add="tea-leaves"]');
    await page.goto('/list/');
    await expect(page.locator('#groups')).toContainText('肉松');
    await expect(page.locator('#groups')).toContainText('茶叶');
    const card = page.locator('#card');
    await expect(card).toContainText('个人清单，不是官方表格');
    await expect(card).toContainText('Personal checklist, not an official form');
    await expect(card.locator('tbody tr')).toHaveCount(2);
    await expect(card).toContainText('Pork floss');
    await page.click('button[data-remove="pork-floss"]');
    await expect(card.locator('tbody tr')).toHaveCount(1);
  });

  test('empty list shows a designed empty state', async ({ page }) => {
    await page.goto('/list/');
    await expect(page.locator('#empty')).toBeVisible();
    await expect(page.locator('#filled')).toBeHidden();
  });
});

test.describe('mobile layout and PWA basics', () => {
  test('no horizontal overflow on key pages', async ({ page }) => {
    for (const url of ['/', '/item/self-heating-hotpot/', '/declare/', '/list/', '/c/', '/en/', '/about/']) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, url).toBeLessThanOrEqual(1);
    }
  });

  test('manifest, service worker and icons are served', async ({ request }) => {
    for (const u of ['/manifest.webmanifest', '/sw.js', '/icon-192.png', '/icon-512.png', '/og.png', '/favicon.svg', '/sitemap-index.xml', '/robots.txt']) {
      const r = await request.get(u);
      expect(r.status(), u).toBe(200);
    }
  });

  test('item pages carry SEO metadata', async ({ page }) => {
    await page.goto('/item/chinese-sausage/');
    await expect(page).toHaveTitle(/腊肠能带进美国吗/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /腊肠/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nengdaima-us.vercel.app/item/chinese-sausage/');
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(ld!)['@type']).toBe('FAQPage');
  });
});

test.describe('sizing', () => {
  test('body text is at least 17px and tap targets at least 48px on a phone', async ({ page }) => {
    for (const url of ['/', '/item/egg-yolk-mooncake/', '/list/', '/c/meat/']) {
      await page.goto(url);
      const body = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
      expect(body, url).toBeGreaterThanOrEqual(17);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('header a, header button, .chips button, .btn, .search button, footer nav a')]
          .filter((el) => el.offsetParent !== null && !el.hidden)
          .map((el) => ({ t: el.textContent?.trim(), h: el.getBoundingClientRect().height }))
          .filter((r) => r.h < 47.5),
      );
      expect(small, url).toEqual([]);
    }
  });

  test('item page keeps a slim verdict bar after the verdict scrolls away', async ({ page }) => {
    await page.goto('/item/pork-floss/');
    await expect(page.locator('#vbar')).not.toHaveClass(/show/);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect(page.locator('#vbar')).toHaveClass(/show/);
    await expect(page.locator('#vbar')).toContainText('禁止携带');
  });

  test('desktop uses three panes at 1440px with 18px body text', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/item/egg-yolk-mooncake/');
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))).toBe(18);
    const boxes = await Promise.all(['.side', 'main', '.rail'].map((s) => page.locator(s).boundingBox()));
    for (const b of boxes) expect(b!.width).toBeGreaterThan(200);
    expect(boxes[2]!.x + boxes[2]!.width - boxes[0]!.x).toBeGreaterThan(1300);
    await expect(page.locator('.rail')).toContainText('同类还有');
  });
});
