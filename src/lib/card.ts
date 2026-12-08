// Fills a clone of the ItemCard <template> with one search hit.
import { MARKS, type Label } from '../core/labels';
export interface CardData { slug: string; label: Label; name: string; alt: string; badge: string; why?: string }
export function fillCard(tpl: HTMLTemplateElement, locale: string, d: CardData): HTMLElement {
  const li = (tpl.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
  const f = (k: string) => li.querySelector<HTMLElement>(`[data-f="${k}"]`)!;
  f('mark').className = `mark ${d.label}`;
  f('mark').textContent = MARKS[d.label];
  const a = f('title') as HTMLAnchorElement;
  a.href = `/${locale}/item/${d.slug}/`;
  a.textContent = d.name;
  f('alt').textContent = d.alt;
  f('badge').className = `badge ${d.label}`;
  f('badge').textContent = d.badge;
  if (d.why) f('why').textContent = d.why; else f('why').remove();
  return li;
}
