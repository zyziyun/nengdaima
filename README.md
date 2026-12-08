# 能带吗 · Customs Snack Check

A bilingual, mobile-first PWA that answers one question for people flying from mainland China to the United States: can I bring this food, and what do the official rules say?

Live: https://nengdaima-us.vercel.app

## What it does
- Fuzzy search in Chinese, full pinyin, pinyin initials and English, with typo tolerance.
- 140 curated items, each with one of four results: 申报后通常放行, 看成分或包装，申报后由官员决定, 禁止携带, 没查到官方规定，建议不带或申报. It never says a bare "可以带".
- Every row cites an official page (USDA APHIS, CBP, FDA, FWS) with the rule quoted word for word and a last-verified date.
- Static SEO page per item, category browse, a declaration guide with CBP penalty text quoted verbatim, and a packing list that builds a bilingual personal checklist. The checklist is labeled as personal, not an official form.
- Works offline after the first visit. No accounts, no tracking by default.

## Accuracy model
- `data/quotes.mjs` holds every quoted line. `research/raw/` holds the cached text of each official page.
- `tests/unit/data.test.ts` fails if any quote is not found verbatim in its cached page, if a row lacks a label, source URL or verified date, or if a row without a quote is not labeled 没查到.
- No live LLM answers. A search miss shows the 没查到 state with links to APHIS ACIR and the VS Permitting Assistant.

## Develop
```
npm install
npm run build        # data -> astro -> service worker
npm test             # unit: data validation + search
npx playwright test  # e2e on iPhone 13 (WebKit) and Pixel 7 viewports, needs a build
```
Re-verify: fetch a page with `python3 scripts/fetch_text.py URL research/raw/NAME`, update quotes, bump `VERIFIED` in `data/items.mjs`, run the tests.

Owner settings (analytics, AdSense, travel insurance affiliate, PayPal) live in `src/config/site.ts` and are off until real IDs are added.

Not legal advice. Not affiliated with any US government agency.

MIT license.
