// Client-side fuzzy search over the curated list. Matches Chinese names and aliases,
// full pinyin, pinyin initials and English names, with a small typo tolerance.

export interface IndexRow {
  s: string; // slug
  z: string; // Chinese name
  e: string; // English name
  c: string; // category
  l: string; // label
  a: string[]; // aliases (Chinese or English)
  p: string[]; // full pinyin of Chinese names
  i: string[]; // pinyin initials of Chinese names
}

export interface Hit {
  row: IndexRow;
  score: number;
}

const FILLER = [
  '能不能带进美国', '能不能带去美国', '能带进美国吗', '能带去美国吗', '可以带进美国吗', '可以带去美国吗',
  '能不能带', '可以带吗', '能带吗', '让带吗', '带进美国', '带去美国', '入境美国', '美国入境', '美国海关', '海关', '入境', '美国', '过海关',
  'can i bring', 'can you bring', 'into the us', 'into us', 'to the us', 'to us', 'through customs', 'customs', 'allowed',
];

const HAN = /\p{Script=Han}/u;

export function normalize(q: string): string {
  let s = q.toLowerCase().normalize('NFKC').trim();
  for (const f of FILLER) s = s.split(f).join(' ');
  return s.replace(/[?？!！。，,.、'"“”‘’()（）\[\]【】:：;；/\\-]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function levenshtein(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function scoreHan(q: string, names: string[]): number {
  let best = 0;
  for (const n of names) {
    if (!HAN.test(n)) continue;
    if (n === q) best = Math.max(best, 100);
    else if (n.startsWith(q)) best = Math.max(best, 85 - Math.min(10, n.length - q.length));
    else if (n.includes(q)) best = Math.max(best, 70 - Math.min(10, n.length - q.length));
    else if (q.includes(n) && n.length >= 2) best = Math.max(best, 60 + n.length);
    else if (q.length >= 2) {
      const chars = [...q];
      const hit = chars.filter((ch) => n.includes(ch)).length;
      const ratio = hit / chars.length;
      if (ratio >= 0.66) best = Math.max(best, Math.round(35 * ratio));
    }
  }
  return best;
}

function scoreLatin(q: string, row: IndexRow): number {
  const compact = q.replace(/\s+/g, '');
  let best = 0;
  for (const p of row.p) {
    if (p === compact) best = Math.max(best, 95);
    else if (p.startsWith(compact) && compact.length >= 2) best = Math.max(best, 75);
    else if (compact.length >= 3 && p.includes(compact)) best = Math.max(best, 55);
    else if (compact.length >= 4 && levenshtein(compact, p, 2) <= (compact.length >= 7 ? 2 : 1)) best = Math.max(best, 40);
  }
  if (compact.length >= 2) {
    for (const i of row.i) {
      if (i === compact) best = Math.max(best, 70);
      else if (i.startsWith(compact) && compact.length >= 2) best = Math.max(best, 45);
    }
  }
  const enNames = [row.e, ...row.a.filter((a) => !HAN.test(a))].map((s) => s.toLowerCase());
  for (const name of enNames) {
    if (name === q) best = Math.max(best, 100);
    else if (name.startsWith(q)) best = Math.max(best, 80);
    else if (q.length >= 3 && name.includes(q)) best = Math.max(best, 65);
    else {
      const words = name.split(/[^a-z']+/).filter(Boolean);
      const qWords = q.split(' ').filter(Boolean);
      let matched = 0;
      for (const qw of qWords) {
        if (words.some((w) => w === qw || (qw.length >= 3 && w.startsWith(qw)) || (qw.length >= 4 && levenshtein(qw, w, 2) <= (qw.length >= 7 ? 2 : 1)))) matched++;
      }
      if (matched && qWords.length) best = Math.max(best, Math.round(55 * (matched / qWords.length)));
    }
  }
  return best;
}

export function search(index: IndexRow[], query: string, limit = 20): Hit[] {
  const q = normalize(query);
  if (!q) return [];
  const hasHan = HAN.test(q);
  const hits: Hit[] = [];
  for (const row of index) {
    let score = 0;
    if (hasHan) {
      // Mixed input such as "康师傅 noodles": score each part and keep the best.
      const hanPart = [...q].filter((ch) => HAN.test(ch)).join('');
      const latinPart = q.replace(/\p{Script=Han}/gu, ' ').replace(/\s+/g, ' ').trim();
      score = scoreHan(hanPart, [row.z, ...row.a]);
      if (latinPart) score = Math.max(score, scoreLatin(latinPart, row) - 10);
    } else {
      score = scoreLatin(q, row);
    }
    if (score >= 25) hits.push({ row, score });
  }
  hits.sort((a, b) => b.score - a.score || a.row.z.length - b.row.z.length);
  return hits.slice(0, limit);
}
