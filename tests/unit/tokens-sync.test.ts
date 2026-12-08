import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import * as radix from '@radix-ui/colors';
import { color, labelColor } from '../../src/core/tokens';

// global.css maps each token to a Radix step, such as --ink: var(--slate-12). tokens.ts must map it to the same value.
const css = fs.readFileSync('src/styles/global.css', 'utf8');
const cssMap = Object.fromEntries([...css.matchAll(/--([a-z0-9-]+): var\(--([a-z]+)-(\d+)\);/g)].map(([, k, scale, step]) => [k, (radix as Record<string, Record<string, string>>)[scale][`${scale}${step}`]]));
const kebab = (k: string) => k.replace(/([A-Z0-9])/g, (c) => `-${c.toLowerCase()}`).replace(/-(\d)/, '-$1');
const tsMap: Record<string, string> = {
  ...Object.fromEntries(Object.entries(color).map(([k, v]) => [kebab(k).replace('surface2', 'surface-2').replace('ink2', 'ink-2'), v])),
  ...Object.fromEntries(Object.entries(labelColor).flatMap(([l, o]) => Object.entries(o).map(([k, v]) => [`${l}-${k}`, v]))),
};

describe('tokens.ts and global.css agree', () => {
  it('every CSS token exists in tokens.ts with the same Radix value', () => {
    expect(Object.keys(cssMap).length).toBeGreaterThan(30);
    for (const [k, v] of Object.entries(cssMap)) expect(tsMap[k], `--${k}`).toBe(v);
  });
  it('every tokens.ts color is used in CSS', () => {
    for (const k of Object.keys(tsMap)) expect(cssMap[k], k).toBeDefined();
  });
});
