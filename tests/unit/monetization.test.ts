import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import AdSlot from '../../src/components/AdSlot.astro';
import { ADS } from '../../src/config/site';

const filled = { enabled: true, client: 'ca-pub-0000000000000000', slots: { item: '111', home: '222' } };

describe('AdSense slot', () => {
  it('renders an ad unit when the config is filled', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(AdSlot, { props: { name: 'item', locale: 'zh', config: filled } });
    expect(html).toContain('class="adsbygoogle"');
    expect(html).toContain('data-ad-slot="111"');
  });

  it('renders nothing with the shipped empty config', async () => {
    const c = await AstroContainer.create();
    expect(ADS.client).toBe('');
    const html = await c.renderToString(AdSlot, { props: { name: 'home', locale: 'en' } });
    expect(html).not.toContain('adsbygoogle');
  });

  it('no page passes the reserved `slot` prop to a component that needs it', () => {
    const pages = ['src/pages/[lang]/index.astro', 'src/pages/[lang]/item/[slug].astro'].map((p) => fs.readFileSync(p, 'utf8'));
    for (const src of pages) expect(src).not.toMatch(/<AdSlot[^>]*\sslot=/);
  });
});
