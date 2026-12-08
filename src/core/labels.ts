// The four result states. Their wording lives in the i18n messages (labels.*). The zh wording is fixed by the
// concept review: 申报后通常放行 / 看成分或包装，申报后由官员决定 / 禁止携带 / 没查到官方规定，建议不带或申报. Never a bare 可以带.
export type Label = 'ok' | 'depends' | 'banned' | 'unknown';
export const LABEL_KEYS: Label[] = ['ok', 'depends', 'banned', 'unknown'];
/** Order used when grouping: most restrictive first. */
export const GROUP_ORDER: Label[] = ['banned', 'depends', 'unknown', 'ok'];
/** Glyph in the colored square next to each item. Decorative; the label text carries the meaning. */
export const MARKS: Record<Label, string> = { ok: '✓', depends: '!', banned: '✕', unknown: '?' };
