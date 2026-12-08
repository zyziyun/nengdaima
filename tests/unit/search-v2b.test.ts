import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { search, type IndexRow } from '../../src/core/search';

const idx = (l: string) => JSON.parse(fs.readFileSync(`public/search/${l}.json`, 'utf8')) as IndexRow[];
const I = { zh: idx('zh'), en: idx('en'), fr: idx('fr'), es: idx('es') };

// Queries the second v2 review found missing or misrouted.
describe('re-review search fixes', () => {
  it.each([
    ['fr', 'du thé', 'tea-leaves'],
    ['fr', 'puis-je apporter du thé', 'tea-leaves'],
    ['fr', 'boeuf séché', 'beef-jerky'],
    ['en', 'egg', 'fresh-egg'],
    ['en', 'fresh eggs', 'fresh-egg'],
    ['en', 'dried mango', 'freeze-dried-fruit'],
    ['en', 'dried durian', 'freeze-dried-fruit'],
    ['en', 'dried mushrooms', 'dried-shiitake'],
    ['en', 'ham', 'jinhua-ham'],
    ['en', 'chili oil', 'laoganma'],
    ['es', 'cecina de res', 'beef-jerky'],
    ['zh', '给孩子带的米粉', 'rice-noodles'],
    ['zh', '孩子吃的米粉', 'rice-noodles'],
    ['en', 'the mooncake', 'lotus-mooncake'],
  ])('%s %s -> %s', (l, q, slug) => {
    const hits = search(I[l as keyof typeof I], q, 5);
    if (slug === 'lotus-mooncake') expect(hits[0]?.row.c).toBe('mooncake');
    else expect(hits[0]?.row.s).toBe(slug);
  });

  it('pinyin with "la" still works', () => {
    expect(search(I.zh, 'la jiao', 3).length).toBeGreaterThan(0);
    expect(search(I.zh, 'latiao', 1)[0].row.s).toBe('latiao');
  });

  it('烟 alone has no result above the scope cut', () => {
    expect(search(I.zh, '烟', 5).filter((h) => h.score >= 90)).toHaveLength(0);
  });
});
