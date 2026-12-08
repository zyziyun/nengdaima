import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { ITEMS, CATEGORIES, VERIFIED } from '../../data/items.mjs';
import { Q } from '../../data/quotes.mjs';
import { SOURCES } from '../../data/sources.mjs';
import { ACIR_DOCS } from '../../data/acir.mjs';
import { buildAll } from '../../scripts/build-data.mjs';

const LABELS = ['ok', 'depends', 'banned', 'unknown'];
const OFFICIAL = /^https:\/\/([a-z0-9-]+\.)*(usda\.gov|cbp\.gov|fda\.gov|fws\.gov)\//;
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
const raw = (f: string) => norm(fs.readFileSync(`research/raw/${f}`, 'utf8'));
const built = buildAll();
const today = new Date('2026-12-08');

describe('dataset shape', () => {
  it('has about 100 or more mainland China items with unique slugs', () => {
    expect(ITEMS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(ITEMS.map((i) => i.slug)).size).toBe(ITEMS.length);
    expect(new Set(ITEMS.map((i) => i.zh)).size).toBe(ITEMS.length);
  });
  it('slugs are URL safe', () => {
    for (const i of ITEMS) expect(i.slug, i.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('every category is used and every item has a known category', () => {
    const keys = CATEGORIES.map((c) => c.key);
    for (const i of ITEMS) expect(keys, i.slug).toContain(i.cat);
    for (const k of keys) expect(ITEMS.some((i) => i.cat === k), k).toBe(true);
  });
});

describe('every row', () => {
  for (const it_ of built.items) {
    it(`${it_.slug} has a label, a verified date and an official source`, () => {
      expect(LABELS).toContain(it_.label);
      expect(it_.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(it_.verified).getTime()).toBeLessThanOrEqual(today.getTime());
      expect(it_.sources.length).toBeGreaterThan(0);
      for (const s of it_.sources) expect(s.url, s.url).toMatch(OFFICIAL);
      expect(it_.why.length).toBeGreaterThan(5);
      expect(it_.why_en.length).toBeGreaterThan(5);
    });
  }
  it('only unknown rows may have no quoted rule line', () => {
    for (const i of built.items) {
      const quoted = i.sources.some((s) => s.quotes.length > 0);
      if (!quoted) expect(i.label, i.slug).toBe('unknown');
    }
  });
  it('unknown rows link to an official lookup tool', () => {
    for (const i of ITEMS.filter((x) => x.label === 'unknown')) expect(['acir', 'vs_assistant'], i.slug).toContain(i.link);
  });
});

describe('quotes are verbatim', () => {
  it('each quote appears in the cached official page', () => {
    for (const [k, v] of Object.entries(Q)) {
      const src = SOURCES[v.src];
      expect(src, k).toBeTruthy();
      expect(raw(src.raw), `quote ${k}`).toContain(norm(v.text));
    }
  });
  it('each ACIR quote appears in its cached document', () => {
    for (const [k, d] of Object.entries(ACIR_DOCS)) {
      const t = raw(d.raw);
      expect(t, k).toContain(norm(d.title));
      for (const q of d.quotes) expect(t, `${k}: ${q}`).toContain(norm(q));
    }
  });
  it('every cached page starts with its URL', () => {
    for (const s of Object.values(SOURCES)) {
      if (!s.raw) continue;
      expect(fs.readFileSync(`research/raw/${s.raw}`, 'utf8').split('\n')[0]).toBe(s.url);
    }
  });
});

describe('copy rules', () => {
  const ours = ITEMS.flatMap((i) => [i.zh, i.en, i.why, i.why_en, i.tip ?? '']);
  it('never says a bare 可以带', () => {
    for (const t of ours) expect(t).not.toContain('可以带');
  });
  it('has no em-dashes or double hyphens in our own copy', () => {
    for (const t of ours) {
      expect(t).not.toContain('—');
      expect(t).not.toContain('--');
    }
  });
  it('the verified date is set', () => {
    expect(VERIFIED).toMatch(/^2026-/);
  });
});
