// Contrast of every text and UI token pair in src/styles/global.css, computed from the Radix scales.
import { describe, it, expect } from 'vitest';
import { blue, slate, green, amber, red } from '@radix-ui/colors';
import fs from 'node:fs';

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h: string) => {
  const [r, g, b] = hex(h).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const surface = slate.slate1;
const body: [string, string, string][] = [
  ['ink on surface', slate.slate12, surface],
  ['ink-2 on surface', slate.slate11, surface],
  ['ink-2 on canvas', slate.slate11, blue.blue2],
  ['ink-2 on surface-2', slate.slate11, slate.slate2],
  ['link on surface', blue.blue11, surface],
  ['link on canvas', blue.blue11, blue.blue2],
  ['on-brand button text', surface, blue.blue11],
  ['ok label', green.green12, green.green3],
  ['depends label', amber.amber12, amber.amber3],
  ['banned label', red.red12, red.red3],
  ['unknown label', slate.slate12, slate.slate3],
  ['ink on depends verdict', slate.slate12, amber.amber3],
  ['ink-2 on depends verdict', slate.slate11, amber.amber3],
  ['ink-2 on banned verdict', slate.slate11, red.red3],
  ['disclaimer text', slate.slate12, amber.amber2],
  ['watermark', red.red11, surface],
];
const ui: [string, string, string][] = [
  ['ok mark glyph', surface, green.green11],
  ['depends mark glyph', surface, amber.amber11],
  ['banned mark glyph', surface, red.red11],
  ['unknown mark glyph', surface, slate.slate11],
  ['search border', blue.blue11, surface],
  ['focus ring on surface', blue.blue11, surface],
  ['focus ring on canvas', blue.blue11, blue.blue2],
  ['ok verdict edge and large state text', green.green11, green.green3],
  ['depends verdict edge and large state text', amber.amber11, amber.amber3],
  ['banned verdict edge and large state text', red.red11, red.red3],
  ['unknown verdict edge and large state text', slate.slate11, slate.slate3],
];

describe('contrast', () => {
  it.each(body)('%s is at least 4.5:1', (_n, fg, bg) => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5));
  it.each(ui)('%s is at least 3:1', (_n, fg, bg) => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3));
  it('components use tokens, never raw colors', () => {
    const files = [...fs.readdirSync('src/components').map((f) => `src/components/${f}`), 'src/layouts/Base.astro',
      ...['[lang]/index', '[lang]/item/[slug]', '[lang]/c/index', '[lang]/c/[cat]', '[lang]/list/index', '[lang]/declare/index', '[lang]/about/index', '[lang]/privacy/index', '404'].map((p) => `src/pages/${p}.astro`)];
    for (const f of files) expect(fs.readFileSync(f, 'utf8'), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    const css = fs.readFileSync('src/styles/global.css', 'utf8');
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});
