// Resolves data/*.mjs into src/core/data/items.json: quotes are expanded to their source,
// and pinyin search keys are generated for every Chinese name and alias.
import fs from 'node:fs';
import { pinyin } from 'pinyin-pro';
import { ITEMS, CATEGORIES, VERIFIED } from '../data/items.mjs';
import { Q } from '../data/quotes.mjs';
import { SOURCES } from '../data/sources.mjs';
import { ACIR_DOCS } from '../data/acir.mjs';

// Translations of item text. en tips, plus fr and es names, reasons, tips and aliases.
const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const TR = { en: readJson('data/i18n/items.en.json'), fr: readJson('data/i18n/items.fr.json'), es: readJson('data/i18n/items.es.json') };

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
    t: localized(it),
    sources,
    py: [...new Set(han.map(py))],
    pyi: [...new Set(han.map(pyi))],
  };
}

function localized(it) {
  const t = {
    zh: { name: it.zh, why: it.why, tip: it.tip ?? null, alias: (it.alias ?? []).filter(hasHan) },
    en: { name: it.en, why: it.why_en, tip: it.tip ? TR.en?.tips?.[it.slug] ?? null : null, alias: (it.alias ?? []).filter((a) => !hasHan(a)) },
  };
  if (it.tip && !t.en.tip && TR.en) throw new Error(`${it.slug}: missing English tip`);
  for (const loc of ['fr', 'es']) {
    const row = TR[loc]?.items?.[it.slug];
    if (!TR[loc]) continue;
    if (!row?.name || !row?.why) throw new Error(`${it.slug}: missing ${loc} translation`);
    t[loc] = { name: row.name, why: row.why, tip: it.tip ? row.tip ?? null : null, alias: row.alias ?? [] };
  }
  return t;
}

export function buildAll() {
  return { verified: VERIFIED, categories: CATEGORIES, items: ITEMS.map(resolveItem) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = buildAll();
  fs.mkdirSync('src/core/data', { recursive: true });
  fs.writeFileSync('src/core/data/items.json', JSON.stringify(out, null, 1));
  // One lean search index per locale. Every index matches names in all languages; d and w are the display text.
  const locales = ['zh', 'en', ...['fr', 'es'].filter((l) => TR[l])];
  fs.mkdirSync('public/search', { recursive: true });
  for (const loc of locales) {
    const catWords = Object.fromEntries(out.categories.map((c) => [c.key, [c.zh, ...(c.kw ?? []), c.en.toLowerCase(), ...['fr', 'es'].map((l) => TR[l]?.categories?.[c.key]?.toLowerCase()).filter(Boolean)]]));
    const index = out.items.map((i) => {
      const own = i.t[loc] ?? i.t.en;
      const others = Object.values(i.t).flatMap((x) => [x.name, ...x.alias]).filter((n) => n !== i.zh && n !== i.en);
      return { s: i.slug, z: i.zh, e: i.en, d: own.name, w: own.why, c: i.cat, g: catWords[i.cat], l: i.label, a: [...new Set([...i.alias, ...others])], p: i.py, i: i.pyi };
    });
    fs.writeFileSync(`public/search/${loc}.json`, JSON.stringify(index));
  }
  console.log(`items: ${out.items.length}`);
}
