import { LOCALES, type Locale } from '../core/i18n';
/** getStaticPaths helper: one page per locale. */
export const langPaths = () => LOCALES.map((lang) => ({ params: { lang }, props: { locale: lang as Locale } }));
/** Replace one {slot} in a message with markup produced by the shell; returns [before, after]. */
export const splitAt = (s: string, slot: string): [string, string] => {
  const i = s.indexOf(`{${slot}}`);
  return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + slot.length + 2)];
};
