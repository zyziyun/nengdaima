// Packing list stored on the device only. Nothing is sent anywhere.
const KEY = 'ndm-list-v1';

export function readList(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function writeList(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set(list)]));
  } catch {
    /* private mode or storage full: the list just will not persist */
  }
  document.dispatchEvent(new CustomEvent('ndm:list'));
}

export function toggle(slug: string): boolean {
  const list = readList();
  const has = list.includes(slug);
  writeList(has ? list.filter((s) => s !== slug) : [...list, slug]);
  return !has;
}

export function syncButtons(root: ParentNode = document) {
  const list = readList();
  root.querySelectorAll<HTMLButtonElement>('button[data-add]').forEach((b) => {
    const on = list.includes(b.dataset.add!);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '已加入清单' : '加入清单';
  });
  document.querySelectorAll<HTMLElement>('[data-list-count]').forEach((el) => {
    el.textContent = list.length ? String(list.length) : '';
  });
}

export function wireAddButtons() {
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-add]');
    if (!b) return;
    e.preventDefault();
    const on = toggle(b.dataset.add!);
    const w = window as unknown as { plausible?: (n: string, o?: object) => void };
    w.plausible?.(on ? 'List Add' : 'List Remove', { props: { item: b.dataset.add } });
  });
  document.addEventListener('ndm:list', () => syncButtons());
  window.addEventListener('storage', () => syncButtons());
  syncButtons();
}

// Right-rail preview of the list. Loads the search index only when the list has something in it.
export function wireMiniList() {
  const ul = document.querySelector<HTMLElement>('[data-mini-list]');
  const empty = document.querySelector<HTMLElement>('[data-mini-empty]');
  if (!ul || !empty) return;
  let names: Promise<Map<string, { z: string; l: string }>> | null = null;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const render = async () => {
    const list = readList();
    empty.hidden = list.length > 0;
    if (!list.length) { ul.innerHTML = ''; return; }
    names ??= fetch('/search-index.json').then((r) => r.json()).then((rows: { s: string; z: string; l: string }[]) => new Map(rows.map((r) => [r.s, r])));
    const map = await names;
    const { LABELS } = await import('./labels');
    ul.innerHTML = list
      .filter((s) => map.has(s))
      .slice(0, 8)
      .map((s) => {
        const r = map.get(s)!;
        const L = LABELS[r.l as keyof typeof LABELS];
        return `<li><a href="/item/${s}/">${esc(r.z)}</a><span class="badge ${r.l}">${esc(L.zh)}</span></li>`;
      })
      .join('');
  };
  document.addEventListener('ndm:list', render);
  window.addEventListener('storage', render);
  render();
}
