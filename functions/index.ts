// Cloudflare Pages Function for '/' only. Sends visitors to their language:
// the ndm-lang cookie first, then Accept-Language, then English.
// The static page in dist/index.html makes the same choice in the browser if this ever fails.
const LOCALES = ['zh', 'en', 'fr', 'es'] as const;

export function pickLocale(cookie: string, acceptLanguage: string): string {
  const fromCookie = /(?:^|;\s*)ndm-lang=([a-z]{2})/.exec(cookie)?.[1];
  if (fromCookie && (LOCALES as readonly string[]).includes(fromCookie)) return fromCookie;
  const tags = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = Number(params.find((p) => p.trim().startsWith('q='))?.split('=')[1] ?? 1);
      return { lang: tag.split('-')[0], q: Number.isFinite(q) ? q : 0 };
    })
    .filter((t) => t.lang && t.q > 0)
    .sort((a, b) => b.q - a.q);
  return tags.find((t) => (LOCALES as readonly string[]).includes(t.lang))?.lang ?? 'en';
}

export const onRequestGet = ({ request }: { request: Request }) => {
  const loc = pickLocale(request.headers.get('cookie') ?? '', request.headers.get('accept-language') ?? '');
  return new Response(null, {
    status: 307,
    headers: { Location: `/${loc}/`, Vary: 'Accept-Language, Cookie', 'Cache-Control': 'private, no-store' },
  });
};
export const onRequestHead = onRequestGet;
