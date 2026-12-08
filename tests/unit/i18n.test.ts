import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { LOCALES, MESSAGES, detectLocale, fmt, splitLocale, localePath } from '../../src/core/i18n';
import { ITEMS, itemText } from '../../src/core/items';

type Leaf = { key: string; value: string };
const leaves = (o: unknown, prefix = ''): Leaf[] =>
  typeof o === 'string' ? [{ key: prefix, value: o }]
  : Array.isArray(o) ? o.flatMap((v, i) => leaves(v, `${prefix}[${i}]`))
  : Object.entries(o as object).flatMap(([k, v]) => leaves(v, prefix ? `${prefix}.${k}` : k));
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('messages', () => {
  const base = leaves(MESSAGES.zh);
  for (const loc of LOCALES) {
    it(`${loc} has every key, no empty string and the same placeholders`, () => {
      const mine = new Map(leaves(MESSAGES[loc]).map((l) => [l.key, l.value]));
      expect([...mine.keys()].sort()).toEqual(base.map((b) => b.key).sort());
      for (const b of base) {
        const v = mine.get(b.key)!;
        expect(v.trim(), `${loc} ${b.key}`).not.toBe('');
        expect(placeholders(v), `${loc} ${b.key}`).toBe(placeholders(b.value));
      }
    });
    it(`${loc} has no em-dash or double hyphen`, () => {
      for (const l of leaves(MESSAGES[loc])) expect(l.value, `${loc} ${l.key}`).not.toMatch(/—|--/);
    });
  }
  it('zh labels keep the exact wording from the concept review', () => {
    expect(MESSAGES.zh.labels.ok.full).toBe('申报后通常放行');
    expect(MESSAGES.zh.labels.depends.full).toBe('看成分或包装，申报后由官员决定');
    expect(MESSAGES.zh.labels.banned.full).toBe('禁止携带');
    expect(MESSAGES.zh.labels.unknown.full).toBe('没查到官方规定，建议不带或申报');
  });
  it('no locale shows a bare "allowed" verdict for the ok label', () => {
    expect(MESSAGES.en.labels.ok.full).toMatch(/declare/i);
    expect(MESSAGES.fr.labels.ok.full).toMatch(/déclar/i);
    expect(MESSAGES.es.labels.ok.full).toMatch(/declar/i);
  });
});

describe('item translations', () => {
  it('every item has name and reason in every locale, and a tip wherever zh has one', () => {
    for (const it_ of ITEMS) for (const loc of LOCALES) {
      const tx = itemText(it_, loc);
      expect((it_.t as Record<string, unknown>)[loc], `${it_.slug} ${loc}`).toBeTruthy();
      expect(tx.name && tx.why, `${it_.slug} ${loc}`).toBeTruthy();
      if (it_.tip) expect(tx.tip, `${it_.slug} ${loc} tip`).toBeTruthy();
      expect(`${tx.name} ${tx.why} ${tx.tip ?? ''}`, `${it_.slug} ${loc}`).not.toMatch(/—|--/);
    }
  });
});

describe('locale helpers', () => {
  it('detects from Accept-Language with q values and falls back to en', () => {
    expect(detectLocale('zh-CN,zh;q=0.9,en;q=0.8')).toBe('zh');
    expect(detectLocale('fr-FR,fr;q=0.9')).toBe('fr');
    expect(detectLocale('de-DE,es;q=0.5,en;q=0.7')).toBe('en');
    expect(detectLocale('es-MX')).toBe('es');
    expect(detectLocale('ja-JP')).toBe('en');
    expect(detectLocale(null)).toBe('en');
    expect(detectLocale(['zh-TW', 'en'])).toBe('zh');
  });
  it('formats, splits and builds paths', () => {
    expect(fmt('{n} 项', { n: 3 })).toBe('3 项');
    expect(fmt('{missing}', {})).toBe('{missing}');
    expect(splitLocale('/fr/item/x/')).toEqual({ locale: 'fr', rest: '/item/x/' });
    expect(splitLocale('/item/x/')).toEqual({ locale: null, rest: '/item/x/' });
    expect(localePath('es', '/')).toBe('/es/');
  });
});

describe('core is platform-free', () => {
  it('src/core imports no DOM, framework or web-shell code', () => {
    const files: string[] = [];
    (function walk(d: string) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') && files.push(p); } })('src/core');
    for (const f of files) {
      // Code only: comments may mention web APIs to explain the design.
      const src = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      expect(src, f).not.toMatch(/\b(document\.|window\.|localStorage|navigator\.|HTMLElement)/);
      expect(src, f).not.toMatch(/from ['"](astro|react|vue|\.\.\/(lib|components|layouts|pages))/);
    }
  });
});
