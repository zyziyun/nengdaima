import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { search, normalize, levenshtein, type IndexRow } from '../../src/lib/search';

const index: IndexRow[] = JSON.parse(fs.readFileSync('public/search-index.json', 'utf8'));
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
