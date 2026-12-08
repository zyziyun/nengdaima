import { describe, it, expect } from 'vitest';
import { pickLocale } from '../../functions/index';

describe('root language redirect', () => {
  it.each([
    ['', 'zh-CN,zh;q=0.9', 'zh'],
    ['', 'es-MX', 'es'],
    ['', 'de-DE', 'en'],
    ['', 'de, zh;q=0.8', 'zh'],
    ['', 'en-US,zh;q=0.5', 'en'],
    ['', 'fr-CA,en', 'fr'],
    ['', '', 'en'],
    ['ndm-lang=es', 'zh-CN', 'es'],
    ['a=1; ndm-lang=fr', 'zh', 'fr'],
    ['ndm-lang=xx', 'zh', 'zh'],
  ])('cookie %j, header %j -> %s', (c, h, want) => expect(pickLocale(c, h)).toBe(want));
});
