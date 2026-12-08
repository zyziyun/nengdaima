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
  // Sister product: visa travel checker.
  visaCheckUrl: 'https://visa-travel-check.vercel.app/zh/',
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
    nameZh: '旅行保险',
    blurbZh: '行李延误、航班取消这类事，提前买份旅行保险更安心。',
    disclosureZh: '这是推广链接，你通过它购买我们可能获得佣金，价格不变。',
  },
};

// Optional tip jar.
export const PAYPAL = {
  enabled: false,
  url: '',
};
