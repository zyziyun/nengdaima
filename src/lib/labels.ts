export type Label = 'ok' | 'depends' | 'banned' | 'unknown';

// The four result states. Wording is fixed by the concept review: never a bare 可以带.
export const LABELS: Record<Label, { zh: string; en: string; short: string; shortEn: string; tone: string }> = {
  ok: { zh: '申报后通常放行', en: 'Usually allowed after you declare it', short: '通常放行', shortEn: 'Usually allowed', tone: 'ok' },
  depends: { zh: '看成分或包装，申报后由官员决定', en: 'Depends on ingredients or packaging. The officer decides after you declare it', short: '看情况', shortEn: 'Depends', tone: 'depends' },
  banned: { zh: '禁止携带', en: 'Not allowed', short: '禁止', shortEn: 'Not allowed', tone: 'banned' },
  unknown: { zh: '没查到官方规定，建议不带或申报', en: 'No official rule found. Leave it at home or declare it', short: '没查到', shortEn: 'No rule found', tone: 'unknown' },
};

export const ALWAYS_DECLARE_ZH = '所有食品都必须申报';
export const ALWAYS_DECLARE_EN = 'Declare all food';
export const ORIGIN_NOTE_ZH = '以上按中国大陆出发';
export const ORIGIN_NOTE_EN = 'For trips from mainland China';

// Glyph shown in the colored square next to each item. Decorative; the label text carries the meaning.
export const MARKS: Record<Label, string> = { ok: '✓', depends: '!', banned: '✕', unknown: '?' };
export const trustLine = (agencies: string[]) => `逐条对照 ${[...new Set(agencies)].join('、')} 官网原文`;
