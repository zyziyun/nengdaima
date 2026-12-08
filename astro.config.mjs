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
      serialize: (item) => ({ ...item, lastmod: new Date(VERIFIED).toISOString() }),
    }),
  ],
});
