// Locale registry, formatting and language detection. Plain TS: no DOM, usable from any shell.
import { zh, type Messages } from './zh';
import { en } from './en';
import { fr } from './fr';
import { es } from './es';

export const LOCALES = ['zh', 'en', 'fr', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const MESSAGES: Record<Locale, Messages> = { zh, en, fr, es };
export type { Messages };

export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
export const t = (locale: Locale): Messages => MESSAGES[locale];

/** Replace {key} placeholders. Unknown keys are left in place so a missing value is visible, not silently blank. */
export function fmt(s: string, vars: Record<string, string | number> = {}): string {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Pick a locale from an Accept-Language header or navigator.languages. Falls back to en. */
export function detectLocale(accept: string | readonly string[] | null | undefined): Locale {
  const tags = (typeof accept === 'string' ? accept.split(',') : [...(accept ?? [])])
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { lang: tag.split('-')[0], q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter((x) => x.lang)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const { lang } of tags) if (isLocale(lang)) return lang;
  return DEFAULT_LOCALE;
}

/** Path for a page in a locale. `path` is locale-free and starts with '/', e.g. '/item/tea-leaves/'. */
export const localePath = (locale: Locale, path = '/') => `/${locale}${path === '/' ? '/' : path}`;

/** Split '/zh/item/x/' into its locale and the locale-free rest. */
export function splitLocale(pathname: string): { locale: Locale | null; rest: string } {
  const m = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (m && isLocale(m[1])) return { locale: m[1], rest: m[2] ?? '/' };
  return { locale: null, rest: pathname };
}
