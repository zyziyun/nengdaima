// Web shell glue for the packing list and language choice. Logic lives in src/core; this file only touches the DOM.
import { readList as coreRead, writeList as coreWrite, toggleIn, LIST_KEY, type ListStore } from '../core/list';
import type { Label } from '../core/labels';

const store: ListStore = {
  get: () => { try { return localStorage.getItem(LIST_KEY); } catch { return null; } },
  set: (v) => { try { localStorage.setItem(LIST_KEY, v); } catch { /* private mode: the list just will not persist */ } },
};
interface PageI18n { locale: string; labels: Record<Label, { full: string; short: string }>; add: string; added: string }
const page = (): PageI18n => JSON.parse(document.getElementById('i18n')?.textContent ?? '{}');
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const readList = () => coreRead(store);
export function writeList(list: string[]) {
  coreWrite(store, list);
  document.dispatchEvent(new CustomEvent('ndm:list'));
}

export function syncButtons() {
  const list = readList();
  const { add, added } = page();
  document.querySelectorAll<HTMLButtonElement>('button[data-add]').forEach((b) => {
    const on = list.includes(b.dataset.add!);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? added : add;
  });
  document.querySelectorAll<HTMLElement>('[data-list-count]').forEach((el) => { el.textContent = list.length ? String(list.length) : ''; });
}

export function wireAddButtons() {
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-add]');
    if (!b) return;
    e.preventDefault();
    const { list, on } = toggleIn(readList(), b.dataset.add!);
    writeList(list);
    const w = window as unknown as { plausible?: (n: string, o?: object) => void };
    w.plausible?.(on ? 'List Add' : 'List Remove', { props: { item: b.dataset.add } });
  });
  document.addEventListener('ndm:list', syncButtons);
  window.addEventListener('storage', syncButtons);
  syncButtons();
}

/** Loads the locale's search index once; used for names in the rail and on the list page. */
let indexP: Promise<Map<string, { d: string; e: string; z: string; l: Label }>> | null = null;
export function loadNames(locale: string) {
  return (indexP ??= fetch(`/search/${locale}.json`).then((r) => r.json()).then((rows: { s: string; d: string; e: string; z: string; l: Label }[]) => new Map(rows.map((r) => [r.s, r]))));
}

export function wireMiniList() {
  const ul = document.querySelector<HTMLElement>('[data-mini-list]');
  const empty = document.querySelector<HTMLElement>('[data-mini-empty]');
  if (!ul || !empty) return;
  const render = async () => {
    const list = readList();
    empty.hidden = list.length > 0;
    if (!list.length) { ul.innerHTML = ''; return; }
    const { locale, labels } = page();
    const map = await loadNames(locale);
    ul.innerHTML = list.filter((s) => map.has(s)).slice(0, 8).map((s) => {
      const r = map.get(s)!;
      return `<li><a href="/${locale}/item/${s}/">${esc(r.d)}</a><span class="badge ${r.l}">${esc(labels[r.l].full)}</span></li>`;
    }).join('');
  };
  document.addEventListener('ndm:list', render);
  window.addEventListener('storage', render);
  render();
}

/** Remember an explicit language choice for a year. The root page and the edge redirect read this cookie. */
export function wireLanguageChoice() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-lang]');
    if (!a) return;
    document.cookie = `ndm-lang=${a.dataset.lang}; path=/; max-age=31536000; samesite=lax`;
    try { localStorage.setItem('ndm-lang', a.dataset.lang!); } catch { /* ignore */ }
  });
}
