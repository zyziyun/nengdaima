// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config/url.mjs';
import { VERIFIED } from './data/items.mjs';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      // Locale pages only; '/' is a language redirect and 404 is not a page.
      filter: (page) => /\/(zh|en|fr|es)\//.test(page) && !page.includes('/404'),
      i18n: { defaultLocale: 'en', locales: { zh: 'zh-CN', en: 'en', fr: 'fr', es: 'es' } },
      // Every page shows data checked on the same date.
      serialize: (item) => {
        // Add x-default, pointing at the English page, next to the four locale alternates.
        const en = item.links?.find((l) => l.lang === 'en');
        const links = en ? [...item.links, { lang: 'x-default', url: en.url }] : item.links;
        return { ...item, links, lastmod: new Date(VERIFIED).toISOString() };
      },
    }),
  ],
});
