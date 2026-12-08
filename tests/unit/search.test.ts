import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { search, normalize, levenshtein, type IndexRow } from '../../src/core/search';

const index: IndexRow[] = JSON.parse(fs.readFileSync('public/search/zh.json', 'utf8'));
const top = (q: string) => search(index, q)[0]?.row.s;
const slugs = (q: string, n = 5) => search(index, q).slice(0, n).map((h) => h.row.s);

describe('normalize', () => {
  it('strips question filler in both languages', () => {
    expect(normalize('月饼能带进美国吗？')).toBe('月饼');
    expect(normalize('Can I bring mooncakes into the US?')).toBe('mooncakes');
  });
});

describe('levenshtein', () => {
  it('counts edits and stops early', () => {
    expect(levenshtein('rousong', 'rousng')).toBe(1);
    expect(levenshtein('abc', 'xyz12345', 2)).toBe(3);
  });
});

describe('search', () => {
  it('finds exact Chinese names', () => {
    expect(top('肉松')).toBe('pork-floss');
    expect(top('辣条')).toBe('latiao');
    expect(top('茶叶')).toBe('tea-leaves');
    expect(top('鸡蛋卷')).toBe('egg-roll-cookie');
  });
  it('finds aliases and brand names', () => {
    expect(top('卫龙')).toBe('latiao');
    expect(top('康师傅')).toBe('instant-noodles');
    expect(top('松花蛋')).toBe('century-egg');
    expect(top('阳澄湖大闸蟹')).toBe('hairy-crab');
  });
  it('handles full questions', () => {
    expect(top('蛋黄月饼能带进美国吗')).toBe('egg-yolk-mooncake');
    expect(top('can I bring beef jerky into the US')).toBe('beef-jerky');
  });
  it('matches full pinyin and initials', () => {
    expect(top('rousong')).toBe('pork-floss');
    expect(top('lachang')).toBe('chinese-sausage');
    expect(top('latiao')).toBe('latiao');
    expect(slugs('dhyb')).toContain('egg-yolk-mooncake');
    expect(slugs('rs')).toContain('pork-floss');
  });
  it('tolerates pinyin and English typos', () => {
    expect(top('rousng')).toBe('pork-floss');
    expect(slugs('mooncak')).toContain('lotus-paste-mooncake');
    expect(slugs('jerkey')).toContain('beef-jerky');
  });
  it('matches English names', () => {
    expect(top('century egg')).toBe('century-egg');
    expect(slugs('mooncake')).toEqual(expect.arrayContaining(['lotus-paste-mooncake', 'egg-yolk-mooncake']));
    expect(top('instant noodles')).toBe('instant-noodles');
  });
  it('ranks partial Chinese input sensibly', () => {
    expect(slugs('月饼', 7)).toEqual(expect.arrayContaining(['lotus-paste-mooncake', 'meat-mooncake', 'egg-yolk-mooncake']));
    expect(top('香菇')).toBe('dried-shiitake');
  });
  it('returns nothing for empty or unrelated input', () => {
    expect(search(index, '   ')).toEqual([]);
    expect(search(index, '能带吗')).toEqual([]);
    expect(search(index, 'xqzv')).toEqual([]);
    expect(search(index, '电脑')).toEqual([]);
  });
});

describe('round 2 queries', () => {
  it('strips 能带/带 prefixes, trailing 吗 and homemade modifiers', () => {
    for (const q of ['能带月饼吗', '月饼吗', '带月饼', '自制月饼', '妈妈做的月饼']) {
      expect(slugs(q, 7), q).toEqual(expect.arrayContaining(['lotus-paste-mooncake', 'meat-mooncake']));
    }
  });
  it('maps traditional characters', () => {
    expect(slugs('月餅')).toContain('lotus-paste-mooncake');
    expect(top('臘腸')).toBe('chinese-sausage');
  });
  it('sends fresh produce to the fresh rows, not the dried ones', () => {
    for (const q of ['香蕉', '桃子', '樱桃', '榴莲', '芒果', '草莓', '西瓜', 'banana', 'orange', 'mango', 'apple']) expect(top(q), q).toBe('fresh-fruit');
    for (const q of ['青菜', '土豆', 'potato']) expect(top(q), q).toBe('fresh-vegetables');
  });
  it('covers common English words', () => {
    expect(top('oolong')).toBe('tea-leaves');
    expect(top('bacon')).toBe('cured-pork');
  });
  it('lists a category for a category word', () => {
    expect(search(index, '中药').length).toBeGreaterThan(5);
    expect(search(index, '海鲜').map((h) => h.row.c)).toContain('seafood');
  });
});

describe('v2 review queries', () => {
  it('dried fruit goes to the dried row, dried shrimp synonyms work', () => {
    expect(top('榴莲干')).toBe('freeze-dried-fruit');
    expect(top('虾干')).toBe('dried-shrimp');
  });
  it('generic English words do not fuzzy-match unrelated items', () => {
    expect(search(index, 'dog food')).toEqual([]);
    expect(top('what about mooncake')).toMatch(/mooncake/);
  });
});
