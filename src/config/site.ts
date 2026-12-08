// All owner-editable settings. Fill in real IDs here; nothing else in the code needs to change.
// Never put a made-up account ID in this file.
import { SITE_URL } from './url.mjs';

export const SITE = {
  url: SITE_URL,
  nameZh: '能带吗',
  nameEn: 'Customs Snack Check',
  taglineZh: '从中国大陆带吃的进美国，逐项查官方规定',
  taglineEn: 'China to US food customs check, item by item, with official sources',
  repo: 'https://github.com/zyziyun/nengdaima',
  // "Report a change" opens a prefilled GitHub issue.
  reportUrl: 'https://github.com/zyziyun/nengdaima/issues/new',
  // Optional no-login form (Tally, Google Forms). When set, report links show it first.
  reportFormUrl: '',
  // Sister product: visa travel checker. It has Chinese and English only.
  visaCheckUrl: { zh: 'https://visa-travel-check.vercel.app/zh/', en: 'https://visa-travel-check.vercel.app/' },
};

// Plausible analytics. Leave domain empty to load nothing.
export const ANALYTICS = {
  plausibleDomain: '',
  scriptSrc: 'https://plausible.io/js/script.tagged-events.js',
};

// Google AdSense. Off until the owner sets a real client ID and slot IDs.
export const ADS = {
  enabled: false,
  client: 'ca-pub-XXXXXXXXXXXXXXXX',
  slots: { item: '0000000000', home: '0000000000' },
};

// Travel insurance affiliate. Off until the owner sets a real tracking URL.
export const AFFILIATE = {
  travelInsurance: {
    enabled: false,
    url: '',
    // Name, blurb and disclosure text are in the i18n messages under aff.
  },
};

// Optional tip jar.
export const PAYPAL = {
  enabled: false,
  url: '',
};
