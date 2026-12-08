// Freshness check: fetch every official page live and confirm each quoted rule line is still on it.
// Exits 1 when a quote is missing or a page fails, so the scheduled GitHub Action goes red and emails the owner.
// ACIR is a JavaScript app with no stable URLs, so ACIR quotes are checked against the saved captures by the unit tests only.
import { Q } from '../data/quotes.mjs';
import { SOURCES } from '../data/sources.mjs';

const UA = {
  default: 'curl/8.7.1', // APHIS answers 403 to browser user agents
  'www.accessdata.fda.gov': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  'www.fda.gov': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
};
const decode = (s) => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;|&#8217;/g, "'").replace(/&ldquo;|&rdquo;|&#822[01];/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const norm = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\*+/g, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
const squash = (s) => norm(s).replace(/\s+/g, '');

const bySource = {};
for (const [key, { src, text }] of Object.entries(Q)) (bySource[src] ??= []).push({ key, text });

let failures = 0;
for (const [id, s] of Object.entries(SOURCES)) {
  const quotes = bySource[id] ?? [];
  if (!quotes.length || !s.url.startsWith('http')) continue;
  const host = new URL(s.url).host;
  let page = '';
  try {
    const res = await fetch(s.url, { headers: { 'User-Agent': UA[host] ?? UA.default, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    page = await res.text();
  } catch (e) {
    console.log(`FAIL ${id}: could not fetch ${s.url} (${e.message})`);
    failures++;
    continue;
  }
  const flat = norm(page);
  const tight = squash(page);
  const missing = quotes.filter((q) => !flat.includes(norm(q.text)) && !tight.includes(squash(q.text)));
  if (missing.length) {
    failures += missing.length;
    for (const q of missing) console.log(`MISSING ${id}.${q.key}: "${q.text.slice(0, 90)}"`);
  } else {
    console.log(`ok ${id}: ${quotes.length} quotes`);
  }
}
if (failures) {
  console.log(`\n${failures} problem(s). Re-check these rules, update data/ and research/raw/, then bump VERIFIED in data/items.mjs.`);
  process.exit(1);
}
console.log('\nAll quotes still present on the live official pages.');
