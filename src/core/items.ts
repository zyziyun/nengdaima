// Item and category text in a given locale, from the generated static JSON (src/core/data/items.json).
import data from './data/items.json';
import type { Label } from './labels';
import type { Locale } from './i18n';

export type ItemRow = (typeof data.items)[number];
export interface ItemText { name: string; why: string; tip: string | null; alias: string[] }

export const DATA = data;
export const ITEMS = data.items;
export const CATEGORIES = data.categories;
export const VERIFIED = data.verified;

export function itemText(item: ItemRow, locale: Locale): ItemText {
  const tr = (item.t as Record<string, ItemText | undefined>)[locale];
  return tr ?? item.t.en;
}
export const labelOf = (item: ItemRow) => item.label as Label;
export const bySlug = (slug: string) => ITEMS.find((i) => i.slug === slug);
export const itemsIn = (cat: string) => ITEMS.filter((i) => i.cat === cat);
export const countIn = (cat: string) => itemsIn(cat).length;
/** Distinct agencies quoted for an item, in first-seen order. */
export const agenciesOf = (item: ItemRow) => [...new Set(item.sources.map((s) => s.agency))];

/** Items shown under "most asked" on the home page of every shell. */
export const POPULAR = ['pork-floss', 'egg-yolk-mooncake', 'chinese-sausage', 'tea-leaves', 'dried-shiitake', 'instant-noodles', 'latiao', 'milk-powder', 'beef-jerky', 'red-dates', 'chenpi', 'fresh-fruit'];

/** Foods people most often pack after a Lunar New Year trip home. */
export const CNY = ['chinese-sausage', 'cured-pork', 'pork-floss', 'beef-jerky', 'meat-zongzi', 'veg-zongzi', 'rice-cake', 'tangyuan', 'salted-duck-egg', 'sunflower-seeds', 'white-rabbit-candy', 'nougat', 'peanut-candy', 'sachima', 'pineapple-cake', 'tea-leaves', 'red-dates', 'dried-longan', 'dried-shiitake', 'pomelo', 'fresh-fruit'];
