// Packing list operations, independent of where the list is stored (localStorage on web, wx storage in a mini program).
export interface ListStore {
  get(): string | null;
  set(value: string): void;
}
export const LIST_KEY = 'ndm-list-v1';

export function parseList(raw: string | null): string[] {
  try {
    const v = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string'))] : [];
  } catch {
    return [];
  }
}
export const readList = (store: ListStore) => parseList(store.get());
export const writeList = (store: ListStore, list: string[]) => store.set(JSON.stringify([...new Set(list)]));
export function toggleIn(list: string[], slug: string): { list: string[]; on: boolean } {
  return list.includes(slug) ? { list: list.filter((s) => s !== slug), on: false } : { list: [...list, slug], on: true };
}
