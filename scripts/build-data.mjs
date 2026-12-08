// Resolves data/*.mjs into src/data/items.json: quotes are expanded to their source,
// and pinyin search keys are generated for every Chinese name and alias.
import fs from 'node:fs';
import { pinyin } from 'pinyin-pro';
import { ITEMS, CATEGORIES, VERIFIED } from '../data/items.mjs';
import { Q } from '../data/quotes.mjs';
import { SOURCES } from '../data/sources.mjs';
import { ACIR_DOCS } from '../data/acir.mjs';

const hasHan = (s) => /\p{Script=Han}/u.test(s);
const py = (s) => pinyin(s, { toneType: 'none', type: 'array', nonZh: 'consecutive' }).join('').replace(/\s+/g, '').toLowerCase();
const pyi = (s) => pinyin(s, { pattern: 'first', toneType: 'none', type: 'array', nonZh: 'consecutive' }).join('').replace(/\s+/g, '').toLowerCase();

export function resolveItem(it) {
  const sources = [];
  const bySrc = new Map();
  for (const key of it.q ?? []) {
    const quote = Q[key];
    if (!quote) throw new Error(`${it.slug}: unknown quote ${key}`);
    const src = SOURCES[quote.src];
    if (!bySrc.has(quote.src)) {
      const entry = { agency: src.agency, title: src.title, url: src.url, quotes: [] };
      bySrc.set(quote.src, entry);
      sources.push(entry);
    }
    bySrc.get(quote.src).quotes.push(quote.text);
  }
  for (const key of [].concat(it.acir ?? [])) {
    const doc = ACIR_DOCS[key];
    if (!doc) throw new Error(`${it.slug}: unknown ACIR doc ${key}`);
    sources.push({ agency: 'USDA APHIS', title: `ACIR: ${doc.title}`, url: SOURCES.acir.url, quotes: doc.quotes, published: doc.published, acir: true });
  }
  if (it.link) {
    const src = SOURCES[it.link];
    sources.push({ agency: src.agency, title: src.title, url: src.url, quotes: [] });
  }
  const names = [it.zh, ...(it.alias ?? [])];
  const han = names.filter(hasHan);
  return {
    slug: it.slug,
    zh: it.zh,
    en: it.en,
    cat: it.cat,
    label: it.label,
    alias: it.alias ?? [],
    why: it.why,
    why_en: it.why_en,
    tip: it.tip ?? null,
    verified: it.verified ?? VERIFIED,
    sources,
    py: [...new Set(han.map(py))],
    pyi: [...new Set(han.map(pyi))],
  };
}

export function buildAll() {
  return { verified: VERIFIED, categories: CATEGORIES, items: ITEMS.map(resolveItem) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = buildAll();
  fs.mkdirSync('src/data', { recursive: true });
  fs.writeFileSync('src/data/items.json', JSON.stringify(out, null, 1));
  // Lean index shipped to the browser for search.
  const catWords = Object.fromEntries(out.categories.map((c) => [c.key, [c.zh, ...(c.kw ?? [])]]));
  const index = out.items.map((i) => ({ s: i.slug, z: i.zh, e: i.en, c: i.cat, g: catWords[i.cat], l: i.label, w: i.why, a: i.alias, p: i.py, i: i.pyi }));
  fs.writeFileSync('public/search-index.json', JSON.stringify(index));
  console.log(`items: ${out.items.length}`);
}
