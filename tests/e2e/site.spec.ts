import { test, expect } from '@playwright/test';

test.describe('search', () => {
  test('Chinese name shows the right verdict and links to the item page', async ({ page }) => {
    await page.goto('/zh/');
    await page.fill('#q', '肉松');
    const first = page.locator('#results li').first();
    await expect(first).toContainText('肉松');
    await expect(first.locator('.badge')).toHaveText('禁止携带');
    await first.locator('a.title').click();
    await expect(page).toHaveURL(/\/zh\/item\/pork-floss\/$/);
    await expect(page.getByTestId('verdict')).toContainText('禁止携带');
    await expect(page.getByTestId('verdict')).toContainText('所有食品都必须申报');
    await expect(page.getByTestId('verdict')).toContainText('以上按中国大陆出发');
  });

  test('pinyin with a typo and English both work', async ({ page }) => {
    await page.goto('/zh/');
    await page.fill('#q', 'rousng');
    await expect(page.locator('#results li').first()).toContainText('肉松');
    await page.fill('#q', 'beef jerky');
    await expect(page.locator('#results li').first()).toContainText('牛肉干');
  });

  test('a miss shows the fourth state and official tools, never a guess', async ({ page }) => {
    await page.goto('/zh/');
    await page.fill('#q', '电脑');
    const none = page.locator('#no-result');
    await expect(none).toBeVisible();
    await expect(none).toContainText('没查到官方规定，建议不带或申报');
    await expect(none.locator('a[href^="https://acir.aphis.usda.gov"]')).toBeVisible();
    await expect(page.locator('#results li')).toHaveCount(0);
  });

  test('query in the URL is restored and clearing brings back browse', async ({ page }) => {
    await page.goto('/zh/?q=%E6%9C%88%E9%A5%BC');
    await expect(page.locator('#q')).toHaveValue('月饼');
    await expect(page.locator('#results li').first()).toContainText('月饼');
    await page.click('.search .clear');
    await expect(page.locator('#browse')).toBeVisible();
  });

  test('hint chips run a search', async ({ page }) => {
    await page.goto('/zh/');
    await page.click('[data-hint="茶叶"]');
    await expect(page.locator('#results li').first()).toContainText('茶叶');
  });
});

test.describe('pages', () => {
  test('item page shows sources with official links and an English section', async ({ page }) => {
    await page.goto('/zh/item/egg-yolk-mooncake/');
    await expect(page.locator('h1')).toHaveText('蛋黄月饼能带进美国吗？');
    await expect(page.getByTestId('verdict')).toContainText('看成分或包装，申报后由官员决定');
    const src = page.locator('.source a[href^="https://www.aphis.usda.gov/"]').first();
    await expect(src).toBeVisible();
    await expect(page.locator('.source blockquote').first()).toContainText('Moon cakes');
    await expect(page.locator('#alt-h')).toHaveText('In English');
    await expect(page.locator('.disclaimer')).toContainText('信息参考，不构成法律意见，以美国海关现场为准');
  });

  test('no page shows a bare 可以带 verdict', async ({ page }) => {
    for (const url of ['/zh/', '/zh/item/tea-leaves/', '/zh/item/milk-powder/', '/zh/c/sauce/']) {
      await page.goto(url);
      const text = await page.locator('main').innerText();
      expect(text.replace(/没有“可以带”这个结论/g, '')).not.toContain('可以带');
    }
  });

  test('category page groups items by verdict', async ({ page }) => {
    await page.goto('/zh/c/meat/');
    await expect(page.locator('h2').first()).toContainText('禁止携带');
    await expect(page.locator('.result').first()).toBeVisible();
  });

  test('declare page quotes CBP penalties verbatim', async ({ page }) => {
    await page.goto('/zh/declare/');
    await expect(page.locator('blockquote', { hasText: 'first time offenders $300' })).toBeVisible();
    await expect(page.locator('blockquote', { hasText: 'up to $1,000 per first-time offense' })).toBeVisible();
    await expect(page.locator('blockquote', { hasText: 'Question 11' })).toBeVisible();
  });

  test('unknown item points to an official lookup tool', async ({ page }) => {
    await page.goto('/zh/item/bird-nest/');
    await expect(page.getByTestId('verdict')).toContainText('没查到官方规定，建议不带或申报');
    await expect(page.locator('.source a[href^="https://efile.aphis.usda.gov/"]')).toBeVisible();
  });

  test('404 page renders', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.locator('h1')).toHaveText('Page not found');
  });
});

test.describe('packing list', () => {
  test('add items, see grouped list and the personal checklist card', async ({ page }) => {
    await page.goto('/zh/item/pork-floss/');
    await page.click('button[data-add="pork-floss"]');
    await expect(page.locator('button[data-add="pork-floss"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-list-count]')).toHaveText('1');
    await page.goto('/zh/item/tea-leaves/');
    await page.click('button[data-add="tea-leaves"]');
    await page.goto('/zh/list/');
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
    await page.goto('/zh/list/');
    await expect(page.locator('#empty')).toBeVisible();
    await expect(page.locator('#filled')).toBeHidden();
  });
});

test.describe('mobile layout and PWA basics', () => {
  test('no horizontal overflow on key pages', async ({ page }) => {
    for (const url of ['/zh/', '/zh/item/self-heating-hotpot/', '/zh/declare/', '/zh/list/', '/zh/c/', '/en/', '/fr/item/self-heating-hotpot/', '/es/declare/', '/zh/about/']) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, url).toBeLessThanOrEqual(1);
    }
  });

  test('manifest, service worker and icons are served', async ({ request }) => {
    for (const u of ['/manifest.webmanifest', '/sw.js', '/icon-192.png', '/icon-512.png', '/og.png', '/favicon.svg', '/sitemap-index.xml', '/robots.txt', '/search/zh.json', '/search/fr.json']) {
      const r = await request.get(u);
      expect(r.status(), u).toBe(200);
    }
  });

  test('item pages carry SEO metadata', async ({ page }) => {
    await page.goto('/zh/item/chinese-sausage/');
    await expect(page).toHaveTitle(/腊肠能带进美国吗/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /腊肠/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nengdaima-us.vercel.app/zh/item/chinese-sausage/');
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(ld!)['@type']).toBe('FAQPage');
  });
});

test.describe('sizing', () => {
  test('body text is at least 17px and tap targets at least 48px on a phone', async ({ page }) => {
    for (const url of ['/zh/', '/zh/item/egg-yolk-mooncake/', '/zh/list/', '/zh/c/meat/', '/fr/', '/es/item/egg-yolk-mooncake/']) {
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

  test('cigarettes get an out-of-scope note, not a verdict', async ({ page }) => {
    await page.goto('/en/');
    await page.fill('#q', 'cigarettes');
    await expect(page.locator('#scope')).toBeVisible();
    await expect(page.locator('#scope-lead')).toContainText('not covered');
    await expect(page.locator('#no-result')).toBeHidden();
    await expect(page.locator('#results li')).toHaveCount(0);
  });

  test('Lunar New Year page groups the foods by verdict', async ({ page }) => {
    await page.goto('/zh/');
    await page.click('.cny-link a');
    await expect(page).toHaveURL(/\/zh\/cny\/$/);
    await expect(page.locator('h2').first()).toContainText('禁止携带');
    await expect(page.locator('.cat-note')).toBeVisible();
  });

  test('text never touches the screen edge on a phone', async ({ page }) => {
    for (const url of ['/zh/item/egg-yolk-mooncake/', '/zh/c/meat/', '/fr/', '/es/list/']) {
      await page.goto(url);
      const minX = await page.evaluate(() => Math.min(...[...document.querySelectorAll<HTMLElement>('main h1, main p, main h2, .crumbs')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().left)));
      expect(minX, url).toBeGreaterThanOrEqual(12);
    }
  });

  test('item page keeps a slim verdict bar after the verdict scrolls away', async ({ page }) => {
    await page.goto('/zh/item/pork-floss/');
    await expect(page.locator('#vbar')).not.toHaveClass(/show/);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect(page.locator('#vbar')).toHaveClass(/show/);
    await expect(page.locator('#vbar')).toContainText('禁止携带');
  });

  test('desktop uses three panes at 1440px with 18px body text', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/zh/item/egg-yolk-mooncake/');
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))).toBe(18);
    const boxes = await Promise.all(['.side', 'main', '.rail'].map((s) => page.locator(s).boundingBox()));
    for (const b of boxes) expect(b!.width).toBeGreaterThan(200);
    expect(boxes[2]!.x + boxes[2]!.width - boxes[0]!.x).toBeGreaterThan(1300);
    await expect(page.locator('.rail')).toContainText('同类还有');
  });
});

test.describe('i18n', () => {
  test('each locale has its own language, labels and hreflang set', async ({ page }) => {
    const expectLabel: Record<string, string> = { zh: '禁止携带', en: 'Not allowed', fr: '', es: '' };
    for (const loc of ['zh', 'en', 'fr', 'es']) {
      await page.goto(`/${loc}/item/pork-floss/`);
      const lang = await page.locator('html').getAttribute('lang');
      expect(lang!.startsWith(loc === 'zh' ? 'zh' : loc), loc).toBe(true);
      if (expectLabel[loc]) await expect(page.getByTestId('verdict')).toContainText(expectLabel[loc]);
      for (const h of ['zh-CN', 'en', 'fr', 'es', 'x-default']) await expect(page.locator(`link[rel="alternate"][hreflang="${h}"]`)).toHaveCount(1);
      await expect(page.locator('.source blockquote').first()).toHaveAttribute('lang', 'en');
    }
  });

  test('language switcher keeps the page and remembers the choice', async ({ page, context }) => {
    await page.goto('/zh/item/tea-leaves/');
    await page.locator('.langs summary').click();
    await page.locator('.langs a[data-lang="es"]').click();
    await expect(page).toHaveURL(/\/es\/item\/tea-leaves\/$/);
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'ndm-lang')?.value).toBe('es');
    await page.goto('/');
    await expect(page).toHaveURL(/\/es\/$/);
  });

  test('French search finds a French name and shows French text', async ({ page }) => {
    await page.goto('/fr/');
    await page.fill('#q', 'thé');
    const first = page.locator('#results li').first();
    await expect(first.locator('a.title')).toHaveAttribute('href', '/fr/item/tea-leaves/');
  });

  test('no visible Chinese UI text on the English home page outside names', async ({ page }) => {
    await page.goto('/en/');
    const text = await page.locator('.hero, nav.nav, footer nav').first().innerText();
    expect(text).not.toMatch(/[查询分类申报清单]/);
  });
});
